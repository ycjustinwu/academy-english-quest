# Human Playtest Notes & Product Guardrails — Academy English Quest

- **最後更新：** 2026-12-30 HKT (UTC+8)
- **受測版本：** `v3.0 Full Campaign`（`634af8d`）→ `v3.5–v3.6 Multi-Hero & P.5 310 Qs`（commit `d272c31`）
- **主要玩家與學習者設定：** **Johannes（~9–10 歲，目標對齊香港小學 Primary 5 程度；參考 P.4B 教材過渡至 P.5）**；同時完整保留哥哥 **Joshua（~12 歲，Track B Vanguard）** 嘅既有進度與難度分流。
- **過往測試記錄：** [feedback.md](feedback.md)（Session #1，2026-12-20，Phase 1 Prototype）

---

## Playtest Session #2 — 原話記錄（Verbatim Raw Input）

> 「啱啱 johannes 玩左一輪，題目太單調
> 可能配合返佢的程度好d，primary 5
>
> 武器，pet 都係太黑，背景白色好d
> 重組句子唔應該可以聽，否則太易
>
> 問題類別為
> Section I: Usage
>  English P.4 Workbook -Cloze
>  Paper I Reading and Writing 4B -Error correction
> Grammar 4B -Rearranging sentences
>  -Filling in the blanks
>  Worksheets 1-6 -Sentence writing
>  -Matching
>  -Form filling
>  -Jumbled words
>  -Punctuation
>  -Labelling
>  Section II: Reading Comprehension
>  -Summary Cloze
>  -Complete sentence answers
>  -Sequencing
>  -Multiple choice
>  -Matching
>  -True/False」

---

## 4 大核心痛點與現有程式碼／資產根因診斷

| # | 玩家／家長痛點 | 嚴重度 | 現有程式碼與資產實測根因 |
|---|----------------|--------|--------------------------|
| 1 | **題目太單調** | 極高 | 現時三個主戰役題包只得 **3 種題型**同 **2 個領域（`vocab`、`grammar`）**：`v1-track-a.json`（120 題）與 `v1-track-b.json`（120 題）同樣係 `mcq_audio_context` 48 題（40%）、`tile_cloze_spell` 32 題（26.7%）、`grammar_fix_order` 40 題（33.3%）；`v1-diagnostic.json`（20 題）係 8 / 6 / 6。完全欠缺閱讀理解篇章、完形填空（Cloze）、改錯（Error correction）、配對（Matching）、填表（Form filling）、標點（Punctuation）、看圖標籤（Labelling）、排序（Sequencing）同 True/False 判斷題。 |
| 2 | **難度未精準貼合 Primary 5** | 高 | `v1-track-a.json` 有 36 題屬於 A1 基礎（如 `bright`、`bridge`、`garden`、`a vs an`），對 P.5 偏淺（近似 P.2–P.3）；`v1-track-b.json` 則跳至 B2（56 題）同 C1（24 題，如 `bureaucracy`、`ephemeral`、`inversion`），屬中學／DSE 程度。中間缺少真正貼近 **香港小學 Primary 5（由 P.4B 教材銜接 P.5，CEFR A2+–B1）** 嘅校內卷語境與文法深度。 |
| 3 | **武器與 Pet 太黑，欠缺白色明亮背景** | 高 | 實測磁碟上全部 **12 張 `assets/img/gear-*.webp`**（6 件現役＋6 件 Season 2）及 **8 張 `assets/img/pet-*.webp`**（7 隻現役＋1 隻 Season 2）全數為 `1408×1408` **不透明 RGB WebP（無透明通道）**：四角底色近乎全黑 `RGB(0..7, 1..12, 9..29)`，全圖平均亮度僅 `16.6–38.9 / 255`（最暗如 `gear-blade.webp` 16.6、`gear-daggers.webp` 16.9、`pet-finch.webp` 17.7、`pet-fox.webp` 18.2）。`styles.css` 第 170–173 行 `.spotlight-art` 所設嘅藍光漸層完全被不透明黑底遮蔽，`filter: brightness(1.30)` 亦救唔起近黑底色，導致裝備格、鐵匠舖、寵物列同戰鬥寵物圖示變成一團黑塊。 |
| 4 | **重組句子可以播音，答題太易** | 極高（遊戲漏洞） | `scripts/generate_audio.py` 第 55 行將 `grammar_fix_order` 嘅**完整正解句子**錄成 MP3（`v1-diagnostic` 6 條、`v1-track-a` 40 條、`v1-track-b` 40 條、`v1-sample-10` 3 條）。雖然 `app.js:2097` 同 `app.js:3249` 跳過咗自動播放，但 `app.js:2087-2089` 依然顯示 **`"Hint en-GB"`** 掣、`app.js:2588` 同 `app.js:3201-3208` 依然啟用 **`"Slow Echo (0.75×)"`** 道具，一撳即直接讀出成句已經排好嘅正確答案！ |

---

## 目標課程範圍與 16 類題型清單（HK Primary 5 — Paper I Reading & Writing）

