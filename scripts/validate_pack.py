#!/usr/bin/env python3
"""Validate question pack JSON files against schema/pack.schema.json + semantic rules."""
import json
import os
import re
import sys
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCHEMA_PATH = os.path.join(ROOT, "schema", "pack.schema.json")


def can_construct(tiles, answer, sep):
    """Return True if an ordered subset (without reusing indices) of tiles joins with sep to answer."""
    n = len(tiles)
    memo = {}

    def dfs(used_mask, current):
        if current == answer:
            return True
        if not answer.startswith(current):
            return False
        key = (used_mask, len(current))
        if key in memo:
            return memo[key]
        for i in range(n):
            if used_mask & (1 << i):
                continue
            nxt = tiles[i] if not current else current + sep + tiles[i]
            if answer.startswith(nxt) and dfs(used_mask | (1 << i), nxt):
                memo[key] = True
                return True
        memo[key] = False
        return False

    return dfs(0, "")


def validate_pack(pack_path, check_audio=True):
    errors = []
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        schema = json.load(f)
    with open(pack_path, "r", encoding="utf-8") as f:
        pack = json.load(f)

    # Optional jsonschema validation if installed
    try:
        import jsonschema
        jsonschema.Draft202012Validator(schema).validate(pack)
    except ImportError:
        pass
    except Exception as e:
        errors.append(f"jsonschema error: {e}")

    # Zero-dependency strict contract validation matching schema/pack.schema.json
    top_req = {"pack_id", "pack_version", "track", "title", "accent", "approval", "questions"}
    top_allowed = top_req | {"cefr_range"}
    missing = top_req - set(pack.keys())
    extra = set(pack.keys()) - top_allowed
    if missing:
        errors.append(f"Missing top-level keys: {sorted(missing)}")
    if extra:
        errors.append(f"Unexpected top-level keys: {sorted(extra)}")

    if not re.match(r"^[a-z0-9][a-z0-9_-]{2,48}$", str(pack.get("pack_id", ""))):
        errors.append("Invalid pack_id format")
    if not re.match(r"^[0-9]+\.[0-9]+\.[0-9]+$", str(pack.get("pack_version", ""))):
        errors.append("Invalid pack_version format")
    if pack.get("track") not in {"diagnostic", "track_a", "track_b"}:
        errors.append("Invalid track")
    if pack.get("accent") != "en-GB":
        errors.append("accent must be 'en-GB'")
    title = pack.get("title", "")
    if not isinstance(title, str) or not (2 <= len(title) <= 80):
        errors.append("Invalid title length")

    approval = pack.get("approval", {})
    app_req = {"status", "approved_by", "approved_at", "review_method"}
    if not isinstance(approval, dict) or set(approval.keys()) != app_req:
        errors.append("Invalid approval object keys")
    else:
        if approval["status"] not in {"draft", "approved"}:
            errors.append("Invalid approval.status")
        if approval["review_method"] not in {"wordlist_scan_plus_20pct_sample", "full_manual_review"}:
            errors.append("Invalid approval.review_method")
        try:
            datetime.fromisoformat(approval["approved_at"].replace("Z", "+00:00"))
        except Exception:
            errors.append("Invalid approval.approved_at ISO date-time")

    questions = pack.get("questions", [])
    if not isinstance(questions, list) or not (1 <= len(questions) <= 300):
        errors.append("questions must be an array of 1..300 items")

    q_req = {
        "id", "leitner_key", "domain", "cefr", "level_tier",
        "mechanic", "prompt", "answer", "explanation_brief"
    }
    q_allowed = q_req | {
        "target_word", "audio_en_gb", "choices", "tiles",
        "hint_eliminates", "boss_eligible"
    }
    seen_ids = set()
    seen_keys = set()
    mechanics_seen = set()

    for idx, q in enumerate(questions):
        tag = f"Q[{idx}] ({q.get('id', '?')})"
        if not isinstance(q, dict):
            errors.append(f"{tag}: not an object")
            continue
        q_missing = q_req - set(q.keys())
        q_extra = set(q.keys()) - q_allowed
        if q_missing:
            errors.append(f"{tag}: missing keys {sorted(q_missing)}")
        if q_extra:
            errors.append(f"{tag}: unexpected keys {sorted(q_extra)}")

        qid = q.get("id", "")
        if not re.match(r"^[A-Z0-9_-]{4,32}$", str(qid)):
            errors.append(f"{tag}: invalid id pattern")
        if qid in seen_ids:
            errors.append(f"{tag}: duplicate id")
        seen_ids.add(qid)

        lkey = q.get("leitner_key", "")
        if not isinstance(lkey, str) or not (2 <= len(lkey) <= 64):
            errors.append(f"{tag}: invalid leitner_key")
        if lkey in seen_keys:
            errors.append(f"{tag}: duplicate leitner_key '{lkey}'")
        seen_keys.add(lkey)

        if q.get("domain") not in {"vocab", "grammar"}:
            errors.append(f"{tag}: invalid domain")
        if q.get("cefr") not in {"A1", "A2", "B1", "B2", "C1"}:
            errors.append(f"{tag}: invalid cefr")
        tier = q.get("level_tier")
        if not isinstance(tier, int) or isinstance(tier, bool) or not (1 <= tier <= 10):
            errors.append(f"{tag}: invalid level_tier")

        mech = q.get("mechanic")
        if mech not in {"mcq_audio_context", "tile_cloze_spell", "grammar_fix_order"}:
            errors.append(f"{tag}: invalid mechanic")
        else:
            mechanics_seen.add(mech)

        prompt = q.get("prompt", "")
        if not isinstance(prompt, str) or not (4 <= len(prompt) <= 280):
            errors.append(f"{tag}: invalid prompt length")
        expl = q.get("explanation_brief", "")
        if not isinstance(expl, str) or not (4 <= len(expl) <= 180):
            errors.append(f"{tag}: invalid explanation_brief length")

        audio = q.get("audio_en_gb")
        if audio is not None:
            if not re.match(r"^assets/audio/[a-z0-9/_-]+\.mp3$", str(audio)):
                errors.append(f"{tag}: invalid audio_en_gb path '{audio}'")
            elif check_audio:
                full_audio = os.path.join(ROOT, audio)
                if not os.path.exists(full_audio) or os.path.getsize(full_audio) < 512:
                    errors.append(f"{tag}: missing or tiny audio file '{audio}'")

        ans = q.get("answer", "")
        if mech == "mcq_audio_context":
            choices = q.get("choices")
            if not isinstance(choices, list) or len(choices) != 4 or len(set(choices)) != 4:
                errors.append(f"{tag}: mcq requires 4 unique choices")
            elif ans not in choices:
                errors.append(f"{tag}: answer '{ans}' not in choices")
            if "hint_eliminates" in q:
                he = q["hint_eliminates"]
                if not isinstance(he, list) or len(he) != 2 or len(set(he)) != 2:
                    errors.append(f"{tag}: hint_eliminates must have 2 distinct strings")
                elif choices and (any(x not in choices for x in he) or ans in he):
                    errors.append(f"{tag}: hint_eliminates must be 2 non-answer choices")
        elif mech in {"tile_cloze_spell", "grammar_fix_order"}:
            tiles = q.get("tiles")
            if not isinstance(tiles, list) or not (3 <= len(tiles) <= 12):
                errors.append(f"{tag}: tiles must be 3..12 strings")
            else:
                sep = "" if mech == "tile_cloze_spell" else " "
                if not can_construct(tiles, ans, sep):
                    errors.append(f"{tag}: tiles cannot construct answer '{ans}' with sep='{sep}'")

    if errors:
        print(f"FAIL {pack_path} ({len(errors)} errors):")
        for e in errors:
            print(f"  - {e}")
        return False

    print(f"PASS {pack_path}: {len(questions)} questions, mechanics={sorted(mechanics_seen)}, check_audio={check_audio}")
    return True


if __name__ == "__main__":
    check_audio = "--no-audio" not in sys.argv
    paths = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not paths:
        paths = [os.path.join(ROOT, "packs", "v1-sample-10.json")]
    ok = all(validate_pack(p, check_audio=check_audio) for p in paths)
    sys.exit(0 if ok else 1)
