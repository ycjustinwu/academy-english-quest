# Improvement Plan — v3.1–v4.0: Primary 5 Multi-Format Exam Engine, Bright White Gear/Pets & Anti-Spoiler Audio

- **最後更新：** 2026-12-27 HKT (UTC+8)
- **依據：** [human.md](human.md)（Johannes Playtest Session #2 反饋與 HK Primary 5 16 類題型藍圖）
- **版本承接：** 本計劃取代已上線嘅 Phase 1.2 計劃（`d6de9cb`，舊版完整保留於 git 歷史），並直接建基於現有 `v3.0 Full Campaign`（`634af8d`）。

---

## Scope, Non-Goals & Done Criteria

### Scope（分 4 個里程碑 Phase A–D 推進）
1. **Workstream 1（P0）：** 徹底封鎖重組句子等題型嘅英文發音（重組／亂序詞全程 100% 靜音，白名單制 Audio Gate + QA 自動審計）。
2. **Workstream 2（P0）：** 提供 [graphics-prompts-v3-white-gear-pets.md](graphics-prompts-v3-white-gear-pets.md) 予 Gemini (Nano Banana) 生成全部 20 張 **純白背景（`#FFFFFF`）＋明亮工作室打光** 武器與寵物圖，並以 `.gear-pet-art` 白框過渡、同步後升版 `aeq-media-v2`。
3. **Workstream 3（P0–P1）：** 先於 `v3.1` 加入 **防重複抽題引擎（解決好快撞題 — Root Cause #5）**；再擴充 Schema 至 v2.0，實作 **8 個模組化手機友善渲染器**，完整覆蓋全部 **16 類 HK Primary 5 題型**（Section I Usage 10 類 + Section II Reading Comprehension 6 類），連同可摺合閱讀篇章抽屜與離線 SVG 標籤圖。
4. **Workstream 4（P1–P2）：** 建立獨立 `track_p5` 題庫 `packs/v2-track-p5.json`（**300+ 題**、10 關戰役、**15 篇**生活／校園／故事篇章、**10 張**離線 SVG 圖、支援練習模式篩選），並完整保留 `track_a` 與 Joshua 嘅 `track_b`。

### Non-Goals
- **唔加入執行期 LLM 呼叫**，全部題目、篇章、SVG 圖同 `en-GB` MP3 維持靜態離線資產。
- **唔破壞 `aeq_save_v1` 存檔結構**與家長頁 Base64 備份／還原碼。
- **唔刪除或覆寫**現有 `v1-track-a.json`、`v1-track-b.json`、`v1-diagnostic.json`。
- **唔引入外部 CDN 字體／套件／圖片**，保持 100% 離線 PWA。

### Done Criteria（驗收標準）
- `390×844` 手機直向視窗完整操作 **16 / 16 類題型**，無垂直爆版或遮擋作答區，0 console errors。
- **0 次重組句子發音洩漏**：重組句子／亂序詞喺答題前與答題後皆完全隱藏主播放掣、停用 `Slow Echo`、無自動播放、無 Boss 關窗後偷播。
- **防重複驗證：** 連玩 4 場 Stage 1 取得 **40 條完全不重複題目**，且第 1 場錯題（Leitner）於第 2 場冷卻、第 3 場再重練。
- **20 / 20 張武器與寵物白底圖**（Nano Banana 同步後）通過 Pillow 自動驗證：四角 `RGB >= (245, 245, 245)`、平均亮度 `>= 180 / 255`，且 `aeq-media-v2` 強制舊機抓取新圖。
- `scripts/validate_pack.py` 與 `scripts/qa_packs.py` 100% 通過（零 Schema 錯誤、零美式拼字、零答案洩漏、零違規 `allow_pre_audio`）。
- 飛航模式離線正常載入全部新資產與題包。

---

## Root Cause #5 — 為何 Johannes 好快撞返重複題目（`v3.1` 即時修正）

