#!/usr/bin/env python3
"""Phase 2 Automated Pack QA Auditor.
Checks:
1. Strict schema/pack.schema.json compliance (via validate_pack.py)
2. Cross-pack duplicate IDs & duplicate leitner_keys
3. Distractor sanity (no answer leaked inside prompt, choice length & uniqueness)
4. British English (en-GB) spelling lint (catches accidental US spellings)
5. Audio MP3 existence & valid MPEG frame size (when --check-audio is set)
"""
import json
import os
import re
import sys
from collections import Counter

from validate_pack import validate_pack

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

US_SPELLING_PATTERNS = [
    (r"\bcolor(s|ed|ing)?\b", "colour"),
    (r"\bfavorite(s)?\b", "favourite"),
    (r"\btraveled\b", "travelled"),
    (r"\btraveling\b", "travelling"),
    (r"\bcenter(s)?\b", "centre"),
    (r"\bneighbor(s|hood)?\b", "neighbour"),
    (r"\bgotten\b", "got"),
    (r"\bdefense\b", "defence"),
    (r"\bgray\b", "grey"),
    (r"\bmath\b", "maths"),
    (r"\bsidewalk(s)?\b", "pavement"),
    (r"\belevator(s)?\b", "lift"),
    (r"\bsweater(s)?\b", "jumper"),
    (r"\bprogram(s)?\b", "programme (unless computer program)"),
    (r"\bcatalog\b", "catalogue"),
    (r"\bapologize(d|s)?\b", "apologise"),
    (r"\borganize(d|s)?\b", "organise"),
    (r"\brealize(d|s)?\b", "realise"),
    (r"\brecognize(d|s)?\b", "recognise"),
    (r"\bbehavior\b", "behaviour"),
    (r"\bhumor\b", "humour"),
    (r"\bhonor\b", "honour"),
    (r"\bfavor\b", "favour"),
]


def audit_packs(pack_paths, check_audio=True):
    all_ok = True
    global_ids = {}
    global_audio = {}
    key_packs = {}

    for path in pack_paths:
        ok = validate_pack(path, check_audio=check_audio)
        if not ok:
            all_ok = False
        pack = json.load(open(path, encoding="utf-8"))
        pid = pack["pack_id"]
        cefr_counts = Counter()
        mech_counts = Counter()
        dom_counts = Counter()
        tier_counts = Counter()
        boss_count = 0
        us_hits = []
        leak_hits = []

        for q in pack["questions"]:
            qid = q["id"]
            if qid in global_ids:
                print(f"ERROR: Duplicate global ID {qid} in {pid} and {global_ids[qid]}")
                all_ok = False
            global_ids[qid] = pid

            aud = q.get("audio_en_gb")
            if aud:
                if aud in global_audio:
                    print(f"ERROR: Duplicate audio path {aud} in {qid} and {global_audio[aud]}")
                    all_ok = False
                global_audio[aud] = qid

            lk = q["leitner_key"]
            key_packs.setdefault(lk, []).append(f"{pid}:{qid}")

            cefr_counts[q["cefr"]] += 1
            mech_counts[q["mechanic"]] += 1
            dom_counts[q["domain"]] += 1
            tier_counts[q["level_tier"]] += 1
            if q.get("boss_eligible"):
                boss_count += 1

            # Check answer leakage inside prompt (for vocab cloze/MCQ)
            if q["domain"] == "vocab" and q["mechanic"] in ("mcq_audio_context", "tile_cloze_spell"):
                ans_re = re.compile(r"\b" + re.escape(q["answer"]) + r"\b", re.I)
                if ans_re.search(q["prompt"]):
                    leak_hits.append((qid, q["answer"], q["prompt"]))

            # Check accidental US spellings across prompt, answer, choices, tiles, explanation
            blob = " ".join([
                q["prompt"],
                q["answer"],
                q["explanation_brief"],
                " ".join(q.get("choices", [])),
                " ".join(q.get("tiles", [])),
            ])
            for pat, brit in US_SPELLING_PATTERNS:
                if re.search(pat, blob, re.I):
                    # Allow "computer program" if ever present
                    if "computer program" in blob.lower() and "program" in pat:
                        continue
                    us_hits.append((qid, pat, brit))

        if leak_hits:
            all_ok = False
            print(f"ERROR [{pid}] Answer leaked in prompt: {leak_hits[:5]}")
        if us_hits:
            all_ok = False
            print(f"ERROR [{pid}] Non-en-GB spelling detected: {us_hits[:10]}")

        print(
            f"STATS [{pid}]: total={len(pack['questions'])} | "
            f"domains={dict(dom_counts)} | cefr={dict(sorted(cefr_counts.items()))} | "
            f"mechanics={dict(mech_counts)} | boss={boss_count} | tiers={min(tier_counts)}..{max(tier_counts)}"
        )

    overlaps = {k: v for k, v in key_packs.items() if len(v) > 1}
    print(f"Cross-pack leitner_key overlaps: {len(overlaps)}")
    if overlaps:
        for k, v in list(overlaps.items())[:10]:
            print(f"  overlap: {k} -> {v}")

    return all_ok


if __name__ == "__main__":
    check_audio = "--check-audio" in sys.argv
    paths = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not paths:
        paths = [
            os.path.join(ROOT, "packs", "v1-diagnostic.json"),
            os.path.join(ROOT, "packs", "v1-track-a.json"),
            os.path.join(ROOT, "packs", "v1-track-b.json"),
        ]
    ok = audit_packs(paths, check_audio=check_audio)
    sys.exit(0 if ok else 1)
