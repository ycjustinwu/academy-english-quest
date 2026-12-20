# Update Plan — Phase 1.2: Brightness, Clarity, Big Visuals & Two-Way Combat Juice

- **最後更新：** 2026-12-20 18:43 HKT (UTC+8)
- **依據：** [feedback.md](feedback.md)（Johannes 首次實機試玩 5 項反饋）＋ 小朋友視角 RPG 留存動力設計
- **目標版本：** Phase 1.2（部署至現有 GitHub Pages，SW cache 升版至 `aeq-core-v1.2`）

---

## Scope & Non-Goals

- **Scope（今次 Phase 1.2 更新包含）：**
  1. 提亮 Home 及 Battle 初始畫面亮度與層次。
  2. 全面放大手機端關鍵圖示、頭像、徽章、HP 水晶與道具卡。
  3. 補齊所有選擇區與操作掣嘅清晰指引 + 首次遊玩 1 頁式 Mentor 快速教學（重用已有 `npc-mentor.webp` / `ui-tutorial-banner.webp` 資產）。
  4. 重構戰鬥上半部為 **Hero（＋寵物）vs Big Monster 對戰舞台**（怪物由 `86px` 放大至 `128–142px`）。
  5. 加入爽快嘅 **雙向戰鬥動畫**：答啱＝主角衝刺出招＋光束/斬擊打飛怪獸＋浮動傷害字；答錯＝怪獸發紅衝擊主角＋畫面紅邊閃爍震動＋主角損血跳字。
  6. **補上小朋友「會想自己開嚟再玩」嘅核心 RPG 閉環（全部重用已有 `v1_core` 美術資產，零新圖成本）：**
     - **3 連擊儲氣必殺槽（Overcharge 0/3 → 3/3）**
     - **手動撳爆寶箱（Tap-to-Open Chest）＋「差少少就解鎖」進度鉤子**
     - **迷你軍械庫＆寵物系統（Armory & Companion）**：令 Star Shards 真係有得使，裝備同寵物有實際微增益兼會出場幫手打怪
     - **每日 3 個微任務（Daily Mini-Quests）**：自然引導玩普通關＋打 Weakness Forge
     - **防棄坑友善機制**：唔白打（保留全部已賺 XP／星晶幣）
- **Non-Goals（留待 Phase 2 / 3，唔拖慢今次更新）：**
  - 唔改動 `packs/v1-sample-10.json` 題目內容或 `schema/pack.schema.json`。
  - 唔進入 Phase 2（280 題量產）或 Phase 3 完整大系統（世界地圖多關卡、20 題診斷分流、7 日寵物路線圖、全獎盃牆）。
  - 唔加外部 CDN 字體／套件，維持 100% 離線 PWA。
- **Done Criteria（驗收標準）：**
  - 喺 `390×844` 手機直向視窗無垂直爆版或遮擋作答區，0 console errors。
  - Johannes 唔靠大人解釋，自己望一眼就知點揀 Hero／House、點作答、點用道具、點買裝／帶寵物。
  - 答啱同答錯分別觸發清晰可見嘅「主角打怪」與「怪獸反擊打中主角」動畫（每回合動畫 ≤ 0.7 秒，唔拖慢節奏）。
  - 玩完 1 局賺到嘅 Star Shards 即刻夠（或差 1 局就夠）解鎖第一隻寵物／裝備，並能裝備喺下一局實戰見到效果。
  - Service Worker 升級至 `aeq-core-v1.2` 後，離線飛航模式正常載入全部更新檔案。

---

## 5 大改動方案（對應每項反饋）

### 1. 提亮初始畫面與整體視覺層次（解決「起初畫面太暗」）
- **修改檔案：** `styles.css`
- **具體改動：**
  - `.backdrop video, .backdrop img` 加入 `filter: brightness(1.22) saturate(1.18) contrast(1.04)`，令奇幻浮空學院同戰鬥場景明亮有生氣。
  - 減輕 `.backdrop::after` 黑幕透明度：Home 改為 `rgba(10,18,38,0.34)`（頂）→ `rgba(10,18,38,0.12)`（中）→ `rgba(8,14,32,0.58)`（底）；Battle 頂部舞台區保持通透（`0.18`），只喺下半部題目卡位置加深保文字對比度。
  - 提亮卡片底色與邊框發光：`--bg-panel: rgba(18, 30, 62, 0.76)`、`--bg-panel-strong: rgba(15, 25, 52, 0.90)`，加柔和青金頂光，唔再一團黑。