- **實測根因：** `v1-track-a.json` 每關（單一 `level_tier`）只有 **11–18 題**（Stage 1 只有 11 題，Stage 9 只有 9 題，Stage 10 只有 4 題）；舊版 `buildSessionQueue()` 並無任何 `recent_q_ids` 冷卻歷史，且每局強插最多 3 題 Leitner 弱點題（就算啱啱上一局先做完），所以第 2 場即刻撞返超過一半甚至 9/10 舊題。
- **`v3.1` 防重複抽題引擎（`app.js`）：**
  1. **近期冷卻紀錄：** 新增 `profile.recent_q_ids`（上限 45 題）與 `profile.last_battle_q_ids`，兼容舊存檔 `aeq_save_v1`。
  2. **Leitner 1 場冷卻：** Campaign 關卡每場最多抽取 **2 題** 到期錯題，且跳過上一場剛做完嘅題目（`Weakness Forge` 專區則照舊全數提供）。
  3. **6 層未見優先抽樣：** 同關未做＆非近期 → ±1 Tier 未做＆非近期 → ±2 Tier 未做＆非近期 → 全賽道未做＆非近期 → 非近期 → 最耐冇見過（LRU）兜底。
  4. **題型穿插（`interleaveMechanics`）：** Turns 1–8 自動避免連續兩題同一種題型。

---

## Workstream 1 — 徹底杜絕重組句子音訊劇透（Anti-Spoiler Audio Gate · P0）

### 問題根因
- `scripts/generate_audio.py:55` 將 `grammar_fix_order` 嘅完整正解句子錄成 MP3。
- `app.js:2087-2089` 依然顯示 `"Hint en-GB"`、`app.js:2564-2566` 答完切去 `"Hear en-GB"`、`app.js:2588` 啟用 `item-echo`、`app.js:3181-3185` 同 `app.js:3201-3208` 點擊即播完整答案句子。

### 實作方案（改用白名單 Allowlist · 全程完全靜音）
- **修改檔案：** `app.js`（`renderTurn`、`updateItemButtons`、`resolveTurn`、`btn-play-audio` listener、`item-echo` listener、`btn-enter-boss` listener）、`index.html`（`#echo-hint-txt`）、`scripts/qa_packs.py`。
- **白名單常數與共用 Helper：**
  ```js
  const AUDIO_ALLOWED_MECHANICS = new Set(["mcq_audio_context", "tile_cloze_spell"]);

  function isAudioAllowedForQuestion(q) {
    if (!q || !q.audio_en_gb) return false;
    if (q.allow_pre_audio === false) return false;
    return AUDIO_ALLOWED_MECHANICS.has(q.mechanic) || q.allow_pre_audio === true;
  }
  ```
- **具體封鎖位置：**
  1. **全程靜音（答題前＋答題後皆封鎖）：** 若 `!isAudioAllowedForQuestion(q)`，隱藏 `#btn-play-audio`（`display: none`）、停用 `#item-echo` 並改副標為 `"Disabled here"`、移除 `resolveTurn` 嘅 `"Hear en-GB"` 切換、喺 `btn-play-audio` / `item-echo` click handler 加 hard guard，並阻止 `renderTurn` 自動播放與 `btn-enter-boss` 關窗後偷播。
  2. **保留兼容：** `v1-track-a.json`、`v1-track-b.json`、`v1-diagnostic.json` 嘅 `grammar_fix_order` 喺毋須重錄音檔嘅情況下即時完全靜音。
- **QA 自動審計（`scripts/qa_packs.py`）：**
  - 新增強制檢查：任何非聽力題型（`grammar_fix_order`、`usage_*`、`rc_*`）若出現 `allow_pre_audio: true`，即時報錯 `FAIL`。

---

## Workstream 2 — 武器與寵物全面升級為「明亮純白背景」（White Studio Assets & Pedestal UI · P0）

### 為何只改 CSS 無效？
實測全部 20 張 `gear-*.webp` 與 `pet-*.webp` 均為 `1408×1408` **不透明 RGB WebP（無 Alpha 通道）**，四角為近黑 `RGB(0..7, 1..12, 9..29)`、平均亮度僅 `16.6–38.9 / 255`。現有 `styles.css:170-173` `.spotlight-art` 的藍光漸層完全被黑像素遮擋，CSS 無法憑空「變白」背景。

### 完整資產清單（共 20 張 — 已備妥 [graphics-prompts-v3-white-gear-pets.md](graphics-prompts-v3-white-gear-pets.md)）

| 類別 | 現役 `v3.0`（13 張，優先必做） | Season 2 預備（7 張，同步重繪） |
|------|--------------------------------|---------------------------------|
| **武器／裝備 `gear-*.webp`** | `gear-blade`, `gear-shield`, `gear-lantern`, `gear-amulet`, `gear-circlet`, `gear-cloak` | `gear-bow`, `gear-daggers`, `gear-spear`, `gear-gauntlet`, `gear-boots`, `gear-ring` |
| **寵物 `pet-*.webp`** | `pet-drakelet`, `pet-kestrel`, `pet-finch`, `pet-tortoise`, `pet-fox`, `pet-spark`, `pet-lynx` | `pet-wolf` |