**參考教材來源：** *English P.4 Workbook*、*Paper I Reading and Writing 4B*、*Grammar 4B*、*Worksheets 1–6* → 題目難度校準至 **Primary 5（CEFR A2+–B1，en-GB 英式拼字與用法）**。

### Section I: Usage（10 類）

| 編號 | 題型類別 | 參考教材對應 | 關鍵規則／備註 |
|------|----------|--------------|----------------|
| I.1 | **Cloze** | English P.4 Workbook | 連貫短文多空格完形填空（選詞或詞庫填入）。 |
| I.2 | **Error correction** | Paper I Reading and Writing 4B | 搵出句子錯字／文法錯誤並修正；提交前禁用整句語音。 |
| I.3 | **Rearranging sentences** | Grammar 4B | **嚴禁提交前任何語音提示**（包括主播放掣與 Slow Echo），防止聽聲照排。 |
| I.4 | **Filling in the blanks** | Grammar 4B / Worksheets | 單句或短對話填充（動詞時態、介詞、代名詞、連詞、量詞等）。 |
| I.5 | **Sentence writing** | Worksheets 1–6 | 根據提示詞／情境寫出完整句子（手機支援詞塊建構＋可選鍵盤輸入）。 |
| I.6 | **Matching** | Worksheets 1–6 | 詞義配對、前後半句配對或問答配對。 |
| I.7 | **Form filling** | Worksheets 1–6 | 閱讀通告／海報／便條後填寫表格資料（日期、時間、地點、費用等）。 |
| I.8 | **Jumbled words** | Worksheets 1–6 | 亂序詞彙／詞組重組成正確句子；**嚴禁提交前任何語音提示**。 |
| I.9 | **Punctuation** | Worksheets 1–6 | 補上大寫、句號、問號、感嘆號、逗號、引號、撇號等；提交前禁用整句語音。 |
| I.10 | **Labelling** | Worksheets 1–6 | 睇圖標註物件／部位／地圖位置（採用離線白底清晰 SVG 圖表）。 |

### Section II: Reading Comprehension（6 類）

| 編號 | 題型類別 | 關鍵規則／備註 |
|------|----------|----------------|
| II.1 | **Summary Cloze** | 根據已讀篇章撮要，填入適當詞彙完成摘要空格。 |
| II.2 | **Complete sentence answers** | 根據篇章以完整句子回答問題（手機支援引導詞塊＋可選鍵盤輸入）。 |
| II.3 | **Sequencing** | 將篇章事件／步驟按正確時間先後排序（`1 → 2 → 3 → 4`）。 |
| II.4 | **Multiple choice** | 閱讀細節、主旨、推論、詞義理解 4 選 1。 |
| II.5 | **Matching** | 人物與意見／段落大意／標題／代名詞指代配對。 |
| II.6 | **True/False** | 判斷句子與篇章內容係咪相符（可按需要顯示簡單證據句回饋）。 |

---

## Human Non-Negotiable Guardrails（日後改版必須遵守的硬規則）

1. **視覺規則（White Background Gear & Pets）：**
   - 所有武器／裝備（`assets/img/gear-*.webp`）與寵物（`assets/img/pet-*.webp`）必須使用 **純白／亮白底色（`#FFFFFF`）＋明亮主體打光**，禁止不透明黑底方塊。
   - UI 呈現框（裝備格、鐵匠舖、紙娃娃寵物掣、主頁寵物徽章、戰鬥寵物位、下件解鎖卡）必須配合白底卡片容器，唔再只靠 CSS `brightness` 死推黑圖。
2. **防劇透聽力規則（Anti-Spoiler Audio Gate）：**
   - **重組句子（Rearranging sentences）** 與 **亂序詞（Jumbled words）**：**全程 100% 禁用聽英文發音**（答題前＋答題後皆隱藏主播放掣、停用 `Slow Echo 0.75×` 道具、禁止自動播放與 Boss 關窗後播放）。
   - **改錯（Error correction）**、**標點（Punctuation）** 以及所有 **Section II 閱讀理解題**：提交答案前嚴禁任何播放語音途徑；聽力功能一律改用 **白名單制（Allowlist）**，只有純聽力詞彙／拼字題先預設允許播放。
3. **程度與語境規則（Primary 5 · `en-GB`）：**
   - 以香港小學 **Primary 5（P.4B 銜接 P.5）** 為目標，嚴守英式拼字與用法（`colour`, `favourite`, `maths`, `lift`, `pavement`, `programme`, `practise` 動詞等）。
   - 內容混合校園、生活、通告、日記、故事、新聞等貼地篇章，同時保留奇幻 RPG 戰鬥外殼同雙向打擊爽感，唔會變成枯燥紙本練習。
4. **手機操作友善規則（`390×844` Thumb-Friendly）：**
   - `Sentence writing` 同 `Complete sentence answers` 優先提供 **詞塊建構＋可選鍵盤輸入**（鼓勵拼寫但唔強迫細芒死打長文）。
   - 閱讀理解篇章放喺高對比米白／白色可摺合抽屜（`📖 Read Passage`），同一篇章連貫支援 3–5 題，方便反覆對照而唔遮擋作答掣。