### 2. 全面放大圖示與觸控目標（解決「圖示要大D」）
- **修改檔案：** `styles.css`, `index.html`
- **前後尺寸對照：**

| UI 元素 | 現有尺寸 | Phase 1.2 目標尺寸 |
|---------|----------|--------------------|
| 頂部 HUD 狀態圖示（Streak / Shards / Offline） | `18×18 px` | `24×24 px` |
| Home 主角頭像框（`.avatar-stage`） | `86×86 px` | `96×96 px` |
| Home Hero 選擇圖示（`.mini-choice img`） | `28×28 px` | `46×46 px`（加圓角發光框） |
| Home House 徽章（`.house-btn img`） | `32×32 px` | `48×48 px`（改清晰 4 格大徽章卡） |
| 戰鬥玩家 HP 水晶（`.hp-crystal`） | `22×22 px` | `28×28 px` |
| 戰鬥 Combo 火焰圖示 | `16×16 px` | `24×24 px` |
| 播放英式語音掣圖示（`.audio-btn img`） | `24×24 px` | `32×32 px`（更醒目大膠囊按鈕） |
| 戰鬥道具圖示（Prism / Echo / Elixir） | `24×24 px` | `36×36 px`（改上圖下文清晰卡片） |
| 題型模式圖示（`.q-mechanic-label img`） | `20×20 px` | `28×28 px` |

### 3. 補齊清晰指引與首次遊玩教學（解決「揀果D野冇 instruction，唔知做緊咩」）
- **修改檔案：** `index.html`, `styles.css`, `app.js`, `sw.js`
- **具體改動：**
  - **Home 頁加上 3 步明確小標題：**
    - `1. NAME YOUR HERO`（輸入框加 placeholder `"Tap to type your name"`）
    - `2. PICK YOUR HERO`（Astral Ranger 加副標 `"Fast Bow"`、Rune Forger 加副標 `"Heavy Blade"`）
    - `3. PICK YOUR ACADEMY HOUSE`（Tempest / Ember / Aegis / Cipher 底部加一句動態提示，例如 `"Tempest Spire — Storm Mages"`，點邊個就即時顯示該院介紹）
  - **首次遊玩 1 頁式 Mentor 快速教學 Modal（`aeq_tutorial_seen_v1`）：**
    - 重用現有 `v1_core` 資產 `assets/img/ui-tutorial-banner.webp` 與 `assets/img/npc-mentor.webp`（同步加入 `sw.js` `PHASE1_ESSENTIAL_URLS`）。
    - 用 3 句超短大字 + 圖示說明：
      1. **Listen & Answer** — Tap Play to hear British English, then pick or build the answer.
      2. **Hit = Attack Monster!** — Right answers strike the monster & build Combos.
      3. **Miss = Monster Hits You!** — Wrong answers cost 1 HP, and the word goes to Weakness Forge.
    - 底部大掣 **`Got It — Let's Battle!`**，並喺 Home 右上角加一個 `?` 按鈕隨時重開。
  - **戰鬥內明確任務提示條 + 道具白話副標：**
    - 每題上方以高對比膠囊明確講要做咩：
      - MCQ：`🎧 LISTEN & PICK 1 ANSWER`
      - Tile Spell：`🧩 TAP TILES TO SPELL THE WORD`
      - Grammar Order：`⚡ TAP WORDS IN ORDER TO FIX`
    - 3 個道具掣加上 2–3 字直白說明：`50/50 Prism · Cut 2 wrong`、`0.75× Echo · Slower voice`、`+1 HP Elixir · Heal 1 HP`。

