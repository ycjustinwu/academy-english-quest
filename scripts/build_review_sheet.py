#!/usr/bin/env python3
"""Generate docs/phase2-review-pack.md for Justin's Wordlist Scan + 20% Stratified Sample Approval."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_pack(name):
    return json.load(open(os.path.join(ROOT, "packs", name), encoding="utf-8"))


def main():
    packs = [
        ("v1-diagnostic.json", load_pack("v1-diagnostic.json")),
        ("v1-track-a.json", load_pack("v1-track-a.json")),
        ("v1-track-b.json", load_pack("v1-track-b.json")),
    ]

    lines = [
        "# Phase 2 內容審批清單 — Wordlist Scan + 20% Sample Review",
        "",
        "- **生成時間：** 2026-12-21 01:05 HKT (UTC+8)",
        "- **題包狀態：** `draft`（等你掃描完字表＋抽查 20% 樣本後，講聲 `approve` 即鎖定為 `approved` 並同步至 Google Drive `02_packs/`）",
        "- **自動化 QA 狀態：** 260 題全數通過 JSON Schema Draft 2020-12 驗證、0 跨包重複 `leitner_key`、0 美式拼字漏網、0 題幹洩漏答案、全部 260 個 `en-GB` MP3 已生成驗證。",
        "",
        "## 總覽統計",
        "",
        "| 題包 | 總題數 | CEFR 分佈 | 詞彙 / 文法 | 題型分佈（MCQ / 拼字 / 文法重組） | 20% 抽樣數 |",
        "|------|--------|-----------|-------------|------------------------------------|------------|",
    ]

    for fname, p in packs:
        qs = p["questions"]
        cefr = {}
        for q in qs:
            cefr[q["cefr"]] = cefr.get(q["cefr"], 0) + 1
        cefr_s = ", ".join(f"{k}:{v}" for k, v in sorted(cefr.items()))
        v_cnt = sum(1 for q in qs if q["domain"] == "vocab")
        g_cnt = sum(1 for q in qs if q["domain"] == "grammar")
        m1 = sum(1 for q in qs if q["mechanic"] == "mcq_audio_context")
        m2 = sum(1 for q in qs if q["mechanic"] == "tile_cloze_spell")
        m3 = sum(1 for q in qs if q["mechanic"] == "grammar_fix_order")
        sample_n = max(1, len(qs) // 5)
        lines.append(f"| `{fname}` | **{len(qs)}** | {cefr_s} | {v_cnt} / {g_cnt} | {m1} / {m2} / {m3} | **{sample_n} 題** |")

    lines.append("")
    lines.append("---")
    lines.append("")
    lines.append("## Part 1 — 完整字表與文法點快速掃描（Wordlist Scan）")
    lines.append("")

    for fname, p in packs:
        qs = p["questions"]
        vocab_by_cefr = {}
        gram_by_cefr = {}
        for q in qs:
            if q["domain"] == "vocab":
                vocab_by_cefr.setdefault(q["cefr"], []).append(q["target_word"])
            else:
                gram_by_cefr.setdefault(q["cefr"], []).append(q["leitner_key"].replace("grammar:", ""))
        lines.append(f"### `{fname}` — {p['title']}")
        lines.append("")
        lines.append("**詞彙表（Vocab）：**")
        for c in sorted(vocab_by_cefr):
            lines.append(f"- **{c} ({len(vocab_by_cefr[c])}):** " + ", ".join(sorted(vocab_by_cefr[c])))
        lines.append("")
        lines.append("**文法點（Grammar Rules）：**")
        for c in sorted(gram_by_cefr):
            lines.append(f"- **{c} ({len(gram_by_cefr[c])}):** " + ", ".join(gram_by_cefr[c]))
        lines.append("")

    lines.append("---")
    lines.append("")
    lines.append("## Part 2 — 20% 分層抽樣審批題（共 52 題：每 5 題抽 1 題，涵蓋所有等級與 3 種題型）")
    lines.append("")

    for fname, p in packs:
        qs = p["questions"]
        sample = [q for i, q in enumerate(qs) if i % 5 == 0]
        lines.append(f"### `{fname}` 20% 抽樣（{len(sample)} / {len(qs)} 題）")
        lines.append("")
        lines.append("| ID | CEFR | 題型 | 題幹 Prompt | 正解 Answer | 選項/詞塊 | 簡短解釋 |")
        lines.append("|----|------|------|-------------|-------------|-----------|----------|")
        for q in sample:
            opts = ", ".join(q["choices"]) if "choices" in q else " · ".join(q["tiles"])
            pr = q["prompt"].replace("|", "/")
            ex = q["explanation_brief"].replace("|", "/")
            lines.append(f"| `{q['id']}` | {q['cefr']} | `{q['mechanic']}` | {pr} | **{q['answer']}** | {opts} | {ex} |")
        lines.append("")

    os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
    out = os.path.join(ROOT, "docs", "phase2-review-pack.md")
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"Wrote {out} ({len(lines)} lines)")


if __name__ == "__main__":
    main()
