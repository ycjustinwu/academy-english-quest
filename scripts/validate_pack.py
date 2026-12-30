#!/usr/bin/env python3
"""Validate question pack JSON files against schema/pack.schema.json (v2.0) + semantic rules."""
import json
import os
import re
import sys
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCHEMA_PATH = os.path.join(ROOT, "schema", "pack.schema.json")

ALL_MECHANICS = {
    "mcq_audio_context",
    "tile_cloze_spell",
    "grammar_fix_order",
    "reading_mcq",
    "cloze_bank_fill",
    "error_correction_tap",
    "sequence_order",
    "guided_sentence_write",
    "match_pairs",
    "form_fill_extract",
    "svg_labelling",
    "punctuation_editor",
    "true_false_check",
    "pos_tag_pick",
}

CURRICULUM_TAGS = {
    "I.1 Cloze",
    "I.2 Error correction",
    "I.3 Rearranging sentences",
    "I.4 Filling in the blanks",
    "I.5 Sentence writing",
    "I.6 Matching",
    "I.7 Form filling",
    "I.8 Jumbled words",
    "I.9 Punctuation",
    "I.10 Labelling",
    "II.1 Summary Cloze",
    "II.2 Complete sentence answers",
    "II.3 Sequencing",
    "II.4 Multiple choice",
    "II.5 Matching",
    "II.6 True/False",
    "I.11 High-Frequency Vocab",
    "I.12 Parts of Speech",
    "I.13 Sentence Structure",
}