### 4. 放大怪物並升級為「主角 vs 怪獸」對戰舞台（解決「怪物圖示太細」）
- **修改檔案：** `index.html`, `styles.css`, `app.js`
- **具體改動：**
  - 將原本扁平橫條 `.enemy-stage` 重構為 **Arena Duel Stage**（約 `168–180px` 高，背景透出 `bg-battle.webp` / `bg-library.webp` / `bg-boss.webp`）：
    - **左方 — 玩家主角（Hero Fighter）：** `76×76 px` 圓形頭像（沿用所選 `avatar-ranger.webp` 或 `avatar-knight.webp` + `frame-bronze.webp`）＋「YOU」標籤＋個人受擊特效層＋浮動 `-1 HP` 跳字。
    - **中央 — 動態攻擊彈道軌跡層：** 放飛斬光波／閃電／怪獸衝擊波。
    - **右方／視覺焦點 — 大型怪獸展示區：** 普通怪 **`128×128 px`**、Miniboss / Boss **`142×142 px`**（帶發光底座與微幅呼吸浮動動畫 `enemyFloat`，Boss 帶暗紅氣場），上方顯示怪物名稱、Rank 標籤與加粗雙層血條（主血條 + 延遲消退白色扣血條）。
  - 同步收緊上下多餘空白（padding 與間距微調），確保喺 `390×844` 同較矮嘅 iPhone SE / Android 螢幕上，對戰舞台 + 題目 + 4 個選項/詞塊 + 道具列依然一屏好按、唔會過度捲動。

### 5. 雙向戰鬥動畫：答啱打怪獸、答錯俾怪打中（核心 RPG 爽感）
- **修改檔案：** `styles.css`, `app.js`, `index.html`
- **答啱序列（Hero → Monster，約 600ms）：**
  1. 主角向右**衝刺前撲（`heroLunge`）**，同時發射青金能量光彈/斬波橫跨舞台飛向怪獸（`projectileHeroToEnemy`）。
  2. 命中瞬間喺大型怪獸正上方播放大尺寸 `vfx-slash-cyan.webp`（普通）、`vfx-lightning-strike.webp`（3+ Combo 暴擊）或 `vfx-nova-burst.webp`（Boss 終結）。
  3. 怪獸**閃白＋向後擊退震動（`enemyRecoil`）**，浮現大型金色傷害數字（`-25!` / `-45 CRIT!` / `KO!`），怪獸血條即時平滑扣減（帶白色殘血拖尾）。
- **答錯序列（Monster → Hero，約 600ms）：**
  1. 怪獸亮紅光並向左**猛衝撲擊（`enemyLunge`）**，噴出暗紅衝擊波打向主角（`projectileEnemyToHero`）。
  2. 主角頭像**閃紅＋向後劇烈震動（`heroHurt`）**，主角身上疊加紅色受擊斬光，浮現醒目紅色 **`-1 HP!`** 跳字。
  3. 整個戰鬥畫面觸發短促 **Screen Shake（`arenaShake`，280ms）** 與 **螢幕四邊紅色受擊暈影閃爍（`damageVignette`）**；被扣嗰粒 HP 水晶做一次破碎縮放動畫再變暗。
  4. 若啟動 `+1 HP Elixir`，主角身上播放 `vfx-heal-aura.webp` 綠金回血光環並跳出 `+1 HP!`。
- **節奏保護：** 答案解釋卡（`feedback-box`）延遲 `260ms` 滑入，等玩家先完整睇清「打中／俾打中」一瞬間，同時 `Next Turn →` 即時可按，完全唔卡流暢度。

---

## 小朋友角度：點解會自己想繼續玩？（RPG 留存動力設計）

從 9 歲（Johannes）同 12 歲（Joshua）玩家角度出發，「答啱加分、升 Level」玩 1–2 次就會悶，因為**星晶幣冇得使、打完冇嘢帶走、下一場同上一場一模一樣**。參考 *Pokémon*、*Brawl Stars*、*Hades*、*Minecraft* 等小朋友會自發再開嘅 RPG 心理閉環，拆解出 **6 大留存引擎**（全數直接用返 `assets-manifest.json` 現成 `v1_core` 美術資產，零額外畫圖）：

### A. 今次 Phase 1.2 即時落實（核心多巴胺閉環）