### 雙層修正方案
1. **Asset 層（Nano Banana 純白工作室底色生成＋壓縮）：**
   - 家長將 [graphics-prompts-v3-white-gear-pets.md](graphics-prompts-v3-white-gear-pets.md) 內嘅 Prompt 貼入 **Gemini (Nano Banana)** 生成純白 `#FFFFFF` 無縫工作室背景＋明亮日光打光新圖，並存入 Google Drive **`RPG english/`**。
   - 同步入 repo 後統一壓縮至 **`512×512` `.webp`**（手機清晰度綽綽有餘，同時減細約 60% 離線體積），並以 Pillow 自動驗證：四角平均 `RGB >= (245, 245, 245)`、整圖平均亮度 `>= 180 / 255`。
2. **UI／CSS 層（`styles.css`、`index.html`、`app.js`）：**
   - `v3.1` 先加入過渡性白框類別 `.gear-pet-art`（`background: #ffffff; filter: brightness(1.38) ...`），待白底 WebP 同步完成後將 `filter` 改為 `none` 並加上 `object-fit: contain`。
   - 喺以下 **全部 6 個武器／寵物渲染位置** 以 `.gear-pet-art` 取代 `.spotlight-art`：
     1. 紙娃娃裝備格 `.equip-slot`（已裝備時內層白底圖卡＋外框保留 Magic 青／Rare 金／Legendary 熔岩橙發光邊框）
     2. 鐵匠舖裝備與寵物清單列 `.forge-item-row img`
     3. 紙娃娃底部寵物掣 `.paperdoll-pet-btn img`
     4. 主頁主角旁寵物徽章 `.home-pet-badge`
     5. 戰鬥舞台寵物出場位 `.battle-pet-slot`
     6. 結算下件解鎖預覽 `#next-unlock-img` 與教學 Modal 內裝備圖示（`index.html:505`）
3. **Service Worker 強制更新快取（`sw.js` — 關鍵防呆）：**
   - 由於 `sw.js:182` 會跳過 `MEDIA_CACHE` 中已存在嘅舊 URL，**只改圖檔唔升快取名會令舊手機永遠睇到舊黑圖！**
   - 必須同步將 `SHELL_CACHE` 升至 `aeq-shell-v3.1`，並將 `MEDIA_CACHE` 升至 **`aeq-media-v2`**（或於更新清單加入清理舊 `aeq-media-v1` 邏輯）。

---

## Workstream 3 — 16 類 HK Primary 5 題型引擎與 Schema v2.0 設計（Multi-Mechanic Engine · P1）

### Schema v2.0 擴充（`schema/pack.schema.json`、`scripts/validate_pack.py`、`scripts/qa_packs.py`）
**100% 向下兼容 v1 舊題包**，新增以下可選欄位：
- **Top-level 新增 `passages[]`：** 每篇含 `passage_id`、`title`、`text_type`（`diary` / `notice` / `story` / `email` / `leaflet` / `article` / `dialogue` / `news` / `blog`）、`body`（分段陣列）、`word_count`、`meta`（如發件人、日期、地點）。
- **擴充 `domain`：** 由 `["vocab", "grammar"]` 擴至 `["vocab", "grammar", "usage", "reading"]`。
- **Question 新增可選欄位：**
  - `curriculum_tag`：精準對應 16 類官方標籤（如 `usage_cloze`、`reading_true_false` 等）。
  - `passage_id`：關聯 `passages[]` 篇章。
  - `stimulus`：額外結構化素材（如表單欄位 Notice/Poster、離線 SVG 圖表與標註座標 `pins[]`、多空格完形文段）。
  - `accepted_answers[]`：容許同義／大小寫微調標準答案（用於造句／完整句子回答）。
  - `pairs[]`：配對組 `[{ left, right }]`。
  - `statements[]`：排序步驟或判斷敘述清單。
  - `blanks[]`：多空格題每格選項與正解。
  - `error_segments[]`：改錯題可點選詞塊清單與正解。
  - `punctuation_slots[]`：標點插入槽與選項（`.` / `,` / `?` / `!` / `'` / `"` / 大寫）。
  - `allow_pre_audio`：明確布林值，由 QA 審計把關。

### 8 個模組化渲染器 ⇄ 全部 16 類 HK Primary 5 題型對應表

