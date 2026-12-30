#!/usr/bin/env python3
"""Phase 2/3 Automated Pack QA Auditor (Schema v2.0).
Checks:
1. Strict schema/pack.schema.json v2.0 compliance (via validate_pack.py)
2. Cross-pack duplicate IDs & duplicate leitner_keys
3. Distractor sanity (no answer leaked inside prompt, choice length & uniqueness)
4. Anti-spoiler audio audit (all non-listening mechanics forbid allow_pre_audio=True)
5. British English (en-GB) spelling lint across legacy AND v2 passage/question fields
6. Audio MP3 existence & valid size (when --check-audio is set)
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

NON_LISTENING_MECHANICS = {
    "grammar_fix_order", "reading_mcq", "cloze_bank_fill", "error_correction_tap",
    "sequence_order", "guided_sentence_write", "match_pairs", "form_fill_extract",
    "svg_labelling", "punctuation_editor", "true_false_check", "pos_tag_pick",
    "usage_rearrange", "usage_jumbled_words", "usage_error_correction",
    "usage_punctuation", "usage_sentence_writing", "usage_cloze",
    "usage_matching", "usage_form_filling", "usage_labelling",
    "rc_summary_cloze", "rc_complete_sentence", "rc_sequencing",
    "rc_mcq", "rc_matching", "rc_true_false",
}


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
        cat_counts = Counter()
        boss_count = 0
        us_hits = []
        leak_hits = []

        # Lint passages for US spellings
        for ps in pack.get("passages", []):
            pblob = " ".join([ps.get("title", ""), ps.get("meta", ""), " ".join(ps.get("body", []))])
            for pat, brit in US_SPELLING_PATTERNS:
                if re.search(pat, pblob, re.I):
                    if "computer program" in pblob.lower() and "program" in pat:
                        continue
                    us_hits.append((ps.get("passage_id", "?"), pat, brit))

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
            if q.get("curriculum_tag"):
                cat_counts[q["curriculum_tag"]] += 1
            if q.get("boss_eligible"):
                boss_count += 1

            if q.get("mechanic") in NON_LISTENING_MECHANICS and q.get("allow_pre_audio") is True:
                print(f"ERROR [{pid}] Anti-spoiler violation: {qid} ({q['mechanic']}) must not allow_pre_audio")
                all_ok = False

            if q["domain"] == "vocab" and q["mechanic"] in ("mcq_audio_context", "tile_cloze_spell"):
                ans_re = re.compile(r"\b" + re.escape(q["answer"]) + r"\b", re.I)
                if ans_re.search(q["prompt"]):
                    leak_hits.append((qid, q["answer"], q["prompt"]))

            pair_txt = " ".join(f"{p['left']} {p['right']}" for p in q.get("pairs", []))
            ff_txt = " ".join(f"{f['label']} {f['answer']}" for f in q.get("form_fields", []))
            fc = q.get("form_card") or {}
            blob = " ".join([
                q["prompt"],
                q["answer"],
                q["explanation_brief"],
                q.get("statement", ""),
                q.get("evidence_quote", ""),
                q.get("sentence_context", ""),
                q.get("pos_clue", ""),
                " ".join(q.get("choices", [])),
                " ".join(q.get("tiles", [])),
                " ".join(q.get("word_bank", [])),
                " ".join(q.get("sequence_items", [])),
                " ".join(q.get("label_clues", [])),
                " ".join(q.get("error_segments", [])),
                " ".join(q.get("fix_choices", [])),
                fc.get("title", ""),
                " ".join(fc.get("lines", [])),
                pair_txt,
                ff_txt,
            ])
            for pat, brit in US_SPELLING_PATTERNS:
                if re.search(pat, blob, re.I):
                    if "computer program" in blob.lower() and "program" in pat:
                        continue
                    us_hits.append((qid, pat, brit))

        if leak_hits:
            all_ok = False
            print(f"ERROR [{pid}] Answer leaked in prompt: {leak_hits[:5]}")
        if us_hits:
            all_ok = False
            print(f"ERROR [{pid}] Non-en-GB spelling detected: {us_hits[:10]}")

        extra_cat = f" | p5_cats={len(cat_counts)}/19" if cat_counts else ""
        print(
            f"STATS [{pid}]: total={len(pack['questions'])} | "
            f"domains={dict(dom_counts)} | cefr={dict(sorted(cefr_counts.items()))} | "
            f"mechanics={dict(mech_counts)} | boss={boss_count} | tiers={min(tier_counts)}..{max(tier_counts)}{extra_cat}"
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
        candidates = [
            os.path.join(ROOT, "packs", "v1-diagnostic.json"),
            os.path.join(ROOT, "packs", "v1-track-a.json"),
            os.path.join(ROOT, "packs", "v1-track-b.json"),
            os.path.join(ROOT, "packs", "v2-track-p5.json"),
        ]
        paths = [p for p in candidates if os.path.exists(p)]
    ok = audit_packs(paths, check_audio=check_audio)
    sys.exit(0 if ok else 1)