| # | RPG 原素 | 小朋友心態（點解會上癮） | 具體設計（全用現有 `v1_core` 資產） |
|---|----------|--------------------------|------------------------------------|
| 1 | **錢有得使：迷你軍械庫（Armory）** | 「我儲夠 40 粒星晶幣買到把符文劍啦！下場試下幾勁！」（現時 Star Shards 係死數，冇花費出口） | Home 加一個大按鈕 **`Armory & Pets`**（`nav-armory.webp`＋`npc-smith.webp`），開放 4 件真實有用嘅裝備：<br>• **Runic Blade**（`gear-blade.webp`，35 ✦）：普通攻擊變金光斬擊＋額外 +5 傷害字<br>• **Arcane Lantern**（`gear-lantern.webp`，50 ✦）：每場 +1 次 `50/50 Prism` 使用次數<br>• **Aether Shield**（`gear-shield.webp`，65 ✦）：每場首次答錯**自動格擋 1 次傷害**（Shield Block 特效，唔扣 HP！）<br>• **Storm Core Amulet**（`gear-amulet.webp`，80 ✦）：每場額外 +25% Star Shards |
| 2 | **同伴／養寵物出場幫手（Companion Pets）** | 「我想孵化條飛龍仔陪我打怪！」（*Pokémon* 收集＋陪伴感對 9–12 歲殺傷力極高） | 善用已有 `v1_core` 寵物：<br>• 4 隻學院寵物（`pet-kestrel` / `pet-finch` / `pet-tortoise` / `pet-fox`，45 ✦ 或完成 1 場解鎖對應分院寵物蛋）<br>• **Spark Wyvern**（`pet-drakelet.webp`）：**擊敗 Boss（The Void Archivist）免費孵化！**<br>• 裝備後，寵物頭像會**真係企喺戰鬥舞台主角側邊**，每當 3 連擊時會一齊發光衝刺補刀（`+PET ASSIST!`）！ |
| 3 | **3 連擊儲氣必殺槽（Combo Overcharge）** | 「仲差 1 題就滿氣放雷電大招！」（令每一題都有即時小目標，唔係齋數 1/10） | 戰鬥舞台下方放 3 格發光充能格（⚡⚡⚡）：連續答對 3 題即進入 **OVERCHARGE**，主角邊框發電，下一題答啱直接觸發 `vfx-lightning-strike.webp` 全屏雷劈＋雙倍傷害數字＋額外 `+5 ✦`！ |
| 4 | **手動撳爆寶箱（Tap-to-Open Chest）＋「差少少」鉤子** | 「等我親手撳開個箱睇抽到乜！」＋「喂，差 12 粒星晶幣就買到燈籠，玩多一鋪先！」（Near-Miss 效應） | 結算畫面**唔自動開箱**，先顯示震動發光嘅閉合寶箱（滿分或打贏 Boss 出 `ui-chest-legendary.webp` 傳說箱，其餘出 `reward-chest.webp`），要小朋友**親手點一下**先播 `anim-chest-open.mp4`／`anim-chest-legendary.mp4` 爆出獎勵卡片（`ui-card-aura.webp`）！<br>結算底部永遠顯示一條 **「Next Unlock 進度條」**（例：`Only 12 ✦ away from Arcane Lantern!` 或 `Beat Boss to hatch Spark Wyvern!`）。 |
| 5 | **每日 3 項微任務（Daily Mini-Quests）** | 「今日仲差 1 個任務就拎晒 3 個印仔！」（直接拉動 14 日裸測自發開機，順便令仔主動去清錯題） | Home 顯示精簡 3 條每日任務（HKT 00:00 自動刷新，用 `ui-daily-stamp.webp` 蓋印）：<br>1. Finish 1 Trial（`+20 ✦`）<br>2. Land a 3x Combo Overcharge（`+25 ✦`）<br>3. Clear 1 word in Weakness Forge（`+30 ✦` — 把 Leitner 錯題溫習變成「領賞任務」，小朋友自己衝去清！） |
| 6 | **防受挫友善機制（零白打原則）** | 「雖然輸咗，但我都賺到星晶幣買裝，仲有得報仇！」（9 歲最怕打輸歸零即刻棄坑） | 即使 HP 扣到 0 提早撤退，**100% 保留當場已賺 XP 同 Star Shards**，並於結算顯示鼓勵句（例：`So close! You reached Wave 3 — equip Aether Shield to block a hit!`）。 |