| 渲染器（Mechanic ID） | 覆蓋課程類別（16/16） | 手機 `390×844` 互動設計 | 答題前聽力 |
|----------------------|-----------------------|--------------------------|------------|
| 1. `mcq_audio_context` / `reading_mcq` | **II.4 Multiple choice**（＋既有詞彙 MCQ） | 4 選 1 大按鈕卡片；閱讀題附 `📖 Read Passage` 抽屜。 | 詞彙允許；**閱讀禁用** |
| 2. `cloze_bank_fill` | **I.1 Cloze**、**I.4 Filling in the blanks**、**II.1 Summary Cloze** | 短文內嵌高亮編號空格 `(1) ___` `(2) ___`（多格或單格）；下方點選 Word Bank 詞塊填入，支援點回取消與 `Clear`。 | **禁用** |
| 3. `error_correction_tap` | **I.2 Error correction** | 句中每個詞塊可點擊；先點選「有錯嘅詞塊」（標紅），再從 3–4 個修正建議／詞塊或短輸入改正（或選 `No mistake` 變體）。 | **禁用** |
| 4. `grammar_fix_order` / `sequence_order` | **I.3 Rearranging sentences**、**I.8 Jumbled words**、**II.3 Sequencing** | **重組／亂序詞：** 點詞塊排句（可含陷阱詞）；**事件排序：** 點選 4 張事件卡編排 `1 → 2 → 3 → 4` 次序。 | **嚴禁** |
| 5. `guided_sentence_write` | **I.5 Sentence writing**、**II.2 Complete sentence answers** | **Hybrid 雙模式：** 預設「詞塊提示建構」降低細芒輸入阻力，旁設可選 **`⌨️ Type it myself`** 自由打字切換掣（用自己打字答啱額外 **`+20% CRIT 暴擊獎勵`**！），對照 `accepted_answers[]` 並做英式標點與句首大寫寬容校驗。 | **禁用** |
| 6. `match_pairs` | **I.6 Matching**、**II.5 Matching** | 左右兩欄清晰大按鈕（3–4 對）；點左邊亮青光、點右邊連線配對，配啱鎖定並即時顯示顏色標記（A/B/C/D），可重選。 | **禁用** |
| 7. `form_fill_extract` / `svg_labelling` | **I.7 Form filling**、**I.10 Labelling** | **填表：** 上方展示模擬學校通告／報名海報卡片，下方表格逐格點選詞庫／填值；**標籤：** 清晰 **白底離線內嵌 SVG 圖表** 帶編號圓點 `(1)–(4)`，點選編號並配對正確英文標籤。 | **禁用** |
| 8. `punctuation_editor` / `true_false_check` | **I.9 Punctuation**、**II.6 True/False** | **標點：** 句子詞間顯示可點選圓槽 `[ · ]`，點槽輪換或彈出大號標點盤（`.` `,` `?` `!` `'` `"` `Aa`）；**True/False：** 大型雙按鈕 `TRUE` / `FALSE`（附篇章抽屜），答後高亮文中證據句。 | **禁用** |

### 可摺合閱讀篇章抽屜（Passage Drawer）
- 所有 Section II 閱讀題共用 `#btn-toggle-passage`（`📖 Read Passage`），點擊喺題目卡上方平滑展開 **高對比米白底深色字紙本卡片**（字體 `15px`、行距 `1.65`、標題／體裁標籤、可收合／鎖定）。
- 同一戰鬥 Wave（Turns 6–10）共用同一篇章，第 1 題自動展開一次讓玩家閱讀，其後可隨時一按重睇。

### RPG 戰鬥節奏、道具、技能與 Leitner 兼容矩陣
- **10 回合 P.5 標準關卡編排：**
  - **Wave 1（Turns 1–5）：** 多樣化 Section I Usage 混合題（每關至少涵蓋 4 種不同題型，唔再連續 5 題一樣）。
  - **Wave 2（Turns 6–10）：** 鎖定 1 篇 HK P.5 閱讀篇章，連續出 4–5 題不同 Section II 題型，第 9–10 題配合 Boss／精英高潮收尾。
- **道具與技能對應：**
  - `50/50 Prism`：MCQ 消 2 錯項；Matching／Form／Cloze 自動鎖定 1 個正確配對／空格；True/False 改為高亮篇章關鍵證據句。
  - `Slow Echo (0.75×)`：**僅喺白名單聽力題啟用**；其餘題型明確 disabled 並顯示提示 `"No audio on this type"`。
  - `Truth Sight`（學者系主動技）：在排序／改錯／標點題標紅 1 個陷阱詞或指出錯詞所在區塊。
  - `Time Warp`（法師職業技）：自動填好第 1 個正確詞塊／配對或標示正確順序首項。
