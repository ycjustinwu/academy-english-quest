# RPG Architecture & Design Plan v2 — *Academy English Quest: The Shattered Lexicon*

- **建立時間：** 2026-12-20 23:15 HKT (UTC+8)
- **目標受眾：** Joshua（~12 歲）＆ Johannes（~9 歲），iPhone + Android 離線 PWA（每局維持 3–5 分鐘）
- **設計參考：** *Diablo II / IV*（Paper-Doll 紙娃娃裝備、詞綴改變玩法、分支技能樹）、*Slay the Spire*（透明 Enemy Intent 敵方意圖、資源管理）、*Hades*（清晰攻擊預告、零白打局外成長與推進式劇情）
- **核心原則：**
  1. **全部優先重用已有 168 個美術資產**（`schema/assets-manifest.json` 已內建 8 職業、12 件分部位裝備、3 名劇情 NPC、20 隻怪獸／Boss、8 隻寵物、世界地圖與多場景）。
  2. **有挑戰性但公平好玩（Challenging but Playable）：** 靠 **英文實力＋戰術揀招** 贏 Boss，唔可以靠刷裝秒殺，亦唔會隨機屈死 9 歲玩家。
  3. **零長篇文字疲勞：** 每段劇情嚴格 ≤ 2 句漫畫式對話氣泡，3 秒讀完即打。

---

## 1. Diablo 式「紙娃娃角色裝備頁」設計（Hero Paper-Doll Sheet）

取代現有平面商店卡片清單，改造成經典 **Diablo 角色裝備畫面**，一打開就見到自己個主角企喺正中間，周圍係對應身體部位嘅裝備格，換裝即時見到數值變化同發光稀有度！

### 手機直向介面藍圖（`390×844`）

```text
┌───────────────────────────────────────────────┐
│  [ ⚔️ 裝備 Gear ] [ ✨ 技能樹 Skills ] [ 📖 劇情 ] │
├───────────────────────────────────────────────┤
│  CADET · LV.5 Rune Forger       ✦ 145 Shards │
│                                               │
│  ┌────────┐                       ┌────────┐  │
│  │  HEAD  │   ╔═══════════════╗   │ AMULET │  │
│  │ [🔒Lv6] │   ║               ║   │ [Storm]│  │
│  └────────┘   ║   LIVE HERO   ║   └────────┘  │
│  ┌────────┐   ║  ANIMATED     ║   ┌────────┐  │
│  │ WEAPON │   ║  PORTRAIT     ║   │OFFHAND │  │
│  │ [Blade]│   ║  (Aura Glow)  ║   │[Shield]│  │
│  └────────┘   ║               ║   └────────┘  │
│  ┌────────┐   ╚═══════════════╝   ┌────────┐  │
│  │ ARMOR  │        🐉 Pet         │ RELIC  │  │
│  │ [🔒Lv8] │     [Spark Wyvern]    │[Lantern]│  │
│  └────────┘                       └────────┘  │
│                                               │
│  ATK 34 ▲   ARMOR 2   CRIT 20%   MANA +1      │
├───────────────────────────────────────────────┤
│  ▼ 點擊任何裝備格：下方展開該部位「比較＋鍛造欄」  │
│  [Runic Blade +1 (Rare)]   ATK +8 · 金光斬擊   │
│  [鍛造升級 +2 (40 ✦)]      [切換武器 / 購買]    │
└───────────────────────────────────────────────┘
```

### Diablo 裝備設計 3 大鐵律（避免淪為單調 `+1 數值棒`）
1. **分部位穿戴（對應 `assets-manifest.json` 既有部位）：**
   - **Season 1 核心 4 格＋寵物位（即用 `v1_core`）：** `Weapon`（武器）、`Offhand`（副手盾）、`Relic`（聖物燈籠）、`Amulet`（項鍊）＋ `Companion`（寵物）。
   - **高階鎖定位（視覺鉤子 `ui-locked-monolith.webp`，Lv.6–10 解鎖 `lazy_season2`）：** `Head`（`gear-circlet`）、`Armor`（`gear-cloak` / `gear-gauntlet`）、`Boots`（`gear-boots`）、`Ring`（`gear-ring`）——令小朋友一眼見到仲有好多空位等佢填滿！