### B. 預留至 Phase 2 / 3（配合 280 題正式版解鎖中長期黏性）

| RPG 原素 | 留待 Phase 3 理由 | 使用現有資產 |
|----------|-------------------|--------------|
| **世界地圖節點闖關 + 怪物輪換** | 280 題分章節後，每關不同怪物組合先有探索感 | `map-world.webp`, `node-current/cleared/boss.webp`, `enemy-5`..`enemy-20` |
| **Lv.5 主角覺醒進化 + 稀有頭像框** | 配合多日遊玩 XP 曲線，作為第 4–7 日大目標 | `avatar-weaver.webp`, `avatar-sentinel.webp`, `frame-gold.webp`, `frame-lightning.webp` |
| **7 日登入寵物路線圖 + 成就獎盃牆** | 直接對應 14 日裸測 Day 3 / Day 7 留存關卡 | `pet-spark.webp`（Day 3）, `pet-lynx.webp`（Day 7）, `trophy-*.webp`（7 個獎盃） |
| **怪物圖鑑收集（Bestiary）** | 收集「打贏過邊幾隻怪獸」嘅圖鑑格子（未遇見顯示 `ui-locked-monolith.webp` 剪影） | 全部 `v1_core` 怪物圖 |

---

## 執行步驟與驗證清單

1. **擴充存檔結構（向下兼容 `aeq_save_v1`）：** 在 `profile` 保留原欄位並補上預設值（`owned_gear`, `equipped_gear`, `owned_pets`, `equipped_pet`, `daily_quests`, `boss_defeats`, `tutorial_seen`），確保舊存檔／Base64 備份碼 100% 兼容唔會清零。
2. **更新 `styles.css`：** 提亮背景與卡片、全面放大圖示、重構 Duel Arena（Hero＋寵物 vs 大怪獸＋充能必殺槽）、加入雙向攻擊／受擊／格擋／螢幕震動／紅邊閃爍 keyframes、加入 Armory Drawer 與 Tap-to-Open 寶箱樣式。
3. **更新 `index.html`：** Home 頁加上 3 步選擇小標題＋分院介紹＋Daily 3 微任務條＋Armory & Pets 入口＋`?` 教學掣；新增 Mentor 快速教學 Modal、Armory & Pets Modal、結算手動開箱互動區與 Next Unlock 進度條；重構戰鬥 Duel Arena 與白話提示條。
4. **更新 `app.js`：** 實作首次 Mentor 教學、雙向戰鬥動畫與時序控制、3 連擊 Overcharge 充能、裝備與寵物實戰效果（Aether Shield 自動格擋、Arcane Lantern +1 Prism、Runic Blade 加傷、寵物連擊補刀）、手動開箱＋Next Unlock 計算、每日 3 任務自動派獎與印章。
5. **更新 `sw.js`：** 快取升版至 `aeq-core-v1.2`，並將新增即用嘅 `v1_core` 資產（`npc-mentor.webp`, `npc-smith.webp`, `ui-tutorial-banner.webp`, `ui-chest-legendary.webp`, `anim-chest-legendary.mp4`, `ui-card-aura.webp`, `ui-daily-stamp.webp`, `ui-locked-monolith.webp`, `nav-armory.webp`, 4 件 `gear-*`, 5 隻 `pet-*`）納入 `PHASE1_ESSENTIAL_URLS`。
6. **實機視窗驗證（`390×844` 本地伺服器 + 瀏覽器截圖對照）：**
   - 驗證 Home 頁亮度、大圖示、清晰步驟指示、每日微任務與 Mentor 教學。
   - 驗證戰鬥頁大怪獸顯示、答啱打怪（含 3x Overcharge 雷擊與寵物補刀）、答錯被怪打中（紅邊＋震動＋`-1 HP`）與 Aether Shield 格擋。
   - 驗證結算手動開箱 → 賺星晶幣 → Armory 買裝備／孵化寵物 → 裝備入下一局可見。
   - 驗證 0 console errors 且 `aeq_save_v1` Base64 備份／還原依然正常。
7. **部署：** 經你確認後 commit 並 push 至 `main` 更新 GitHub Pages，再交畀 Johannes 同 Joshua 實機覆測。
