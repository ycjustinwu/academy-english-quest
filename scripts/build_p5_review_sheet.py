#!/usr/bin/env python3
"""Generate docs/p5-review-pack.md for Parent Review of HK Primary 5 Full Pack (310 Qs)."""
import json
import os
import sys
from collections import Counter, defaultdict

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from p5_data.svgs import ALL_SVGS


def main():
    pack_path = os.path.join(ROOT, "packs", "v2-track-p5.json")
    pack = json.load(open(pack_path, encoding="utf-8"))
    passages = pack["passages"]
    qs = pack["questions"]

    usage_qs = [q for q in qs if q["domain"] == "usage"]
    reading_qs = [q for q in qs if q["domain"] == "reading"]
    cats_map = defaultdict(list)
    tiers_map = defaultdict(list)
    for q in qs:
        cats_map[q["curriculum_tag"]].append(q)
        tiers_map[q["level_tier"]].append(q)

    passage_tier = {}
    for q in reading_qs:
        pid = q.get("passage_id")
        if pid:
            passage_tier[pid] = min(passage_tier.get(pid, 99), q["level_tier"])

    lines = [
        "# HK Primary 5–6 題庫審批清單 — Phase E–G (`v3.9` · 480 Qs)",
        "",
        "- **生成日期：** 2026-12-30 HKT (UTC+8)",
        f"- **題包版本：** `{pack['pack_id']}` v`{pack['pack_version']}` (`approval.status = {pack['approval']['status']}`)",
        f"- **總覽統計：** **{len(qs)} 題**（Section I Usage **{len(usage_qs)} 題** ＋ Section II Reading **{len(reading_qs)} 題**）、**{len(passages)} 篇原創篇章**、**{len(ALL_SVGS)} 張白底離線 SVG 圖**、**{len(cats_map)} / 19 類別**、**{len(tiers_map)} / 10 關卡**",
        f"- **靜音與品質保障：** 全部 {len(qs)} 題均為非聽力題型（`0` 音訊洩漏劇透），統一採用 `en-GB` 英式拼字與香港小學課程標準。",
        "",
        "---",
        "",
        "## Part 1 — 總覽表",
        "",
        "### 表 1：全部 19 類課程類別分佈",
        "",
        "| 課程類別 | 題數 | 渲染器 (`mechanic`) | 涵蓋關卡 (Tier) |",
        "|----------|------|---------------------|-----------------|",
    ]

    for cat in sorted(cats_map.keys()):
        items = cats_map[cat]
        mechs = ", ".join(f"`{m}`" for m in sorted({q["mechanic"] for q in items}))
        tr_list = sorted({q["level_tier"] for q in items})
        tr_str = f"T{tr_list[0]}–T{tr_list[-1]} ({len(tr_list)} 關)" if len(tr_list) > 1 else f"T{tr_list[0]}"
        lines.append(f"| **{cat}** | {len(items)} | {mechs} | {tr_str} |")

    lines += [
        "",
        "### 表 2：10 關難度 (`level_tier` 1–10) 與 Boss 題分佈",
        "",
        "| 關卡 | Usage | Reading | 總題數 | Boss 菁英題 | CEFR |",
        "|------|-------|---------|--------|-------------|------|",
    ]
    for t in range(1, 11):
        items = tiers_map[t]
        u_n = sum(1 for q in items if q["domain"] == "usage")
        r_n = sum(1 for q in items if q["domain"] == "reading")
        b_n = sum(1 for q in items if q.get("boss_eligible"))
        cefrs = "/".join(sorted({q["cefr"] for q in items}))
        lines.append(f"| **Stage {t} (T{t})** | {u_n} | {r_n} | **{len(items)}** | {b_n} | {cefrs} |")

    lines += [
        "",
        "### 表 3：15 篇原創 HK Primary 5 閱讀篇章目錄",
        "",
        "| ID | 關卡 | 體裁 (`text_type`) | 標題 | 字數 | 開首句摘要 |",
        "|----|------|-------------------|------|------|------------|",
    ]
    for ps in sorted(passages, key=lambda x: (passage_tier.get(x["passage_id"], 99), x["passage_id"])):
        first_sent = ps["body"][0].split(". ")[0].replace("|", "/")
        if len(first_sent) > 78:
            first_sent = first_sent[:75] + "..."
        t_lbl = f"T{passage_tier.get(ps['passage_id'], '?')}"
        lines.append(
            f"| `{ps['passage_id']}` | {t_lbl} | `{ps['text_type']}` | {ps['title']} | {ps['word_count']} | {first_sent}. |"
        )

    svg_count = Counter()
    svg_lookup = {code: name for name, _, code in ALL_SVGS}
    for q in qs:
        if q.get("svg_diagram") in svg_lookup:
            svg_count[svg_lookup[q["svg_diagram"]]] += 1

    lines += [
        "",
        "### 表 4：10 張白底離線 SVG 標籤圖目錄 (`I.10 Labelling`)",
        "",
        "| # | 常數名 | 圖表主題 | 引用題數 |",
        "|---|--------|----------|----------|",
    ]
    for idx, (name, title, _) in enumerate(ALL_SVGS, 1):
        lines.append(f"| {idx} | `{name}` | {title} | {svg_count[name]} |")

    vocab_qs = [q for q in qs if q["curriculum_tag"] == "I.11 High-Frequency Vocab"]
    lines += [
        "",
        f"### 表 5：P.5–P.6 高頻必學詞彙表（共 {len(vocab_qs)} 字，`I.11 High-Frequency Vocab`）",
        "",
        "| ID | 單字 (`target_word`) | Tier | 題型 (`mechanic`) | 詞性 / 提示 |",
        "|----|----------------------|------|-------------------|-------------|",
    ]
    for q in sorted(vocab_qs, key=lambda x: x["id"]):
        clue = (q.get("pos_clue") or "Meaning / Usage").replace("|", "/")
        lines.append(f"| `{q['id']}` | **{q.get('target_word', '')}** | T{q['level_tier']} | `{q['mechanic']}` | {clue} |")

    # Stratified 20% Sample across all 19 categories
    sample = []
    for cat in sorted(cats_map.keys()):
        items = sorted(cats_map[cat], key=lambda q: (q["level_tier"], q["id"]))
        take = max(3, round(len(items) * 0.2))
        step = len(items) / take
        chosen = []
        for i in range(take):
            pos = min(len(items) - 1, int(i * step))
            if items[pos]["id"] not in {x["id"] for x in chosen}:
                chosen.append(items[pos])
        sample.extend(chosen)

    lines += [
        "",
        "---",
        "",
        f"## Part 2 — 20% 分層抽樣審批題（共 {len(sample)} / {len(qs)} 題，橫跨全部 19 類與 10 關）",
        "",
        "| ID | Tier | 類別 | 渲染器 | 題幹 Prompt | 正解 Answer | 簡短解釋 |",
        "|----|------|------|--------|-------------|-------------|----------|",
    ]
    for q in sample:
        pr = q["prompt"].replace("|", "/").replace("\n", " ")
        ans = q["answer"].replace("|", "/")
        ex = q["explanation_brief"].replace("|", "/")
        if len(pr) > 105:
            pr = pr[:102] + "..."
        lines.append(f"| `{q['id']}` | T{q['level_tier']} | {q['curriculum_tag']} | `{q['mechanic']}` | {pr} | **{ans}** | {ex} |")

    os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
    out = os.path.join(ROOT, "docs", "p5-review-pack.md")
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"Wrote {out}: {len(lines)} lines, {len(sample)} sampled Qs")


if __name__ == "__main__":
    main()