PASSAGE_TYPES = {"diary", "notice", "story", "email", "leaflet", "article", "dialogue", "news", "blog", "poster"}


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

    try:
        import jsonschema
        jsonschema.Draft202012Validator(schema).validate(pack)
    except ImportError:
        pass
    except Exception as e:
        errors.append(f"jsonschema error: {e}")

    top_req = {"pack_id", "pack_version", "track", "title", "accent", "approval", "questions"}
    top_allowed = top_req | {"cefr_range", "passages"}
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
    if pack.get("track") not in {"diagnostic", "track_a", "track_b", "track_p5"}:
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

    passage_ids = set()
    for pidx, ps in enumerate(pack.get("passages", [])):
        ptag = f"P[{pidx}] ({ps.get('passage_id', '?')})"
        pid = ps.get("passage_id", "")
        if not pid or pid in passage_ids:
            errors.append(f"{ptag}: empty or duplicate passage_id")
        passage_ids.add(pid)
        if ps.get("text_type") not in PASSAGE_TYPES:
            errors.append(f"{ptag}: invalid text_type")
        if not isinstance(ps.get("body"), list) or len(ps["body"]) < 1:
            errors.append(f"{ptag}: body must be non-empty list of strings")

    questions = pack.get("questions", [])
    if not isinstance(questions, list) or not (1 <= len(questions) <= 800):
        errors.append("questions must be an array of 1..800 items")

    q_req = {
        "id", "leitner_key", "domain", "cefr", "level_tier",
        "mechanic", "prompt", "answer", "explanation_brief"
    }
    q_allowed = q_req | {
        "curriculum_tag", "passage_id", "target_word", "audio_en_gb", "allow_pre_audio",
        "choices", "tiles", "blanks", "word_bank", "error_segments", "error_index",
        "fix_choices", "sequence_items", "accepted_answers", "pairs", "form_card",
        "form_fields", "svg_diagram", "label_clues", "label_pins", "punctuation_tokens",
        "punctuation_slots", "statement", "evidence_quote", "sentence_context", "pos_clue", "hint_eliminates", "boss_eligible"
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

        if q.get("domain") not in {"vocab", "grammar", "usage", "reading"}:
            errors.append(f"{tag}: invalid domain")
        if q.get("cefr") not in {"A1", "A2", "B1", "B2", "C1"}:
            errors.append(f"{tag}: invalid cefr")
        tier = q.get("level_tier")
        if not isinstance(tier, int) or isinstance(tier, bool) or not (1 <= tier <= 10):
            errors.append(f"{tag}: invalid level_tier")

        ctag = q.get("curriculum_tag")
        if ctag is not None and ctag not in CURRICULUM_TAGS:
            errors.append(f"{tag}: invalid curriculum_tag '{ctag}'")

        pid = q.get("passage_id")
        if pid is not None and pid not in passage_ids:
            errors.append(f"{tag}: unknown passage_id '{pid}'")

        mech = q.get("mechanic")
        if mech not in ALL_MECHANICS:
            errors.append(f"{tag}: invalid mechanic '{mech}'")
        else:
            mechanics_seen.add(mech)

        prompt = q.get("prompt", "")
        if not isinstance(prompt, str) or not (4 <= len(prompt) <= 600):
            errors.append(f"{tag}: invalid prompt length")
        expl = q.get("explanation_brief", "")
        if not isinstance(expl, str) or not (4 <= len(expl) <= 260):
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
        if mech in {"mcq_audio_context", "reading_mcq", "pos_tag_pick"}:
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
            if mech == "pos_tag_pick":
                sc = q.get("sentence_context", "")
                if not isinstance(sc, str) or not (4 <= len(sc) <= 400):
                    errors.append(f"{tag}: pos_tag_pick requires sentence_context (4..400 chars)")
        elif mech in {"tile_cloze_spell", "grammar_fix_order"}:
            tiles = q.get("tiles")
            if not isinstance(tiles, list) or not (3 <= len(tiles) <= 14):
                errors.append(f"{tag}: tiles must be 3..14 strings")
            else:
                sep = "" if mech == "tile_cloze_spell" else " "
                if not can_construct(tiles, ans, sep):
                    errors.append(f"{tag}: tiles cannot construct answer '{ans}' with sep='{sep}'")
        elif mech == "cloze_bank_fill":
            blanks = q.get("blanks")
            wb = q.get("word_bank")
            if not isinstance(blanks, list) or not (1 <= len(blanks) <= 4):
                errors.append(f"{tag}: blanks must be 1..4 strings")
            elif not isinstance(wb, list) or len(wb) < len(blanks):
                errors.append(f"{tag}: word_bank too small for blanks")
            else:
                wb_copy = list(wb)
                for b in blanks:
                    if b not in wb_copy:
                        errors.append(f"{tag}: blank answer '{b}' missing from word_bank")
                    else:
                        wb_copy.remove(b)
        elif mech == "error_correction_tap":
            segs = q.get("error_segments")
            eidx = q.get("error_index")
            fixes = q.get("fix_choices")
            if not isinstance(segs, list) or not (3 <= len(segs) <= 12):
                errors.append(f"{tag}: error_segments must be 3..12 strings")
            elif not isinstance(eidx, int) or isinstance(eidx, bool) or not (0 <= eidx < len(segs)):
                errors.append(f"{tag}: invalid error_index")
            if not isinstance(fixes, list) or len(fixes) != 4 or len(set(fixes)) != 4 or ans not in fixes:
                errors.append(f"{tag}: fix_choices must have 4 unique strings containing answer")
        elif mech == "sequence_order":
            items = q.get("sequence_items")
            if not isinstance(items, list) or not (3 <= len(items) <= 5) or len(set(items)) != len(items):
                errors.append(f"{tag}: sequence_items must be 3..5 unique strings")
        elif mech == "guided_sentence_write":
            tiles = q.get("tiles")
            acc = q.get("accepted_answers")
            if not isinstance(tiles, list) or not (3 <= len(tiles) <= 14) or not can_construct(tiles, ans, " "):
                errors.append(f"{tag}: guided_sentence_write tiles cannot build answer '{ans}'")
            if not isinstance(acc, list) or ans not in acc:
                errors.append(f"{tag}: accepted_answers must contain exact answer '{ans}'")
        elif mech == "match_pairs":
            pairs = q.get("pairs")
            if not isinstance(pairs, list) or not (3 <= len(pairs) <= 4):
                errors.append(f"{tag}: match_pairs requires 3..4 pairs")
            else:
                lefts = [p.get("left") for p in pairs]
                rights = [p.get("right") for p in pairs]
                if len(set(lefts)) != len(pairs) or len(set(rights)) != len(pairs):
                    errors.append(f"{tag}: match_pairs left/right items must be unique")
        elif mech == "form_fill_extract":
            fc = q.get("form_card")
            ff = q.get("form_fields")
            wb = q.get("word_bank")
            if not isinstance(fc, dict) or not fc.get("title") or not isinstance(fc.get("lines"), list):
                errors.append(f"{tag}: invalid form_card")
            if not isinstance(ff, list) or not (2 <= len(ff) <= 4):
                errors.append(f"{tag}: form_fields requires 2..4 items")
            elif isinstance(wb, list):
                for fld in ff:
                    if fld.get("answer") not in wb:
                        errors.append(f"{tag}: form field answer '{fld.get('answer')}' missing from word_bank")
        elif mech == "svg_labelling":
            svg = q.get("svg_diagram", "")
            pins = q.get("label_pins")
            wb = q.get("word_bank")
            if not isinstance(svg, str) or not svg.strip().startswith("<svg") or "<script" in svg.lower():
                errors.append(f"{tag}: invalid or unsafe svg_diagram")
            if not isinstance(pins, list) or not (3 <= len(pins) <= 4):
                errors.append(f"{tag}: label_pins requires 3..4 items")
            elif isinstance(wb, list):
                for pin in pins:
                    if pin.get("answer") not in wb:
                        errors.append(f"{tag}: pin answer '{pin.get('answer')}' missing from word_bank")
        elif mech == "punctuation_editor":
            toks = q.get("punctuation_tokens")
            slots = q.get("punctuation_slots")
            if not isinstance(toks, list) or not isinstance(slots, list) or not (2 <= len(slots) <= 4):
                errors.append(f"{tag}: punctuation_editor requires tokens and 2..4 slots")
            elif toks.count("___") != len(slots):
                errors.append(f"{tag}: punctuation_tokens '___' count ({toks.count('___')}) != slots ({len(slots)})")
            else:
                for sl in slots:
                    if sl.get("answer") not in sl.get("options", []):
                        errors.append(f"{tag}: slot answer '{sl.get('answer')}' not in options")
        elif mech == "true_false_check":
            if ans not in {"True", "False"}:
                errors.append(f"{tag}: true_false_check answer must be 'True' or 'False'")
            if not isinstance(q.get("statement"), str) or len(q["statement"]) < 4:
                errors.append(f"{tag}: true_false_check requires statement")

    if errors:
        print(f"FAIL {pack_path} ({len(errors)} errors):")
        for e in errors:
            print(f"  - {e}")
        return False

    print(f"PASS {pack_path}: {len(questions)} questions, mechanics={sorted(mechanics_seen)}, passages={len(passage_ids)}, check_audio={check_audio}")
    return True


if __name__ == "__main__":
    check_audio = "--no-audio" not in sys.argv
    paths = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not paths:
        paths = [os.path.join(ROOT, "packs", "v1-sample-10.json")]
    ok = all(validate_pack(p, check_audio=check_audio) for p in paths)
    sys.exit(0 if ok else 1)