5. **零破壞相容原則：**
   - 維持 **100% 離線 PWA**、**零執行期 LLM 呼叫**、向下兼容 `aeq_save_v1` 存檔與 Base64 備份碼。
   - **完整保留 Track A（A1–B1 基礎）與 Track B（Joshua B1–C1 進階）**，新設獨立 `track_p5` 供 Johannes 使用。
6. **閱讀字體與護眼規則（Playtest #3 新增）：**
   - 閱讀理解篇章（Comprehension Passage）正文預設必須 **`>= 16.5px`、行距 `>= 1.7`**，並提供一鍵字體級數切換（`A / A+ / A++`）與全螢幕米白紙張閱讀視圖。
   - 所有作答選項、表格、配對卡、線索框與解釋文字至少維持 **`13.5–16.5px`**，避免細芒或長時間閱讀造成眼睛疲勞。

---

## Playtest #2 後續確認（2026-12-27 已拍板）

1. **重組句子完全靜音：** 提交前與提交後皆禁用英文發音（無 `Hint en-GB`、無 `Hear en-GB`、無 `Slow Echo`）。
2. **20 張純白底武器與寵物：** 改由家長以 [graphics-prompts-v3-white-gear-pets.md](graphics-prompts-v3-white-gear-pets.md) 透過 **Gemini (Nano Banana)** 生成並存入 Google Drive `RPG english/`，完成後再由 repo 同步、壓縮成 `512×512` WebP 並升級 `aeq-media-v2`。
3. **防重複與擴充題庫容量（新增痛點 #5）：** Johannes 反映好快又撞返相同題目；已診斷根因為單關題池只得 11–14 題、欠缺 `recent_q_ids` 冷卻機制、且 Leitner 弱點池會連續每局強插 3 題。已拍板先於 `v3.1` 實作 **防重複抽題引擎**（45 題冷卻 + Leitner 1 場冷卻最多 2 題 + 題型穿插），並將 **Primary 5 目標題庫由 180 題大幅擴充至 300+ 題**！
4. **魔法元素、魔杖、更多裝備與極難 Mythic 神裝（2026-12-27 補充）：** Johannes 希望加入更多魔法元素（**魔杖 Wands、元素法術 Spells**），並大幅增加裝備與技能選擇，當中要包含**極難解鎖、高門檻嘅 Mythic 傳說神裝／終極技能**，作為長期學習英文嘅強大動力！

---

## Playtest Session #3（2026-12-30）— 原話記錄與新需求診斷

### 原話記錄（Verbatim Raw Input）

> 「Johannes feedback that the 字體太細，esp for Comprehension passage, write plan md to fix
> Primary 5 scope 我覺得可以加新vocab ，常用字俾佢學, u can add more in primary 5/6 Level (he learn more advanced), also sentence Structure and part of speech (his weakness)
> For example
> Current his Level - High Frequency Words – P.4 (Christmas / New Year)
> improve strive
> punctual immediately
> practise result
> alarm impressive
> continue consider
> support responsible
> development revision
> however snore
> exercise resolution
> attention regular」

### 新增 3 大核心根因診斷（Root Causes #6–#8）

| # | 玩家／家長痛點 | 嚴重度 | 現有程式碼與題庫實測根因 |
|---|----------------|--------|--------------------------|
| 6 | **字體太細，尤其 Comprehension passage** | 極高 | `styles.css:2702` `.passage-paper-body` 只有 **`13.5px`**（行距 `1.58`），且外框 `.passage-paper`（`styles.css:2677`）被 `max-height: 205px` 壓扁，閱讀長文非常吃力；同時 `.match-card`（`12px`）、`.label-clues-box`（`11.5px`）、`.form-card-line`（`12px`）、`.seq-card`（`13px`）、`.feedback-expl`（`13px`）皆偏細；電腦網站 `.app-shell`（`styles.css:60`）亦鎖死 `max-width: 480px`。 |
| 7 | **P.5 / P.6 高頻常用生字庫不足** | 高 | 實測家長提供嘅 **20 個現時校內基準字**中，有 **9 個完全未出現**於 `packs/v2-track-p5.json`（`strive`, `punctual`, `continue`, `consider`, `responsible`, `development`, `snore`, `resolution`, `attention`）；其餘 11 個（`improve`, `immediately`, `practise`, `result`, `alarm`, `impressive`, `support`, `revision`, `however`, `exercise`, `regular`）亦只屬零星出現，缺乏專項詞義、搭配與詞族訓練。 |
| 8 | **欠缺詞性（Parts of Speech）與句子結構（Sentence Structure）弱項專訓** | 高 | 現時 16 類未獨立拆出 **POS 詞族變化**（例如 `practise [v.] / practice [n.]`、`develop / development`、`impress / impressive`、`responsible / responsibility`、`immediate / immediately`）及 **中式英語結構修復**（缺 be 動詞、雙連詞、`SVOPT` 語序、殘缺句 Fragment 與間接問句語序），Parent Vault 亦未能獨立追蹤此兩項弱點嘅準確率。 |

