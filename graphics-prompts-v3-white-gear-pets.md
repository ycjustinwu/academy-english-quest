# Gemini Nano Banana Graphics Prompts — v3 White-Background Weapons & Pets

- **用途：** 直接複製以下 Prompt 貼去 **Gemini (Nano Banana)** 生成**純白背景（`#FFFFFF`）＋明亮日光打光**嘅武器裝備與寵物圖示，並以指定檔名存入你嘅 Google Drive 資料夾 **`RPG english/`**（與 `graphics-prompts-v2.md` 流程完全一樣）。
- **同步後自動處理：** 上載完成通知我後，我會自動從 Google Drive 同步入 `assets/img/`、以 Pillow 檢查四角純白（`RGB >= 245`）、壓縮成清晰輕量嘅 **`512×512` WebP**，並將 Service Worker `MEDIA_CACHE` 升版至 **`aeq-media-v2`** 令手機即刻見到新白底圖！

---

## 20 張檔案清單（可逐張打勾）

| # | 檔名 | 類型 | 名稱 | 批次 |
|---|------|------|------|------|
| 1 | `gear-blade.webp` | 武器 | Runic Blade | Batch 1（現役優先） |
| 2 | `gear-shield.webp` | 副手 | Aether Shield | Batch 1（現役優先） |
| 3 | `gear-lantern.webp` | 聖物 | Arcane Lantern | Batch 1（現役優先） |
| 4 | `gear-amulet.webp` | 項鍊 | Storm Core Amulet | Batch 1（現役優先） |
| 5 | `gear-circlet.webp` | 頭飾 | Astral Circlet | Batch 1（現役優先） |
| 6 | `gear-cloak.webp` | 護甲 | Starweave Cloak | Batch 1（現役優先） |
| 7 | `pet-drakelet.webp` | 寵物 | Spark Wyvern | Batch 1（現役優先） |
| 8 | `pet-kestrel.webp` | 寵物 | Clockwork Kestrel | Batch 1（現役優先） |
| 9 | `pet-finch.webp` | 寵物 | Ember Finch | Batch 1（現役優先） |
| 10 | `pet-tortoise.webp` | 寵物 | Aegis Tortoise | Batch 1（現役優先） |
| 11 | `pet-fox.webp` | 寵物 | Cipher Fox | Batch 1（現役優先） |
| 12 | `pet-spark.webp` | 寵物 | Aether Spark | Batch 1（現役優先） |
| 13 | `pet-lynx.webp` | 寵物 | Starlight Lynx | Batch 1（現役優先） |
| 14 | `gear-bow.webp` | 武器 | Astral Longbow | Batch 2（Season 2） |
| 15 | `gear-daggers.webp` | 武器 | Twin Volt Daggers | Batch 2（Season 2） |
| 16 | `gear-spear.webp` | 武器 | Stormglass Spear | Batch 2（Season 2） |
| 17 | `gear-gauntlet.webp` | 護手 | Aether Gauntlet | Batch 2（Season 2） |
| 18 | `gear-boots.webp` | 鞋靴 | Tempest Greaves | Batch 2（Season 2） |
| 19 | `gear-ring.webp` | 戒指 | Astral Signet Ring | Batch 2（Season 2） |
| 20 | `pet-wolf.webp` | 寵物 | Frost Pup | Batch 2（Season 2） |

---

## 統一風格鎖定句（已內置喺以下每條 Prompt 入面）

> *1:1 square fantasy RPG item/companion icon isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.*

> **💡 小貼士：** 如果 Gemini 出圖後覺得背景偏灰或帶淡淡圓形投影，可以即時補一句：`"Make the entire background 100% pure flat solid #FFFFFF white with no floor shadow or halo."`

---

## Batch 1 — 現役 `v3.0` 優先生成（13 張，即換即見效！）