2. **稀有度邊框 + 規則改變詞綴（Rule-Breaker Affixes）：**
   - **Common（灰）／Magic（青）／Rare（金）／Legendary（熔岩橙）**。
   - 每件裝備都有「**基礎屬性 + 1 個獨特戰鬥規則**」，直接同職業同技能樹互動：
     - *Runic Blade*（Weapon）：`ATK +6`，**詞綴：** 爆擊時額外生成 `+1 Mana`。
     - *Aether Shield*（Offhand）：`ARMOR +1`，**詞綴：** 成功格擋怪獸反擊後，下一回合反傷 `+15 DMG`。
     - *Arcane Lantern*（Relic）：`50/50 Prism +1`，**詞綴：** 答中 Weakness Break（舊錯字）時額外回 `+1 Mana`。
     - *Storm Core Amulet*（Amulet）：`Shards +25%`，**詞綴：** 3 連擊雷電大招傷害額外 `+30%`。
3. **鐵匠鍛造強化（Master Torin Tempering `+1 → +3`）：**
   - 喺 `npc-smith.webp` 界面可以花費星晶幣將鍾意嘅裝備強化至 `+3`（每級 `+3 ATK` 或解鎖強化發光特效），令早期武器唔會即刻變廢，同時避免數值無限膨脹。

---

## 2. 四大職業差異化：專屬能力、戰鬥風格與特效

唔再只係換個頭像！每個職業有獨立 **被動天賦（Passive）**、**主動必殺技（Signature Skill）** 同 **專屬視覺特效**，令 9 歲同 12 歲可以搵到自己最鍾意嘅打法：

| 職業（現有資產） | 解鎖條件 | 定位 | 基礎數值 | 專屬被動（Passive） | 主動招牌技（耗 Mana） | 專屬戰鬥特效 |
|------------------|----------|------|----------|---------------------|------------------------|--------------|
| **Astral Ranger**<br>(`avatar-ranger`) | 初始可選 | 高速爆擊射手 | HP 5 · ATK 26 · Crit 20% | **Eagle Eye：** 6 秒內快答啱 `+25% 爆擊率` | **Volley of Stars（3 Mana）：** 1.8× 穿甲傷害（無視怪獸護盾）＋自動刪走下題 1 個錯項 | 多支青色星光箭雨齊發＋星環爆裂 |
| **Rune Forger**<br>(`avatar-knight`) | 初始可選 | 鐵甲重裝戰士（最適合 9 歲穩陣開荒） | HP 5 · Armor 1 · ATK 28 | **Iron Will：** 每場開局自帶 `1 層鐵甲`（擋 1 次失誤唔扣真血） | **Aegis Slam（3 Mana）：** 1.5× 重擊＋**暈眩怪獸 1 回合**（取消 Boss 蓄力重擊！）＋補回 `1 層鐵甲` | 金色盾擊震波＋主角周身金色光罩 |
| **Astral Weaver**<br>(`avatar-weaver`) | Act II 通關 / Lv.4 | 奧術連擊法師 | HP 4 · ATK 24 · Mana +1 | **Arcane Flow：** 答啱額外 `+1 Mana`；2 連擊即觸發法術增幅 | **Time Warp（3 Mana）：** 凍結戰場→直接揭曉拼字/重組第 1 塊正確詞塊（或刪 2 錯項）＋連鎖閃電 | 紫青色時間法陣旋轉＋`vfx-lightning-strike` |
| **Shadow Sentinel**<br>(`avatar-sentinel`) | 擊敗 Act III Boss / Lv.6 | 高風險吸血刺客（最適合 12 歲衝極限） | HP 4 · ATK 32 · Crit 25% | **Soul Siphon：** 每達成 `3 連擊` 吸取怪獸生命回復 `+1 HP` | **Void Execute（4 Mana）：** 怪獸血量 `<50%` 時觸發 **2.5× 處決斬殺**（直接打爆 Boss 狂暴階段！） | 暗紫瞬移殘影＋雙刀交叉 X 型斬擊 |

*(可在 Academy Hub 隨時切換已解鎖職業，各職業共享帳號英文進度、Leitner 弱點池與星晶幣，但可配搭不同流派裝備！)*

---

## 3. 經驗值驅動嘅「魔法技能樹」（Magic Skill Tree）

