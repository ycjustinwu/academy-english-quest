/* Academy English Quest — v3.0 Full Campaign Offline-First RPG PWA
 * Features:
 * - 20-Question CEFR Diagnostic Sorting Gate (A1–B2) -> automatic Track A (A1–B1) / Track B (B1–C1) routing
 * - 10-Stage World Map across 4 Acts (120 Qs per Track, all 12 v1_core Monsters, Void Archivist & Chronos Titan bosses)
 * - Cross-Pack Leitner Weakness Forge (20–30% weakness re-injection across all 260 approved questions)
 * - Diablo Paper-Doll Character Sheet (6 slots + Tempering +1..+3), 4 Classes, 3-Branch 9-Node Skill Tree
 * - 7 Unlockable Trophies, CEFR Rank Emblems, Unlockable Frames, Streak Companions, and 14-Day Parent Vault
 */
(() => {
  "use strict";

  const SAVE_KEY = "aeq_save_v1";
  const PROFILES_KEY = "aeq_profiles_v1";
  const MAX_HERO_SLOTS = 4;
  const SFX_KEY = "aeq_sfx_enabled";
  const FONT_SCALE_KEY = "aeq_font_scale";
  const ALLOWED_FONT_SCALES = new Set(["1", "1.12", "1.24"]);

  function applyFontScale(scale) {
    let val = String(scale || "");
    if (!ALLOWED_FONT_SCALES.has(val)) {
      try { val = localStorage.getItem(FONT_SCALE_KEY) || "1"; } catch (_e) { val = "1"; }
    }
    if (!ALLOWED_FONT_SCALES.has(val)) val = "1";
    document.documentElement.style.setProperty("--font-scale", val);
    try { localStorage.setItem(FONT_SCALE_KEY, val); } catch (_e) {}
    document.querySelectorAll(".font-scale-btn[data-fscale]").forEach((btn) => {
      const isAct = btn.dataset.fscale === val;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-pressed", String(isAct));
    });
  }

  const PACK_URLS = {
    diagnostic: "packs/v1-diagnostic.json",
    track_a: "packs/v1-track-a.json",
    track_b: "packs/v1-track-b.json",
    track_p5: "packs/v2-track-p5.json"
  };

  const AUDIO_ALLOWED_MECHANICS = new Set(["mcq_audio_context", "tile_cloze_spell"]);

  function isAudioAllowedForQuestion(q) {
    if (!q || !q.audio_en_gb) return false;
    if (q.allow_pre_audio === false) return false;
    return AUDIO_ALLOWED_MECHANICS.has(q.mechanic) || q.allow_pre_audio === true;
  }

  const TRACK_META = {
    track_a: { id: "track_a", name: "Track A · Academy Core", range: "A1–B1", packId: "v1-track-a", defaultCount: 120 },
    track_b: { id: "track_b", name: "Track B · Academy Vanguard", range: "B1–C1", packId: "v1-track-b", defaultCount: 120 },
    track_p5: { id: "track_p5", name: "Primary 5–6 · HK Syllabus", range: "19 Cats", packId: "v2-track-p5", defaultCount: 480 }
  };

  function normalizeTrackId(tr) {
    return tr === "track_b" || tr === "track_p5" ? tr : "track_a";
  }

  const HOUSES = {
    storm: { name: "Tempest Spire", crest: "assets/img/house-storm.webp" },
    ember: { name: "Ember Forge", crest: "assets/img/house-ember.webp" },
    aegis: { name: "Obsidian Aegis", crest: "assets/img/house-aegis.webp" },
    cipher: { name: "Cipher Vault", crest: "assets/img/house-cipher.webp" }
  };

  /* ==================== 4 DISTINCT RPG CLASSES ==================== */
  const CLASSES = {
    ranger: {
      id: "ranger",
      name: "Astral Ranger",
      role: "Fast Crit Archer",
      img: "assets/img/hero-full-ranger.webp",
      unlockText: "Starter",
      isUnlocked: () => true,
      baseHp: 5,
      baseAtk: 26,
      baseCrit: 20,
      baseArmor: 0,
      boltClass: "hero-fire",
      passiveName: "Eagle Eye",
      passiveDesc: "Answers under 6s gain +25% Crit Chance!",
      skill: {
        id: "volley",
        name: "Volley of Stars",
        icon: "🏹",
        img: "assets/img/skill-bolt.webp",
        mana: 3,
        desc: "1.8× Pierce damage (ignores Ward!) + removes 1 wrong MCQ choice"
      }
    },
    knight: {
      id: "knight",
      name: "Rune Forger",
      role: "Armored Tank",
      img: "assets/img/hero-full-knight.webp",
      unlockText: "Starter",
      isUnlocked: () => true,
      baseHp: 5,
      baseAtk: 28,
      baseCrit: 10,
      baseArmor: 1,
      boltClass: "hero-gold",
      passiveName: "Iron Will",
      passiveDesc: "Starts every battle with +1 Armor Plate!",
      skill: {
        id: "aegis_slam",
        name: "Aegis Slam",
        icon: "🔨",
        img: "assets/img/skill-shield.webp",
        mana: 3,
        desc: "1.5× Heavy Slam + STUNS monster (cancels Heavy Charge!) +1 Armor"
      }
    },
    weaver: {
      id: "weaver",
      name: "Astral Weaver",
      role: "Arcane Mage",
      img: "assets/img/hero-full-weaver.webp",
      unlockText: "Lv.3 or 1 Win",
      isUnlocked: (p) => p.level >= 3 || (p.battles_won || 0) >= 1,
      baseHp: 4,
      baseAtk: 25,
      baseCrit: 15,
      baseArmor: 0,
      boltClass: "hero-violet",
      passiveName: "Arcane Flow",
      passiveDesc: "Every right answer grants +1 EXTRA Mana (💧)!",
      skill: {
        id: "time_warp",
        name: "Time Warp",
        icon: "⏳",
        img: "assets/img/skill-spark.webp",
        mana: 3,
        desc: "Auto-reveals 1st tile (or cuts 2 MCQ) + 1.6× Chain Lightning!"
      }
    },
    sentinel: {
      id: "sentinel",
      name: "Shadow Sentinel",
      role: "Vampire Assassin",
      img: "assets/img/hero-full-sentinel.webp",
      unlockText: "Beat Boss / Lv.5",
      isUnlocked: (p) => p.level >= 5 || (p.boss_defeats || 0) >= 1,
      baseHp: 4,
      baseAtk: 33,
      baseCrit: 25,
      baseArmor: 0,
      boltClass: "hero-violet",
      passiveName: "Soul Siphon",
      passiveDesc: "Every 3× Combo steals life and heals +1 HP!",
      skill: {
        id: "void_execute",
        name: "Void Execute",
        icon: "🗡️",
        img: "assets/img/skill-bane.webp",
        mana: 4,
        desc: "2.5× Execution strike if monster <50% HP (else 1.7×)!"
      }
    }
  };

  /* ==================== DIABLO PAPER-DOLL GEAR CATALOG ==================== */
  const SLOT_META = {
    head: { label: "Head", minLv: 4 },
    weapon: { label: "Weapon", minLv: 1 },
    armor: { label: "Armor", minLv: 5 },
    amulet: { label: "Amulet", minLv: 1 },
    offhand: { label: "Offhand", minLv: 1 },
    relic: { label: "Relic", minLv: 1 },
    pet: { label: "Companion", minLv: 1 }
  };

  const GEAR_CATALOG = [
    // ===== WEAPONS (7 choices: Classic + 3 Magic Wands + Mythic Starwand) =====
    {
      id: "blade",
      slot: "weapon",
      name: "Runic Blade",
      rarity: "rare",
      cost: 35,
      minLv: 1,
      img: "assets/img/gear-blade.webp",
      boltClass: "hero-gold",
      atk: 8,
      crit: 5,
      armor: 0,
      affix: "Crits grant +1 extra Mana (💧) & golden slash"
    },
    {
      id: "wand_ember",
      slot: "weapon",
      name: "Emberheart Wand",
      rarity: "magic",
      cost: 55,
      minLv: 1,
      img: "assets/img/wand-ember.webp",
      boltClass: "hero-ember",
      atk: 7,
      crit: 10,
      armor: 0,
      affix: "🔥 Fire Wand: Every right answer adds +6 Fire Burn DMG!"
    },
    {
      id: "bow",
      slot: "weapon",
      name: "Astral Longbow",
      rarity: "rare",
      cost: 75,
      minLv: 2,
      img: "assets/img/gear-bow.webp",
      atk: 10,
      crit: 12,
      armor: 0,
      affix: "Fast answers (<6s) deal +20% extra damage!"
    },
    {
      id: "wand_frost",
      slot: "weapon",
      name: "Frostcrystal Wand",
      rarity: "rare",
      cost: 85,
      minLv: 2,
      img: "assets/img/wand-frost.webp",
      boltClass: "hero-ice",
      atk: 9,
      crit: 5,
      armor: 1,
      affix: "❄️ Ice Wand: +1 Start Mana & chills 1st Heavy Charge (-1 HP)!"
    },
    {
      id: "daggers",
      slot: "weapon",
      name: "Twin Volt Daggers",
      rarity: "rare",
      cost: 95,
      minLv: 3,
      img: "assets/img/gear-daggers.webp",
      atk: 11,
      crit: 15,
      armor: 0,
      affix: "2× Combo already triggers Lightning Crit Strike!"
    },
    {
      id: "spear",
      slot: "weapon",
      name: "Stormglass Spear",
      rarity: "legendary",
      cost: 140,
      minLv: 5,
      img: "assets/img/gear-spear.webp",
      atk: 14,
      crit: 10,
      armor: 0,
      affix: "All attacks automatically pierce Arcane Ward shields!"
    },
    {
      id: "wand_elder",
      slot: "weapon",
      name: "Sovereign Starwand",
      rarity: "mythic",
      cost: 320,
      minLv: 8,
      img: "assets/img/wand-elder.webp",
      boltClass: "hero-meteor",
      atk: 18,
      crit: 18,
      armor: 0,
      reqCheck: (p) => (p.titan_defeats || 0) >= 1 || (p.battles_won || 0) >= 25,
      reqText: "Beat Chronos Titan OR 25 Wins",
      reqProgress: (p) => `Wins: ${p.battles_won || 0}/25 · Titan: ${p.titan_defeats || 0}/1`,
      affix: "✨ +2 Start Mana · ALL Spells/Skills cost -1 💧 & +25% DMG!"
    },
    // ===== OFFHAND (3 choices: Shield, Spellbook, Gauntlet) =====
    {
      id: "shield",
      slot: "offhand",
      name: "Aether Shield",
      rarity: "rare",
      cost: 55,
      minLv: 1,
      img: "assets/img/gear-shield.webp",
      atk: 0,
      crit: 0,
      armor: 1,
      affix: "+1 Armor · Blocking reflects +15 DMG back at monster!"
    },
    {
      id: "grimoire_arcane",
      slot: "offhand",
      name: "Arcane Spellbook",
      rarity: "rare",
      cost: 90,
      minLv: 2,
      img: "assets/img/gear-grimoire.webp",
      atk: 5,
      crit: 5,
      armor: 0,
      affix: "📖 Spellbook: +1 Start Mana & +15% Spell/Skill DMG!"
    },
    {
      id: "gauntlet",
      slot: "offhand",
      name: "Aether Gauntlet",
      rarity: "legendary",
      cost: 165,
      minLv: 4,
      img: "assets/img/gear-gauntlet.webp",
      atk: 10,
      crit: 8,
      armor: 1,
      reqCheck: (p) => (p.boss_defeats || 0) >= 1,
      reqText: "Defeat Stage 8 Void Boss",
      reqProgress: (p) => `Void Boss: ${p.boss_defeats || 0}/1`,
      affix: "+1 Armor & every 3× Combo forges +1 Armor Plate!"
    },
    // ===== RELIC (3 choices: Lantern, Boots, Mythic Phoenix Orb) =====
    {
      id: "lantern",
      slot: "relic",
      name: "Arcane Lantern",
      rarity: "magic",
      cost: 45,
      minLv: 1,
      img: "assets/img/gear-lantern.webp",
      atk: 2,
      crit: 0,
      armor: 0,
      affix: "+1 50/50 Prism · Weakness Break grants +1 extra Mana"
    },
    {
      id: "boots",
      slot: "relic",
      name: "Tempest Greaves",
      rarity: "rare",
      cost: 85,
      minLv: 3,
      img: "assets/img/gear-boots.webp",
      atk: 5,
      crit: 12,
      armor: 0,
      affix: "⚡ Fast answers (<5s) grant +1 Mana & +10% XP!"
    },
    {
      id: "relic_phoenix",
      slot: "relic",
      name: "Phoenix Astral Orb",
      rarity: "mythic",
      cost: 280,
      minLv: 6,
      img: "assets/img/relic-phoenix.webp",
      atk: 8,
      crit: 0,
      armor: 1,
      reqCheck: (p) => (p.flawless_wins || 0) >= 3 || (p.mastered_keys || []).length >= 80,
      reqText: "3 Flawless Stages OR Master 80 Words",
      reqProgress: (p) => `Flawless: ${p.flawless_wins || 0}/3 · Words: ${(p.mastered_keys || []).length}/80`,
      affix: "🔥 Auto-revives ONCE per battle with 2 HP + 2 Mana!"
    },
    // ===== AMULET (3 choices: Storm Amulet, Signet Ring, Mythic Crown) =====
    {
      id: "amulet",
      slot: "amulet",
      name: "Storm Core Amulet",
      rarity: "rare",
      cost: 70,
      minLv: 1,
      img: "assets/img/gear-amulet.webp",
      atk: 3,
      crit: 5,
      armor: 0,
      affix: "+25% Star Shards & +30% Lightning Crit damage"
    },
    {
      id: "ring",
      slot: "amulet",
      name: "Astral Signet Ring",
      rarity: "legendary",
      cost: 135,
      minLv: 4,
      img: "assets/img/gear-ring.webp",
      atk: 7,
      crit: 12,
      armor: 0,
      affix: "Casting any active Spell/Skill refunds +1 Mana on hit!"
    },
    {
      id: "amulet_infinity",
      slot: "amulet",
      name: "Crown of the Grand Lexicon",
      rarity: "mythic",
      cost: 350,
      minLv: 7,
      img: "assets/img/amulet-infinity.webp",
      atk: 10,
      crit: 15,
      armor: 0,
      reqCheck: (p) => (p.streak_days || 0) >= 7 || (p.heroic_wins || 0) >= 1,
      reqText: "7-Day Streak OR 1 Heroic Win",
      reqProgress: (p) => `Streak: ${p.streak_days || 0}/7d · Heroic: ${p.heroic_wins || 0}/1`,
      affix: "👑 +50% Shards · +25% XP · Raises Max Mana to 6 💧!"
    },
    // ===== HEAD (2 choices: Circlet, Mythic Archmage Hat) =====
    {
      id: "circlet",
      slot: "head",
      name: "Astral Circlet",
      rarity: "legendary",
      cost: 95,
      minLv: 4,
      img: "assets/img/gear-circlet.webp",
      atk: 4,
      crit: 10,
      armor: 0,
      affix: "Start every battle with 2 Mana (💧💧) ready!"
    },
    {
      id: "hat_archmage",
      slot: "head",
      name: "Archmage Starlight Hat",
      rarity: "mythic",
      cost: 260,
      minLv: 7,
      img: "assets/img/hat-archmage.webp",
      atk: 9,
      crit: 12,
      armor: 0,
      reqCheck: (p) => (p.skills || []).length >= 8 || p.level >= 9,
      reqText: "Learn 8 Skills OR Reach Lv.9",
      reqProgress: (p) => `Skills: ${(p.skills || []).length}/8 · Lv.${p.level}/9`,
      affix: "🪄 +3 Start Mana & +25% Elemental Spell DMG!"
    },
    // ===== ARMOR (2 choices: Cloak, Mythic Celestial Robe) =====
    {
      id: "cloak",
      slot: "armor",
      name: "Starweave Cloak",
      rarity: "legendary",
      cost: 110,
      minLv: 5,
      img: "assets/img/gear-cloak.webp",
      atk: 2,
      crit: 0,
      armor: 1,
      affix: "+1 Max HP & +1 Armor Plate every battle!"
    },
    {
      id: "robe_celestial",
      slot: "armor",
      name: "Celestial Archmage Robe",
      rarity: "mythic",
      cost: 300,
      minLv: 8,
      img: "assets/img/robe-celestial.webp",
      atk: 6,
      crit: 8,
      armor: 2,
      reqCheck: (p) => (p.titan_defeats || 0) >= 1 || (p.heroic_wins || 0) >= 2,
      reqText: "Beat Chronos Titan OR 2 Heroic Wins",
      reqProgress: (p) => `Titan: ${p.titan_defeats || 0}/1 · Heroic: ${p.heroic_wins || 0}/2`,
      affix: "✨ +2 Max HP, +2 Armor & chills 1st Heavy Charge!"
    }
  ];

  const PET_CATALOG = [
    {
      id: "drakelet",
      name: "Spark Wyvern",
      cost: 0,
      bossUnlock: true,
      img: "assets/img/pet-drakelet.webp",
      desc: "Beat The Void Archivist Boss once to hatch FREE! (+15 DMG Pet Assist)"
    },
    {
      id: "kestrel",
      name: "Clockwork Kestrel",
      cost: 45,
      img: "assets/img/pet-kestrel.webp",
      desc: "Tempest Falcon · Dive-bombs monsters on 3× Combo (+12 DMG)"
    },
    {
      id: "finch",
      name: "Ember Finch",
      cost: 45,
      img: "assets/img/pet-finch.webp",
      desc: "Ember Bird · Scorching assist on 3× Combo (+12 DMG)"
    },
    {
      id: "tortoise",
      name: "Aegis Tortoise",
      cost: 45,
      img: "assets/img/pet-tortoise.webp",
      desc: "Aegis Guardian · Bonus +4 Shards on 3× Combo"
    },
    {
      id: "fox",
      name: "Cipher Fox",
      cost: 45,
      img: "assets/img/pet-fox.webp",
      desc: "Cipher Companion · Grants +1 Mana on 3× Combo"
    },
    {
      id: "spark",
      name: "Aether Spark",
      cost: 0,
      streakUnlock: 3,
      img: "assets/img/pet-spark.webp",
      desc: "3-Day Streak Reward (FREE) · +12 DMG & +1 Mana on 3× Combo!"
    },
    {
      id: "lynx",
      name: "Starlight Lynx",
      cost: 0,
      streakUnlock: 7,
      img: "assets/img/pet-lynx.webp",
      desc: "7-Day Streak Reward (FREE) · +16 DMG & Crit Burst on 3× Combo!"
    },
    {
      id: "wolf",
      name: "Frost Pup",
      cost: 0,
      mythicUnlock: true,
      reqCheck: (p) => (p.titan_defeats || 0) >= 1 || (p.mastered_keys || []).length >= 100 || (p.streak_days || 0) >= 14,
      reqText: "Beat Titan / 100 Words / 14d Streak",
      reqProgress: (p) => `Titan: ${p.titan_defeats || 0}/1 · Words: ${(p.mastered_keys || []).length}/100 · Streak: ${p.streak_days || 0}/14d`,
      img: "assets/img/pet-wolf.webp",
      desc: "Mythic Companion (FREE) · +20 Frost Bite DMG & chills Heavy Charge!"
    }
  ];

  const FRAME_CATALOG = [
    { id: "bronze", name: "Bronze Cadet", img: "assets/img/frame-bronze.webp", unlockText: "Starter", check: () => true },
    { id: "gold", name: "Golden Aegis", img: "assets/img/frame-gold.webp", unlockText: "Beat Stage 8 Boss", check: (p) => (p.boss_defeats || 0) >= 1 },
    { id: "lightning", name: "Storm Sovereign", img: "assets/img/frame-lightning.webp", unlockText: "7d Streak or Titan", check: (p) => (p.streak_days || 0) >= 7 || (p.titan_defeats || 0) >= 1 }
  ];

  const TROPHY_CATALOG = [
    { id: "first_victory", name: "First Victory", img: "assets/img/trophy-first-victory.webp", desc: "Win your first battle" },
    { id: "flawless", name: "Flawless Mind", img: "assets/img/trophy-flawless.webp", desc: "100% accuracy in a 10-Q stage" },
    { id: "speedrun", name: "Swift Scholar", img: "assets/img/trophy-speedrun.webp", desc: "Win a 10-Q stage under 3 min" },
    { id: "comeback", name: "Forge Master", img: "assets/img/trophy-comeback.webp", desc: "Graduate 5 missed words" },
    { id: "streak_7", name: "7-Day Flame", img: "assets/img/trophy-streak-7.webp", desc: "Reach a 7-day study streak" },
    { id: "vocab_master", name: "Lexicon Master", img: "assets/img/trophy-vocab-master.webp", desc: "Master 50 unique vocab words" },
    { id: "grammar_lord", name: "Grammar Lord", img: "assets/img/trophy-grammar-lord.webp", desc: "Beat Stage 8 or 25 grammar Qs" }
  ];

  /* ==================== 4-BRANCH 16-NODE SPELLBOOK & SKILL TREE ==================== */
  const SKILL_TREE = [
    // Elemental Spells Branch (NEW!)
    { id: "spell_fireball", branch: "magic", tier: 1, req: null, spCost: 1, icon: "🔥", img: "assets/img/skill-fireball.webp", name: "Fireball", active: true, isSpell: true, boltClass: "hero-ember", mana: 2, desc: "2 💧 Spell: 1.7× Fire DMG + 12 Burn DMG!" },
    { id: "spell_frost_nova", branch: "magic", tier: 2, req: "spell_fireball", spCost: 1, icon: "❄️", img: "assets/img/skill-frost.webp", name: "Frost Nova", active: true, isSpell: true, boltClass: "hero-ice", mana: 2, desc: "2 💧 Spell: 1.4× Ice Blast + FREEZES (Stuns) enemy!" },
    { id: "spell_tempest", branch: "magic", tier: 3, req: "spell_frost_nova", spCost: 1, icon: "⚡", img: "assets/img/skill-tempest.webp", name: "Tempest Chain", active: true, isSpell: true, boltClass: "hero-fire", mana: 3, desc: "3 💧 Spell: 2.1× Ward-Pierce Lightning + 5 ✦!" },
    { id: "spell_meteor", branch: "magic", tier: 4, req: "spell_tempest", spCost: 2, mythic: true, icon: "☄️", img: "assets/img/skill-meteor.webp", name: "Meteor Starfall", active: true, isSpell: true, boltClass: "hero-meteor", mana: 5, reqCheck: (p) => p.level >= 7 || (p.boss_defeats || 0) >= 1, reqText: "Lv.7 or Beat Stage 8 Boss", desc: "5 💧 Ultimate (2 SP): 3.2× Pierce Starfall + Heal 1 HP!" },
    // Combat Branch
    { id: "arcane_bolt", branch: "combat", tier: 1, req: null, spCost: 1, icon: "⚡", img: "assets/img/skill-bolt.webp", name: "Arcane Bolt", active: true, mana: 1, desc: "1 💧: Next right answer deals +30% DMG!" },
    { id: "chain_spark", branch: "combat", tier: 2, req: "arcane_bolt", spCost: 1, icon: "🌩️", img: "assets/img/skill-spark.webp", name: "Chain Spark", active: false, mana: 0, desc: "Passive: Crit Lightning triggers at 2× Combo!" },
    { id: "nova_rupture", branch: "combat", tier: 3, req: "chain_spark", spCost: 1, icon: "💥", img: "assets/img/skill-nova.webp", name: "Nova Rupture", active: true, mana: 4, desc: "4 💧: Shatters Ward + 2.2× Nova Ultimate!" },
    { id: "mythic_blade", branch: "combat", tier: 4, req: "nova_rupture", spCost: 2, mythic: true, icon: "⚔️", img: "assets/img/skill-mythic-blade.webp", name: "Blade Sovereign", active: false, mana: 0, reqCheck: (p) => (p.battles_won || 0) >= 5, reqText: "Win 5 Battles", desc: "Passive (2 SP): Crits deal 1.85× DMG & grant +1 Mana!" },
    // Ward Branch
    { id: "mana_shield", branch: "ward", tier: 1, req: null, spCost: 1, icon: "🛡️", img: "assets/img/skill-shield.webp", name: "Mana Shield", active: true, mana: 2, desc: "2 💧: Gain +1 Armor Ward right now!" },
    { id: "second_wind", branch: "ward", tier: 2, req: "mana_shield", spCost: 1, icon: "🔥", img: "assets/img/skill-phoenix.webp", name: "Second Wind", active: false, mana: 0, desc: "Passive: 1× per battle, survive lethal blow at 1 HP!" },
    { id: "elixir_mastery", branch: "ward", tier: 3, req: "second_wind", spCost: 1, icon: "🧪", img: "assets/img/skill-elixir.webp", name: "Elixir Mastery", active: false, mana: 0, desc: "Passive: HP Elixir heals +2 HP & grants +1 Mana!" },
    { id: "mythic_aegis", branch: "ward", tier: 4, req: "elixir_mastery", spCost: 2, mythic: true, icon: "🌟", img: "assets/img/skill-mythic-aegis.webp", name: "Eternal Aegis", active: false, mana: 0, reqCheck: (p) => (p.boss_defeats || 0) >= 1, reqText: "Beat Stage 8 Void Boss", desc: "Passive (2 SP): Start with +2 Armor & reflect +25 DMG!" },
    // Scholar Branch
    { id: "echo_sense", branch: "scholar", tier: 1, req: null, spCost: 1, icon: "🎧", img: "assets/img/skill-echo.webp", name: "Echo Sense", active: false, mana: 0, desc: "Passive: +10% XP & slower audio highlights clues!" },
    { id: "truth_sight", branch: "scholar", tier: 2, req: "echo_sense", spCost: 1, icon: "🔮", img: "assets/img/skill-sight.webp", name: "Truth Sight", active: true, mana: 2, desc: "2 💧: Marks 1 trap tile red (or cuts 2 MCQ)!" },
    { id: "leitner_bane", branch: "scholar", tier: 3, req: "truth_sight", spCost: 1, icon: "🗡️", img: "assets/img/skill-bane.webp", name: "Leitner Bane", active: false, mana: 0, desc: "Passive: 2× Crit DMG + 50% XP on old mistakes!" },
    { id: "mythic_scholar", branch: "scholar", tier: 4, req: "leitner_bane", spCost: 2, mythic: true, icon: "📖", img: "assets/img/skill-mythic-scholar.webp", name: "Grand Scholar", active: false, mana: 0, reqCheck: (p) => (p.mastered_keys || []).length >= 50, reqText: "Master 50 Words", desc: "Passive (2 SP): +35% XP, +25% Shards & 4× Combo +1 HP!" }
  ];

  /* ==================== STORYLINE & CAMPAIGN SEALS ==================== */
  const STORY_SEALS = [
    {
      act: 1,
      title: "Act I · Courtyard of Whispers",
      npcName: "Commander Aldric",
      npcImg: "assets/img/npc-mentor.webp",
      summary: "Ink Wraiths, Shadow Hounds, and Rune Mimics prowl Stages 1–3. Speak true British English to reclaim the Seal of Echoes!",
      unlockCheck: (p) => getTrackStageCleared(p) >= 3
    },
    {
      act: 2,
      title: "Act II · The Broken Archive",
      npcName: "Archivist Lyra",
      npcImg: "assets/img/npc-oracle.webp",
      summary: "Clockwork Gargoyles and Eclipse Knights guard Stages 4–6. Watch their Arcane Ward & strike with Class Skills!",
      unlockCheck: (p) => getTrackStageCleared(p) >= 6
    },
    {
      act: 3,
      title: "Act III · Storm Observatory",
      npcName: "Master Torin",
      npcImg: "assets/img/npc-smith.webp",
      summary: "The Void Archivist awaits atop Stage 8. Shatter his 2-HP Heavy Charge to claim the Golden Frame & hatch Spark Wyvern!",
      unlockCheck: (p) => (p.boss_defeats || 0) >= 1 || getTrackStageCleared(p) >= 8
    },
    {
      act: 4,
      title: "Act IV · Chronos Crucible",
      npcName: "Commander Aldric",
      npcImg: "assets/img/npc-mentor.webp",
      summary: "Stages 9–10 lead to Chronos Titan, Season 1's Final Boss! Bring your strongest Diablo gear & Magic Skill Tree!",
      unlockCheck: (p) => (p.titan_defeats || 0) >= 1 || getTrackStageCleared(p) >= 10
    }
  ];

  const DAILY_QUEST_DEFS = [
    { id: "trial", label: "Finish 1 Battle", reward: 20 },
    { id: "combo3", label: "Hit 3× Combo", reward: 25 },
    { id: "forge", label: "Clear 1 Forge Word", reward: 30 }
  ];

  /* ==================== ALL 12 v1_core MONSTERS & 10 CAMPAIGN STAGES ==================== */
  const MONSTERS = {
    wraith: { id: "wraith", name: "Ink Wraith", rank: "Act I · Mob", maxHp: 75, img: "assets/img/enemy-1-wraith.webp", anim: null, boss: false, intents: ["strike", "strike", "heavy"] },
    hound: { id: "hound", name: "Shadow Hound", rank: "Act I · Mob", maxHp: 85, img: "assets/img/enemy-18-hound.webp", anim: null, boss: false, intents: ["strike", "heavy", "strike"] },
    mimic: { id: "mimic", name: "Rune Mimic", rank: "Act I · Mob", maxHp: 90, img: "assets/img/enemy-17-mimic.webp", anim: null, boss: false, intents: ["ward", "strike", "heavy"] },
    drake: { id: "drake", name: "Storm Wyvern", rank: "Act I Miniboss", maxHp: 125, img: "assets/img/enemy-3-drake.webp", anim: "assets/anim/anim-boss-drake.mp4", boss: false, intents: ["heavy", "ward", "strike"] },
    gargoyle: { id: "gargoyle", name: "Clockwork Gargoyle", rank: "Act II · Mob", maxHp: 105, img: "assets/img/enemy-2-gargoyle.webp", anim: null, boss: false, intents: ["ward", "strike", "heavy"] },
    scarab: { id: "scarab", name: "Obsidian Scarab", rank: "Act II · Mob", maxHp: 110, img: "assets/img/enemy-19-scarab.webp", anim: null, boss: false, intents: ["ward", "ward", "heavy"] },
    phantom: { id: "phantom", name: "Grimoire Phantom", rank: "Act II · Mob", maxHp: 115, img: "assets/img/enemy-20-phantom.webp", anim: null, boss: false, intents: ["strike", "heavy", "ward"] },
    knight: { id: "knight", name: "Eclipse Knight", rank: "Act II Miniboss", maxHp: 145, img: "assets/img/enemy-7-knight.webp", anim: null, boss: false, intents: ["ward", "heavy", "strike"] },
    golem: { id: "golem", name: "Rune Golem", rank: "Act III · Elite", maxHp: 150, img: "assets/img/enemy-5-golem.webp", anim: null, boss: false, intents: ["ward", "heavy", "strike"] },
    serpent: { id: "serpent", name: "Astral Serpent", rank: "Act III · Elite", maxHp: 155, img: "assets/img/enemy-6-serpent.webp", anim: null, boss: false, intents: ["strike", "heavy", "ward"] },
    void_boss: {
      id: "void_boss", name: "The Void Archivist", rank: "Act III Boss", maxHp: 190,
      img: "assets/img/enemy-4-boss.webp", anim: "assets/anim/anim-boss-void.mp4", boss: true, intents: ["ward", "heavy"],
      warnTitle: "Boss: The Void Archivist",
      warnDesc: "Watch his Arcane Ward & Heavy Charge (2 HP)! Defeat him to unlock the Golden Frame, Shadow Sentinel & hatch Spark Wyvern!"
    },
    titan: {
      id: "titan", name: "Chronos Titan", rank: "Final Boss", maxHp: 240,
      img: "assets/img/enemy-8-titan.webp", anim: "assets/anim/anim-boss-titan.mp4", boss: true, isFinalBoss: true, intents: ["heavy", "ward"],
      warnTitle: "Final Boss: Chronos Titan",
      warnDesc: "Season 1's supreme guardian! Save Aegis Slam, Nova Rupture & Mana Shield for his Enraged 2-HP Heavy Charge!"
    }
  };

  const CAMPAIGN_STAGES = [
    { stage: 1, act: 1, name: "Whispering Courtyard", tier: 1, waves: ["wraith", "hound"], isBoss: false },
    { stage: 2, act: 1, name: "Mimic Cloister", tier: 2, waves: ["mimic", "wraith"], isBoss: false },
    { stage: 3, act: 1, name: "Tempest Spire (Miniboss)", tier: 3, waves: ["hound", "drake"], isBoss: false },
    { stage: 4, act: 2, name: "Clockwork Stacks", tier: 4, waves: ["gargoyle", "scarab"], isBoss: false },
    { stage: 5, act: 2, name: "Haunted Scriptorium", tier: 5, waves: ["phantom", "gargoyle"], isBoss: false },
    { stage: 6, act: 2, name: "Eclipse Bridge (Miniboss)", tier: 6, waves: ["scarab", "knight"], isBoss: false },
    { stage: 7, act: 3, name: "Astral Conduit", tier: 7, waves: ["golem", "serpent"], isBoss: false },
    { stage: 8, act: 3, name: "Observatory Apex · Void Boss", tier: 8, waves: ["serpent", "void_boss"], isBoss: true },
    { stage: 9, act: 4, name: "Hall of Echoes", tier: 9, waves: ["golem", "knight"], isBoss: false },
    { stage: 10, act: 4, name: "Chronos Crucible · Final Boss", tier: 10, waves: ["knight", "titan"], isBoss: true }
  ];

  const DIAGNOSTIC_WAVES = ["wraith", "gargoyle", "drake", "void_boss"];
  const ENCOUNTER_WAVES = Object.values(MONSTERS);

  /* ---------------- HKT (UTC+8) Time Helpers ---------------- */
  function nowHKTParts(date = new Date()) {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Hong_Kong",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
    const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
    const timeStr = `${parts.hour}:${parts.minute}:${parts.second}`;
    return { date: dateStr, time: timeStr, iso: `${dateStr}T${timeStr}+08:00` };
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, "0")}`;
  }

  /* ---------------- Persistence (aeq_save_v1, Backward-Compatible v2) ---------------- */
  function defaultDailyQuests() {
    return { date: nowHKTParts().date, trial: false, combo3: false, forge: false };
  }

  function defaultSave() {
    return {
      version: 1,
      profile: {
        name: "Cadet",
        house: "storm",
        avatar: "ranger",
        class_id: "ranger",
        starter_class: null,
        frame: "bronze",
        companion: null,
        track: "track_a",
        cefr_start: "A2",
        diagnostic_done: false,
        diagnostic_scores: null,
        stage_cleared: { track_a: 0, track_b: 0, track_p5: 0 },
        p5_mode: "all",
        category_stats: {},
        xp: 0,
        level: 1,
        shards: 0,
        streak_days: 0,
        last_play_date: null,
        owned_gear: [],
        slots: { head: null, weapon: null, armor: null, amulet: null, offhand: null, relic: null },
        gear_ranks: {},
        owned_pets: [],
        equipped_pet: null,
        skills: [],
        skill_points: 1, // 1 Starter SP at Lv.1 so players immediately taste the Magic Skill Tree!
        respecs_used: 0,
        battles_won: 0,
        boss_defeats: 0,
        titan_defeats: 0,
        heroic_wins: 0,
        flawless_wins: 0,
        heroic_mode: false,
        graduated_count: 0,
        mastered_keys: [],
        recent_q_ids: [],
        last_battle_q_ids: [],
        trophies: [],
        unlocked_frames: ["bronze"],
        bestiary: {},
        story_seen_acts: [],
        tutorial_seen: false,
        daily_quests: defaultDailyQuests(),
        v2_migrated: true
      },
      leitner_pool: {},
      session_logs: []
    };
  }

  function normalizeSave(parsed) {
    const base = defaultSave();
    const p = { ...base.profile, ...(parsed.profile || {}) };
    if (!Array.isArray(p.owned_gear)) p.owned_gear = [];
    if (!Array.isArray(p.owned_pets)) p.owned_pets = [];
    if (!Array.isArray(p.skills)) p.skills = [];
    if (!Array.isArray(p.story_seen_acts)) p.story_seen_acts = [];
    if (!Array.isArray(p.mastered_keys)) p.mastered_keys = [];
    if (!Array.isArray(p.recent_q_ids)) p.recent_q_ids = [];
    if (!Array.isArray(p.last_battle_q_ids)) p.last_battle_q_ids = [];
    if (!Array.isArray(p.trophies)) p.trophies = [];
    if (!Array.isArray(p.unlocked_frames) || p.unlocked_frames.length === 0) p.unlocked_frames = ["bronze"];
    if (!p.stage_cleared || typeof p.stage_cleared !== "object") {
      p.stage_cleared = { track_a: 0, track_b: 0, track_p5: 0 };
    } else {
      p.stage_cleared = {
        track_a: p.stage_cleared.track_a || 0,
        track_b: p.stage_cleared.track_b || 0,
        track_p5: p.stage_cleared.track_p5 || 0
      };
    }
    if (p.track !== "track_a" && p.track !== "track_b" && p.track !== "track_p5") p.track = "track_a";
    if (!["all", "usage", "reading", "vocab", "weakness"].includes(p.p5_mode)) p.p5_mode = "all";
    if (!p.category_stats || typeof p.category_stats !== "object") p.category_stats = {};
    if (!FRAME_CATALOG.some((f) => f.id === p.frame)) p.frame = "bronze";
    if (!p.slots || typeof p.slots !== "object") {
      p.slots = { ...base.profile.slots };
    } else {
      p.slots = { ...base.profile.slots, ...p.slots };
    }
    if (!p.gear_ranks || typeof p.gear_ranks !== "object") p.gear_ranks = {};
    if (!p.bestiary || typeof p.bestiary !== "object") p.bestiary = {};

    // Migrate Phase 1.2 equipped_gear / avatar seamlessly
    if (p.equipped_gear && !p.v2_migrated) {
      const g = GEAR_CATALOG.find((x) => x.id === p.equipped_gear);
      if (g) p.slots[g.slot] = g.id;
    }
    if (!p.class_id || !CLASSES[p.class_id]) {
      p.class_id = CLASSES[p.avatar] ? p.avatar : "ranger";
    }
    p.avatar = p.class_id;
    if (!p.equipped_pet && p.companion) p.equipped_pet = p.companion;

    // Retroactively grant SP for existing saves upgrading to v2.0
    if (!p.v2_migrated) {
      const expectedTotalSp = Math.max(1, p.level);
      p.skill_points = Math.max(0, expectedTotalSp - p.skills.length);
      p.v2_migrated = true;
    }

    const today = nowHKTParts().date;
    if (!p.daily_quests || p.daily_quests.date !== today) {
      p.daily_quests = { date: today, trial: false, combo3: false, forge: false };
    }
    return {
      version: 1,
      profile: p,
      leitner_pool: parsed.leitner_pool && typeof parsed.leitner_pool === "object" ? parsed.leitner_pool : {},
      session_logs: Array.isArray(parsed.session_logs) ? parsed.session_logs : []
    };
  }

  function loadProfilesStore() {
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.slots) && parsed.slots.length > 0) {
          const slots = parsed.slots
            .filter((sl) => sl && sl.id && sl.save)
            .slice(0, MAX_HERO_SLOTS)
            .map((sl) => ({ id: String(sl.id), save: normalizeSave(sl.save) }));
          if (slots.length > 0) {
            const activeId = slots.some((sl) => sl.id === parsed.activeId) ? parsed.activeId : slots[0].id;
            return { activeId, slots };
          }
        }
      }
    } catch (_err) {}

    let legacySave = defaultSave();
    try {
      const rawLegacy = localStorage.getItem(SAVE_KEY);
      if (rawLegacy) legacySave = normalizeSave(JSON.parse(rawLegacy));
    } catch (_err) {}
    const store = { activeId: "hero_1", slots: [{ id: "hero_1", save: legacySave }] };
    try { localStorage.setItem(PROFILES_KEY, JSON.stringify(store)); } catch (_err) {}
    return store;
  }

  function persistProfilesStore(store) {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(store));
    } catch (_err) {
      showToast("Storage full — export backup code in Parent Vault.");
    }
  }

  function loadSave() {
    profilesStore = loadProfilesStore();
    const active = profilesStore.slots.find((sl) => sl.id === profilesStore.activeId) || profilesStore.slots[0];
    return normalizeSave(active.save);
  }

  function persistSave(s) {
    try {
      s.profile.companion = s.profile.equipped_pet;
      s.profile.avatar = s.profile.class_id;
      if (profilesStore && Array.isArray(profilesStore.slots) && profilesStore.slots.length > 0) {
        const slot = profilesStore.slots.find((sl) => sl.id === profilesStore.activeId) || profilesStore.slots[0];
        slot.save = s;
        profilesStore.activeId = slot.id;
        localStorage.setItem(PROFILES_KEY, JSON.stringify(profilesStore));
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    } catch (_err) {
      showToast("Storage full — export backup code in Parent Vault.");
    }
  }

  function encodeSaveBase64(s) {
    const json = JSON.stringify(s);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeSaveBase64(code) {
    const clean = code.trim().replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object" || !parsed.profile || !Array.isArray(parsed.session_logs)) {
      throw new Error("Invalid backup structure");
    }
    return normalizeSave(parsed);
  }

  /* ---------------- Audio Engine (Web Audio + Fallback) ---------------- */
  let audioCtx = null;
  const decodedCache = new Map();
  let currentSource = null;
  let fallbackAudioEl = null;
  let sfxEnabled = localStorage.getItem(SFX_KEY) !== "false";

  function ensureAudioContext() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function stopCurrentSpeech() {
    if (currentSource) {
      try { currentSource.stop(); } catch (_e) {}
      currentSource = null;
    }
    if (fallbackAudioEl) {
      try { fallbackAudioEl.pause(); fallbackAudioEl.currentTime = 0; } catch (_e) {}
    }
  }

  async function playEnGbAudio(url, rate = 1.0) {
    if (!url) return false;
    stopCurrentSpeech();
    const btn = document.getElementById("btn-play-audio");
    if (btn) btn.classList.add("playing");

    const ctx = ensureAudioContext();
    if (ctx) {
      try {
        let buffer = decodedCache.get(url);
        if (!buffer) {
          const resp = await fetch(url);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const arr = await resp.arrayBuffer();
          buffer = await new Promise((resolve, reject) => {
            const p = ctx.decodeAudioData(arr.slice(0), resolve, reject);
            if (p && typeof p.then === "function") p.then(resolve, reject);
          });
          decodedCache.set(url, buffer);
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = rate;
        src.connect(ctx.destination);
        currentSource = src;
        src.onended = () => {
          if (currentSource === src) currentSource = null;
          if (btn) btn.classList.remove("playing");
        };
        src.start(0);
        return true;
      } catch (_err) {}
    }

    try {
      if (!fallbackAudioEl) fallbackAudioEl = new Audio();
      fallbackAudioEl.src = url;
      fallbackAudioEl.playbackRate = rate;
      fallbackAudioEl.onended = () => { if (btn) btn.classList.remove("playing"); };
      fallbackAudioEl.onerror = () => { if (btn) btn.classList.remove("playing"); };
      await fallbackAudioEl.play();
      return true;
    } catch (_err) {
      if (btn) btn.classList.remove("playing");
      showToast("Tap 'Play en-GB' to unlock audio on this device.");
      return false;
    }
  }

  function playSfx(kind) {
    if (!sfxEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    function tone(freq, start, dur, type = "triangle", gainPeak = 0.09) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    }

    if (kind === "hit") {
      tone(523.25, now, 0.12, "triangle", 0.09);
      tone(783.99, now + 0.07, 0.18, "sine", 0.10);
    } else if (kind === "crit") {
      tone(587.33, now, 0.10, "sawtooth", 0.07);
      tone(880, now + 0.06, 0.15, "triangle", 0.10);
      tone(1174.66, now + 0.12, 0.25, "sine", 0.11);
    } else if (kind === "skill") {
      tone(440, now, 0.09, "sine", 0.09);
      tone(659.25, now + 0.06, 0.12, "triangle", 0.10);
      tone(1046.5, now + 0.12, 0.22, "sine", 0.10);
    } else if (kind === "miss") {
      tone(190, now, 0.15, "sawtooth", 0.09);
      tone(130, now + 0.10, 0.24, "square", 0.07);
    } else if (kind === "block") {
      tone(620, now, 0.08, "sine", 0.08);
      tone(930, now + 0.06, 0.16, "triangle", 0.09);
    } else if (kind === "heal") {
      tone(440, now, 0.12, "sine", 0.08);
      tone(659.25, now + 0.08, 0.14, "sine", 0.08);
      tone(880, now + 0.16, 0.22, "sine", 0.09);
    } else if (kind === "chest") {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, now + i * 0.075, 0.26, "triangle", 0.10));
    } else if (kind === "victory") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, now + i * 0.09, 0.25, "triangle", 0.09));
    } else if (kind === "tap") {
      tone(660, now, 0.04, "sine", 0.035);
    }
  }

  /* ---------------- App State ---------------- */
  let profilesStore = null;
  let selectedNewClass = "weaver";
  let selectedNewTrack = "track_p5";
  let save = loadSave();
  let packs = { diagnostic: null, track_a: null, track_b: null, track_p5: null };
  let questionByKey = {};
  let passageById = {};
  let packsLoadedPromise = null;
  let session = null;
  let pendingResult = null;
  let selectedSlot = "weapon";
  let selectedSkillBranch = "magic";
  let cachedCount = 0;
  let essentialCount = 396;
  let swStateLabel = "Ready";
  let feedbackDelayTimer = null;
  let storyContinueCb = null;

  function getTrackStageCleared(p = save.profile) {
    const tr = normalizeTrackId(p.track);
    return (p.stage_cleared && p.stage_cleared[tr]) || 0;
  }

  function makeV2Ctx() {
    return {
      session,
      escapeHtml,
      shuffle,
      playSfx,
      resolveTurn,
      showToast,
      getPassageById: (id) => passageById[id] || null
    };
  }

  function applyHeroGearVisuals(triggerFlash = false) {
    const p = save.profile;
    const slots = p.slots || {};
    const equippedItems = Object.values(slots).map((id) => getGearById(id)).filter(Boolean);
    const hasMythic = equippedItems.some((g) => g.rarity === "mythic");
    let auraCls = "";
    if (hasMythic) auraCls = "gear-aura-mythic";
    else if (hasEquippedGear("wand_frost")) auraCls = "gear-aura-ice";
    else if (hasEquippedGear("wand_ember") || hasEquippedGear("relic_phoenix")) auraCls = "gear-aura-fire";
    else if (hasEquippedGear("grimoire_arcane") || hasEquippedGear("circlet") || hasEquippedGear("lantern")) auraCls = "gear-aura-arcane";

    const auraClasses = ["gear-aura-fire", "gear-aura-ice", "gear-aura-arcane", "gear-aura-mythic"];
    [document.querySelector(".paperdoll-hero-box"), document.querySelector(".avatar-stage"), $("hero-battle-wrap")].forEach((el) => {
      if (!el) return;
      el.classList.remove(...auraClasses);
      if (auraCls) el.classList.add(auraCls);
    });

    const auraRing = $("paperdoll-aura-ring");
    if (auraRing) {
      auraRing.classList.remove(...auraClasses);
      if (auraCls) auraRing.classList.add(auraCls);
    }

    const eqWeapon = getGearById(slots.weapon);
    const floatW = $("paperdoll-float-weapon");
    if (floatW) {
      if (eqWeapon) {
        floatW.src = eqWeapon.img;
        floatW.alt = eqWeapon.name;
        floatW.style.display = "block";
      } else {
        floatW.style.display = "none";
      }
    }

    const eqOff = getGearById(slots.offhand);
    const floatO = $("paperdoll-float-offhand");
    if (floatO) {
      if (eqOff) {
        floatO.src = eqOff.img;
        floatO.alt = eqOff.name;
        floatO.style.display = "block";
      } else {
        floatO.style.display = "none";
      }
    }

    const eqHead = getGearById(slots.head);
    const crownFx = $("paperdoll-crown-fx");
    if (crownFx) {
      if (eqHead) {
        crownFx.textContent = eqHead.id === "hat_archmage" ? "👑" : "💎";
        crownFx.title = eqHead.name;
        crownFx.style.display = "block";
      } else {
        crownFx.style.display = "none";
      }
    }

    if (triggerFlash) {
      const box = document.querySelector(".paperdoll-hero-box");
      if (box) retriggerClass(box, "gear-swap-flash");
    }
  }

  function getCurrentStageNum(p = save.profile) {
    return Math.min(10, getTrackStageCleared(p) + 1);
  }

  function getRankInfo(p = save.profile) {
    const cleared = getTrackStageCleared(p);
    if (cleared >= 10 || (p.track === "track_b" && cleared >= 8)) {
      return { name: "Mythic Sovereign", img: "assets/img/rank-5-mythic.webp" };
    }
    if (cleared >= 8 || (p.track === "track_b" && cleared >= 4)) {
      return { name: "Platinum Archon", img: "assets/img/rank-4-platinum.webp" };
    }
    if (cleared >= 5 || p.track === "track_b") {
      return { name: "Gold Vanguard", img: "assets/img/rank-3-gold.webp" };
    }
    if (cleared >= 2 || p.cefr_start === "A2") {
      return { name: "Silver Scholar", img: "assets/img/rank-2-silver.webp" };
    }
    return { name: "Bronze Cadet", img: "assets/img/rank-1-bronze.webp" };
  }

  function getFrameImg(p = save.profile) {
    const fr = FRAME_CATALOG.find((f) => f.id === p.frame) || FRAME_CATALOG[0];
    return fr.img;
  }

  function evaluateUnlocksAndTrophies(meta = {}) {
    const p = save.profile;
    const newlyUnlocked = [];

    // Streak & Mythic pets (FREE unlocks!)
    PET_CATALOG.forEach((pet) => {
      if (p.owned_pets.includes(pet.id)) return;
      if (pet.streakUnlock && (p.streak_days || 0) >= pet.streakUnlock) {
        p.owned_pets.push(pet.id);
        newlyUnlocked.push(`🐾 Companion Unlocked: ${pet.name}!`);
      } else if (pet.mythicUnlock && pet.reqCheck && pet.reqCheck(p)) {
        p.owned_pets.push(pet.id);
        newlyUnlocked.push(`🌟 MYTHIC Companion Unlocked: ${pet.name}!`);
      }
    });

    // Unlockable Avatar Frames
    FRAME_CATALOG.forEach((fr) => {
      if (fr.check(p) && !p.unlocked_frames.includes(fr.id)) {
        p.unlocked_frames.push(fr.id);
        p.frame = fr.id;
        newlyUnlocked.push(`✨ New Frame: ${fr.name}!`);
      }
    });

    const vocabMastered = (p.mastered_keys || []).filter((k) => k.startsWith("vocab:")).length;
    const grammarMastered = (p.mastered_keys || []).filter((k) => k.startsWith("grammar:")).length;

    const checks = {
      first_victory: (p.battles_won || 0) >= 1,
      flawless: !!meta.flawlessStage,
      speedrun: !!meta.speedrunStage,
      comeback: (p.graduated_count || 0) >= 5,
      streak_7: (p.streak_days || 0) >= 7,
      vocab_master: vocabMastered >= 50,
      grammar_lord: (p.boss_defeats || 0) >= 1 || getTrackStageCleared(p) >= 8 || grammarMastered >= 25
    };

    TROPHY_CATALOG.forEach((tr) => {
      if (checks[tr.id] && !p.trophies.includes(tr.id)) {
        p.trophies.push(tr.id);
        p.shards += 15;
        newlyUnlocked.push(`🏆 Trophy: ${tr.name} (+15 ✦)!`);
      }
    });

    if (newlyUnlocked.length > 0) {
      persistSave(save);
      setTimeout(() => showToast(newlyUnlocked[0]), 600);
    }
    return newlyUnlocked;
  }

  const $ = (id) => document.getElementById(id);

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function retriggerClass(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function xpForNextLevel(level) {
    return 100 + (level - 1) * 50;
  }

  function addXpAndCheckLevel(amount) {
    let leveledUp = false;
    save.profile.xp += amount;
    while (save.profile.xp >= xpForNextLevel(save.profile.level)) {
      save.profile.xp -= xpForNextLevel(save.profile.level);
      save.profile.level += 1;
      save.profile.skill_points = (save.profile.skill_points || 0) + 1;
      leveledUp = true;
    }
    return leveledUp;
  }

  function updateStreak() {
    const today = nowHKTParts().date;
    const last = save.profile.last_play_date;
    if (last === today) return;
    if (last) {
      const d1 = new Date(`${last}T00:00:00+08:00`);
      const d2 = new Date(`${today}T00:00:00+08:00`);
      const diffDays = Math.round((d2 - d1) / 86400000);
      save.profile.streak_days = diffDays === 1 ? save.profile.streak_days + 1 : 1;
    } else {
      save.profile.streak_days = 1;
    }
    save.profile.last_play_date = today;
  }

  function ensureTodayDailyQuests() {
    const today = nowHKTParts().date;
    if (!save.profile.daily_quests || save.profile.daily_quests.date !== today) {
      save.profile.daily_quests = { date: today, trial: false, combo3: false, forge: false };
    }
    return save.profile.daily_quests;
  }

  function completeDailyQuest(id) {
    const dq = ensureTodayDailyQuests();
    if (dq[id]) return 0;
    const def = DAILY_QUEST_DEFS.find((d) => d.id === id);
    if (!def) return 0;
    dq[id] = true;
    save.profile.shards += def.reward;
    persistSave(save);
    showToast(`⭐ Daily Quest Done: ${def.label} (+${def.reward} ✦)!`);
    return def.reward;
  }

  function getGearById(id) { return GEAR_CATALOG.find((g) => g.id === id) || null; }
  function getPetById(id) { return PET_CATALOG.find((p) => p.id === id) || null; }
  function getSkillById(id) { return SKILL_TREE.find((s) => s.id === id) || null; }
  function hasSkill(id) { return save.profile.skills.includes(id); }
  function hasEquippedGear(id) { return Object.values(save.profile.slots || {}).includes(id); }
  function getEffectiveManaCost(sk) {
    if (!sk || !sk.mana) return 0;
    return hasEquippedGear("wand_elder") ? Math.max(1, sk.mana - 1) : sk.mana;
  }

  function computeHeroStats() {
    const p = save.profile;
    const cls = CLASSES[p.class_id] || CLASSES.ranger;
    let atk = cls.baseAtk + (p.level - 1) * 2;
    let crit = cls.baseCrit;
    let armor = cls.baseArmor + (hasSkill("mythic_aegis") ? 2 : 0);
    let maxHp = p.heroic_mode ? Math.max(3, cls.baseHp - 1) : cls.baseHp;
    let shardPct = (p.heroic_mode ? 50 : 0) + (hasSkill("mythic_scholar") ? 25 : 0);
    let startMana = 0;
    let maxMana = hasEquippedGear("amulet_infinity") ? 6 : 5;

    Object.values(p.slots || {}).forEach((gid) => {
      const g = getGearById(gid);
      if (!g) return;
      const rank = p.gear_ranks[gid] || 0;
      atk += g.atk + rank * 3;
      crit += g.crit + (rank >= 2 ? 5 : 0);
      armor += g.armor;
      if (gid === "amulet") shardPct += 25;
      if (gid === "amulet_infinity") shardPct += 50;
      if (gid === "circlet") startMana += 2;
      if (gid === "hat_archmage") startMana += 3;
      if (gid === "wand_elder") startMana += 2;
      if (gid === "wand_frost") startMana += 1;
      if (gid === "grimoire_arcane") startMana += 1;
      if (gid === "cloak") maxHp += 1;
      if (gid === "robe_celestial") maxHp += 2;
    });

    return { cls, atk, crit: Math.min(80, crit), armor, maxHp, shardPct, startMana, maxMana };
  }

  function switchScreen(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(`screen-${name}`).classList.add("active");

    const backdrop = $("backdrop");
    const homeImg = $("home-img-bg");
    const battleImg = $("battle-img-bg");

    if (name === "home" || name === "result") {
      backdrop.classList.remove("battle-dim");
      homeImg.style.display = "block";
      battleImg.style.display = "none";
    } else {
      backdrop.classList.add("battle-dim");
      homeImg.style.display = "none";
      battleImg.style.display = "block";
    }
  }

  /* ---------------- Home Rendering ---------------- */
  function renderDailyQuests() {
    const dq = ensureTodayDailyQuests();
    const grid = $("daily-quests-grid");
    grid.innerHTML = "";
    let doneCount = 0;
    DAILY_QUEST_DEFS.forEach((def) => {
      const isDone = !!dq[def.id];
      if (isDone) doneCount++;
      const div = document.createElement("div");
      div.className = "quest-chip" + (isDone ? " done" : "");
      div.innerHTML = `
        <img class="quest-stamp" src="assets/img/ui-daily-stamp.webp" alt="Done">
        <strong>${escapeHtml(def.label)}</strong>
        <span>${isDone ? "Done ✓" : `+${def.reward} ✦`}</span>
      `;
      grid.appendChild(div);
    });
    $("daily-progress-text").textContent = `${doneCount} / ${DAILY_QUEST_DEFS.length} Done`;
  }

  function renderClassPicker() {
    const grid = $("class-picker-grid");
    grid.innerHTML = "";
    const p = save.profile;

    Object.values(CLASSES).forEach((cls) => {
      const unlocked = cls.isUnlocked(p) || p.starter_class === cls.id || p.class_id === cls.id;
      const selected = p.class_id === cls.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-choice" + (selected ? " selected" : "") + (!unlocked ? " locked-class" : "");
      btn.innerHTML = `
        <img class="spotlight-art" src="${cls.img}" alt="">
        <div class="mini-choice-text">
          <strong>${escapeHtml(cls.name)}</strong>
          <small>${unlocked ? escapeHtml(cls.role) : `🔒 ${escapeHtml(cls.unlockText)}`}</small>
        </div>
      `;
      btn.addEventListener("click", () => {
        if (!unlocked) {
          playSfx("miss");
          showToast(`Unlock ${cls.name}: ${cls.unlockText}`);
          return;
        }
        playSfx("tap");
        p.class_id = cls.id;
        persistSave(save);
        renderHome();
      });
      grid.appendChild(btn);
    });

    const activeCls = CLASSES[p.class_id] || CLASSES.ranger;
    $("class-passive-banner").innerHTML = `
      <strong style="color:var(--gold);">${activeCls.skill.icon} ${escapeHtml(activeCls.skill.name)} (${activeCls.skill.mana} 💧):</strong>
      ${escapeHtml(activeCls.skill.desc)} ·
      <span style="color:var(--cyan);">Passive: ${escapeHtml(activeCls.passiveDesc)}</span>
    `;
  }

  function renderHome() {
    const p = save.profile;
    const stats = computeHeroStats();
    const cls = stats.cls;
    const reqXp = xpForNextLevel(p.level);
    const pct = Math.min(100, Math.round((p.xp / reqXp) * 100));

    const profBtn = $("btn-open-profiles");
    if (profBtn && profilesStore && Array.isArray(profilesStore.slots)) {
      profBtn.textContent = `👥 Heroes (${profilesStore.slots.length}/${MAX_HERO_SLOTS})`;
    }
    $("hero-name-input").value = p.name;
    $("hero-level-badge").textContent = `LV. ${p.level}`;
    $("home-sp-pill").textContent = `${p.skill_points || 0} SP`;
    $("hero-class-label").textContent = cls.name;
    $("hero-house-label").textContent = (HOUSES[p.house] || HOUSES.storm).name;
    $("hero-stats-mini").textContent = `ATK ${stats.atk} · CRIT ${stats.crit}% · 🛡️${stats.armor}`;
    $("hero-xp-fill").style.width = `${pct}%`;
    $("hero-xp-text").textContent = `${p.xp} / ${reqXp} XP`;
    $("hud-streak").textContent = `${p.streak_days}d`;
    $("hud-shards").textContent = String(p.shards);
    $("btn-sfx-toggle").textContent = sfxEnabled ? "🔊" : "🔇";

    $("home-avatar-img").src = cls.img;
    $("home-frame-overlay").src = getFrameImg(p);
    const rankInfo = getRankInfo(p);
    $("home-rank-img").src = rankInfo.img;
    $("home-rank-img").title = rankInfo.name;

    const eqPet = getPetById(p.equipped_pet);
    const petBadge = $("home-pet-badge");
    if (eqPet) {
      petBadge.src = eqPet.img;
      petBadge.classList.add("visible");
    } else {
      petBadge.classList.remove("visible");
    }

    renderClassPicker();

    document.querySelectorAll(".house-btn[data-house]").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.house === p.house);
    });

    $("btn-mode-normal").className = "mode-pill" + (!p.heroic_mode ? " active-normal" : "");
    $("btn-mode-heroic").className = "mode-pill" + (p.heroic_mode ? " active-heroic" : "");

    const p5Row = $("p5-mode-row");
    if (p5Row) {
      const isP5 = p.track === "track_p5";
      p5Row.style.display = isP5 ? "flex" : "none";
      if (isP5) {
        const curP5Mode = p.p5_mode || "all";
        p5Row.querySelectorAll(".p5-mode-btn[data-p5mode]").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.p5mode === curP5Mode);
        });
      }
    }

    // World Map & Sorting Gate Strip + Dynamic Primary CTA
    const trMeta = TRACK_META[p.track] || TRACK_META.track_a;
    const cleared = getTrackStageCleared(p);
    const curStageNum = getCurrentStageNum(p);
    const curStageObj = CAMPAIGN_STAGES[curStageNum - 1] || CAMPAIGN_STAGES[0];

    if (!p.diagnostic_done) {
      $("home-track-title").textContent = "Sorting Gate Ready (20 Qs)";
      $("home-stage-sub").textContent = `CEFR A1–B2 Placement · ${cleared} / 10 Stages`;
      $("btn-start-icon").textContent = "🚪";
      $("btn-start-label").textContent = "Take 20-Q Sorting Trial";
    } else {
      $("home-track-title").textContent = `${trMeta.name} (${trMeta.range})`;
      $("home-stage-sub").textContent = cleared >= 10
        ? `🏆 Season 1 Cleared (10/10) · Replay any Stage!`
        : `Stage ${curStageNum}/10: ${curStageObj.name} · ${cleared} Cleared`;
      $("btn-start-icon").textContent = curStageObj.isBoss ? "💀" : "⚔️";
      $("btn-start-label").textContent = cleared >= 10
        ? "🗺️ Open World Map (10/10)"
        : `Stage ${curStageNum}: ${curStageObj.name}`;
    }

    const dueCount = Object.keys(save.leitner_pool).length;
    $("forge-count-badge").textContent = dueCount === 1 ? "1 word waiting" : `${dueCount} words waiting`;

    const sp = p.skill_points || 0;
    const buyable = GEAR_CATALOG.filter((g) => !p.owned_gear.includes(g.id) && p.level >= g.minLv && (!g.reqCheck || g.reqCheck(p)) && p.shards >= g.cost).length;
    $("armory-sub-badge").textContent = sp > 0
      ? `✨ ${sp} Skill Pt ready!`
      : buyable > 0
        ? `⚔️ ${buyable} gear ready!`
        : `${p.trophies.length}/7 Trophies · Gear`;

    renderDailyQuests();
    applyHeroGearVisuals(false);
  }

  function updateOfflineBadge(text, stateClass) {
    const pill = $("offline-pill");
    pill.classList.remove("offline-caching", "offline-ready", "offline-mode");
    pill.classList.add(stateClass);
    $("offline-status-text").textContent = text;
  }

  function refreshNetworkBadge() {
    if (!navigator.onLine) {
      updateOfflineBadge("Offline ✓", "offline-mode");
    } else if (cachedCount >= 360 || swStateLabel === "All Cached") {
      updateOfflineBadge("Offline Ready ✓", "offline-ready");
    } else if (cachedCount >= 120 && swStateLabel === "Active") {
      updateOfflineBadge("Offline Ready ✓", "offline-ready");
    } else {
      updateOfflineBadge(swStateLabel, "offline-caching");
    }
  }

  /* ==================== DIABLO PAPER-DOLL HERO SHEET & SKILL TREE ==================== */
  function openHeroSheet(initialTab = "gear") {
    playSfx("tap");
    switchSheetTab(initialTab);
    renderHeroSheet();
    $("modal-hero-sheet").classList.add("show");
  }

  function switchSheetTab(tab) {
    document.querySelectorAll(".sheet-tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
    document.querySelectorAll(".sheet-pane").forEach((p) => p.classList.toggle("active", p.id === `pane-${tab}`));
  }

  function renderHeroSheet() {
    const p = save.profile;
    const stats = computeHeroStats();
    const cls = stats.cls;
    $("sheet-shards").textContent = String(p.shards);

    // Center Full-Body Hero Paper-Doll
    $("paperdoll-hero-img").src = cls.img;
    $("paperdoll-class-banner").textContent = `LV.${p.level} ${cls.name}`;

    // Pet pedestal
    const eqPet = getPetById(p.equipped_pet);
    $("paperdoll-pet-img").src = eqPet ? eqPet.img : "assets/img/ui-locked-monolith.webp";
    $("paperdoll-pet-label").textContent = eqPet ? eqPet.name : "Equip Companion";

    // 6 Diablo Equipment Slots
    ["head", "weapon", "armor", "amulet", "offhand", "relic"].forEach((slotKey) => {
      const btn = $(`slot-${slotKey}`);
      const meta = SLOT_META[slotKey];
      const eqId = p.slots[slotKey];
      const eqGear = getGearById(eqId);
      const rank = eqId ? (p.gear_ranks[eqId] || 0) : 0;
      const locked = p.level < meta.minLv && !eqGear;

      let rarityCls = "";
      if (eqGear) {
        rarityCls = eqGear.rarity === "mythic"
          ? "rarity-mythic"
          : rank >= 3
            ? "rarity-legendary"
            : rank >= 2
              ? "rarity-rare"
              : `rarity-${eqGear.rarity}`;
      }
      btn.className = `equip-slot ${rarityCls}${selectedSlot === slotKey ? " selected-slot" : ""}${locked ? " locked-slot" : ""}`;

      if (eqGear) {
        btn.innerHTML = `
          <img class="gear-pet-art" src="${eqGear.img}" alt="${escapeHtml(eqGear.name)}">
          ${rank > 0 ? `<span class="slot-rank-badge">+${rank}</span>` : ""}
          <span class="slot-tag">${escapeHtml(meta.label)}</span>
        `;
      } else {
        btn.innerHTML = `
          <img class="spotlight-art" src="assets/img/ui-locked-monolith.webp" alt="">
          <span class="slot-tag">${locked ? `🔒 Lv.${meta.minLv}` : meta.label}</span>
        `;
      }
    });

    // Live Combat Stats Ribbon
    $("paperdoll-stats-ribbon").innerHTML = `
      <div class="stat-chip"><strong>⚔️ ${stats.atk}</strong><small>Attack</small></div>
      <div class="stat-chip"><strong>🛡️ ${stats.armor}</strong><small>Armor</small></div>
      <div class="stat-chip"><strong>🎯 ${stats.crit}%</strong><small>Crit</small></div>
      <div class="stat-chip"><strong>💧 ${stats.maxMana}</strong><small>Max Mana</small></div>
    `;

    applyHeroGearVisuals(false);
    renderSlotInspector();
    renderSkillTree();
    renderChronicle();
  }

  function renderSlotInspector() {
    const p = save.profile;
    const list = $("inspector-list");
    list.innerHTML = "";

    if (selectedSlot === "pet") {
      $("inspector-title").textContent = "🐉 Companion Pedestal (8)";
      $("inspector-tip").textContent = "Assists on Combo!";
      PET_CATALOG.forEach((pet) => {
        const owned = p.owned_pets.includes(pet.id);
        const equipped = p.equipped_pet === pet.id;
        const isSpecial = !!pet.bossUnlock || !!pet.streakUnlock || !!pet.mythicUnlock;
        const canBuy = !owned && !isSpecial && p.shards >= pet.cost;
        const lockedLabel = pet.bossUnlock
          ? "Stage 8 Boss"
          : pet.streakUnlock
            ? `${pet.streakUnlock}d Streak`
            : pet.mythicUnlock
              ? "Mythic Goal"
              : `Hatch ${pet.cost}✦`;
        const row = document.createElement("div");
        row.className = "forge-item-row" + (equipped ? " equipped" : "");
        row.innerHTML = `
          <img class="gear-pet-art" src="${pet.img}" alt="${escapeHtml(pet.name)}">
          <div class="forge-item-copy">
            <strong>${escapeHtml(pet.name)}${pet.mythicUnlock ? ` <span class="rarity-pill mythic">Mythic</span>` : ""}</strong>
            <span class="affix">${escapeHtml(pet.desc)}</span>
            ${!owned && pet.mythicUnlock && pet.reqProgress ? `<span class="req-note">🔒 ${escapeHtml(pet.reqText)} · ${escapeHtml(pet.reqProgress(p))}</span>` : ""}
          </div>
          <div class="forge-actions">
            <button type="button" class="loot-action-btn ${equipped ? "equipped" : owned ? "equip" : canBuy ? "" : "locked-btn"}">
              ${equipped ? "Equipped ✓" : owned ? "Equip" : lockedLabel}
            </button>
          </div>
        `;
        row.querySelector("button").addEventListener("click", () => {
          if (equipped) { p.equipped_pet = null; }
          else if (owned) { p.equipped_pet = pet.id; playSfx("heal"); showToast(`${pet.name} joined you!`); }
          else if (pet.bossUnlock) { showToast("Defeat Stage 8 Boss (The Void Archivist) to hatch FREE!"); return; }
          else if (pet.streakUnlock) { showToast(`Reach a ${pet.streakUnlock}-day streak to unlock ${pet.name} FREE!`); return; }
          else if (pet.mythicUnlock) { showToast(`Unlock: ${pet.reqText}`); return; }
          else if (p.shards >= pet.cost) {
            p.shards -= pet.cost;
            p.owned_pets.push(pet.id);
            p.equipped_pet = pet.id;
            playSfx("chest");
            showToast(`Hatched & equipped ${pet.name}!`);
          } else {
            playSfx("miss");
            showToast(`Need ${pet.cost - p.shards} more Star Shards!`);
            return;
          }
          persistSave(save);
          renderHeroSheet();
          renderHome();
        });
        list.appendChild(row);
      });
      return;
    }

    const meta = SLOT_META[selectedSlot];
    const items = GEAR_CATALOG.filter((g) => g.slot === selectedSlot);
    $("inspector-title").textContent = `${meta.label} Slot (${items.length}) · Master Torin's Forge`;
    $("inspector-tip").textContent = p.level < meta.minLv ? `Unlocks at Lv.${meta.minLv}` : "Buy · Equip · Temper (+3)";

    items.forEach((g) => {
      const owned = p.owned_gear.includes(g.id);
      const equipped = p.slots[selectedSlot] === g.id;
      const rank = p.gear_ranks[g.id] || 0;
      const temperCost = g.rarity === "mythic" ? ([50, 80, 120][rank] || 0) : ([30, 50, 75][rank] || 0);
      const lvOk = p.level >= g.minLv;
      const reqOk = !g.reqCheck || g.reqCheck(p);
      const canBuy = !owned && lvOk && reqOk && p.shards >= g.cost;
      const primaryLabel = equipped
        ? "Equipped ✓"
        : owned
          ? "Equip"
          : !lvOk
            ? `🔒 Lv.${g.minLv}`
            : !reqOk
              ? "🔒 Locked"
              : `Buy ${g.cost}✦`;

      const row = document.createElement("div");
      row.className = "forge-item-row" + (equipped ? " equipped" : "");
      row.innerHTML = `
        <img class="gear-pet-art" src="${g.img}" alt="${escapeHtml(g.name)}">
        <div class="forge-item-copy">
          <strong>${escapeHtml(g.name)}${rank > 0 ? ` +${rank}` : ""} <span class="rarity-pill ${g.rarity}">${g.rarity}</span></strong>
          <span class="affix">${escapeHtml(g.affix)}</span>
          <span class="sub-stat">ATK +${g.atk + rank * 3} · CRIT +${g.crit + (rank >= 2 ? 5 : 0)}%${g.armor ? ` · ARMOR +${g.armor}` : ""}</span>
          ${!owned && (!lvOk || !reqOk) ? `<span class="req-note">🔒 ${!lvOk ? `Reach Lv.${g.minLv}` : ""}${!lvOk && !reqOk ? " · " : ""}${!reqOk ? `${escapeHtml(g.reqText)}${g.reqProgress ? ` (${escapeHtml(g.reqProgress(p))})` : ""}` : ""}</span>` : ""}
        </div>
        <div class="forge-actions">
          <button type="button" class="js-primary loot-action-btn ${equipped ? "equipped" : owned ? "equip" : canBuy ? "" : "locked-btn"}">
            ${primaryLabel}
          </button>
          ${owned && rank < 3 ? `<button type="button" class="js-temper loot-action-btn temper">Temper +${rank + 1} (${temperCost}✦)</button>` : ""}
        </div>
      `;

      row.querySelector(".js-primary").addEventListener("click", () => {
        if (equipped) {
          p.slots[selectedSlot] = null;
          playSfx("tap");
        } else if (owned) {
          p.slots[selectedSlot] = g.id;
          playSfx("heal");
          showToast(`Equipped ${g.name}!`);
        } else if (!lvOk) {
          playSfx("miss");
          showToast(`Reach Level ${g.minLv} to unlock ${g.name}!`);
          return;
        } else if (!reqOk) {
          playSfx("miss");
          showToast(`Unlock requirement: ${g.reqText}`);
          return;
        } else if (p.shards >= g.cost) {
          p.shards -= g.cost;
          p.owned_gear.push(g.id);
          p.slots[selectedSlot] = g.id;
          playSfx("chest");
          showToast(`${g.rarity === "mythic" ? "🌟 MYTHIC FORGED: " : "Forged & equipped "}${g.name}!`);
        } else {
          playSfx("miss");
          showToast(`Need ${g.cost - p.shards} more Star Shards!`);
          return;
        }
        persistSave(save);
        renderHeroSheet();
        applyHeroGearVisuals(true);
        renderHome();
      });

      const temperBtn = row.querySelector(".js-temper");
      if (temperBtn) {
        temperBtn.addEventListener("click", () => {
          if (p.shards < temperCost) {
            playSfx("miss");
            showToast(`Need ${temperCost - p.shards} more Shards to temper!`);
            return;
          }
          p.shards -= temperCost;
          p.gear_ranks[g.id] = rank + 1;
          playSfx("chest");
          showToast(`🔥 Tempered ${g.name} to +${rank + 1}!`);
          persistSave(save);
          renderHeroSheet();
          applyHeroGearVisuals(true);
          renderHome();
        });
      }

      list.appendChild(row);
    });
  }

  function renderSkillTree() {
    const p = save.profile;
    const sp = p.skill_points || 0;
    $("skill-sp-display").textContent = `✨ Available Skill Points: ${sp} SP`;
    const respecCost = (p.respecs_used || 0) === 0 ? 0 : 20;
    $("btn-respec-skills").textContent = respecCost === 0 ? "Respec (Free)" : `Respec (${respecCost}✦)`;

    const grid = $("skill-tree-grid");
    grid.className = "";
    grid.innerHTML = "";

    const branches = [
      { key: "magic", title: "🪄 Spells", cls: "magic" },
      { key: "combat", title: "⚔️ Combat", cls: "combat" },
      { key: "ward", title: "🛡️ Ward", cls: "ward" },
      { key: "scholar", title: "🔮 Scholar", cls: "scholar" }
    ];

    const tabs = document.createElement("div");
    tabs.className = "skill-branch-tabs";
    branches.forEach((br) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `skill-branch-tab ${br.cls}` + (selectedSkillBranch === br.key ? " active" : "");
      btn.textContent = br.title;
      btn.addEventListener("click", () => {
        playSfx("tap");
        selectedSkillBranch = br.key;
        renderSkillTree();
      });
      tabs.appendChild(btn);
    });
    grid.appendChild(tabs);

    const track = document.createElement("div");
    track.className = "skill-branch-track";
    SKILL_TREE.filter((s) => s.branch === selectedSkillBranch).forEach((skill) => {
      const spCost = skill.spCost || 1;
      const learned = p.skills.includes(skill.id);
      const reqMet = !skill.req || p.skills.includes(skill.req);
      const extraMet = !skill.reqCheck || skill.reqCheck(p);
      const canLearn = !learned && reqMet && extraMet && sp >= spCost;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "skill-node"
        + (skill.mythic ? " mythic-node" : "")
        + (learned ? " learned" : canLearn ? " unlockable" : "");

      const badgeText = learned
        ? "Learned ✓"
        : canLearn
          ? `Learn (${spCost} SP)`
          : !reqMet
            ? `🔒 Tier ${skill.tier}`
            : !extraMet
              ? "🔒 Challenge"
              : `Need ${spCost} SP`;

      btn.innerHTML = `
        <div class="skill-orb"><img src="${skill.img}" alt="${escapeHtml(skill.name)}"></div>
        <div class="skill-node-copy">
          <strong>T${skill.tier} · ${escapeHtml(skill.name)}${skill.mythic ? ` <span class="rarity-pill mythic">Mythic</span>` : ""}</strong>
          <small>${escapeHtml(skill.desc)}</small>
          ${!learned && !extraMet && skill.reqText ? `<span class="req-note">🔒 Unlock: ${escapeHtml(skill.reqText)}</span>` : ""}
        </div>
        <span class="node-badge">${badgeText}</span>
      `;
      btn.addEventListener("click", () => {
        if (learned) {
          showToast(`${skill.name} already mastered!`);
          return;
        }
        if (!reqMet) {
          playSfx("miss");
          showToast("Learn the skill directly above first!");
          return;
        }
        if (!extraMet) {
          playSfx("miss");
          showToast(`Unlock requirement: ${skill.reqText}`);
          return;
        }
        if (sp < spCost) {
          playSfx("miss");
          showToast(`Need ${spCost} SP — level up from English battles!`);
          return;
        }
        p.skill_points -= spCost;
        p.skills.push(skill.id);
        persistSave(save);
        playSfx("skill");
        showToast(`${skill.mythic ? "🌟 MYTHIC LEARNED: " : "✨ Learned "}${skill.name}!`);
        renderHeroSheet();
        renderHome();
      });
      track.appendChild(btn);
    });

    grid.appendChild(track);
  }

  function renderChronicle() {
    const p = save.profile;
    const sealsDiv = $("chronicle-seals");
    sealsDiv.innerHTML = "";

    STORY_SEALS.forEach((s) => {
      const cleared = s.unlockCheck(p);
      const card = document.createElement("div");
      card.className = "seal-card" + (cleared ? " cleared" : "");
      card.innerHTML = `
        <img class="spotlight-art" src="${s.npcImg}" alt="">
        <div style="flex:1;min-width:0;">
          <div style="font-size:12px;font-weight:900;color:${cleared ? "var(--gold)" : "#fff"};">
            ${cleared ? "🏆 " : "🔒 "}${escapeHtml(s.title)}
          </div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;line-height:1.3;">${escapeHtml(s.summary)}</div>
        </div>
      `;
      sealsDiv.appendChild(card);
    });

    // 7 Academy Trophies
    const trophyDiv = $("trophy-grid");
    trophyDiv.innerHTML = "";
    TROPHY_CATALOG.forEach((tr) => {
      const earned = (p.trophies || []).includes(tr.id);
      const tile = document.createElement("div");
      tile.className = "trophy-tile" + (earned ? " earned" : "");
      tile.innerHTML = `
        <img class="spotlight-art" src="${tr.img}" alt="${escapeHtml(tr.name)}">
        <div style="min-width:0;">
          <strong>${earned ? "✓ " : "🔒 "}${escapeHtml(tr.name)}</strong>
          <small>${escapeHtml(tr.desc)}</small>
        </div>
      `;
      trophyDiv.appendChild(tile);
    });

    // 3 Unlockable Avatar Frames
    const frameDiv = $("frame-picker-row");
    frameDiv.innerHTML = "";
    FRAME_CATALOG.forEach((fr) => {
      const unlocked = (p.unlocked_frames || ["bronze"]).includes(fr.id) || fr.check(p);
      const selected = p.frame === fr.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "frame-chip" + (selected ? " selected" : "") + (!unlocked ? " locked" : "");
      btn.innerHTML = `
        <img src="${fr.img}" alt="${escapeHtml(fr.name)}">
        <span>${escapeHtml(fr.name)}</span>
        <small style="font-size:9px;color:${selected ? "var(--emerald)" : "var(--text-muted)"};">${selected ? "Active ✓" : unlocked ? "Tap to Equip" : `🔒 ${fr.unlockText}`}</small>
      `;
      btn.addEventListener("click", () => {
        if (!unlocked) {
          playSfx("miss");
          showToast(`Unlock ${fr.name}: ${fr.unlockText}`);
          return;
        }
        p.frame = fr.id;
        persistSave(save);
        playSfx("heal");
        renderChronicle();
        renderHome();
      });
      frameDiv.appendChild(btn);
    });

    const bestDiv = $("bestiary-grid");
    bestDiv.innerHTML = "";
    ENCOUNTER_WAVES.forEach((w) => {
      const kills = p.bestiary[w.id] || 0;
      const tile = document.createElement("div");
      tile.className = "bestiary-tile";
      tile.innerHTML = `
        <img class="spotlight-art" src="${w.img}" alt="${escapeHtml(w.name)}">
        <strong>${escapeHtml(w.name)}</strong>
        <small>${kills > 0 ? `Slain ×${kills}` : "Undefeated"}</small>
      `;
      bestDiv.appendChild(tile);
    });
  }

  /* ==================== 10-STAGE WORLD MAP & DIAGNOSTIC MODALS ==================== */
  function openDiagnosticIntro() {
    playSfx("tap");
    $("modal-diagnostic-intro").classList.add("show");
    const vid = $("diag-gate-video");
    if (vid) vid.play().catch(() => {});
  }

  function openWorldMap() {
    playSfx("tap");
    renderWorldMap();
    $("modal-world-map").classList.add("show");
  }

  function renderWorldMap() {
    const p = save.profile;
    const trMeta = TRACK_META[p.track] || TRACK_META.track_a;
    const cleared = getTrackStageCleared(p);
    const maxUnlocked = Math.min(10, cleared + 1);
    const rankInfo = getRankInfo(p);

    $("map-track-label").textContent = `${trMeta.name} (${trMeta.range})`;
    const trQuestCount = (packs[p.track] && Array.isArray(packs[p.track].questions) && packs[p.track].questions.length) || trMeta.defaultCount || 120;
    $("map-progress-label").textContent = `${cleared} / 10 Stages Cleared · ${trQuestCount} Approved Quests`;
    $("map-rank-img").src = rankInfo.img;

    const container = $("world-map-stages");
    container.innerHTML = "";

    const acts = [
      { act: 1, title: "Act I · Courtyard of Whispers (Stages 1–3)" },
      { act: 2, title: "Act II · The Broken Archive (Stages 4–6)" },
      { act: 3, title: "Act III · Storm Observatory (Stages 7–8)" },
      { act: 4, title: "Act IV · Chronos Crucible (Stages 9–10)" }
    ];

    acts.forEach((actDef) => {
      const hdr = document.createElement("div");
      hdr.className = "map-act-header";
      hdr.innerHTML = `<span>${escapeHtml(actDef.title)}</span>`;
      container.appendChild(hdr);

      const list = document.createElement("div");
      list.className = "map-stage-list";

      CAMPAIGN_STAGES.filter((s) => s.act === actDef.act).forEach((st) => {
        const isCleared = st.stage <= cleared;
        const isCurrent = st.stage === maxUnlocked && cleared < 10;
        const isLocked = st.stage > maxUnlocked;
        const bossMon = MONSTERS[st.waves[1]];
        const nodeImg = st.isBoss
          ? "assets/img/node-boss.webp"
          : isCleared
            ? "assets/img/node-cleared.webp"
            : "assets/img/node-current.webp";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.disabled = isLocked;
        btn.className =
          "stage-node" +
          (st.isBoss ? " boss-stage" : "") +
          (isCleared ? " cleared" : isCurrent ? " current" : "") +
          (isLocked ? " locked" : "");

        btn.innerHTML = `
          <div class="stage-node-icon">
            <img class="spotlight-art" src="${isLocked ? nodeImg : bossMon.img}" alt="">
            <span class="stage-num-pill">${st.stage}</span>
          </div>
          <div class="stage-node-copy">
            <strong>${escapeHtml(st.name)}</strong>
            <small>Tier ${st.tier} · ${escapeHtml(MONSTERS[st.waves[0]].name)} &amp; ${escapeHtml(bossMon.name)}</small>
          </div>
          <span class="stage-node-cta">${isLocked ? "🔒 Locked" : isCleared ? "✓ Replay" : "⚔️ Play"}</span>
        `;

        btn.addEventListener("click", () => {
          $("modal-world-map").classList.remove("show");
          startBattle("stage", st.stage);
        });
        list.appendChild(btn);
      });

      container.appendChild(list);
    });
  }

  /* ---------------- Story Briefing Modal ---------------- */
  function showStoryCard(actIndex, onContinue) {
    const s = STORY_SEALS[actIndex] || STORY_SEALS[0];
    $("story-npc-icon").src = s.npcImg;
    $("story-npc-portrait").src = s.npcImg;
    $("story-title").textContent = s.title;
    $("story-speaker").textContent = s.npcName;
    $("story-dialogue").textContent = s.summary;
    storyContinueCb = onContinue;
    $("modal-story").classList.add("show");
  }

  function closeStoryCard() {
    $("modal-story").classList.remove("show");
    const cb = storyContinueCb;
    storyContinueCb = null;
    if (cb) cb();
  }

  /* ---------------- Multi-Pack Loader & Session Construction (260 Approved Qs) ---------------- */
  async function loadAllPacks() {
    if (packs.diagnostic && packs.track_a && packs.track_b && packs.track_p5) return packs;
    if (packsLoadedPromise) return packsLoadedPromise;
    packsLoadedPromise = (async () => {
      const keys = Object.keys(PACK_URLS);
      await Promise.all(
        keys.map(async (k) => {
          if (packs[k]) return;
          const resp = await fetch(PACK_URLS[k]);
          if (!resp.ok) throw new Error(`Failed to load ${PACK_URLS[k]}`);
          const data = await resp.json();
          packs[k] = data;
          (data.passages || []).forEach((ps) => {
            if (ps && ps.passage_id) passageById[ps.passage_id] = ps;
          });
          (data.questions || []).forEach((q) => {
            questionByKey[q.leitner_key] = { ...q, _packId: data.pack_id };
          });
        })
      );
      return packs;
    })();
    try {
      return await packsLoadedPromise;
    } catch (err) {
      packsLoadedPromise = null;
      throw err;
    }
  }

  function interleaveMechanics(qs) {
    const remaining = qs.slice();
    const out = [];
    while (remaining.length > 0) {
      const prevMech = out.length > 0 ? out[out.length - 1].mechanic : null;
      let pickIdx = remaining.findIndex((q) => q.mechanic !== prevMech);
      if (pickIdx === -1) pickIdx = 0;
      out.push(remaining.splice(pickIdx, 1)[0]);
    }
    return out;
  }

  function buildSessionQueue(mode, stageNum = 1) {
    const poolKeys = Object.keys(save.leitner_pool);

    if (mode === "diagnostic") {
      const order = { A1: 1, A2: 2, B1: 3, B2: 4 };
      return (packs.diagnostic.questions || [])
        .map((q) => ({ ...q, isWeaknessBreak: false }))
        .sort((a, b) => (order[a.cefr] || 9) - (order[b.cefr] || 9) || a.level_tier - b.level_tier);
    }

    if (mode === "forge") {
      const sortedDue = poolKeys
        .filter((k) => !!questionByKey[k])
        .sort((ka, kb) => {
          const pa = save.leitner_pool[ka];
          const pb = save.leitner_pool[kb];
          return pa.box - pb.box || pb.misses - pa.misses;
        })
        .slice(0, 10);
      return sortedDue.map((k) => ({ ...questionByKey[k], isWeaknessBreak: true }));
    }

    // Campaign Stage Mode (10 Questions: Leitner 1-battle cooldown max 2 + unseen/non-recent anti-repeat + mechanic interleaving)
    const activeTrack = normalizeTrackId(save.profile.track);
    const trackPack = packs[activeTrack];
    const allTrackQs = (trackPack.questions || []).map((q) => ({ ...q, isWeaknessBreak: false }));
    const masteredSet = new Set(save.profile.mastered_keys || []);
    const recentIds = Array.isArray(save.profile.recent_q_ids) ? save.profile.recent_q_ids : [];
    const recentSet = new Set(recentIds);
    const lastBattleSet = new Set(Array.isArray(save.profile.last_battle_q_ids) ? save.profile.last_battle_q_ids : []);
    const stageDef = CAMPAIGN_STAGES[stageNum - 1] || CAMPAIGN_STAGES[0];
    const targetSize = 10;

    function shuffleByDistance(items) {
      const grouped = new Map();
      for (const q of items) {
        const d = Math.abs(q.level_tier - stageDef.tier);
        if (!grouped.has(d)) grouped.set(d, []);
        grouped.get(d).push(q);
      }
      const result = [];
      for (const d of Array.from(grouped.keys()).sort((a, b) => a - b)) {
        result.push(...shuffle(grouped.get(d)));
      }
      return result;
    }

    // 1. Pull up to 2 due Leitner items (respecting P.5 mode filter) with a 1-battle cooldown
    const p5Mode = activeTrack === "track_p5" ? (save.profile.p5_mode || "all") : "all";
    const isP5VocabQ = (q) => q.curriculum_tag === "I.11 High-Frequency Vocab";
    const isP5WeaknessQ = (q) => q.curriculum_tag === "I.12 Parts of Speech" || q.curriculum_tag === "I.13 Sentence Structure";
    const dueSorted = poolKeys
      .filter((k) => {
        const q = questionByKey[k];
        if (!q || lastBattleSet.has(q.id)) return false;
        if (activeTrack === "track_p5") {
          if (p5Mode === "usage" && q.domain === "reading") return false;
          if (p5Mode === "reading" && q.domain !== "reading") return false;
          if (p5Mode === "vocab" && !isP5VocabQ(q)) return false;
          if (p5Mode === "weakness" && !isP5WeaknessQ(q)) return false;
        }
        return true;
      })
      .sort((ka, kb) => {
        const a = save.leitner_pool[ka];
        const b = save.leitner_pool[kb];
        return a.box - b.box || b.misses - a.misses;
      });
    const weaknessQs = dueSorted.slice(0, 2).map((k) => ({ ...questionByKey[k], isWeaknessBreak: true }));
    const usedKeys = new Set(weaknessQs.map((q) => q.leitner_key));
    const selected = [...weaknessQs];

    if (activeTrack === "track_p5") {
      const usagePool = allTrackQs.filter((q) => q.domain !== "reading");
      const readingPool = allTrackQs.filter((q) => q.domain === "reading");
      const vocabPool = allTrackQs.filter(isP5VocabQ);
      const structurePosPool = allTrackQs.filter(isP5WeaknessQ);

      const pickFrom = (pool, count) => {
        const picked = [];
        const push = (list) => {
          for (const q of list) {
            if (picked.length >= count) break;
            if (usedKeys.has(q.leitner_key)) continue;
            picked.push(q);
            usedKeys.add(q.leitner_key);
          }
        };
        push(shuffle(pool.filter((q) => q.level_tier === stageDef.tier && !masteredSet.has(q.leitner_key) && !recentSet.has(q.id))));
        push(shuffle(pool.filter((q) => Math.abs(q.level_tier - stageDef.tier) === 1 && !masteredSet.has(q.leitner_key) && !recentSet.has(q.id))));
        push(shuffleByDistance(pool.filter((q) => !masteredSet.has(q.leitner_key) && !recentSet.has(q.id))));
        push(shuffleByDistance(pool.filter((q) => !recentSet.has(q.id))));
        const lru = pool
          .filter((q) => !usedKeys.has(q.leitner_key))
          .sort((a, b) => {
            const ia = recentIds.indexOf(a.id);
            const ib = recentIds.indexOf(b.id);
            if (ia !== ib) return ia - ib;
            return Math.abs(a.level_tier - stageDef.tier) - Math.abs(b.level_tier - stageDef.tier);
          });
        push(lru);
        return picked;
      };

      const groupByPassage = (qs) => {
        const order = [];
        const map = new Map();
        qs.forEach((q) => {
          const pid = q.passage_id || "__none__";
          if (!map.has(pid)) {
            map.set(pid, []);
            order.push(pid);
          }
          map.get(pid).push(q);
        });
        const out = [];
        order.forEach((pid) => out.push(...map.get(pid)));
        return out;
      };

      const pickReadingGrouped = (count) => {
        const picked = [];
        if (count <= 0) return picked;
        const byPass = new Map();
        readingPool.forEach((q) => {
          const pid = q.passage_id || "__none__";
          if (!byPass.has(pid)) byPass.set(pid, []);
          byPass.get(pid).push(q);
        });
        const passTier = (pid) => Math.min(...byPass.get(pid).map((q) => q.level_tier));
        const passIds = shuffle(Array.from(byPass.keys()));
        passIds.sort((pa, pb) => {
          const freshA = byPass.get(pa).filter((q) => !usedKeys.has(q.leitner_key) && !recentSet.has(q.id)).length;
          const freshB = byPass.get(pb).filter((q) => !usedKeys.has(q.leitner_key) && !recentSet.has(q.id)).length;
          const hasFreshA = freshA > 0 ? 0 : 1;
          const hasFreshB = freshB > 0 ? 0 : 1;
          if (hasFreshA !== hasFreshB) return hasFreshA - hasFreshB;
          const distA = Math.abs(passTier(pa) - stageDef.tier);
          const distB = Math.abs(passTier(pb) - stageDef.tier);
          if (distA !== distB) return distA - distB;
          return freshB - freshA;
        });
        for (const pass of [0, 1, 2]) {
          for (const pid of passIds) {
            if (picked.length >= count) break;
            const grp = byPass.get(pid);
            const filtered = grp.filter((q) => {
              if (usedKeys.has(q.leitner_key)) return false;
              if (pass === 0) return !masteredSet.has(q.leitner_key) && !recentSet.has(q.id);
              if (pass === 1) return !recentSet.has(q.id);
              return true;
            });
            for (const q of shuffle(filtered)) {
              if (picked.length >= count) break;
              picked.push(q);
              usedKeys.add(q.leitner_key);
            }
          }
        }
        return groupByPassage(picked);
      };

      const rem = Math.max(0, targetSize - selected.length);
      if (p5Mode === "usage") {
        return interleaveMechanics([...selected, ...pickFrom(usagePool, rem)]);
      }
      if (p5Mode === "reading") {
        return groupByPassage([...selected, ...pickReadingGrouped(rem)]);
      }
      if (p5Mode === "vocab") {
        const vPicked = pickFrom(vocabPool, rem);
        if (selected.length + vPicked.length < targetSize) {
          vPicked.push(...pickFrom(usagePool, targetSize - selected.length - vPicked.length));
        }
        return interleaveMechanics([...selected, ...vPicked]);
      }
      if (p5Mode === "weakness") {
        const wPicked = pickFrom(structurePosPool, rem);
        if (selected.length + wPicked.length < targetSize) {
          wPicked.push(...pickFrom(usagePool, targetSize - selected.length - wPicked.length));
        }
        return interleaveMechanics([...selected, ...wPicked]);
      }
      // Mix mode: target 5 Usage + 5 Reading (accounting for Leitner items & backfilling any deficit)
      const lwUsage = selected.filter((q) => q.domain !== "reading");
      const lwRead = selected.filter((q) => q.domain === "reading");
      const usageTarget = Math.max(0, 5 - lwUsage.length);
      const readingTarget = Math.max(0, targetSize - lwUsage.length - usageTarget - lwRead.length);
      const uPicked = pickFrom(usagePool, usageTarget);
      const rPicked = pickReadingGrouped(readingTarget);
      const deficit = Math.max(0, targetSize - (lwUsage.length + uPicked.length + lwRead.length + rPicked.length));
      if (deficit > 0) {
        uPicked.push(...pickFrom(usagePool, deficit));
        const remDef = Math.max(0, targetSize - (lwUsage.length + uPicked.length + lwRead.length + rPicked.length));
        if (remDef > 0) rPicked.push(...pickReadingGrouped(remDef));
      }
      return [...interleaveMechanics([...lwUsage, ...uPicked]), ...groupByPassage([...lwRead, ...rPicked])];
    }

    function addFromPool(candidates) {
      for (const q of candidates) {
        if (selected.length >= targetSize) break;
        if (usedKeys.has(q.leitner_key)) continue;
        selected.push(q);
        usedKeys.add(q.leitner_key);
      }
    }

    // Priority 1: Same tier, unmastered & not recently seen
    addFromPool(shuffle(allTrackQs.filter((q) => q.level_tier === stageDef.tier && !masteredSet.has(q.leitner_key) && !recentSet.has(q.id))));
    // Priority 2: Distance 1 adjacent tier, unmastered & not recently seen
    addFromPool(shuffle(allTrackQs.filter((q) => Math.abs(q.level_tier - stageDef.tier) === 1 && !masteredSet.has(q.leitner_key) && !recentSet.has(q.id))));
    // Priority 3: Distance <=2 adjacent tier, unmastered & not recently seen
    addFromPool(shuffle(allTrackQs.filter((q) => Math.abs(q.level_tier - stageDef.tier) <= 2 && !masteredSet.has(q.leitner_key) && !recentSet.has(q.id))));
    // Priority 4: Any remaining track question, unmastered & not recently seen (closest tier first)
    addFromPool(shuffleByDistance(allTrackQs.filter((q) => !masteredSet.has(q.leitner_key) && !recentSet.has(q.id))));
    // Priority 5: Any remaining track question not recently seen (closest tier first)
    addFromPool(shuffleByDistance(allTrackQs.filter((q) => !recentSet.has(q.id))));
    // Priority 6: Final fallback — least recently seen first
    if (selected.length < targetSize) {
      const lru = allTrackQs
        .filter((q) => !usedKeys.has(q.leitner_key))
        .sort((a, b) => {
          const ia = recentIds.indexOf(a.id);
          const ib = recentIds.indexOf(b.id);
          if (ia !== ib) return ia - ib;
          return Math.abs(a.level_tier - stageDef.tier) - Math.abs(b.level_tier - stageDef.tier);
        });
      addFromPool(lru);
    }

    // Put up to 2 boss-eligible questions near the climax (turns 9-10) and interleave mechanics on turns 1-8
    const bossPart = selected.filter((q) => q.boss_eligible).slice(-2);
    const bossIds = new Set(bossPart.map((q) => q.id));
    const rest = interleaveMechanics(selected.filter((q) => !bossIds.has(q.id)));
    return [...rest, ...bossPart];
  }

  function getEncounterForIndex(idx, total) {
    if (!session) return MONSTERS.wraith;
    if (session.mode === "diagnostic") {
      if (idx < 5) return MONSTERS[DIAGNOSTIC_WAVES[0]];
      if (idx < 10) return MONSTERS[DIAGNOSTIC_WAVES[1]];
      if (idx < 15) return MONSTERS[DIAGNOSTIC_WAVES[2]];
      return MONSTERS[DIAGNOSTIC_WAVES[3]];
    }
    if (session.mode === "forge") {
      return idx >= Math.floor(total / 2) ? MONSTERS.gargoyle : MONSTERS.wraith;
    }
    const stageDef = CAMPAIGN_STAGES[(session.stageNum || 1) - 1] || CAMPAIGN_STAGES[0];
    const split = Math.ceil(total / 2);
    const monId = idx < split ? stageDef.waves[0] : stageDef.waves[1];
    return MONSTERS[monId] || MONSTERS.wraith;
  }

  async function launchBattleAfterStory(mode, stageNum = 1) {
    const queue = buildSessionQueue(mode, stageNum);
    if (queue.length === 0) {
      $("modal-forge-empty").classList.add("show");
      return;
    }

    const stats = computeHeroStats();
    const started = nowHKTParts();
    const isHeroic = mode !== "diagnostic" && save.profile.heroic_mode;
    const hpMult = isHeroic ? 1.25 : 1.0;

    // Build real HP tracker per monster
    const waveHpMap = {};
    ENCOUNTER_WAVES.forEach((w) => {
      const maxHp = Math.round(w.maxHp * hpMult);
      waveHpMap[w.id] = { hp: maxHp, maxHp, turnCount: 0, slain: false };
    });

    const activeTrack = normalizeTrackId(save.profile.track);
    const packIdLabel = mode === "diagnostic"
      ? "v1-diagnostic"
      : mode === "forge"
        ? "v1-forge-all"
        : `${TRACK_META[activeTrack].packId}:s${stageNum}`;

    session = {
      mode,
      stageNum,
      packId: packIdLabel,
      startedAtIso: started.iso,
      startedMs: Date.now(),
      turnStartMs: Date.now(),
      queue,
      idx: 0,
      stats,
      hp: mode === "diagnostic" ? 5 : stats.maxHp,
      maxHp: mode === "diagnostic" ? 5 : stats.maxHp,
      armor: stats.armor,
      mana: Math.min(stats.maxMana, stats.startMana),
      maxMana: stats.maxMana,
      correct: 0,
      combo: 0,
      bestCombo: 0,
      xpEarned: 0,
      shardsEarned: 0,
      missedKeys: [],
      diagScores: { A1: 0, A2: 0, B1: 0, B2: 0 },
      answered: false,
      bossAlertShown: false,
      bossDefeatedThisRun: false,
      titanDefeatedThisRun: false,
      secondWindUsed: false,
      phoenixOrbUsed: false,
      frostChillUsed: false,
      frostChillNext: false,
      waveHpMap,
      currentIntent: "strike",
      enemyStunned: false,
      armedSkill: null,
      shieldReflectReady: false,
      charges: {
        prism: hasEquippedGear("lantern") ? 3 : 2,
        potion: 1
      },
      prismUsedThisTurn: false,
      playedIds: [],
      selectedTileIndices: [],
      shuffledTiles: [],
      lastPassageId: null,
      typedBonusCrit: false
    };

    $("hero-battle-avatar").src = stats.cls.img;
    $("hero-battle-frame").src = getFrameImg(save.profile);
    $("hero-battle-name").textContent = (save.profile.name || "YOU").slice(0, 10);
    $("potion-hint-txt").textContent = hasSkill("elixir_mastery") ? "Heal +2 & +1💧" : "Heal +1 HP";

    const eqPet = getPetById(save.profile.equipped_pet);
    const petSlot = $("battle-pet-slot");
    if (eqPet) {
      petSlot.src = eqPet.img;
      petSlot.classList.add("visible");
    } else {
      petSlot.classList.remove("visible");
    }

    applyHeroGearVisuals(false);
    switchScreen("battle");
    renderTurn();
  }

  async function startBattle(mode = "stage", stageNum = null) {
    ensureAudioContext();
    playSfx("tap");
    clearTimeout(feedbackDelayTimer);
    try {
      await loadAllPacks();
    } catch (_err) {
      showToast("Could not load question packs offline yet.");
      return;
    }

    if (mode === "diagnostic") {
      launchBattleAfterStory("diagnostic", 0);
      return;
    }

    const targetStage = stageNum || getCurrentStageNum(save.profile);
    if (mode === "stage") {
      const stageDef = CAMPAIGN_STAGES[targetStage - 1] || CAMPAIGN_STAGES[0];
      if (!save.profile.story_seen_acts.includes(stageDef.act)) {
        save.profile.story_seen_acts.push(stageDef.act);
        persistSave(save);
        showStoryCard(stageDef.act - 1, () => launchBattleAfterStory("stage", targetStage));
        return;
      }
      launchBattleAfterStory("stage", targetStage);
      return;
    }

    launchBattleAfterStory(mode, targetStage);
  }

  /* ---------------- Battle Rendering & Skills ---------------- */
  function renderPlayerHp(shatterIdx = -1) {
    const row = $("player-hp-row");
    row.innerHTML = "";
    for (let i = 0; i < session.maxHp; i++) {
      const img = document.createElement("img");
      img.src = "assets/img/icon-hp-crystal.webp";
      img.alt = "HP";
      let cls = "hp-crystal";
      if (i === shatterIdx) cls += " shatter";
      else if (i >= session.hp) cls += " lost";
      img.className = cls;
      row.appendChild(img);
    }

    const armorBadge = $("armor-badge");
    armorBadge.classList.toggle("active", session.armor > 0);
    $("armor-count").textContent = String(session.armor);
  }

  function renderMana() {
    for (let i = 1; i <= 6; i++) {
      const pip = $(`mp-${i}`);
      if (!pip) continue;
      if (i === 6) pip.style.display = session.maxMana >= 6 ? "inline-block" : "none";
      pip.classList.toggle("lit", session.mana >= i);
    }
    renderSkillCastBar();
  }

  function renderSkillCastBar() {
    const bar = $("skill-cast-bar");
    bar.innerHTML = "";
    if (!session) return;
    const clsSkill = session.stats.cls.skill;
    const activeButtons = [
      { ...clsSkill, isClass: true }
    ];
    SKILL_TREE.filter((s) => s.active && hasSkill(s.id)).forEach((s) => activeButtons.push(s));

    activeButtons.forEach((sk) => {
      const effMana = getEffectiveManaCost(sk);
      const isArmed = session.armedSkill === sk.id;
      const canUse = !session.answered && session.mana >= effMana && !isArmed;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cast-skill-btn" + (sk.isSpell ? " spell-btn" : "") + (isArmed ? " armed" : "");
      btn.disabled = !canUse && !isArmed;
      btn.title = sk.desc;
      btn.innerHTML = `${sk.img ? `<img src="${sk.img}" alt="">` : `<span>${sk.icon}</span>`}<span>${escapeHtml(sk.name)}</span><span>(${effMana}💧)</span>`;
      btn.addEventListener("click", () => activateBattleSkill(sk));
      bar.appendChild(btn);
    });
  }

  function activateBattleSkill(sk) {
    const effMana = getEffectiveManaCost(sk);
    if (!session || session.answered || session.mana < effMana) return;
    const q = session.queue[session.idx];

    // Instant Utility Skills
    if (sk.id === "mana_shield") {
      session.mana -= effMana;
      session.armor += 1;
      playSfx("block");
      renderPlayerHp();
      renderMana();
      retriggerClass($("hero-battle-wrap"), "blocked");
      showToast("🛡️ Mana Shield active! (+1 Armor Ward)");
      return;
    }

    if (sk.id === "truth_sight") {
      session.mana -= effMana;
      playSfx("skill");
      applySightAssist(q, false);
      renderMana();
      return;
    }

    if (sk.id === "time_warp") {
      session.mana -= effMana;
      session.armedSkill = sk.id;
      playSfx("skill");
      applySightAssist(q, true);
      renderMana();
      showToast("⏳ Time Warp armed! Next hit unleashes 1.6× Chain Lightning!");
      return;
    }

    if (sk.id === "aegis_slam") {
      session.mana -= effMana;
      session.armedSkill = sk.id;
      session.armor += 1;
      session.enemyStunned = true;
      playSfx("skill");
      renderPlayerHp();
      renderEnemyIntent();
      renderMana();
      showToast("🔨 Aegis Slam armed! Monster STUNNED +1 Armor!");
      return;
    }

    if (sk.id === "spell_frost_nova") {
      session.mana -= effMana;
      session.armedSkill = sk.id;
      session.enemyStunned = true;
      playSfx("skill");
      renderEnemyIntent();
      renderMana();
      showToast("❄️ Frost Nova armed! Monster FROZEN (Stunned)!");
      return;
    }

    if (sk.id === "volley") {
      session.mana -= effMana;
      session.armedSkill = sk.id;
      playSfx("skill");
      if (q.mechanic === "mcq_audio_context" && q.hint_eliminates) {
        const firstWrong = q.hint_eliminates[0];
        document.querySelectorAll(".choice-btn").forEach((b) => {
          if (b.dataset.choice === firstWrong) { b.classList.add("eliminated"); b.disabled = true; }
        });
      }
      renderMana();
      showToast("🏹 Volley of Stars armed! 1.8× Pierce ignores Ward!");
      return;
    }

    // Empowered Next-Attack Skills & Elemental Spells (arcane_bolt, nova_rupture, void_execute, spell_fireball, spell_tempest, spell_meteor)
    session.mana -= effMana;
    session.armedSkill = sk.id;
    playSfx("skill");
    renderMana();
    const toastMsg = sk.id === "spell_fireball"
      ? "🔥 Fireball armed! Next strike deals 1.7× + 12 Burn DMG!"
      : sk.id === "spell_tempest"
        ? "⚡ Tempest Chain armed! 2.1× Ward-Pierce + 5 ✦!"
        : sk.id === "spell_meteor"
          ? "☄️ Meteor Starfall armed! 3.2× Mythic Ultimate + 1 HP!"
          : `${sk.icon} ${sk.name} armed for your next strike!`;
    showToast(toastMsg);
  }

  function applySightAssist(q, revealFirstTile) {
    if (window.AEQMechanicsV2 && window.AEQMechanicsV2.isV2Mechanic(q.mechanic)) {
      window.AEQMechanicsV2.applyHint(q, $("mechanic-container"), makeV2Ctx(), revealFirstTile ? "time_warp" : "truth_sight");
      return;
    }
    if (q.mechanic === "mcq_audio_context" && Array.isArray(q.hint_eliminates)) {
      document.querySelectorAll(".choice-btn").forEach((btn) => {
        if (q.hint_eliminates.includes(btn.dataset.choice)) {
          btn.classList.add("eliminated");
          btn.disabled = true;
        }
      });
      showToast("🔮 Eliminated 2 wrong choices!");
      return;
    }
    const sep = q.mechanic === "tile_cloze_spell" ? "" : " ";
    if (revealFirstTile && session.selectedTileIndices.length === 0) {
      const firstPos = session.shuffledTiles.findIndex((t) => q.answer.startsWith(t.text));
      if (firstPos >= 0) {
        session.selectedTileIndices.push(firstPos);
        redrawTiles(q);
        showToast("⏳ Time Warp placed the first tile for you!");
        return;
      }
    }
    // Mark a trap tile red if present
    const ansLower = q.answer.toLowerCase();
    const trapBtn = Array.from(document.querySelectorAll("#tile-bank .rune-tile:not(.used)")).find((btn) => {
      const txt = btn.textContent.toLowerCase();
      return q.mechanic === "tile_cloze_spell" ? !ansLower.includes(txt) : !ansLower.includes(txt);
    });
    if (trapBtn) {
      trapBtn.classList.add("trap-marked");
      trapBtn.disabled = true;
      showToast("🔮 Truth Sight exposed a trap tile!");
    } else {
      showToast("🔮 No trap tiles on this turn — use all tiles!");
    }
  }

  function renderEnemyIntent() {
    const pill = $("enemy-intent-pill");
    if (session.enemyStunned) {
      pill.className = "intent-pill stunned";
      pill.textContent = "💫 STUNNED · 0 DMG";
      return;
    }
    const intent = session.currentIntent;
    if (intent === "heavy") {
      pill.className = "intent-pill heavy";
      pill.textContent = "🔥 HEAVY CHARGE · 2 HP!";
    } else if (intent === "ward") {
      pill.className = "intent-pill ward";
      pill.textContent = "🛡️ Arcane Ward · -50%";
    } else {
      pill.className = "intent-pill";
      pill.textContent = "⚔️ Strike · 1 HP";
    }
  }

  function updateEnemyHpBar(wave) {
    const st = session.waveHpMap[wave.id];
    const pct = Math.max(0, Math.round((st.hp / st.maxHp) * 100));
    $("enemy-hp-fill").style.width = `${pct}%`;
    $("enemy-hp-label").textContent = `${st.hp} / ${st.maxHp} HP`;
    setTimeout(() => {
      $("enemy-hp-trail").style.width = `${pct}%`;
    }, 240);
  }

  function updateBattleBackdrop(q, wave) {
    const img = $("battle-img-bg");
    if (wave.boss) img.src = "assets/img/bg-boss.webp";
    else if (q.domain === "grammar" || q.domain === "usage" || q.domain === "reading") img.src = "assets/img/bg-library-day.webp";
    else img.src = "assets/img/bg-battle-day.webp";
  }

  function renderEnemy(q, wave) {
    const stage = $("enemy-stage");
    stage.classList.toggle("boss-mode", !!wave.boss);

    const eImg = $("enemy-img");
    const eVid = $("enemy-video");
    if (wave.anim) {
      eImg.style.display = "none";
      eVid.style.display = "block";
      if (eVid.getAttribute("src") !== wave.anim) {
        eVid.poster = wave.img;
        eVid.src = wave.anim;
        eVid.load();
        eVid.play().catch(() => {});
      }
    } else {
      eVid.style.display = "none";
      eImg.style.display = "block";
      eImg.src = wave.img;
    }

    $("enemy-name").textContent = wave.name;

    const tags = $("enemy-tags");
    tags.innerHTML = "";
    const rankTag = document.createElement("span");
    rankTag.className = "tag" + (wave.boss ? " boss" : "");
    rankTag.textContent = save.profile.heroic_mode ? `🔥 ${wave.rank}` : wave.rank;
    tags.appendChild(rankTag);

    if (q.isWeaknessBreak) {
      const wb = document.createElement("span");
      wb.className = "tag weakness";
      wb.innerHTML = `<img src="assets/img/fx-shield-break.webp" alt="">Weakness Break`;
      tags.appendChild(wb);
    }

    // Determine Enemy Intent from wave pattern (or Boss Phase 2 Enrage <50% HP!)
    const st = session.waveHpMap[wave.id];
    if (wave.boss && st.hp <= st.maxHp * 0.5) {
      session.currentIntent = "heavy";
    } else {
      session.currentIntent = wave.intents[st.turnCount % wave.intents.length];
    }
    st.turnCount += 1;

    renderEnemyIntent();
    const pct = Math.max(0, Math.round((st.hp / st.maxHp) * 100));
    $("enemy-hp-trail").style.width = `${pct}%`;
    $("enemy-hp-fill").style.width = `${pct}%`;
    $("enemy-hp-label").textContent = `${st.hp} / ${st.maxHp} HP`;
  }

  function formatPromptWithBlank(promptText, liveFill = "") {
    if (!promptText.includes("___")) return escapeHtml(promptText);
    const display = liveFill ? escapeHtml(liveFill) : "___";
    return escapeHtml(promptText).replace("___", `<span class="cloze-blank">${display}</span>`);
  }

  function resetCombatVisuals() {
    $("hero-battle-wrap").classList.remove("lunge", "hurt", "blocked");
    $("enemy-visual").classList.remove("hit", "lunge");
    $("battle-pet-slot").classList.remove("assist");
    $("vfx-overlay").classList.remove("play");
    $("hero-vfx-overlay").classList.remove("play");
    $("hero-hurt-slash").classList.remove("play");
    $("dmg-pop").classList.remove("show");
    $("hero-dmg-pop").classList.remove("show");
    $("damage-vignette").classList.remove("flash");
    $("app-shell").classList.remove("arena-shake");
    $("projectile-bolt").className = "projectile-bolt";
  }

  function renderTurn() {
    clearTimeout(feedbackDelayTimer);
    resetCombatVisuals();
    const q = session.queue[session.idx];
    const total = session.queue.length;
    const wave = getEncounterForIndex(session.idx, total);

    if (wave.boss && !session.bossAlertShown && (session.mode === "stage" || session.mode === "diagnostic")) {
      session.bossAlertShown = true;
      $("boss-warn-title").textContent = wave.warnTitle || `Boss: ${wave.name}`;
      $("boss-warn-desc").textContent = wave.warnDesc || "Watch the Boss's Heavy Charge (2 HP) and unleash your Class Skill!";
      $("modal-boss").classList.add("show");
      $("boss-warn-video").play().catch(() => {});
    }

    session.answered = false;
    session.turnStartMs = Date.now();
    session.prismUsedThisTurn = false;
    session.enemyStunned = false;
    session.armedSkill = null;
    session.selectedTileIndices = [];
    session.typedBonusCrit = false;

    renderPlayerHp();
    updateBattleBackdrop(q, wave);
    renderEnemy(q, wave);
    renderMana();

    $("battle-q-counter").textContent = `Q ${session.idx + 1} / ${total}`;
    $("battle-cefr-tag").textContent = `${q.cefr} · T${q.level_tier}`;
    $("battle-progress-fill").style.width = `${Math.round(((session.idx + 1) / total) * 100)}%`;

    const comboPill = $("combo-pill");
    $("combo-count").textContent = `${session.combo}x`;
    comboPill.classList.toggle("lit", session.combo >= 2);

    const modeMeta = (window.AEQMechanicsV2 && window.AEQMechanicsV2.getModeMeta(q)) || {
      mcq_audio_context: { icon: "assets/img/icon-mode-vocab.webp", text: "🎧 Listen & Pick 1" },
      tile_cloze_spell: { icon: "assets/img/icon-mode-vocab.webp", text: "🧩 Tap Tiles to Spell" },
      grammar_fix_order: { icon: "assets/img/icon-mode-grammar.webp", text: "⚡ Tap Words in Order" }
    }[q.mechanic] || { icon: "assets/img/icon-mode-vocab.webp", text: "⚔️ Battle Quest" };

    $("q-mode-icon").src = modeMeta.icon;
    $("q-mode-text").textContent = modeMeta.text;

    const pWrap = $("passage-drawer-wrap");
    if (pWrap) {
      const passage = q.passage_id ? passageById[q.passage_id] : null;
      if (passage) {
        pWrap.style.display = "block";
        const pTitle = $("passage-toggle-title");
        const pPaperTitle = $("passage-paper-title");
        const pPaperType = $("passage-paper-type");
        const pPaperBody = $("passage-paper-body");
        const pPaper = $("passage-paper");
        const pToggle = $("btn-toggle-passage");
        const pChev = $("passage-toggle-chevron");
        if (pTitle) pTitle.textContent = `📖 ${passage.title}`;
        if (pPaperTitle) pPaperTitle.textContent = passage.title;
        if (pPaperType) pPaperType.textContent = String(passage.text_type || "reading").toUpperCase();
        if (pPaperBody) {
          const metaLine = passage.meta ? `<p class="passage-meta-line">${escapeHtml(passage.meta)}</p>` : "";
          const paras = (Array.isArray(passage.body) ? passage.body : [String(passage.body || "")])
            .map((line) => `<p>${escapeHtml(line)}</p>`).join("");
          pPaperBody.innerHTML = metaLine + paras;
        }
        if (session.lastPassageId !== q.passage_id) {
          if (pPaper) pPaper.classList.add("open");
          if (pToggle) pToggle.setAttribute("aria-expanded", "true");
          if (pChev) pChev.textContent = "▲";
          session.lastPassageId = q.passage_id;
        }
      } else {
        pWrap.style.display = "none";
        session.lastPassageId = null;
      }
    }

    const audioAllowed = isAudioAllowedForQuestion(q);
    const audioBtn = $("btn-play-audio");
    audioBtn.style.display = audioAllowed ? "inline-flex" : "none";
    $("audio-btn-label").textContent = "Play en-GB";

    if (q.mechanic === "cloze_bank_fill") {
      $("q-prompt").textContent = q.curriculum_tag === "II.1 Summary Cloze"
        ? "Summary Cloze — tap words below to complete the summary:"
        : "Tap words below to fill in the numbered blanks:";
    } else {
      $("q-prompt").innerHTML = formatPromptWithBlank(q.prompt, "");
    }
    $("feedback-box").classList.remove("show", "wrong");

    renderMechanic(q);
    updateItemButtons(q);

    if (audioAllowed && !$("modal-boss").classList.contains("show")) {
      setTimeout(() => {
        if (session && session.queue[session.idx] === q && !session.answered) {
          playEnGbAudio(q.audio_en_gb, 1.0);
        }
      }, 220);
    }
  }

  function renderMechanic(q) {
    const container = $("mechanic-container");
    container.innerHTML = "";

    if (window.AEQMechanicsV2 && window.AEQMechanicsV2.isV2Mechanic(q.mechanic)) {
      window.AEQMechanicsV2.render(q, container, makeV2Ctx());
      return;
    }

    if (q.mechanic === "mcq_audio_context") {
      const grid = document.createElement("div");
      grid.className = "mcq-grid";
      const shuffledChoices = shuffle(q.choices);
      const letters = ["A", "B", "C", "D"];
      shuffledChoices.forEach((choice, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.dataset.choice = choice;
        btn.innerHTML = `<span class="choice-key">${letters[i]}</span><span>${escapeHtml(choice)}</span>`;
        btn.addEventListener("click", () => handleMcqAnswer(q, choice, btn));
        grid.appendChild(btn);
      });
      container.appendChild(grid);
      return;
    }

    session.shuffledTiles = shuffle(q.tiles.map((text, idx) => ({ id: idx, text })));
    const sep = q.mechanic === "tile_cloze_spell" ? "" : " ";
    const hasTraps = q.tiles.join(sep).length > q.answer.length;

    const answerZone = document.createElement("div");
    answerZone.id = "tile-answer-zone";
    answerZone.className = "tile-answer-zone";
    container.appendChild(answerZone);

    if (hasTraps) {
      const note = document.createElement("div");
      note.className = "tile-hint-note";
      note.textContent = q.mechanic === "tile_cloze_spell"
        ? "⚡ Trap spelling tiles mixed in — pick only the right chunks!"
        : "⚡ Trap word inside — leave the wrong word out!";
      container.appendChild(note);
    }

    const bank = document.createElement("div");
    bank.id = "tile-bank";
    bank.className = "tile-bank";
    container.appendChild(bank);

    const actions = document.createElement("div");
    actions.className = "tile-actions";
    actions.innerHTML = `
      <button id="btn-tile-clear" class="btn-clear" type="button">Clear</button>
      <button id="btn-tile-submit" class="btn-cast" type="button" disabled>⚔️ Attack!</button>
    `;
    container.appendChild(actions);

    $("btn-tile-clear").addEventListener("click", () => {
      if (session.answered) return;
      playSfx("tap");
      session.selectedTileIndices = [];
      redrawTiles(q);
    });

    $("btn-tile-submit").addEventListener("click", () => {
      if (session.answered || session.selectedTileIndices.length === 0) return;
      const built = session.selectedTileIndices.map((idx) => session.shuffledTiles[idx].text).join(sep);
      resolveTurn(q, built.trim() === q.answer.trim(), built);
    });

    redrawTiles(q);
  }

  function redrawTiles(q) {
    const sep = q.mechanic === "tile_cloze_spell" ? "" : " ";
    const zone = $("tile-answer-zone");
    const bank = $("tile-bank");
    if (!zone || !bank) return;

    zone.innerHTML = "";
    if (session.selectedTileIndices.length === 0) {
      zone.innerHTML = `<span class="tile-placeholder">${
        q.mechanic === "tile_cloze_spell" ? "Tap tiles below to spell the missing word..." : "Tap words below in the right order..."
      }</span>`;
    } else {
      session.selectedTileIndices.forEach((tilePos, orderIdx) => {
        const t = session.shuffledTiles[tilePos];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rune-tile placed";
        btn.textContent = t.text;
        btn.disabled = session.answered;
        btn.addEventListener("click", () => {
          if (session.answered) return;
          playSfx("tap");
          session.selectedTileIndices.splice(orderIdx, 1);
          redrawTiles(q);
        });
        zone.appendChild(btn);
      });
    }

    bank.innerHTML = "";
    session.shuffledTiles.forEach((t, tilePos) => {
      const used = session.selectedTileIndices.includes(tilePos);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rune-tile" + (used ? " used" : "");
      btn.textContent = t.text;
      btn.disabled = used || session.answered;
      btn.addEventListener("click", () => {
        if (session.answered || used) return;
        playSfx("tap");
        session.selectedTileIndices.push(tilePos);
        redrawTiles(q);
      });
      bank.appendChild(btn);
    });

    const liveStr = session.selectedTileIndices.map((i) => session.shuffledTiles[i].text).join(sep);
    if (q.mechanic === "tile_cloze_spell") {
      $("q-prompt").innerHTML = formatPromptWithBlank(q.prompt, liveStr);
    }

    const submitBtn = $("btn-tile-submit");
    if (submitBtn) submitBtn.disabled = session.answered || session.selectedTileIndices.length === 0;
  }

  function handleMcqAnswer(q, chosen, clickedBtn) {
    if (session.answered) return;
    const isCorrect = chosen === q.answer;
    document.querySelectorAll(".choice-btn").forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.choice === q.answer) btn.classList.add("correct");
      else if (btn === clickedBtn && !isCorrect) btn.classList.add("wrong");
    });
    resolveTurn(q, isCorrect, chosen);
  }

  /* ---------------- Two-Way Combat Animations ---------------- */
  function fireProjectile(cls) {
    const bolt = $("projectile-bolt");
    bolt.className = "projectile-bolt";
    void bolt.offsetWidth;
    bolt.classList.add(cls);
  }

  function playHeroAttackSequence({ vfxSrc, popText, boltClass, petAssist, wave }) {
    retriggerClass($("hero-battle-wrap"), "lunge");
    fireProjectile(boltClass);

    if (petAssist && save.profile.equipped_pet) {
      retriggerClass($("battle-pet-slot"), "assist");
    }

    setTimeout(() => {
      const vfx = $("vfx-overlay");
      vfx.src = vfxSrc;
      retriggerClass(vfx, "play");
      retriggerClass($("enemy-visual"), "hit");

      const pop = $("dmg-pop");
      pop.textContent = popText;
      retriggerClass(pop, "show");

      updateEnemyHpBar(wave);
    }, 150);
  }

  function playMonsterCounterSequence({ blocked, stunned, damageHp, shatterIdx, secondWind }) {
    if (stunned) {
      playSfx("block");
      const hpop = $("hero-dmg-pop");
      hpop.textContent = "💫 STUNNED!";
      hpop.className = "dmg-pop hero-pop heal-pop";
      retriggerClass(hpop, "show");
      return;
    }

    retriggerClass($("enemy-visual"), "lunge");
    fireProjectile("enemy-fire");

    setTimeout(() => {
      if (blocked) {
        playSfx("block");
        retriggerClass($("hero-battle-wrap"), "blocked");
        const hvfx = $("hero-vfx-overlay");
        hvfx.src = "assets/img/vfx-heal-aura.webp";
        retriggerClass(hvfx, "play");

        const hpop = $("hero-dmg-pop");
        hpop.textContent = "🛡️ BLOCKED!";
        hpop.className = "dmg-pop hero-pop heal-pop";
        retriggerClass(hpop, "show");
        renderPlayerHp();
        return;
      }

      playSfx("miss");
      retriggerClass($("hero-battle-wrap"), "hurt");
      retriggerClass($("hero-hurt-slash"), "play");
      retriggerClass($("app-shell"), "arena-shake");
      retriggerClass($("damage-vignette"), "flash");

      const hpop = $("hero-dmg-pop");
      hpop.textContent = secondWind ? "🔥 SECOND WIND!" : `-${damageHp} HP!`;
      hpop.className = secondWind ? "dmg-pop hero-pop heal-pop" : "dmg-pop hero-pop";
      retriggerClass(hpop, "show");

      renderPlayerHp(shatterIdx);
    }, 160);
  }

  function updateLeitner(q, isCorrect) {
    const key = q.leitner_key;
    const stamp = nowHKTParts().iso;
    const existing = save.leitner_pool[key];

    if (!isCorrect) {
      save.leitner_pool[key] = {
        box: 1,
        misses: (existing ? existing.misses : 0) + 1,
        streak: 0,
        last_seen: stamp
      };
      if (!session.missedKeys.includes(key)) session.missedKeys.push(key);
      return "pooled";
    }

    if (existing) {
      const nextStreak = (existing.streak || 0) + 1;
      if (nextStreak >= 2) {
        delete save.leitner_pool[key];
        save.profile.graduated_count = (save.profile.graduated_count || 0) + 1;
        return "graduated";
      }
      save.leitner_pool[key] = {
        box: Math.min(3, (existing.box || 1) + 1),
        misses: existing.misses || 1,
        streak: nextStreak,
        last_seen: stamp
      };
      return "promoted";
    }
    return "clean";
  }

  function resolveTurn(q, isCorrect, _submittedText) {
    session.answered = true;
    const wave = getEncounterForIndex(session.idx, session.queue.length);
    const waveSt = session.waveHpMap[wave.id];
    const leitnerState = updateLeitner(q, isCorrect);
    const cls = session.stats.cls;
    const usedTypedBonus = !!(isCorrect && session.typedBonusCrit);
    session.typedBonusCrit = false;

    if (q.curriculum_tag) {
      if (!save.profile.category_stats || typeof save.profile.category_stats !== "object") save.profile.category_stats = {};
      const curCat = save.profile.category_stats[q.curriculum_tag] || { right: 0, total: 0 };
      curCat.total += 1;
      if (isCorrect) curCat.right += 1;
      save.profile.category_stats[q.curriculum_tag] = curCat;
    }

    const fbBox = $("feedback-box");
    const fbHead = $("feedback-head");
    const fbTitle = $("feedback-title");
    const fbXp = $("feedback-xp");
    const fbAns = $("feedback-answer");
    const fbExpl = $("feedback-expl");

    if (isCorrect) {
      session.correct += 1;
      session.combo += 1;
      if (session.combo > session.bestCombo) session.bestCombo = session.combo;
      if (session.mode === "diagnostic" && session.diagScores[q.cefr] !== undefined) {
        session.diagScores[q.cefr] += 1;
      }
      if (!save.profile.mastered_keys.includes(q.leitner_key)) {
        save.profile.mastered_keys.push(q.leitner_key);
      }

      const elapsedSec = (Date.now() - session.turnStartMs) / 1000;
      const comboThreshold = (hasSkill("chain_spark") || hasEquippedGear("daggers")) ? 2 : 3;
      const isComboLightning = session.combo >= comboThreshold;

      // Crit calculation (Ranger Eagle Eye fast bonus + Leitner Bane + Starlight Lynx guaranteed crit!)
      let critChance = session.stats.crit;
      if (cls.id === "ranger" && elapsedSec < 6) critChance += 25;
      const eqPetPre = getPetById(save.profile.equipped_pet);
      const guaranteedCrit = isComboLightning || (q.isWeaknessBreak && hasSkill("leitner_bane")) || (isComboLightning && eqPetPre && eqPetPre.id === "lynx");
      const isCrit = guaranteedCrit || Math.random() * 100 < critChance;

      // Skill & Elemental Spell multipliers + Ward piercing
      let skillMult = 1.0;
      let flatBonusDmg = 0;
      let pierceWard = hasEquippedGear("spear");
      let spellShardBonus = 0;
      const sk = session.armedSkill;
      const armedDef = sk ? (getSkillById(sk) || (cls.skill && cls.skill.id === sk ? cls.skill : null)) : null;

      if (sk === "arcane_bolt") skillMult = 1.3;
      else if (sk === "aegis_slam") skillMult = 1.5;
      else if (sk === "time_warp") skillMult = 1.6;
      else if (sk === "volley") { skillMult = 1.8; pierceWard = true; }
      else if (sk === "nova_rupture") { skillMult = 2.2; pierceWard = true; }
      else if (sk === "void_execute") {
        skillMult = waveSt.hp <= waveSt.maxHp * 0.5 ? 2.5 : 1.7;
        pierceWard = true;
      } else if (sk === "spell_fireball") {
        skillMult = 1.7;
        flatBonusDmg += 12;
      } else if (sk === "spell_frost_nova") {
        skillMult = 1.4;
      } else if (sk === "spell_tempest") {
        skillMult = 2.1;
        pierceWard = true;
        spellShardBonus = 5;
      } else if (sk === "spell_meteor") {
        skillMult = 3.2;
        pierceWard = true;
        if (session.hp < session.maxHp) {
          session.hp = Math.min(session.maxHp, session.hp + 1);
          renderPlayerHp();
          showToast("☄️ Starfall restored +1 HP!");
        }
      }

      // Spell & Skill Amplification from Spellbook / Archmage Hat / Sovereign Starwand
      if (sk) {
        let amp = 1.0;
        if (hasEquippedGear("grimoire_arcane")) amp += 0.15;
        if (hasEquippedGear("wand_elder")) amp += 0.25;
        if (armedDef && armedDef.isSpell && hasEquippedGear("hat_archmage")) amp += 0.25;
        skillMult *= amp;
      }

      // Bow fast-answer damage bonus
      if (hasEquippedGear("bow") && elapsedSec < 6) skillMult *= 1.2;

      const comboMult = 1 + Math.min(0.4, (session.combo - 1) * 0.12);
      const critMult = isCrit
        ? (q.isWeaknessBreak && hasSkill("leitner_bane")
            ? (hasSkill("mythic_blade") ? 2.15 : 2.0)
            : (hasSkill("mythic_blade") ? 1.85 : 1.5))
        : 1.0;
      let dmg = Math.round(session.stats.atk * comboMult * skillMult * critMult) + flatBonusDmg;

      // Emberheart Wand burn damage on every correct answer
      if (hasEquippedGear("wand_ember")) dmg += 6;

      // Typed sentence bonus (+20% DMG)
      if (usedTypedBonus) dmg = Math.round(dmg * 1.2);

      // Storm Amulet +30% lightning crit DMG
      if (isComboLightning && hasEquippedGear("amulet")) dmg = Math.round(dmg * 1.3);

      // Shield / Mythic Aegis reflect bonus from prior block
      if (session.shieldReflectReady) {
        dmg += hasSkill("mythic_aegis") ? 25 : 15;
        session.shieldReflectReady = false;
      }

      // Pet assist bonus on combo
      const eqPet = getPetById(save.profile.equipped_pet);
      const petAssist = isComboLightning && !!eqPet;
      if (petAssist) {
        dmg += eqPet.id === "wolf" ? 20 : eqPet.id === "lynx" ? 16 : eqPet.id === "drakelet" ? 15 : 12;
        if (eqPet.id === "wolf" && session.currentIntent === "heavy") {
          session.frostChillNext = true;
        }
      }

      // Apply Arcane Ward reduction unless pierced or crit
      const warded = session.currentIntent === "ward" && !pierceWard && !isCrit;
      if (warded) dmg = Math.max(8, Math.round(dmg * 0.5));

      waveSt.hp = Math.max(0, waveSt.hp - dmg);
      const justSlain = waveSt.hp === 0 && !waveSt.slain;
      if (justSlain) {
        waveSt.slain = true;
        save.profile.bestiary[wave.id] = (save.profile.bestiary[wave.id] || 0) + 1;
        if (wave.boss) session.bossDefeatedThisRun = true;
        if (wave.isFinalBoss) session.titanDefeatedThisRun = true;
      }
      // Also count final boss hit on the last question of a boss stage
      if (wave.boss && session.idx === session.queue.length - 1) {
        session.bossDefeatedThisRun = true;
        if (wave.isFinalBoss) session.titanDefeatedThisRun = true;
      }

      // Mana generation strictly from correct English answers!
      let manaGain = 1;
      if (cls.id === "weaver") manaGain += 1;
      if (isCrit && hasEquippedGear("blade")) manaGain += 1;
      if (isCrit && hasSkill("mythic_blade")) manaGain += 1;
      if (q.isWeaknessBreak && hasEquippedGear("lantern")) manaGain += 1;
      if (hasEquippedGear("boots") && elapsedSec < 5) manaGain += 1;
      if (sk && hasEquippedGear("ring")) manaGain += 1;
      if (petAssist && (eqPet.id === "fox" || eqPet.id === "spark")) manaGain += 1;
      session.mana = Math.min(session.maxMana, session.mana + manaGain);

      // Aether Gauntlet: every 3x Combo grants +1 Armor
      if (hasEquippedGear("gauntlet") && session.combo > 0 && session.combo % 3 === 0) {
        session.armor += 1;
        renderPlayerHp();
        showToast("🛡️ Aether Gauntlet forged +1 Armor!");
      }

      // Shadow Sentinel Soul Siphon heal on 3x Combo
      if (cls.id === "sentinel" && session.combo > 0 && session.combo % 3 === 0 && session.hp < session.maxHp) {
        session.hp = Math.min(session.maxHp, session.hp + 1);
        renderPlayerHp();
        showToast("🩸 Soul Siphon healed +1 HP!");
      }

      // Mythic Scholar: 4x Combo heals +1 HP
      if (hasSkill("mythic_scholar") && session.combo > 0 && session.combo % 4 === 0 && session.hp < session.maxHp) {
        session.hp = Math.min(session.maxHp, session.hp + 1);
        renderPlayerHp();
        showToast("📖 Grand Scholar restored +1 HP!");
      }

      if (session.combo === 3) completeDailyQuest("combo3");
      if (session.mode === "forge") completeDailyQuest("forge");

      let xpGain = (wave.boss ? 30 : 18) + (isCrit ? 8 : 0) + (q.isWeaknessBreak ? 10 : 0);
      if (hasSkill("echo_sense")) xpGain = Math.round(xpGain * 1.1);
      if (hasEquippedGear("boots") && elapsedSec < 5) xpGain = Math.round(xpGain * 1.1);
      if (hasEquippedGear("amulet_infinity")) xpGain = Math.round(xpGain * 1.25);
      if (hasSkill("mythic_scholar")) xpGain = Math.round(xpGain * 1.35);
      if (q.isWeaknessBreak && hasSkill("leitner_bane")) xpGain = Math.round(xpGain * 1.5);
      let shardGain = (wave.boss ? 10 : 4) + (justSlain ? 8 : 0) + spellShardBonus + (petAssist && eqPet.id === "tortoise" ? 4 : 0);

      session.xpEarned += xpGain;
      session.shardsEarned += shardGain;

      const vfxSrc = sk === "nova_rupture" || sk === "spell_meteor" || (wave.boss && justSlain)
        ? "assets/img/vfx-nova-burst.webp"
        : isComboLightning || sk === "time_warp" || sk === "spell_tempest" || sk === "spell_frost_nova"
          ? "assets/img/vfx-lightning-strike.webp"
          : "assets/img/vfx-slash-cyan.webp";

      const popText = justSlain
        ? `💀 -${dmg} SLAIN!`
        : sk
          ? `✨ -${dmg} ${armedDef && armedDef.isSpell ? "SPELL!" : "SKILL!"}`
          : isCrit
            ? `⚡ -${dmg} CRIT!`
            : warded
              ? `-${dmg} (Warded)`
              : `-${dmg}!`;

      const eqWeapon = getGearById((save.profile.slots || {}).weapon);
      const boltClass = (armedDef && armedDef.boltClass) || (eqWeapon && eqWeapon.boltClass) || cls.boltClass;

      playSfx(justSlain ? "victory" : isCrit || sk ? "crit" : "hit");
      playHeroAttackSequence({
        vfxSrc,
        popText,
        boltClass,
        petAssist,
        wave
      });

      fbBox.classList.remove("wrong");
      fbHead.className = "feedback-head ok";
      fbTitle.textContent = leitnerState === "graduated"
        ? "Weakness Mastered! (Graduated)"
        : justSlain
          ? `💀 ${wave.name} Slain! (+8 ✦ Bonus)`
          : isCrit
            ? `⚡ ${session.combo}× Critical Strike! (+${manaGain} 💧)`
            : `Direct Hit! (+${manaGain} 💧)`;
      fbXp.textContent = `+${xpGain} XP · +${shardGain} ✦`;
      fbAns.style.display = "none";

      if (q.mechanic === "tile_cloze_spell") {
        $("q-prompt").innerHTML = formatPromptWithBlank(q.prompt, q.answer);
      }
      if (leitnerState === "graduated") {
        showToast(`Mastered "${q.leitner_key}" — graduated from Weakness Forge!`);
      }
    } else {
      session.combo = 0;
      let incomingHp = session.currentIntent === "heavy" ? 2 : 1;
      let chilled = false;
      if (incomingHp === 2 && !session.frostChillUsed && (hasEquippedGear("wand_frost") || hasEquippedGear("robe_celestial"))) {
        incomingHp = 1;
        session.frostChillUsed = true;
        chilled = true;
      } else if (incomingHp === 2 && session.frostChillNext) {
        incomingHp = 1;
        session.frostChillNext = false;
        chilled = true;
      }
      let blocked = false;
      let stunned = session.enemyStunned;
      let shatterIdx = -1;
      let secondWind = false;
      let phoenixRevived = false;

      let diagnosticShield = false;
      if (!stunned) {
        if (session.armor > 0) {
          session.armor -= 1;
          blocked = true;
          if (hasEquippedGear("shield") || hasSkill("mythic_aegis")) session.shieldReflectReady = true;
        } else {
          shatterIdx = Math.max(0, session.hp - 1);
          session.hp = Math.max(0, session.hp - incomingHp);
          if (session.hp === 0 && session.mode === "diagnostic") {
            session.hp = 1;
            diagnosticShield = true;
          } else if (session.hp === 0 && hasEquippedGear("relic_phoenix") && !session.phoenixOrbUsed) {
            session.phoenixOrbUsed = true;
            session.hp = Math.min(session.maxHp, 2);
            session.mana = Math.min(session.maxMana, session.mana + 2);
            phoenixRevived = true;
            showToast("🔥 Phoenix Astral Orb revived you (+2 HP, +2 💧)!");
          } else if (session.hp === 0 && hasSkill("second_wind") && !session.secondWindUsed) {
            session.secondWindUsed = true;
            session.hp = 1;
            secondWind = true;
          }
        }
      }

      playMonsterCounterSequence({ blocked, stunned, damageHp: incomingHp, shatterIdx, secondWind: secondWind || diagnosticShield || phoenixRevived });

      fbBox.classList.add("wrong");
      fbHead.className = "feedback-head bad";
      fbTitle.textContent = stunned
        ? "💫 Monster Frozen / Stunned — 0 Damage!"
        : blocked
          ? (hasSkill("mythic_aegis") ? "🌟 Mythic Aegis Blocked (+25 Reflect)!" : "🛡️ Armor Blocked the Hit!")
          : diagnosticShield
            ? "🛡️ Sorting Shield — Keep Going!"
            : phoenixRevived
              ? "🔥 Phoenix Astral Orb Revived You (2 HP)!"
              : secondWind
                ? "🔥 Second Wind Saved You (1 HP)!"
                : incomingHp === 2
                  ? `🔥 ${wave.name} Heavy Charge Hit!`
                  : chilled
                    ? `❄️ Heavy Hit Chilled to -1 HP!`
                    : `${wave.name} Struck You!`;
      fbXp.textContent = stunned || blocked ? "0 HP Lost" : phoenixRevived ? "2 HP + 2💧!" : (secondWind || diagnosticShield) ? "1 HP Kept!" : `-${incomingHp} HP`;
      fbAns.style.display = "block";
      fbAns.textContent = `Correct Answer: ${q.answer}`;
    }

    session.armedSkill = null;
    if (!session.playedIds) session.playedIds = [];
    if (!session.playedIds.includes(q.id)) session.playedIds.push(q.id);
    if (!Array.isArray(save.profile.recent_q_ids)) save.profile.recent_q_ids = [];
    const prevIdx = save.profile.recent_q_ids.indexOf(q.id);
    if (prevIdx !== -1) save.profile.recent_q_ids.splice(prevIdx, 1);
    save.profile.recent_q_ids.push(q.id);
    if (save.profile.recent_q_ids.length > 45) {
      save.profile.recent_q_ids = save.profile.recent_q_ids.slice(-45);
    }
    persistSave(save);
    renderMana();
    $("combo-count").textContent = `${session.combo}x`;
    $("combo-pill").classList.toggle("lit", session.combo >= 2);
    let explText = q.explanation_brief || "";
    if (usedTypedBonus) explText += " ⌨️ Typed Bonus +20%!";
    if (q.evidence_quote) explText += ` 📖 Evidence: "${q.evidence_quote}"`;
    fbExpl.textContent = explText;

    document.querySelectorAll(".rune-tile, #btn-tile-clear, #btn-tile-submit").forEach((el) => { el.disabled = true; });
    updateItemButtons(q);

    const isLast = session.idx >= session.queue.length - 1 || (session.mode !== "diagnostic" && session.hp <= 0);
    $("btn-next-q").textContent = isLast
      ? (session.mode === "diagnostic" ? "Complete Sorting Ceremony →" : "Claim Chest & Loot →")
      : "Next Turn →";

    clearTimeout(feedbackDelayTimer);
    feedbackDelayTimer = setTimeout(() => { fbBox.classList.add("show"); }, 260);
  }

  function updateItemButtons(q) {
    const isV2Prism = window.AEQMechanicsV2 && window.AEQMechanicsV2.canUsePrism(q);
    const isV1Prism =
      q.mechanic === "mcq_audio_context" &&
      Array.isArray(q.hint_eliminates) &&
      q.hint_eliminates.length === 2;
    const canPrism =
      !session.answered &&
      (isV2Prism || isV1Prism) &&
      session.charges.prism > 0 &&
      !session.prismUsedThisTurn;
    $("item-prism").disabled = !canPrism;
    $("charge-prism").textContent = `×${session.charges.prism}`;

    const audioAllowed = isAudioAllowedForQuestion(q);
    $("item-echo").disabled = !audioAllowed;
    const echoHint = $("echo-hint-txt");
    if (echoHint) echoHint.textContent = audioAllowed ? "Slower voice" : "Disabled here";

    const canPotion = !session.answered && session.charges.potion > 0 && session.hp < session.maxHp;
    $("item-potion").disabled = !canPotion;
    $("charge-potion").textContent = `×${session.charges.potion}`;
  }

  /* ---------------- Finish Session, Tap-to-Open Chest & Next Unlock ---------------- */
  function renderNextUnlockHook() {
    const p = save.profile;
    const unownedGear = GEAR_CATALOG.filter((g) => !p.owned_gear.includes(g.id) && p.level >= g.minLv && (!g.reqCheck || g.reqCheck(p))).sort((a, b) => a.cost - b.cost);
    const unownedPets = PET_CATALOG.filter((pet) => !pet.bossUnlock && !pet.streakUnlock && !pet.mythicUnlock && !p.owned_pets.includes(pet.id)).sort((a, b) => a.cost - b.cost);
    const combined = [...unownedGear, ...unownedPets].sort((a, b) => a.cost - b.cost);
    const target = combined[0]
      || (!p.owned_pets.includes("drakelet") ? getPetById("drakelet") : null)
      || GEAR_CATALOG.find((g) => !p.owned_gear.includes(g.id) && g.rarity === "mythic")
      || (!p.owned_pets.includes("wolf") ? getPetById("wolf") : null);

    const box = $("next-unlock-box");
    if (!target) {
      box.style.display = "none";
      return;
    }
    box.style.display = "block";
    $("next-unlock-img").src = target.img;

    if (target.bossUnlock) {
      $("next-unlock-title").textContent = `Boss Reward: ${target.name}`;
      $("next-unlock-sub").textContent = "Defeat The Void Archivist to hatch FREE!";
      $("next-unlock-fill").style.width = "50%";
      return;
    }

    if (target.mythicUnlock) {
      $("next-unlock-title").textContent = `Mythic Companion: ${target.name}`;
      $("next-unlock-sub").textContent = target.reqText || "Complete Mythic challenge to hatch FREE!";
      $("next-unlock-fill").style.width = "40%";
      return;
    }

    if (target.reqCheck && !target.reqCheck(p)) {
      $("next-unlock-title").textContent = `🔒 Mythic Chase: ${target.name}`;
      $("next-unlock-sub").textContent = `${target.reqText} (${target.reqProgress ? target.reqProgress(p) : ""})`;
      $("next-unlock-fill").style.width = "30%";
      return;
    }

    const remaining = Math.max(0, target.cost - p.shards);
    const pct = Math.min(100, Math.round((p.shards / target.cost) * 100));
    $("next-unlock-fill").style.width = `${pct}%`;

    if (remaining === 0) {
      $("next-unlock-title").textContent = `🎉 Ready to Forge: ${target.name}!`;
      $("next-unlock-sub").textContent = `You have ${p.shards} ✦ — open Hero & Skills to grab it now!`;
    } else {
      $("next-unlock-title").textContent = `Next Unlock: ${target.name} (${p.shards}/${target.cost} ✦)`;
      $("next-unlock-sub").textContent = `Only ${remaining} more Star Shards to unlock!`;
    }
  }

  function finishDiagnostic() {
    stopCurrentSpeech();
    clearTimeout(feedbackDelayTimer);
    const durationSec = Math.max(1, Math.round((Date.now() - session.startedMs) / 1000));
    const totalQ = session.queue.length;
    const totalRight = session.correct;
    const bands = session.diagScores;
    const upperRight = (bands.B1 || 0) + (bands.B2 || 0);

    // Deterministic CEFR Track Routing Formula
    const assignedTrack = totalRight >= 13 && upperRight >= 6 ? "track_b" : "track_a";
    const cefrStart = assignedTrack === "track_b"
      ? (totalRight >= 16 ? "B2" : "B1")
      : (totalRight < 8 ? "A1" : "A2");

    updateStreak();
    save.profile.diagnostic_done = true;
    save.profile.track = assignedTrack;
    save.profile.cefr_start = cefrStart;
    save.profile.diagnostic_scores = { total: totalRight, ...bands };

    const bonusXp = 120;
    const bonusShards = 50;
    save.profile.shards += bonusShards;
    addXpAndCheckLevel(bonusXp);

    save.session_logs.unshift({
      date: nowHKTParts().date,
      started_at: session.startedAtIso,
      duration_sec: durationSec,
      pack_id: "v1-diagnostic",
      total_q: totalQ,
      correct_q: totalRight,
      missed_keys: session.missedKeys.slice()
    });
    if (save.session_logs.length > 100) save.session_logs.length = 100;
    evaluateUnlocksAndTrophies({});
    persistSave(save);

    const trMeta = TRACK_META[assignedTrack];
    const rankImgMap = {
      A1: "assets/img/rank-1-bronze.webp",
      A2: "assets/img/rank-2-silver.webp",
      B1: "assets/img/rank-3-gold.webp",
      B2: "assets/img/rank-4-platinum.webp"
    };
    $("sort-rank-img").src = rankImgMap[cefrStart] || "assets/img/rank-2-silver.webp";
    $("sort-track-headline").textContent = `${trMeta.name} (${trMeta.range})`;
    $("sort-track-desc").textContent =
      `Score ${totalRight}/${totalQ} · Starting CEFR: ${cefrStart} · Awarded +${bonusXp} XP & +${bonusShards} ✦!`;

    $("sort-cefr-bars").innerHTML = ["A1", "A2", "B1", "B2"]
      .map((b) => `<div class="cefr-bar-tile"><strong>${bands[b] || 0} / 5</strong><small>CEFR ${b}</small></div>`)
      .join("");

    $("sort-missed-note").textContent = session.missedKeys.length > 0
      ? `${session.missedKeys.length} missed items were saved to Weakness Forge so you can master them for 2× bonus rewards!`
      : "Flawless 20/20 placement — incredible British English mastery!";

    session = null;
    playSfx("victory");
    renderHome();
    switchScreen("home");
    $("modal-sorting-result").classList.add("show");
  }

  function finishSession() {
    if (session && session.mode === "diagnostic") {
      finishDiagnostic();
      return;
    }
    stopCurrentSpeech();
    clearTimeout(feedbackDelayTimer);
    const durationSec = Math.max(1, Math.round((Date.now() - session.startedMs) / 1000));
    const total = session.idx + 1;
    const accuracy = Math.round((session.correct / total) * 100);
    const won = session.hp > 0 && accuracy >= 50;
    const activeTrack = normalizeTrackId(save.profile.track);
    const stageNum = session.stageNum || 1;
    const modeFinished = session.mode;

    const shardBonus = Math.round(session.shardsEarned * (session.stats.shardPct / 100));
    const totalShards = session.shardsEarned + shardBonus;

    updateStreak();
    save.profile.shards += totalShards;
    const leveledUp = addXpAndCheckLevel(session.xpEarned);

    if (modeFinished === "stage") completeDailyQuest("trial");
    let stageAdvanced = false;
    if (won) {
      save.profile.battles_won = (save.profile.battles_won || 0) + 1;
      if (save.profile.heroic_mode) save.profile.heroic_wins = (save.profile.heroic_wins || 0) + 1;
      if (modeFinished === "stage") {
        const prevCleared = getTrackStageCleared(save.profile);
        if (stageNum > prevCleared) {
          save.profile.stage_cleared[activeTrack] = stageNum;
          stageAdvanced = true;
        }
      }
    }

    let hatchedWyvern = false;
    if (won && session.bossDefeatedThisRun) {
      save.profile.boss_defeats = (save.profile.boss_defeats || 0) + 1;
      if (!save.profile.owned_pets.includes("drakelet")) {
        save.profile.owned_pets.push("drakelet");
        save.profile.equipped_pet = "drakelet";
        hatchedWyvern = true;
      }
    }
    if (won && session.titanDefeatedThisRun) {
      save.profile.titan_defeats = (save.profile.titan_defeats || 0) + 1;
    }

    if (modeFinished !== "diagnostic") {
      save.profile.last_battle_q_ids = (session.playedIds || []).slice();
    }

    save.session_logs.unshift({
      date: nowHKTParts().date,
      started_at: session.startedAtIso,
      duration_sec: durationSec,
      pack_id: session.packId + (save.profile.heroic_mode ? ":heroic" : ""),
      total_q: total,
      correct_q: session.correct,
      missed_keys: session.missedKeys.slice()
    });
    if (save.session_logs.length > 100) save.session_logs.length = 100;

    const isFlawlessStage = won && modeFinished === "stage" && accuracy === 100 && total >= 10;
    if (isFlawlessStage) {
      save.profile.flawless_wins = (save.profile.flawless_wins || 0) + 1;
    }

    evaluateUnlocksAndTrophies({
      flawlessStage: isFlawlessStage,
      speedrunStage: won && modeFinished === "stage" && durationSec < 180 && total >= 10
    });
    persistSave(save);

    const isLegendary = won && (session.bossDefeatedThisRun || save.profile.heroic_mode || accuracy >= 90);
    const nextStageNum = won && modeFinished === "stage" && stageNum < 10 ? stageNum + 1 : stageNum;
    pendingResult = {
      won,
      leveledUp,
      isLegendary,
      hatchedWyvern,
      titanDefeated: won && session.titanDefeatedThisRun,
      stageAdvanced,
      modeFinished,
      nextStageNum,
      xpEarned: session.xpEarned,
      totalShards,
      chestOpened: false
    };

    const bannerVid = $("result-banner-video");
    bannerVid.poster = won ? "assets/img/banner-victory.webp" : "assets/img/banner-defeat.webp";
    bannerVid.src = won ? "assets/anim/anim-victory.mp4" : "assets/anim/anim-defeat.mp4";
    bannerVid.load();
    bannerVid.play().catch(() => {});

    const chestCard = $("chest-card");
    const chestBtn = $("btn-tap-chest");
    const chestImg = $("result-chest-closed");
    const chestVid = $("result-chest-video");
    chestCard.classList.remove("opened");
    chestBtn.classList.add("unopened");
    chestImg.style.display = "block";
    chestVid.style.display = "none";
    chestImg.src = isLegendary ? "assets/img/ui-chest-legendary.webp" : "assets/img/reward-chest.webp";
    chestVid.poster = chestImg.src;
    chestVid.src = isLegendary ? "assets/anim/anim-chest-legendary.mp4" : "assets/anim/anim-chest-open.mp4";

    $("result-headline").textContent = isLegendary ? "✨ Tap Legendary Chest!" : "🎁 Tap Chest to Open!";
    $("result-subline").textContent = won
      ? (stageAdvanced ? `Stage ${stageNum} Cleared! Tap the chest to claim your loot!` : "Tap the glowing chest to reveal your battle loot!")
      : "Aldric's Tip: Watch 🔥 Heavy Charge (2 HP) and save Mana Shield or Aegis Slam!";
    $("result-rewards").style.display = "none";
    $("res-xp").textContent = `+${session.xpEarned} XP`;
    $("res-shards").textContent = `+${totalShards} ✦`;

    $("res-acc").textContent = `${accuracy}%`;
    $("res-time").textContent = formatDuration(durationSec);
    $("res-combo").textContent = `${session.bestCombo}x`;

    const replayBtn = $("btn-replay");
    if (modeFinished === "forge") {
      replayBtn.textContent = "🔥 Forge Again";
    } else if (won && stageNum < 10) {
      replayBtn.textContent = `⚔️ Next: Stage ${nextStageNum} →`;
    } else if (won && stageNum >= 10) {
      replayBtn.textContent = "🗺️ Open World Map (10/10!)";
    } else {
      replayBtn.textContent = `⚔️ Retry Stage ${stageNum}`;
    }

    const missedList = $("res-missed-list");
    missedList.innerHTML = "";
    if (session.missedKeys.length === 0) {
      $("res-missed-title").textContent = "Flawless Run — Zero Missed Items!";
      const chip = document.createElement("span");
      chip.className = "chip ok";
      chip.textContent = "100% Clean Sweep";
      missedList.appendChild(chip);
    } else {
      $("res-missed-title").textContent = `Saved to Weakness Forge (${session.missedKeys.length})`;
      session.missedKeys.forEach((k) => {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = k;
        missedList.appendChild(chip);
      });
    }

    renderNextUnlockHook();
    renderHome();
    switchScreen("result");
  }

  function openResultChest() {
    if (!pendingResult || pendingResult.chestOpened) return;
    pendingResult.chestOpened = true;
    playSfx("chest");

    const chestCard = $("chest-card");
    const chestBtn = $("btn-tap-chest");
    const chestImg = $("result-chest-closed");
    const chestVid = $("result-chest-video");
    chestCard.classList.add("opened");
    chestBtn.classList.remove("unopened");
    chestImg.style.display = "none";
    chestVid.style.display = "block";
    chestVid.load();
    chestVid.play().catch(() => {});

    if (pendingResult.titanDefeated) {
      $("result-headline").textContent = "👑 CHRONOS TITAN DEFEATED!";
      $("result-subline").textContent = "Season 1 conquered! Mythic Rank & Storm Sovereign Frame unlocked!";
    } else if (pendingResult.hatchedWyvern) {
      $("result-headline").textContent = "🐉 HATCHED: Spark Wyvern!";
      $("result-subline").textContent = "Stage 8 Boss defeated! Dragon companion, Golden Frame & Shadow Sentinel unlocked!";
    } else if (pendingResult.leveledUp) {
      $("result-headline").textContent = `🎉 LEVEL UP! Lv.${save.profile.level} (+1 Skill Pt!)`;
      $("result-subline").textContent = "Open Hero & Skills to unlock a new Magic Skill!";
    } else {
      $("result-headline").textContent = pendingResult.won ? "🏆 Victory Loot Claimed!" : "💪 All XP & Shards Kept!";
      $("result-subline").textContent = "Upgrade gear or learn Magic Skills before your next battle!";
    }
    $("result-rewards").style.display = "flex";
  }

  /* ---------------- v3.6 Multi-Hero Adventures (Switch / Create / Reset / Delete) ---------------- */
  function openProfilesModal() {
    playSfx("tap");
    selectedNewClass = "weaver";
    selectedNewTrack = "track_p5";
    const nameInp = $("new-hero-name");
    if (nameInp) nameInp.value = "";
    renderProfilesModal();
    $("modal-profiles").classList.add("show");
  }

  function switchHeroSlot(slotId) {
    if (!profilesStore) return;
    const target = profilesStore.slots.find((sl) => sl.id === slotId);
    if (!target) return;
    profilesStore.activeId = target.id;
    save = normalizeSave(target.save);
    persistSave(save);
    playSfx("heal");
    renderHome();
    $("modal-profiles").classList.remove("show");
    showToast(`Switched to ${save.profile.name}!`);
  }

  function createNewHeroAdventure() {
    if (!profilesStore || profilesStore.slots.length >= MAX_HERO_SLOTS) {
      showToast(`All ${MAX_HERO_SLOTS} adventure slots are used!`);
      return;
    }
    const rawName = ($("new-hero-name").value || "").trim();
    const heroName = rawName || `Hero ${profilesStore.slots.length + 1}`;
    const ns = defaultSave();
    ns.profile.name = heroName.slice(0, 16);
    ns.profile.starter_class = CLASSES[selectedNewClass] ? selectedNewClass : "ranger";
    ns.profile.class_id = ns.profile.starter_class;
    ns.profile.avatar = ns.profile.starter_class;
    ns.profile.tutorial_seen = true;
    if (selectedNewTrack === "sorting") {
      ns.profile.track = "track_a";
      ns.profile.diagnostic_done = false;
    } else {
      ns.profile.track = normalizeTrackId(selectedNewTrack);
      ns.profile.diagnostic_done = true;
    }
    const newId = `hero_${Date.now()}`;
    profilesStore.slots.push({ id: newId, save: ns });
    profilesStore.activeId = newId;
    save = ns;
    persistSave(save);
    playSfx("chest");
    renderHome();
    $("modal-profiles").classList.remove("show");
    showToast(`✨ New adventure started for ${ns.profile.name}!`);
  }

  function renderProfilesModal() {
    if (!profilesStore) return;
    const list = $("profiles-list");
    list.innerHTML = "";

    profilesStore.slots.forEach((slot) => {
      const sp = slot.save.profile || {};
      const isActive = slot.id === profilesStore.activeId;
      const cls = CLASSES[sp.class_id] || CLASSES.ranger;
      const trLbl = !sp.diagnostic_done
        ? "Sorting Gate"
        : sp.track === "track_p5"
          ? "Primary 5"
          : sp.track === "track_b"
            ? "Track B"
            : "Track A";
      const cleared = getTrackStageCleared(sp);

      const card = document.createElement("div");
      card.className = "profile-slot-card" + (isActive ? " active-slot" : "");
      card.innerHTML = `
        <img class="profile-slot-avatar" src="${cls.img}" alt="${escapeHtml(cls.name)}">
        <div class="profile-slot-meta">
          <strong>${escapeHtml(sp.name || "Cadet")}</strong>
          <small>LV. ${sp.level || 1} · ${escapeHtml(cls.name)}</small>
          <small>${escapeHtml(trLbl)} · Stage ${cleared}/10 · ${sp.shards || 0} ✦</small>
        </div>
        <div class="profile-slot-actions">
          ${isActive
            ? `<span class="profile-active-badge">Active ✓</span>`
            : `<button type="button" class="profile-act-btn js-play">Play</button>`}
          <button type="button" class="profile-act-btn reset-btn js-reset" title="Reset this hero">↻</button>
          ${profilesStore.slots.length > 1
            ? `<button type="button" class="profile-act-btn del-btn js-del" title="Delete this hero">🗑️</button>`
            : ""}
        </div>
      `;

      const playBtn = card.querySelector(".js-play");
      if (playBtn) playBtn.addEventListener("click", () => switchHeroSlot(slot.id));

      card.querySelector(".js-reset").addEventListener("click", () => {
        if (!confirm(`Reset ALL progress for "${sp.name || "Cadet"}" back to LV. 1?`)) return;
        const fresh = defaultSave();
        fresh.profile.name = sp.name || "Cadet";
        fresh.profile.starter_class = sp.starter_class || sp.class_id || "ranger";
        fresh.profile.class_id = CLASSES[fresh.profile.starter_class] ? fresh.profile.starter_class : "ranger";
        fresh.profile.avatar = fresh.profile.class_id;
        fresh.profile.track = normalizeTrackId(sp.track);
        fresh.profile.diagnostic_done = (sp.track === "track_p5" || sp.track === "track_b");
        fresh.profile.tutorial_seen = true;
        slot.save = fresh;
        if (isActive) {
          save = fresh;
          persistSave(save);
        } else {
          persistProfilesStore(profilesStore);
        }
        playSfx("tap");
        renderHome();
        renderProfilesModal();
        showToast(`Reset ${fresh.profile.name} to LV. 1.`);
      });

      const delBtn = card.querySelector(".js-del");
      if (delBtn) {
        delBtn.addEventListener("click", () => {
          if (profilesStore.slots.length <= 1) return;
          if (!confirm(`Delete hero slot "${sp.name || "Cadet"}" permanently?`)) return;
          profilesStore.slots = profilesStore.slots.filter((x) => x.id !== slot.id);
          if (profilesStore.activeId === slot.id) {
            profilesStore.activeId = profilesStore.slots[0].id;
            save = normalizeSave(profilesStore.slots[0].save);
            persistSave(save);
          } else {
            persistProfilesStore(profilesStore);
          }
          playSfx("tap");
          renderHome();
          renderProfilesModal();
          showToast(`Deleted hero slot "${sp.name || "Cadet"}".`);
        });
      }

      list.appendChild(card);
    });

    const canAdd = profilesStore.slots.length < MAX_HERO_SLOTS;
    $("new-hero-section").style.display = canAdd ? "block" : "none";
    $("profiles-full-note").style.display = canAdd ? "none" : "block";

    document.querySelectorAll(".new-hero-class-btn[data-newclass]").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.newclass === selectedNewClass);
    });
    document.querySelectorAll(".new-hero-track-btn[data-newtrack]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.newtrack === selectedNewTrack);
    });
  }

  /* ---------------- Hidden Parent Dashboard (Outside Judge #1 Telemetry) ---------------- */
  function openParentDashboard() {
    const p = save.profile;
    const logs = save.session_logs;
    const totalSessions = logs.length;
    const avgAcc = totalSessions
      ? Math.round(logs.reduce((acc, l) => acc + (l.total_q ? (l.correct_q / l.total_q) * 100 : 0), 0) / totalSessions)
      : 0;
    const avgSec = totalSessions
      ? Math.round(logs.reduce((acc, l) => acc + (l.duration_sec || 0), 0) / totalSessions)
      : 0;

    // 14-day unique active HKT days
    const todayDate = new Date(`${nowHKTParts().date}T00:00:00+08:00`);
    const activeDates14d = new Set();
    logs.forEach((l) => {
      if (!l.date) return;
      const d = new Date(`${l.date}T00:00:00+08:00`);
      const diff = Math.round((todayDate - d) / 86400000);
      if (diff >= 0 && diff < 14) activeDates14d.add(l.date);
    });

    const cleared = getTrackStageCleared(p);
    const masteredCnt = (p.mastered_keys || []).length;
    const trShort = p.track === "track_b" ? "Track B" : p.track === "track_p5" ? "P.5" : "Track A";

    $("parent-summary").innerHTML = `
      <div class="stat-tile"><div class="stat-val">${activeDates14d.size}/14</div><div class="stat-lbl">14d Active</div></div>
      <div class="stat-tile"><div class="stat-val">${avgAcc}%</div><div class="stat-lbl">Avg Acc</div></div>
      <div class="stat-tile"><div class="stat-val">${formatDuration(avgSec)}</div><div class="stat-lbl">Avg Time</div></div>
      <div class="stat-tile"><div class="stat-val">${trShort}</div><div class="stat-lbl">Start ${escapeHtml(p.cefr_start || "A2")}</div></div>
      <div class="stat-tile"><div class="stat-val">${cleared}/10</div><div class="stat-lbl">Stages</div></div>
      <div class="stat-tile"><div class="stat-val">${masteredCnt}</div><div class="stat-lbl">Mastered (${p.graduated_count || 0}🎓)</div></div>
    `;

    const ds = p.diagnostic_scores;
    $("parent-diag-summary").textContent = ds
      ? `Diagnostic: ${ds.total}/20 (A1: ${ds.A1}/5 · A2: ${ds.A2}/5 · B1: ${ds.B1}/5 · B2: ${ds.B2}/5) → Active: ${(TRACK_META[p.track] || TRACK_META.track_a).name}`
      : `Diagnostic not taken yet · Current Track: ${(TRACK_META[p.track] || TRACK_META.track_a).name}`;

    $("parent-sw-info").textContent =
      `Network: ${navigator.onLine ? "Online" : "OFFLINE (Airplane Mode)"} · SW: ${swStateLabel} · Cached: ${cachedCount} / ${essentialCount}`;

    const catGrid = $("parent-category-grid");
    if (catGrid && window.AEQMechanicsV2 && Array.isArray(window.AEQMechanicsV2.CURRICULUM_CATEGORIES)) {
      catGrid.innerHTML = "";
      const cStats = p.category_stats && typeof p.category_stats === "object" ? p.category_stats : {};
      window.AEQMechanicsV2.CURRICULUM_CATEGORIES.forEach((cat) => {
        const rec = cStats[cat];
        const chip = document.createElement("div");
        if (rec && rec.total > 0) {
          const pct = Math.round((rec.right / rec.total) * 100);
          const tone = pct >= 80 ? "good" : pct >= 60 ? "mid" : "weak";
          chip.className = `parent-cat-chip ${tone}`;
          chip.innerHTML = `<span>${escapeHtml(cat)}</span><strong>${rec.right}/${rec.total} (${pct}%)</strong>`;
        } else {
          chip.className = "parent-cat-chip";
          chip.style.opacity = "0.62";
          chip.innerHTML = `<span>${escapeHtml(cat)}</span><strong>—</strong>`;
        }
        catGrid.appendChild(chip);
      });
    }

    const poolDiv = $("parent-leitner-list");
    poolDiv.innerHTML = "";
    const entries = Object.entries(save.leitner_pool);
    if (entries.length === 0) {
      poolDiv.innerHTML = `<span class="chip ok">Pool empty — all words mastered!</span>`;
    } else {
      entries.forEach(([key, meta]) => {
        const c = document.createElement("span");
        c.className = "chip";
        c.textContent = `${key} (box ${meta.box}, misses ${meta.misses})`;
        poolDiv.appendChild(c);
      });
    }

    const tbody = $("parent-logs-body");
    tbody.innerHTML = "";
    if (logs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="color:var(--text-muted);">No sessions recorded yet.</td></tr>`;
    } else {
      logs.slice(0, 15).forEach((l) => {
        const tr = document.createElement("tr");
        const acc = l.total_q ? Math.round((l.correct_q / l.total_q) * 100) : 0;
        const missed = (l.missed_keys && l.missed_keys.length) ? l.missed_keys.join(", ") : "—";
        tr.innerHTML = `
          <td>${escapeHtml(l.date)}</td>
          <td>${formatDuration(l.duration_sec)}</td>
          <td>${l.correct_q}/${l.total_q} (${acc}%)</td>
          <td>${escapeHtml(missed)}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    $("parent-backup-code").value = encodeSaveBase64(save);
    $("modal-parent").classList.add("show");
  }

  function setupParentLongPress() {
    const zone = $("title-hold-zone");
    const bar = $("parent-hold-bar");
    const fill = $("parent-hold-fill");
    const HOLD_MS = 3000;
    let startTs = 0;
    let rafId = null;

    function cancelHold() {
      startTs = 0;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      bar.classList.remove("holding");
      fill.style.width = "0%";
    }

    function tick() {
      if (!startTs) return;
      const elapsed = Date.now() - startTs;
      fill.style.width = `${Math.min(100, (elapsed / HOLD_MS) * 100)}%`;
      if (elapsed >= HOLD_MS) {
        cancelHold();
        playSfx("heal");
        openParentDashboard();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    zone.addEventListener("pointerdown", (ev) => {
      if (ev.button && ev.button !== 0) return;
      startTs = Date.now();
      bar.classList.add("holding");
      rafId = requestAnimationFrame(tick);
    });
    zone.addEventListener("pointerup", cancelHold);
    zone.addEventListener("pointerleave", cancelHold);
    zone.addEventListener("pointercancel", cancelHold);
    zone.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* ---------------- Fast-Update Service Worker Registration ---------------- */
  async function initServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      swStateLabel = "Unsupported";
      refreshNetworkBadge();
      return;
    }

    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    });

    navigator.serviceWorker.addEventListener("message", (event) => {
      const msg = event.data || {};
      if (msg.type === "CACHE_PROGRESS") {
        const tag = msg.stage === "audio" ? "Audio" : msg.stage === "visuals" ? "Art" : "Shell";
        swStateLabel = msg.stage === "shell" ? "Updating..." : `${tag} ${msg.done}/${msg.total}`;
        refreshNetworkBadge();
      } else if (msg.type === "SW_READY" || msg.type === "CACHE_STATUS" || msg.type === "CACHE_COMPLETE") {
        cachedCount = msg.cachedCount || cachedCount;
        essentialCount = msg.essentialCount || essentialCount;
        swStateLabel = msg.type === "CACHE_COMPLETE" ? "All Cached" : "Active";
        refreshNetworkBadge();
      }
    });

    try {
      const reg = await navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" });
      reg.update().catch(() => {});
      swStateLabel = reg.active ? "Active" : "Updating...";
      refreshNetworkBadge();

      const askStatus = () => {
        const sw = navigator.serviceWorker.controller || reg.active;
        if (sw) sw.postMessage({ type: "GET_CACHE_STATUS" });
      };
      askStatus();
      navigator.serviceWorker.ready.then(() => {
        swStateLabel = "Active";
        askStatus();
      });
    } catch (_err) {
      swStateLabel = "SW Error";
      refreshNetworkBadge();
    }
  }

  /* ---------------- Event Wiring ---------------- */
  function closeGuideModal() {
    $("modal-guide").classList.remove("show");
    if (!save.profile.tutorial_seen) {
      save.profile.tutorial_seen = true;
      persistSave(save);
    }
  }

  function bindEvents() {
    window.addEventListener("online", refreshNetworkBadge);
    window.addEventListener("offline", refreshNetworkBadge);
    window.addEventListener("pointerdown", () => ensureAudioContext(), { once: true });

    $("hero-name-input").addEventListener("input", (e) => {
      save.profile.name = e.target.value.trim() || "Cadet";
      persistSave(save);
    });

    document.querySelectorAll(".house-btn[data-house]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("tap");
        save.profile.house = btn.dataset.house;
        persistSave(save);
        renderHome();
      });
    });

    $("btn-mode-normal").addEventListener("click", () => {
      playSfx("tap");
      save.profile.heroic_mode = false;
      persistSave(save);
      renderHome();
    });

    $("btn-mode-heroic").addEventListener("click", () => {
      playSfx("crit");
      save.profile.heroic_mode = true;
      persistSave(save);
      renderHome();
      showToast("🔥 Heroic Mode ON: -1 HP, tougher Bosses, +50% Shards!");
    });

    $("btn-sfx-toggle").addEventListener("click", () => {
      sfxEnabled = !sfxEnabled;
      localStorage.setItem(SFX_KEY, String(sfxEnabled));
      renderHome();
      if (sfxEnabled) playSfx("tap");
    });

    $("btn-open-guide").addEventListener("click", () => { playSfx("tap"); $("modal-guide").classList.add("show"); });
    $("btn-close-guide").addEventListener("click", () => { playSfx("tap"); closeGuideModal(); });
    $("btn-close-guide-x").addEventListener("click", () => { playSfx("tap"); closeGuideModal(); });

    $("btn-open-hero-sheet").addEventListener("click", () => openHeroSheet("gear"));
    $("btn-result-armory").addEventListener("click", () => { openResultChest(); openHeroSheet("gear"); });
    $("btn-close-hero-sheet").addEventListener("click", () => {
      playSfx("tap");
      $("modal-hero-sheet").classList.remove("show");
      renderNextUnlockHook();
    });

    document.querySelectorAll(".sheet-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        playSfx("tap");
        switchSheetTab(tabBtn.dataset.tab);
      });
    });

    document.querySelectorAll(".equip-slot, #slot-pet").forEach((slotEl) => {
      slotEl.addEventListener("click", () => {
        playSfx("tap");
        selectedSlot = slotEl.dataset.slot;
        renderHeroSheet();
      });
    });

    $("btn-respec-skills").addEventListener("click", () => {
      const p = save.profile;
      if (p.skills.length === 0) {
        showToast("No learned skills to reset.");
        return;
      }
      const cost = (p.respecs_used || 0) === 0 ? 0 : 20;
      if (p.shards < cost) {
        playSfx("miss");
        showToast(`Need ${cost - p.shards} more Shards to respec.`);
        return;
      }
      p.shards -= cost;
      const refundedSp = p.skills.reduce((sum, id) => {
        const node = getSkillById(id);
        return sum + (node && node.spCost ? node.spCost : 1);
      }, 0);
      p.skill_points = (p.skill_points || 0) + refundedSp;
      p.skills = [];
      p.respecs_used = (p.respecs_used || 0) + 1;
      persistSave(save);
      playSfx("heal");
      showToast(`✨ Refunded ${refundedSp} Skill Points!`);
      renderHeroSheet();
      renderHome();
    });

    $("btn-continue-story").addEventListener("click", () => { playSfx("tap"); closeStoryCard(); });
    $("btn-skip-story").addEventListener("click", () => { playSfx("tap"); closeStoryCard(); });

    $("btn-open-world-map").addEventListener("click", openWorldMap);
    $("btn-close-world-map").addEventListener("click", () => { playSfx("tap"); $("modal-world-map").classList.remove("show"); });
    $("btn-close-diag-intro").addEventListener("click", () => { playSfx("tap"); $("modal-diagnostic-intro").classList.remove("show"); });
    $("btn-begin-diagnostic").addEventListener("click", () => {
      $("modal-diagnostic-intro").classList.remove("show");
      startBattle("diagnostic");
    });
    $("btn-close-sorting-result").addEventListener("click", () => { playSfx("tap"); $("modal-sorting-result").classList.remove("show"); });
    $("btn-sorting-open-map").addEventListener("click", () => {
      $("modal-sorting-result").classList.remove("show");
      openWorldMap();
    });

    $("btn-start-trial").addEventListener("click", () => {
      if (!save.profile.diagnostic_done) {
        openDiagnosticIntro();
      } else if (getTrackStageCleared(save.profile) >= 10) {
        openWorldMap();
      } else {
        startBattle("stage", getCurrentStageNum(save.profile));
      }
    });
    $("btn-start-forge").addEventListener("click", () => startBattle("forge"));

    $("btn-quit-battle").addEventListener("click", () => {
      stopCurrentSpeech();
      clearTimeout(feedbackDelayTimer);
      session = null;
      renderHome();
      switchScreen("home");
    });

    $("btn-play-audio").addEventListener("click", () => {
      if (!session) return;
      const q = session.queue[session.idx];
      if (isAudioAllowedForQuestion(q)) playEnGbAudio(q.audio_en_gb, 1.0);
    });

    $("item-prism").addEventListener("click", () => {
      if (!session || session.answered) return;
      const q = session.queue[session.idx];
      if (session.charges.prism <= 0 || session.prismUsedThisTurn) return;
      if (window.AEQMechanicsV2 && window.AEQMechanicsV2.isV2Mechanic(q.mechanic)) {
        const applied = window.AEQMechanicsV2.applyHint(q, $("mechanic-container"), makeV2Ctx(), "prism");
        if (!applied) {
          showToast("No extra hint needed on this turn!");
          return;
        }
        session.charges.prism -= 1;
        session.prismUsedThisTurn = true;
        playSfx("heal");
        updateItemButtons(q);
        return;
      }
      if (!q.hint_eliminates) return;
      session.charges.prism -= 1;
      session.prismUsedThisTurn = true;
      playSfx("heal");
      document.querySelectorAll(".choice-btn").forEach((btn) => {
        if (q.hint_eliminates.includes(btn.dataset.choice)) { btn.classList.add("eliminated"); btn.disabled = true; }
      });
      updateItemButtons(q);
      showToast("Truth Prism removed 2 wrong answers!");
    });

    const btnTogglePassage = $("btn-toggle-passage");
    if (btnTogglePassage) {
      btnTogglePassage.addEventListener("click", () => {
        const paper = $("passage-paper");
        const chev = $("passage-toggle-chevron");
        if (!paper) return;
        const isOpen = paper.classList.toggle("open");
        btnTogglePassage.setAttribute("aria-expanded", String(isOpen));
        if (chev) chev.textContent = isOpen ? "▲" : "▼";
        playSfx("tap");
      });
    }

    function openPassageReaderModal() {
      if (!session) return;
      const q = session.queue[session.idx];
      const passage = q && q.passage_id ? passageById[q.passage_id] : null;
      if (!passage) return;
      const modal = $("modal-passage-reader");
      if (!modal) return;
      const rTitle = $("reader-modal-title");
      const rType = $("reader-modal-type");
      const rBody = $("reader-modal-body");
      if (rTitle) rTitle.textContent = passage.title || "Reading Passage";
      if (rType) rType.textContent = String(passage.text_type || "reading").toUpperCase();
      if (rBody) {
        const metaLine = passage.meta ? `<p class="passage-meta-line">${escapeHtml(passage.meta)}</p>` : "";
        const paras = (Array.isArray(passage.body) ? passage.body : [String(passage.body || "")])
          .map((line) => `<p>${escapeHtml(line)}</p>`).join("");
        rBody.innerHTML = metaLine + paras;
        rBody.scrollTop = 0;
      }
      modal.classList.add("show");
      playSfx("tap");
    }

    const btnExpandPassage = $("btn-expand-passage");
    if (btnExpandPassage) btnExpandPassage.addEventListener("click", openPassageReaderModal);
    const closeReader = () => {
      const modal = $("modal-passage-reader");
      if (modal) modal.classList.remove("show");
      playSfx("tap");
    };
    const btnCloseReader = $("btn-close-reader");
    if (btnCloseReader) btnCloseReader.addEventListener("click", closeReader);
    const btnCloseReaderX = $("btn-close-reader-x");
    if (btnCloseReaderX) btnCloseReaderX.addEventListener("click", closeReader);
    const modalReader = $("modal-passage-reader");
    if (modalReader) {
      modalReader.addEventListener("click", (e) => {
        if (e.target === modalReader) closeReader();
      });
    }

    document.querySelectorAll(".font-scale-btn[data-fscale]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyFontScale(btn.dataset.fscale || "1");
        playSfx("tap");
      });
    });

    document.querySelectorAll(".p5-mode-btn[data-p5mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        save.profile.p5_mode = btn.dataset.p5mode || "all";
        persistSave(save);
        playSfx("tap");
        renderHome();
      });
    });

    $("item-echo").addEventListener("click", () => {
      if (!session) return;
      const q = session.queue[session.idx];
      if (isAudioAllowedForQuestion(q)) {
        showToast("Slow Echo — 0.75× British English");
        playEnGbAudio(q.audio_en_gb, 0.75);
      }
    });

    $("item-potion").addEventListener("click", () => {
      if (!session || session.answered || session.charges.potion <= 0 || session.hp >= session.maxHp) return;
      session.charges.potion -= 1;
      const healAmt = hasSkill("elixir_mastery") ? 2 : 1;
      session.hp = Math.min(session.maxHp, session.hp + healAmt);
      if (hasSkill("elixir_mastery")) session.mana = Math.min(session.maxMana, session.mana + 1);
      renderPlayerHp();
      renderMana();

      const hvfx = $("hero-vfx-overlay");
      hvfx.src = "assets/img/vfx-heal-aura.webp";
      retriggerClass(hvfx, "play");
      const hpop = $("hero-dmg-pop");
      hpop.textContent = `+${healAmt} HP!`;
      hpop.className = "dmg-pop hero-pop heal-pop";
      retriggerClass(hpop, "show");

      playSfx("heal");
      updateItemButtons(session.queue[session.idx]);
    });

    $("btn-next-q").addEventListener("click", () => {
      if (!session) return;
      stopCurrentSpeech();
      clearTimeout(feedbackDelayTimer);
      playSfx("tap");
      if (session.idx >= session.queue.length - 1 || (session.mode !== "diagnostic" && session.hp <= 0)) {
        finishSession();
      } else {
        session.idx += 1;
        renderTurn();
      }
    });

    $("btn-enter-boss").addEventListener("click", () => {
      $("modal-boss").classList.remove("show");
      playSfx("crit");
      if (session) {
        const q = session.queue[session.idx];
        if (isAudioAllowedForQuestion(q)) playEnGbAudio(q.audio_en_gb, 1.0);
      }
    });

    $("btn-tap-chest").addEventListener("click", openResultChest);
    $("btn-replay").addEventListener("click", () => {
      if (!pendingResult) { startBattle("stage"); return; }
      if (pendingResult.modeFinished === "forge") { startBattle("forge"); return; }
      if (pendingResult.won && pendingResult.nextStageNum >= 10 && getTrackStageCleared(save.profile) >= 10) {
        renderHome();
        switchScreen("home");
        openWorldMap();
        return;
      }
      startBattle("stage", pendingResult.nextStageNum);
    });
    $("btn-go-home").addEventListener("click", () => { renderHome(); switchScreen("home"); });
    $("btn-close-forge-empty").addEventListener("click", () => { $("modal-forge-empty").classList.remove("show"); });
    $("btn-close-parent").addEventListener("click", () => { $("modal-parent").classList.remove("show"); });

    $("btn-switch-track-a").addEventListener("click", () => {
      save.profile.track = "track_a";
      save.profile.diagnostic_done = true;
      persistSave(save);
      playSfx("tap");
      renderHome();
      openParentDashboard();
      showToast("Switched to Track A · Academy Core (A1–B1)");
    });

    $("btn-switch-track-b").addEventListener("click", () => {
      save.profile.track = "track_b";
      save.profile.diagnostic_done = true;
      persistSave(save);
      playSfx("tap");
      renderHome();
      openParentDashboard();
      showToast("Switched to Track B · Academy Vanguard (B1–C1)");
    });

    $("btn-switch-track-p5").addEventListener("click", () => {
      save.profile.track = "track_p5";
      save.profile.diagnostic_done = true;
      persistSave(save);
      playSfx("tap");
      renderHome();
      openParentDashboard();
      showToast("Switched to Primary 5 · HK Syllabus (16 Categories)");
    });

    $("btn-rerun-diagnostic").addEventListener("click", () => {
      $("modal-parent").classList.remove("show");
      openDiagnosticIntro();
    });

    $("btn-test-offline-audio").addEventListener("click", async () => {
      const ok = await playEnGbAudio("assets/audio/diag/d-001-brave.mp3", 1.0);
      showToast(ok ? "en-GB MP3 playback OK!" : "Audio blocked — check device mute switch.");
    });

    $("btn-warm-v1-cache").addEventListener("click", async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      const sw = navigator.serviceWorker.controller || (reg && reg.active);
      if (sw) { sw.postMessage({ type: "WARM_ALL_V1" }); showToast("Warming offline cache..."); }
      else showToast("Service Worker not active yet — reload once online.");
    });

    $("btn-force-update").addEventListener("click", async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.includes("shell") || k.includes("core")).map((k) => caches.delete(k)));
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
        window.location.reload();
      } catch (_err) {
        window.location.reload();
      }
    });

    $("btn-copy-backup").addEventListener("click", async () => {
      const code = encodeSaveBase64(save);
      $("parent-backup-code").value = code;
      try { await navigator.clipboard.writeText(code); showToast("Base64 progress backup code copied!"); }
      catch (_err) { $("parent-backup-code").select(); document.execCommand("copy"); showToast("Backup code selected."); }
    });

    $("btn-restore-backup").addEventListener("click", () => {
      try {
        save = decodeSaveBase64($("parent-backup-code").value);
        persistSave(save);
        renderHome();
        openParentDashboard();
        showToast("Progress restored from backup code!");
      } catch (_err) {
        showToast("Invalid backup code — existing progress untouched.");
      }
    });

    $("btn-reset-save").addEventListener("click", () => {
      if (!confirm("Reset local save, XP, gear, skills, pets, Leitner pool, and session logs?")) return;
      save = defaultSave();
      persistSave(save);
      renderHome();
      openParentDashboard();
      showToast("Local save reset.");
    });

    $("btn-open-profiles").addEventListener("click", openProfilesModal);
    $("btn-close-profiles").addEventListener("click", () => { $("modal-profiles").classList.remove("show"); });
    document.querySelectorAll(".new-hero-class-btn[data-newclass]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedNewClass = btn.dataset.newclass || "weaver";
        playSfx("tap");
        document.querySelectorAll(".new-hero-class-btn[data-newclass]").forEach((b) => {
          b.classList.toggle("selected", b.dataset.newclass === selectedNewClass);
        });
      });
    });
    document.querySelectorAll(".new-hero-track-btn[data-newtrack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedNewTrack = btn.dataset.newtrack || "track_p5";
        playSfx("tap");
        document.querySelectorAll(".new-hero-track-btn[data-newtrack]").forEach((b) => {
          b.classList.toggle("active", b.dataset.newtrack === selectedNewTrack);
        });
      });
    });
    $("btn-create-hero").addEventListener("click", createNewHeroAdventure);

    setupParentLongPress();
  }

  /* ---------------- Boot ---------------- */
  applyFontScale();
  renderHome();
  bindEvents();
  initServiceWorker();
  loadAllPacks().catch(() => {});

  if (!save.profile.tutorial_seen) {
    setTimeout(() => { $("modal-guide").classList.add("show"); }, 350);
  }
})();