- **Leitner Weakness Forge 兼容：** 當閱讀題答錯進入弱點池，重抽回 Forge 時會自動跟隨 `passage_id` 掛載原篇章，唔會出現「冇文章睇點答」嘅斷裂問題。
- **Parent Vault 數據升級：** 家長頁新增 **16 類題型準確率分項總表**（例如：`Error correction 60%`、`Rearranging 85%`、`True/False 90%`），一眼睇清 Johannes 邊類校內卷型最弱。

---

## Workstream 4 — HK Primary 5 專屬題庫設計（`packs/v2-track-p5.json` · P1–P2）

### 獨立賽道與練習模式
- **新增 Track：** **`track_p5` — Primary 5 Quest（HK P.4B–P.5 Exam Aligned · CEFR A2+–B1）**，可喺 Home／Parent Vault 一鍵切換為 Johannes 默認賽道；原有 `track_a`（A1–B1 基礎）與 `track_b`（Joshua B1–C1）100% 保留。
- **新增 Practice Mode Filter（主頁快速選單）：**
  - `Campaign Mix`（Usage + Reading 綜合闖關）
  - `Section I: Usage Drill`（專攻 10 類運用題）
  - `Section II: Reading Scroll`（專攻篇章閱讀 6 類題）
  - `Weakness Forge`（Leitner 錯題重煉）

### 題庫目標規模與品質管線
- **總量（已按家長反饋大幅擴充至 300+ 題，可連玩 30 場唔撞題！）：** **300+ 題 Primary 5 原創題目**（10 關，每關 30+ 題題池）：
  - **Section I: Usage — 約 180 題**（10 類平均每類 18 題）
  - **Section II: Reading Comprehension — 約 120 題**（共 **15 篇原創 HK P.5 篇章**，每篇 160–240 字，覆蓋 6 類題型）
  - **離線內嵌 SVG 圖表 — 10 張**（用於 `I.10 Labelling`：校園設施平面圖、單車結構、植物部位、海港設施、課室佈置、社區地圖、野餐用具、氣象儀器、回收設施、營地平面圖等，白底清晰向量圖，零外部圖片依賴）。
- **自動化管線：** `scripts/build_track_p5.py` 生成 → `scripts/validate_pack.py`（Schema v2.0）→ `scripts/qa_packs.py`（跨包去重、`en-GB` 英式拼字檢查、零答案洩漏、零違規 `allow_pre_audio`）→ 產出 **`docs/p5-review-pack.md`** 供家長掃描簽核後正式上線。

### 10 關 Primary 5 課程與篇章體裁矩陣

| 關卡 | HK P.4B→P.5 核心文法／運用重點 | Section I 代表題型 | Section II 篇章體裁與主題 |
|------|--------------------------------|--------------------|---------------------------|
| Stage 1 | 時態溫習 & Past Continuous（`while / when`） | Blanks, Error correction, Rearranging | **Diary（日記）：** A Rainy Day at Ocean Park |
| Stage 2 | Present Perfect（`already / yet / just / since / for`） | Cloze, Jumbled words, Form filling | **School Notice / Poster（通告）：** Autumn Charity Carnival |
| Stage 3 | Conditionals Type 0 & 1（`if / unless`） | Rearranging, Sentence writing, Labelling (Plant) | **Short Story（故事）：** The Lantern Across the Harbour |
| Stage 4 | 被動語態入門（Present & Past Passive） | Cloze, Error correction, Matching | **Leaflet（單張）：** Protecting Hong Kong Green Turtles |
| Stage 5 | 關係代名詞（`who / which / where / that`） | Filling in the blanks, Labelling (Map), Punctuation | **Email（電郵）：** Planning a Birthday Surprise |
| Stage 6 | 連詞運用（`although / because of / so...that / either...or`） | Rearranging, Sentence writing, Matching | **Magazine Article（雜誌文章）：** Young Inventors of Tomorrow |
| Stage 7 | 介詞與短語動詞（Prepositions & Phrasal Verbs） | Cloze, Form filling, Labelling (Bicycle) | **Interview / Dialogue（訪問）：** Talking to a Tram Driver |
| Stage 8 | 間接引語與引號標點（Reported Speech & Direct Quotes） | Punctuation, Error correction, Jumbled words | **Newspaper Report（新聞）：** Missing Puppy Found at Kowloon Park |
| Stage 9 | 比較級／最高級與量詞（`fewer/less/too/enough`） | Blanks, Sentence writing, Labelling (Weather) | **Travel Blog（遊記）：** Our Weekend Trip to Cheung Chau |
| Stage 10 | **P.5 綜合模擬卷 Boss 關（Full Exam Gauntlet）** | 全 10 類混合精華 | **Adventure Tale（長篇冒險故事）：** The Secret of the Clocktower |