借鏡 *Diablo IV* 嘅「**結構化 3 分支**」——夠深度但絕唔會好似 *Path of Exile* 咁複雜到嚇親小朋友：

- **技能點來源：** 每透過英文戰鬥與 Leitner 錯題出池升 1 級，即獲 **`+1 技能點（SP）`**。
- **洗點規則（鼓勵試玩）：** 首次洗點免費，其後每次 `20 ✦`，小朋友可以放心亂試唔同流派。
- **三大分支（共 9 個清晰節點，每支由淺入深）：**

```mermaid
flowchart TD
  ROOT["🌟 Lv.1 Academy Initiate"]
  ROOT --> C1["⚡ 攻擊系 Tier 1 (Lv.2)<br/>Arcane Bolt<br/>1 Mana: 下擊 +25% 傷害"]
  C1 --> C2["⚡ 攻擊系 Tier 2 (Lv.4)<br/>Chain Spark<br/>2 Mana: 2連擊即觸發雷電大招"]
  C2 --> C3["💥 攻擊系 Tier 3 (Lv.6)<br/>Nova Rupture<br/>4 Mana: 破盾 + 2.2x 終極爆裂"]

  ROOT --> D1["🛡️ 防禦系 Tier 1 (Lv.2)<br/>Mana Shield<br/>2 Mana: 生成 1 層臨時護盾"]
  D1 --> D2["🔥 防禦系 Tier 2 (Lv.4)<br/>Second Wind (被動)<br/>每場 1 次瀕死鎖 1 HP 翻盤"]
  D2 --> D3["🧪 防禦系 Tier 3 (Lv.6)<br/>Elixir Mastery (被動)<br/>藥水改為 +2 HP 並回 +1 Mana"]

  ROOT --> S1["🎧 學者系 Tier 1 (Lv.2)<br/>Echo Sense (被動)<br/>慢速英音無限制 + 顯示詞根提示"]
  S1 --> S2["🔮 學者系 Tier 2 (Lv.4)<br/>Truth Sight<br/>2 Mana: 標紅 1 塊拼字/文法陷阱塊"]
  S2 --> S3["🗡️ 學者系 Tier 3 (Lv.6)<br/>Leitner Bane (被動)<br/>打舊錯題固定 2x 爆擊 + 50% 額外 XP"]
```

> **教育與 RPG 完美融合點：** 睇下學者系終極技 **`Leitner Bane`**——將「最易悶嘅溫習舊錯字」直接變成「雙倍爆擊＋高經驗值嘅王牌輸出手段」，小朋友會主動鍾意打 Weakness Break！

---

## 4. 「有挑戰性但好玩唔勸退」戰鬥平衡設計（*Slay the Spire* × *Hades* 法則）

### 點解現時版本會偏易／缺乏策略張力？
現時版本每隻怪固定答啱 2–3 題就會死，裝備同技能唔影響過關門檻；要做到 **「唔太易、要動腦、但 9 歲都打得過」**，引入 4 套經典 RPG 平衡引擎：

1. **真實怪物血量與傷害公式（取代固定題數扣血）：**
   - 怪物擁有真實 HP：例如 Ink Wraith `80 HP`、Clockwork Gargoyle `110 HP`、Storm Wyvern `150 HP`、Void Archivist Boss `240 HP`。
   - 玩家輸出公式：
     $$\text{Damage} = \text{round}\big((\text{BaseATK} + \text{GearATK}) \times \text{ComboMult} \times \text{SkillMult} \times \text{CritMult}\big)$$
   - **結果：** 如果亂答唔儲 Combo、唔用職業技，打 Boss 會拉長戰線兼食更多反擊；善用職業技＋連擊爆擊就可以喺關鍵回合秒殺或破盾！
2. ***Slay the Spire* 式「敵方意圖預告（Enemy Intent）」：**
   - 每回合怪獸頭頂顯示一個清晰圖示，**100% 透明預告**下回合動作（零偷襲、零屈機）：
     - `⚔️ Strike (1 HP)`：答錯扣 1 HP。
     - `🔥 Heavy Charge (2 HP!)`（精英／Boss 蓄力警告）：**「今題答錯會扣 2 血！」** → 迫使玩家即刻思考：「我要唔要用 `Mana Shield`、`Aegis Slam` 暈佢，定開 `Truth Sight` 保底？」
     - `🛡️ Arcane Ward`（石像鬼／Boss 開盾）：減傷 50%，必須用 **爆擊／魔法技／Ranger 穿甲箭** 先可以觸發 `fx-shield-break.webp` 破盾！
     - `💢 Boss Phase 2（血量 <50% 狂暴）`：Void Archivist 半血會進入暗紅裂隙狀態，必須連續答啱 2 題或用 `Void Execute`／`Nova Rupture` 打斷！
