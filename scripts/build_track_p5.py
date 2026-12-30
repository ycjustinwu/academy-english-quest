#!/usr/bin/env python3
"""Build packs/v2-track-p5.json — Full HK Primary 5-6 Pack (480 Qs, 15 Passages, 10 Offline SVGs, 19 Categories)."""
import copy
import json
import os
import sys
from collections import Counter

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from p5_data.passages import PASSAGES
from p5_data.svgs import ALL_SVGS
from p5_data.usage_a import USAGE_A
from p5_data.usage_b import USAGE_B
from p5_data.usage_c import USAGE_C
from p5_data.reading_a import READING_A
from p5_data.reading_b import READING_B
from p5_data.vocab_p56 import VOCAB_P56
from p5_data.pos_drill import POS_DRILL
from p5_data.structure_drill import STRUCTURE_DRILL


def build_pack():
    passages = copy.deepcopy(PASSAGES)
    for ps in passages:
        ps["word_count"] = sum(len(par.split()) for par in ps["body"])

    questions = copy.deepcopy(
        USAGE_A + USAGE_B + USAGE_C + READING_A + READING_B + VOCAB_P56 + POS_DRILL + STRUCTURE_DRILL
    )
    return {
        "pack_id": "v2-track-p5",
        "pack_version": "2.0.0",
        "track": "track_p5",
        "title": "Primary 5–6 Quest — Complete HK Exam Pack (480 Qs)",
        "cefr_range": ["A2", "B1"],
        "accent": "en-GB",
        "approval": {
            "status": "approved",
            "approved_by": "Justin Wu",
            "approved_at": "2026-12-30T01:00:00+08:00",
            "review_method": "wordlist_scan_plus_20pct_sample",
        },
        "passages": passages,
        "questions": questions,
    }


def main():
    pack = build_pack()
    out = os.path.join(ROOT, "packs", "v2-track-p5.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, indent=2)

    qs = pack["questions"]
    doms = Counter(q["domain"] for q in qs)
    cats = Counter(q["curriculum_tag"] for q in qs)
    tiers = Counter(q["level_tier"] for q in qs)
    boss = sum(1 for q in qs if q.get("boss_eligible"))
    svgs_used = {q["svg_diagram"] for q in qs if q.get("svg_diagram")}
    print(
        f"Wrote {out}: {len(qs)} Qs (usage={doms['usage']}, reading={doms['reading']}), "
        f"{len(pack['passages'])} passages, {len(svgs_used)}/{len(ALL_SVGS)} SVGs, "
        f"{len(cats)}/19 categories, boss={boss}"
    )
    print("Tiers:", dict(sorted(tiers.items())))
    print("Categories:", dict(sorted(cats.items())))


if __name__ == "__main__":
    main()