---

## Phased Delivery Roadmap & Milestones

```mermaid
flowchart LR
  A["v3.1 (Done)<br/>100% Mute Rearrange<br/>+ Anti-Repeat Queue"] --> B["v3.2 (Done)<br/>20 White-Bg WebPs + aeq-media-v2<br/>+ 20 Gear / 8 Pets / 16-Node Tree"]
  B --> C["Phase B / v3.3 (Done)<br/>15 Gemini v4 WebPs (aeq-media-v3)<br/>+ Live Hero Gear Overlays<br/>+ Schema v2.0 + 16/16 Engine"]
  C --> D["Phase C / v3.4 (Done)<br/>track_p5 310 Qs / 15 Passages<br/>+ 10 SVGs + Review Pack"]
  D --> E["Phase D / v3.5 (Done)<br/>Approved + 390x844 E2E 16/16<br/>+ Offline Verified & Live"]
```

| 階段 | 目標版本 | 核心交付 | 狀態／重點 |
|------|----------|----------|------------|
| **Phase A** | `v3.1` | 重組句子全程禁音 + 防重複抽題引擎（45 題冷卻 + Leitner 1 場冷卻）+ 白框過渡 | ✅ 已完成 |
| **Phase A+** | `v3.2` | 同步 Drive **20 張純白底武器／寵物 (`512×512` WebP)** + `aeq-media-v2` + **3 支魔杖、Spellbook、20 件裝備、8 隻寵物（解鎖 Frost Pup）、16 節點 4 分支技能樹** | ✅ 已完成 |
| **Phase B** | `v3.3` | 同步 **15 張 Gemini v4 魔杖／神裝／法術圖示 WebP（`aeq-media-v3`）** + **零補圖 Hero 動態裝備光環／浮空徽章疊層** + Schema v2.0、Validator/QA 升級、`mechanics-v2.js` 10 個渲染器、可摺合篇章抽屜、P.5 Focus 篩選、Parent Vault 16 類準確率 | ✅ 已完成 |
| **Phase C** | `v3.4` | 模組化 `scripts/p5_data/` → `packs/v2-track-p5.json`（**310 題 = 190 Usage + 120 Reading、15 篇篇章、10 張白底 SVG、16/16 類別、10/10 關卡**）+ `docs/p5-review-pack.md` + 關卡難度分層抽題＋篇章連續分組 | ✅ 已完成並由 Justin Wu 簽核 `approved` |
| **Phase D** | `v3.5` | 修正 `cloze_bank_fill` 題幹重複及紙娃娃浮空裝備徽章 CSS 覆蓋、實機 `390×844` Playwright E2E（全部 16/16 類＋8 張截圖核查）＋飛航離線測試（`aeq-shell-v3.5` / `aeq-media-v3`）＋推送至 GitHub Pages | ✅ 已完成上線，可進行 **Johannes Playtest #3** |

---

## 已拍板決定（Confirmed Decisions — 2026-12-27）

1. **重組句子全程完全禁音：** 提交前與提交後皆禁止英文發音；擴展至全部 P.5 非聽力題型（`310/310` 靜音，實機 16/16 雙向確認）。
2. **35 張 Gemini Nano Banana 新圖全部同步上線：** 20 張 v3 白底裝備／寵物＋15 張 v4 魔杖／神裝／法術圖示 WebP（`MEDIA_CACHE = aeq-media-v3`、`SHELL_CACHE = aeq-shell-v3.5`）。
3. **Hero 上裝即時外觀變化（零額外角色大圖）：** CSS/DOM 疊層實作（`gear-aura-fire/ice/arcane/mythic`、浮空武器與副手徽章、頭飾冠冕徽章、換裝閃光），已修正紙娃娃圖片尺寸 scoping 並截圖確認。
4. **`v2-track-p5.json` 已簽核 `approved`（Justin Wu）並部署至 GitHub Pages：** 舊手機開 app 後請喺 Parent Vault 撳 **Force App Update**（或聯網下拉重整一次）即刻載入 `v3.5`。