3. **防刷裝破壞學習嘅「反作弊護欄（Anti-Cheese Guardrails）」：**
   - **Mana 唯一來源係答啱英文題**（答啱 `+1 Mana`、答錯清零連擊，無法靠掛機刷魔力狂放技能）。
   - **裝備增益上限鎖定喺 ~30% 內：** 裝備令你可以多頂 1–2 次失誤、加快擊殺 Boss 25%，但英文正確率低過 ~60% 依然會被 Boss 擊退——確保「真係識英文」永遠係過關第一關鍵！
4. **雙難度＋彈性挑戰（同時照顧 9 歲 Johannes 同 12 歲 Joshua）：**
   - **Normal Mode（預設，適合 9 歲＋初學）：** 5 HP、無強制倒數壓力（6 秒內快答只送額外爆擊獎勵，超時**唔會**自動判錯）。
   - **Heroic Mode（進階開關，畀 12 歲挑戰炫耀）：** 4 HP、怪物血量 `+25%`、Boss 蓄力更頻密，但星晶幣 **`+50%`** 兼必掉 **Legendary 傳說寶箱**！
   - **敗北零白打：** 即使戰敗都保留 100% 已賺 XP 同星晶幣，同時 Commander Aldric（`npc-mentor.webp`）講一句針對性戰術貼士（例：*「Void Archivist 蓄力打 2 血，試下留定 Mana Shield！」*），令人即刻想調整裝備再挑機！

---

## 5. 原創主線劇情：《破碎詞典（The Shattered Lexicon）》

**世界觀定調：** 錨定 12 歲型格奇幻學院冒險（*Arcane / Hades* 風格，零官方 Harry Potter IP），9 歲向上兼容。

### 故事主幹
浮空雲端之上嘅 **Aetherium Academy**，靠古代星晶中樞 **「The Great Lexicon（星界大詞典）」** 維持結界。某夜，墮落館長 **The Void Archivist** 擊碎詞典成 **4 塊封印碎片（Seal Fragments）**，令大量被吞噬詞彙嘅墨影魔獸湧入學院。玩家作為新任 **Lexicon Warden（詞典守望者）**，必須以純正英式發音（`en-GB`）同精準文法重鑄 4 塊封印！

### 四幕戰役架構（100% 對應現有 `assets-manifest.json` 場景、NPC 與 Boss）

| 幕章（Act） | 舞台背景與動畫 | 出場 NPC | 敵人陣容與守關 Boss | 劇情獎勵與系統解鎖 |
|-------------|----------------|----------|----------------------|--------------------|
| **Prologue**<br>封印之門 | `bg-sanctum.webp`<br>`anim-diagnostic-gate.mp4` | **Commander Aldric**<br>(`anim-npc-mentor.mp4`) | 20 題 CEFR 診斷試煉（Phase 3 接入） | 分配分院與 Track A / B、揀選初始職業（Ranger / Forger） |
| **Act I**<br>低語中庭 | `bg-battle.webp` | **Master Torin**<br>(`npc-smith.webp`) | Ink Wraith → Shadow Hound → Rune Mimic → **Storm Wyvern** (`anim-boss-drake.mp4`) | 奪回「回聲封印」、解鎖 **Diablo 紙娃娃軍械庫與鍛造強化** |
| **Act II**<br>殘破檔案館 | `bg-library.webp` | **Archivist Lyra**<br>(`npc-oracle.webp`) | Clockwork Gargoyle → Grimoire Phantom → Obsidian Scarab → **Eclipse Knight** | 奪回「語法封印」、解鎖第 3 職業 **Astral Weaver** 與 Tier 2 魔法 |
| **Act III**<br>風暴觀星台 | `bg-boss.webp`<br>`anim-boss-warning.mp4` | Aldric + Lyra | 雙階段大魔王：**The Void Archivist** (`anim-boss-void.mp4`) | 奪回「真理封印」、免費孵化飛龍 **Spark Wyvern**、解鎖第 4 職業 **Shadow Sentinel** |
| **Act IV**<br>時光熔爐 | `bg-forge.webp`<br>`bg-glacier.webp` | 全員集結 | Rune Golem → Astral Serpent → **Chronos Titan** (`anim-boss-titan.mp4`) | 通關 Season 1、解鎖 **Heroic Mode** 與 Season 2 外域地圖（`map-world-outer.webp`） |