### 1. `gear-blade.webp` — Runic Blade（符文劍）
```text
1:1 square fantasy RPG item icon of the Runic Blade: a polished gleaming silver-and-gold fantasy broadsword with a bright turquoise crystal gem at the crossguard and soft sky-blue glowing rune engravings along the blade, angled diagonally in a heroic ready pose. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 2. `gear-shield.webp` — Aether Shield（乙太盾）
```text
1:1 square fantasy RPG item icon of the Aether Shield: a bright hexagonal ivory-silver and burnished gold kite shield featuring a radiant glowing aquamarine crystal core in the center with crisp geometric rune inlay. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 3. `gear-lantern.webp` — Arcane Lantern（奧術提燈）
```text
1:1 square fantasy RPG item icon of the Arcane Lantern: an ornate golden brass fantasy lantern with clean arched filigree bars, filled inside with a warm bright cyan-and-sunlight magical glowing crystal flame. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 4. `gear-amulet.webp` — Storm Core Amulet（風暴核心項鍊）
```text
1:1 square fantasy RPG item icon of the Storm Core Amulet: a radiant gold filigree medallion necklace on a fine golden chain, holding a vivid sparkling sky-blue sapphire storm crystal surrounded by delicate sun-gold rays. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 5. `gear-circlet.webp` — Astral Circlet（星界頭環）
```text
1:1 square fantasy RPG item icon of the Astral Circlet: a bright polished golden starlight tiara and crown delicately sculpted with celestial curves, set with sparkling turquoise and diamond star-shaped gemstones. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 6. `gear-cloak.webp` — Starweave Cloak（星織斗篷）
```text
1:1 square fantasy RPG item icon of the Starweave Cloak: a heroic royal-blue and ivory-white hooded adventurer mantle with gleaming golden trim, a turquoise star clasp at the collar, and delicate golden star embroidery along the hem, neatly displayed as if worn on an invisible mannequin. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 7. `pet-drakelet.webp` — Spark Wyvern（閃電小飛龍）
```text
1:1 square fantasy RPG companion icon of the Spark Wyvern: a cute, cool baby sky-blue and pearlescent silver crystal dragon sitting heroically with spread glowing golden-cyan feathered crystal wings, bright sparkling sapphire crest spines, and friendly expressive blue eyes (NOT black scales). Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 8. `pet-kestrel.webp` — Clockwork Kestrel（發條隼）
```text
1:1 square fantasy RPG companion icon of the Clockwork Kestrel: a vibrant golden-bronze and crisp white feathered magical falcon with a glowing turquoise crystal crest and delicate sunlit brass wing filigree, perched proudly facing slightly left. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 9. `pet-finch.webp` — Ember Finch（餘燼雀）
```text
1:1 square fantasy RPG companion icon of the Ember Finch: a cheerful bright flame-orange, sunny yellow, and warm crimson miniature phoenix songbird with sparkling golden tail feathers and joyful dark eyes, perched gracefully. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 10. `pet-tortoise.webp` — Aegis Tortoise（神盾小龜）
```text
1:1 square fantasy RPG companion icon of the Aegis Tortoise: a charming jade-emerald and polished golden-armoured baby magical tortoise with a bright glowing cyan geometric rune shield pattern carved on its shell and friendly warm eyes. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 11. `pet-fox.webp` — Cipher Fox（密文狐）
```text
1:1 square fantasy RPG companion icon of the Cipher Fox: a bright lavender-white and soft royal-violet magical spirit fox sitting gracefully, with a fluffy glowing pastel-violet starry tail accented with golden swirls and friendly bright cyan eyes (NOT dark black fur). Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 12. `pet-spark.webp` — Aether Spark（乙太精靈）
```text
1:1 square fantasy RPG companion icon of the Aether Spark: a playful hovering golden-and-turquoise crystal spirit orb companion with tiny glowing ivory-gold star wings, a warm sunny core, and cheerful expressive eyes. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 13. `pet-lynx.webp` — Starlight Lynx（星光猞猁）
```text
1:1 square fantasy RPG companion icon of the Starlight Lynx: a sleek snow-white and pale sky-azure magical young lynx kitten sitting attentively with golden ear tufts, a bright turquoise starry ribbon collar, and sparkling cheerful eyes. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

---

## Batch 2 — Season 2 完整白底系列（7 張，一次過統一風格）

### 14. `gear-bow.webp` — Astral Longbow（星界長弓）
```text
1:1 square fantasy RPG item icon of the Astral Longbow: a carved ivory-wood and gleaming gold recurve fantasy bow with turquoise crystal limb tips and a softly glowing bright cyan bowstring, angled diagonally. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 15. `gear-daggers.webp` — Twin Volt Daggers（雙雷匕首）
```text
1:1 square fantasy RPG item icon of the Twin Volt Daggers: a crossed pair of sleek polished silver-and-gold twin fantasy daggers with bright sapphire gemstone hilts and subtle crackling sky-blue lightning accents along the edges. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 16. `gear-spear.webp` — Stormglass Spear（風暴水晶槍）
```text
1:1 square fantasy RPG item icon of the Stormglass Spear: an elegant polished gold-and-azure crystal halberd spear featuring a gleaming translucent turquoise glass spearhead and golden wing guard, angled diagonally. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 17. `gear-gauntlet.webp` — Aether Gauntlet（乙太護手）
```text
1:1 square fantasy RPG item icon of the Aether Gauntlet: a gleaming silver-cobalt and burnished gold plated knight gauntlet displaying a glowing cyan crystal rune on the back of the hand and bright golden knuckle trim. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 18. `gear-boots.webp` — Tempest Greaves（風暴戰靴）
```text
1:1 square fantasy RPG item icon of the Tempest Greaves: a neat pair of winged bright royal-blue, ivory-white, and polished gold fantasy adventurer boots with small gleaming turquoise ankle gems. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 19. `gear-ring.webp` — Astral Signet Ring（星界印戒）
```text
1:1 square fantasy RPG item icon of the Astral Signet Ring: a polished warm gold signet band holding a vivid sparkling violet-blue star-cut gemstone surrounded by tiny golden constellation engravings. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```

### 20. `pet-wolf.webp` — Frost Pup（冰霜小狼）
```text
1:1 square fantasy RPG companion icon of the Frost Pup: an adorable snowy-white and pale ice-blue fantasy husky-wolf cub sitting happily, wearing a small bright golden academy scarf around its neck with friendly sparkling sky-blue eyes. Isolated on a pure solid clean white #FFFFFF background (no dark shadows, no black vignette, no floor shadow, no dark mist, no gradients), bright sunlit studio lighting, vivid cheerful high-contrast stylized 2D game art inspired by Zelda: Breath of the Wild and Nintendo RPG icons, vibrant gold, sky-blue, emerald, and warm metallic highlights (never pitch-black obsidian metal), centered with generous clean white margin around the full object, zero text, zero watermarks.
```