### 劇情呈現方式（唔拖泥帶水！）
- **每幕開場／Boss 前：** 只彈出 **1 張 2 句精短漫畫對話卡**（≤25 字，配 `anim-npc-mentor.mp4` / `npc-smith.webp` / `npc-oracle.webp` 動態頭像＋跳過掣），3 秒睇完即入戰鬥。
- **Chronicle 編年史＋怪物圖鑑：** 喺角色頁第 3 個分頁收集已解鎖嘅「4 塊封印碎片故事」同「已擊敗怪物圖鑑卡」，滿足收集癖。

---

## 6. 建議分階段實作路線圖（避免一次大改難除錯）

為了保證每一步都可以即刻喺 iPhone／Android 飛航模式實測，建議拆成 **3 個乾淨里程碑**（並優先修正剛發現嘅 Service Worker 更新快取問題）：

- **Milestone 0（即刻修，~15 分鐘）— SW 永久秒更新架構（`v1.2.2`）：**
  - 拆開 `aeq-shell-vX`（HTML/CSS/JS/JSON，有網時 **Network-First**，離線秒退快取）同 `aeq-media-v1`（圖／片／音檔獨立保留，每次更新唔使重下載 16 MB）。
  - 加入 `updateViaCache: "none"` ＋ `controllerchange` 自動重載，以後每次更新推上去手機 1 秒見效。
- **Milestone 1（v2.0 — Diablo 角色紙娃娃＋4 職業技能＋魔法技能樹）：**
  - 將現有 Armory 升級為 **Diablo 紙娃娃裝備頁**（6 部位＋寵物位＋實時屬性比較＋鐵匠 `+1→+3` 強化＋稀有度詞綴）。
  - 實作 **4 大職業獨立被動＋主動必殺技＋專屬特效**（Ranger / Forger / Weaver / Sentinel）。
  - 實作 **3 分支 9 節點魔法技能樹**（升級派 SP、免費首次洗點、戰鬥內 Mana 槽＋技能列）。
- **Milestone 2（v2.1 — 真實 HP 平衡＋Enemy Intent＋《破碎詞典》Act I–III 劇情＋世界地圖）：**
  - 轉為真實怪物 HP 計算＋*Slay the Spire* 敵方意圖預告（`⚔️ Strike` / `🔥 Heavy Charge 2 HP` / `🛡️ Arcane Ward` / `💢 Boss Phase 2`）＋ Heroic Mode 開關。
  - 接入 `map-world.webp` 關卡節點推進、12 隻 `v1_core` 怪物輪換，以及 Act I–III 簡短漫畫劇情對話卡＋Chronicle 圖鑑。
- **Milestone 3（Phase 2 內容擴充 — 280 題 v1 正式題包＋Edge-TTS 批量英音）：**
  - 有咗呢套完整 RPG 骨幹，再灌入 20 題診斷＋Track A 120 題＋Track B 120 題，正式展開 14 日兩兄弟裸測！

---

## 7. 存檔向下兼容設計（`aeq_save_v1` → `v2` 無痛升級）
- 保留 `aeq_save_v1` 鍵值與家長頁 Base64 備份碼格式，自動遷移舊進度（XP、Level、星晶幣、Leitner 池、每日記錄全部唔會清零），並新增：
  - `profile.class_id`（`ranger` / `knight` / `weaver` / `sentinel`）
  - `profile.skill_points`、`profile.skills`（已點亮節點清單）
  - `profile.slots`（`{ weapon, offhand, relic, amulet, head, armor }`）與 `profile.gear_ranks`（`{ blade: 1..3 }`）
  - `profile.story_act`、`profile.bestiary`（已擊敗怪物清單）、`profile.heroic_mode`
