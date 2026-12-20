/* Academy English Quest — v2.0 Offline-First RPG PWA
 * Features:
 * - Fast-update SW integration (updateViaCache: 'none' + controllerchange reload)
 * - Diablo-style Paper-Doll Character Sheet (6 anatomical slots + Companion + Tempering +1..+3)
 * - 4 Distinct RPG Classes (Astral Ranger, Rune Forger, Astral Weaver, Shadow Sentinel)
 * - 3-Branch 9-Node Magic Skill Tree (SP from XP Level-Ups, Mana from English answers)
 * - Slay-the-Spire Enemy Intent + Real Monster HP + Normal / Heroic Mode
 * - The Shattered Lexicon 4-Act Storyline + Monster Bestiary + Hidden Parent Vault
 */
(() => {
  "use strict";

  const SAVE_KEY = "aeq_save_v1";
  const SFX_KEY = "aeq_sfx_enabled";
  const PACK_URL = "packs/v1-sample-10.json";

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
      img: "assets/img/avatar-ranger.webp",
      anim: "assets/anim/anim-avatar-ranger.mp4",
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
        mana: 3,
        desc: "1.8× Pierce damage (ignores Ward!) + removes 1 wrong MCQ choice"
      }
    },
    knight: {
      id: "knight",
      name: "Rune Forger",
      role: "Armored Tank",
      img: "assets/img/avatar-knight.webp",
      anim: "assets/anim/anim-avatar-knight.mp4",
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
        mana: 3,
        desc: "1.5× Heavy Slam + STUNS monster (cancels Heavy Charge!) +1 Armor"
      }
    },
    weaver: {
      id: "weaver",
      name: "Astral Weaver",
      role: "Arcane Mage",
      img: "assets/img/avatar-weaver.webp",
      anim: null,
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
        mana: 3,
        desc: "Auto-reveals 1st tile (or cuts 2 MCQ) + 1.6× Chain Lightning!"
      }
    },
    sentinel: {
      id: "sentinel",
      name: "Shadow Sentinel",
      role: "Vampire Assassin",
      img: "assets/img/avatar-sentinel.webp",
      anim: null,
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
    {
      id: "blade",
      slot: "weapon",
      name: "Runic Blade",
      rarity: "rare",
      cost: 35,
      minLv: 1,
      img: "assets/img/gear-blade.webp",
      atk: 8,
      crit: 5,
      armor: 0,
      affix: "Crits grant +1 extra Mana (💧) & golden slash"
    },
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
    }
  ];

  /* ==================== 3-BRANCH 9-NODE MAGIC SKILL TREE ==================== */
  const SKILL_TREE = [
    // Combat Branch
    { id: "arcane_bolt", branch: "combat", tier: 1, req: null, icon: "⚡", name: "Arcane Bolt", active: true, mana: 1, desc: "1 💧: Next right answer deals +30% DMG!" },
    { id: "chain_spark", branch: "combat", tier: 2, req: "arcane_bolt", icon: "🌩️", name: "Chain Spark", active: false, mana: 0, desc: "Passive: Crit Lightning triggers at 2× Combo!" },
    { id: "nova_rupture", branch: "combat", tier: 3, req: "chain_spark", icon: "💥", name: "Nova Rupture", active: true, mana: 4, desc: "4 💧: Shatters Ward + 2.2× Nova Ultimate!" },
    // Ward Branch
    { id: "mana_shield", branch: "ward", tier: 1, req: null, icon: "🛡️", name: "Mana Shield", active: true, mana: 2, desc: "2 💧: Gain +1 Armor Ward right now!" },
    { id: "second_wind", branch: "ward", tier: 2, req: "mana_shield", icon: "🔥", name: "Second Wind", active: false, mana: 0, desc: "Passive: 1× per battle, survive lethal blow at 1 HP!" },
    { id: "elixir_mastery", branch: "ward", tier: 3, req: "second_wind", icon: "🧪", name: "Elixir Mastery", active: false, mana: 0, desc: "Passive: HP Elixir heals +2 HP & grants +1 Mana!" },
    // Scholar Branch
    { id: "echo_sense", branch: "scholar", tier: 1, req: null, icon: "🎧", name: "Echo Sense", active: false, mana: 0, desc: "Passive: +10% XP & slower audio highlights clues!" },
    { id: "truth_sight", branch: "scholar", tier: 2, req: "echo_sense", icon: "🔮", name: "Truth Sight", active: true, mana: 2, desc: "2 💧: Marks 1 trap tile red (or cuts 2 MCQ)!" },
    { id: "leitner_bane", branch: "scholar", tier: 3, req: "truth_sight", icon: "🗡️", name: "Leitner Bane", active: false, mana: 0, desc: "Passive: 2× Crit DMG + 50% XP on old mistakes!" }
  ];

  /* ==================== STORYLINE & CAMPAIGN SEALS ==================== */
  const STORY_SEALS = [
    {
      act: 1,
      title: "Act I · Seal of Echoes",
      npcName: "Commander Aldric",
      npcImg: "assets/img/npc-mentor.webp",
      summary: "Ink Wraiths have invaded the Courtyard of Whispers. Speak true en-GB words to break their spell!",
      unlockCheck: (p) => (p.battles_won || 0) >= 1
    },
    {
      act: 2,
      title: "Act II · Seal of Syntax",
      npcName: "Archivist Lyra",
      npcImg: "assets/img/npc-oracle.webp",
      summary: "Clockwork Gargoyles guard the Broken Archive. Watch their Arcane Ward & strike with Magic!",
      unlockCheck: (p) => (p.battles_won || 0) >= 2
    },
    {
      act: 3,
      title: "Act III · Seal of Truth",
      npcName: "Master Torin",
      npcImg: "assets/img/npc-smith.webp",
      summary: "The Void Archivist awaits atop Storm Observatory. Watch his 2-HP Heavy Charge and shatter him!",
      unlockCheck: (p) => (p.boss_defeats || 0) >= 1
    },
    {
      act: 4,
      title: "Act IV · Chronos Crucible",
      npcName: "Commander Aldric",
      npcImg: "assets/img/npc-mentor.webp",
      summary: "Conquer Heroic Mode to prove your mastery before the 280-question Chronos Titan awakens!",
      unlockCheck: (p) => (p.heroic_wins || 0) >= 1
    }
  ];

  const DAILY_QUEST_DEFS = [
    { id: "trial", label: "Finish 1 Battle", reward: 20 },
    { id: "combo3", label: "Hit 3× Combo", reward: 25 },
    { id: "forge", label: "Clear 1 Forge Word", reward: 30 }
  ];

  const ENCOUNTER_WAVES = [
    {
      id: "wraith",
      name: "Ink Wraith",
      rank: "Act I · Mob",
      maxHp: 75,
      img: "assets/img/enemy-1-wraith.webp",
      anim: null,
      boss: false,
      intents: ["strike", "strike", "heavy"]
    },
    {
      id: "gargoyle",
      name: "Clockwork Gargoyle",
      rank: "Act II · Mob",
      maxHp: 100,
      img: "assets/img/enemy-2-gargoyle.webp",
      anim: null,
      boss: false,
      intents: ["ward", "strike", "heavy"]
    },
    {
      id: "drake",
      name: "Storm Wyvern",
      rank: "Miniboss",
      maxHp: 120,
      img: "assets/img/enemy-3-drake.webp",
      anim: "assets/anim/anim-boss-drake.mp4",
      boss: false,
      intents: ["heavy", "ward"]
    },
    {
      id: "void_boss",
      name: "The Void Archivist",
      rank: "Act III Boss",
      maxHp: 180,
      img: "assets/img/enemy-4-boss.webp",
      anim: "assets/anim/anim-boss-void.mp4",
      boss: true,
      intents: ["ward", "heavy"]
    }
  ];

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
        frame: "bronze",
        companion: null,
        track: "track_a",
        cefr_start: "A2",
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
        heroic_wins: 0,
        heroic_mode: false,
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

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      return normalizeSave(JSON.parse(raw));
    } catch (_err) {
      return defaultSave();
    }
  }

  function persistSave(s) {
    try {
      s.profile.companion = s.profile.equipped_pet;
      s.profile.avatar = s.profile.class_id;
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
  let save = loadSave();
  let packData = null;
  let session = null;
  let pendingResult = null;
  let selectedSlot = "weapon";
  let cachedCount = 0;
  let essentialCount = 98;
  let swStateLabel = "Ready";
  let feedbackDelayTimer = null;
  let storyContinueCb = null;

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

  function computeHeroStats() {
    const p = save.profile;
    const cls = CLASSES[p.class_id] || CLASSES.ranger;
    let atk = cls.baseAtk + (p.level - 1) * 2;
    let crit = cls.baseCrit;
    let armor = cls.baseArmor;
    let maxHp = p.heroic_mode ? Math.max(3, cls.baseHp - 1) : cls.baseHp;
    let shardPct = p.heroic_mode ? 50 : 0;
    let startMana = 0;

    Object.values(p.slots || {}).forEach((gid) => {
      const g = getGearById(gid);
      if (!g) return;
      const rank = p.gear_ranks[gid] || 0;
      atk += g.atk + rank * 3;
      crit += g.crit + (rank >= 2 ? 5 : 0);
      armor += g.armor;
      if (gid === "amulet") shardPct += 25;
      if (gid === "circlet") startMana += 2;
      if (gid === "cloak") maxHp += 1;
    });

    return { cls, atk, crit: Math.min(75, crit), armor, maxHp, shardPct, startMana };
  }

  function switchScreen(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(`screen-${name}`).classList.add("active");

    const backdrop = $("backdrop");
    const homeVid = $("home-video-bg");
    const battleImg = $("battle-img-bg");

    if (name === "home" || name === "result") {
      backdrop.classList.remove("battle-dim");
      homeVid.style.display = "block";
      battleImg.style.display = "none";
      homeVid.play().catch(() => {});
    } else {
      backdrop.classList.add("battle-dim");
      homeVid.style.display = "none";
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
      const unlocked = cls.isUnlocked(p);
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

    const avVid = $("home-avatar-video");
    const avImg = $("home-avatar-static");
    if (cls.anim) {
      avImg.style.display = "none";
      avVid.style.display = "block";
      if (avVid.getAttribute("src") !== cls.anim) {
        avVid.poster = cls.img;
        avVid.src = cls.anim;
        avVid.load();
        avVid.play().catch(() => {});
      }
    } else {
      avVid.style.display = "none";
      avImg.style.display = "block";
      avImg.src = cls.img;
    }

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

    const dueCount = Object.keys(save.leitner_pool).length;
    $("forge-count-badge").textContent = dueCount === 1 ? "1 word waiting" : `${dueCount} words waiting`;

    const sp = p.skill_points || 0;
    const buyable = GEAR_CATALOG.filter((g) => !p.owned_gear.includes(g.id) && p.level >= g.minLv && p.shards >= g.cost).length;
    $("armory-sub-badge").textContent = sp > 0
      ? `✨ ${sp} Skill Pt ready!`
      : buyable > 0
        ? `⚔️ ${buyable} gear ready!`
        : "Gear · Magic · Lore";

    renderDailyQuests();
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
    } else if (cachedCount >= 7) {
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

    // Center Hero Paper-Doll
    const pdVid = $("paperdoll-hero-video");
    const pdImg = $("paperdoll-hero-img");
    if (cls.anim) {
      pdImg.style.display = "none";
      pdVid.style.display = "block";
      if (pdVid.getAttribute("src") !== cls.anim) {
        pdVid.poster = cls.img;
        pdVid.src = cls.anim;
        pdVid.load();
        pdVid.play().catch(() => {});
      }
    } else {
      pdVid.style.display = "none";
      pdImg.style.display = "block";
      pdImg.src = cls.img;
    }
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
        rarityCls = rank >= 3 ? "rarity-legendary" : rank >= 2 ? "rarity-rare" : `rarity-${eqGear.rarity}`;
      }
      btn.className = `equip-slot ${rarityCls}${selectedSlot === slotKey ? " selected-slot" : ""}${locked ? " locked-slot" : ""}`;

      if (eqGear) {
        btn.innerHTML = `
          <img class="spotlight-art" src="${eqGear.img}" alt="${escapeHtml(eqGear.name)}">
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
      <div class="stat-chip"><strong>✦ +${stats.shardPct}%</strong><small>Shards</small></div>
    `;

    renderSlotInspector();
    renderSkillTree();
    renderChronicle();
  }

  function renderSlotInspector() {
    const p = save.profile;
    const list = $("inspector-list");
    list.innerHTML = "";

    if (selectedSlot === "pet") {
      $("inspector-title").textContent = "🐉 Companion Pedestal";
      $("inspector-tip").textContent = "Assists on 3× Combo!";
      PET_CATALOG.forEach((pet) => {
        const owned = p.owned_pets.includes(pet.id);
        const equipped = p.equipped_pet === pet.id;
        const canBuy = !owned && !pet.bossUnlock && p.shards >= pet.cost;
        const row = document.createElement("div");
        row.className = "forge-item-row" + (equipped ? " equipped" : "");
        row.innerHTML = `
          <img class="spotlight-art" src="${pet.img}" alt="${escapeHtml(pet.name)}">
          <div class="forge-item-copy">
            <strong>${escapeHtml(pet.name)}</strong>
            <span class="affix">${escapeHtml(pet.desc)}</span>
          </div>
          <div class="forge-actions">
            <button type="button" class="loot-action-btn ${equipped ? "equipped" : owned ? "equip" : canBuy ? "" : "locked-btn"}">
              ${equipped ? "Equipped ✓" : owned ? "Equip" : pet.bossUnlock ? "Boss Drop" : `Hatch ${pet.cost}✦`}
            </button>
          </div>
        `;
        row.querySelector("button").addEventListener("click", () => {
          if (equipped) { p.equipped_pet = null; }
          else if (owned) { p.equipped_pet = pet.id; playSfx("heal"); showToast(`${pet.name} joined you!`); }
          else if (pet.bossUnlock) { showToast("Defeat The Void Archivist (Act III Boss) to hatch FREE!"); return; }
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
    $("inspector-title").textContent = `${meta.label} Slot · Master Torin's Forge`;
    $("inspector-tip").textContent = p.level < meta.minLv ? `Unlocks at Lv.${meta.minLv}` : "Buy · Equip · Temper (+3)";

    const items = GEAR_CATALOG.filter((g) => g.slot === selectedSlot);
    items.forEach((g) => {
      const owned = p.owned_gear.includes(g.id);
      const equipped = p.slots[selectedSlot] === g.id;
      const rank = p.gear_ranks[g.id] || 0;
      const temperCost = [30, 50, 75][rank] || 0;
      const lvOk = p.level >= g.minLv;
      const canBuy = !owned && lvOk && p.shards >= g.cost;

      const row = document.createElement("div");
      row.className = "forge-item-row" + (equipped ? " equipped" : "");
      row.innerHTML = `
        <img class="spotlight-art" src="${g.img}" alt="${escapeHtml(g.name)}">
        <div class="forge-item-copy">
          <strong>${escapeHtml(g.name)}${rank > 0 ? ` +${rank}` : ""}</strong>
          <span class="affix">${escapeHtml(g.affix)}</span>
          <span class="sub-stat">ATK +${g.atk + rank * 3} · CRIT +${g.crit + (rank >= 2 ? 5 : 0)}%${g.armor ? ` · ARMOR +${g.armor}` : ""}</span>
        </div>
        <div class="forge-actions">
          <button type="button" class="js-primary loot-action-btn ${equipped ? "equipped" : owned ? "equip" : canBuy ? "" : "locked-btn"}">
            ${equipped ? "Equipped ✓" : owned ? "Equip" : !lvOk ? `🔒 Lv.${g.minLv}` : `Buy ${g.cost}✦`}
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
        } else if (p.shards >= g.cost) {
          p.shards -= g.cost;
          p.owned_gear.push(g.id);
          p.slots[selectedSlot] = g.id;
          playSfx("chest");
          showToast(`Forged & equipped ${g.name}!`);
        } else {
          playSfx("miss");
          showToast(`Need ${g.cost - p.shards} more Star Shards!`);
          return;
        }
        persistSave(save);
        renderHeroSheet();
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
    grid.innerHTML = "";

    const branches = [
      { key: "combat", title: "⚡ Combat", cls: "combat" },
      { key: "ward", title: "🛡️ Ward", cls: "ward" },
      { key: "scholar", title: "🔮 Scholar", cls: "scholar" }
    ];

    branches.forEach((br) => {
      const col = document.createElement("div");
      col.className = "skill-branch";
      col.innerHTML = `<div class="branch-title ${br.cls}">${br.title}</div>`;

      SKILL_TREE.filter((s) => s.branch === br.key).forEach((skill) => {
        const learned = p.skills.includes(skill.id);
        const reqMet = !skill.req || p.skills.includes(skill.req);
        const canLearn = !learned && reqMet && sp > 0;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "skill-node" + (learned ? " learned" : canLearn ? " unlockable" : "");
        btn.innerHTML = `
          <div class="skill-orb">${skill.icon}</div>
          <strong>${escapeHtml(skill.name)}</strong>
          <small>${escapeHtml(skill.desc)}</small>
          <span class="node-badge">${learned ? "Learned ✓" : canLearn ? "Learn (1 SP)" : reqMet ? "Need 1 SP" : "🔒 Tier " + skill.tier}</span>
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
          if (sp <= 0) {
            playSfx("miss");
            showToast("Level up from English battles to earn more Skill Points!");
            return;
          }
          p.skill_points -= 1;
          p.skills.push(skill.id);
          persistSave(save);
          playSfx("skill");
          showToast(`✨ Learned ${skill.name}!`);
          renderHeroSheet();
          renderHome();
        });
        col.appendChild(btn);
      });

      grid.appendChild(col);
    });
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

  /* ---------------- Pack & Session Construction ---------------- */
  async function loadSamplePack() {
    if (packData) return packData;
    const resp = await fetch(PACK_URL);
    if (!resp.ok) throw new Error(`Failed to load ${PACK_URL}`);
    packData = await resp.json();
    return packData;
  }

  function buildSessionQueue(mode) {
    const allQs = packData.questions.map((q) => ({ ...q, isWeaknessBreak: false }));
    const poolKeys = Object.keys(save.leitner_pool);

    if (mode === "forge") {
      return allQs
        .filter((q) => poolKeys.includes(q.leitner_key))
        .sort((a, b) => {
          const pa = save.leitner_pool[a.leitner_key];
          const pb = save.leitner_pool[b.leitner_key];
          return pa.box - pb.box || pb.misses - pa.misses;
        })
        .map((q) => ({ ...q, isWeaknessBreak: true }));
    }

    const bossQs = allQs.filter((q) => q.id === "S1-V-009" || q.id === "S1-G-010");
    const nonBoss = allQs.filter((q) => q.id !== "S1-V-009" && q.id !== "S1-G-010");

    const dueSorted = poolKeys.sort((ka, kb) => {
      const a = save.leitner_pool[ka];
      const b = save.leitner_pool[kb];
      return a.box - b.box || b.misses - a.misses;
    });
    const reinjectSet = new Set(dueSorted.slice(0, 3));

    const flaggedNonBoss = nonBoss.map((q) => ({ ...q, isWeaknessBreak: reinjectSet.has(q.leitner_key) }));
    const flaggedBoss = bossQs.map((q) => ({ ...q, isWeaknessBreak: reinjectSet.has(q.leitner_key) }));
    flaggedNonBoss.sort((a, b) => a.level_tier - b.level_tier || (b.isWeaknessBreak ? 1 : 0) - (a.isWeaknessBreak ? 1 : 0));
    return [...flaggedNonBoss, ...flaggedBoss];
  }

  function getEncounterForIndex(idx, total) {
    if (total <= 4) return idx === total - 1 ? ENCOUNTER_WAVES[3] : ENCOUNTER_WAVES[0];
    if (idx <= 2) return ENCOUNTER_WAVES[0];
    if (idx <= 5) return ENCOUNTER_WAVES[1];
    if (idx <= 7) return ENCOUNTER_WAVES[2];
    return ENCOUNTER_WAVES[3];
  }

  async function launchBattleAfterStory(mode) {
    const queue = buildSessionQueue(mode);
    if (queue.length === 0) {
      $("modal-forge-empty").classList.add("show");
      return;
    }

    const stats = computeHeroStats();
    const started = nowHKTParts();
    const hpMult = save.profile.heroic_mode ? 1.25 : 1.0;

    // Build real HP tracker per wave
    const waveHpMap = {};
    ENCOUNTER_WAVES.forEach((w) => {
      const maxHp = Math.round(w.maxHp * hpMult);
      waveHpMap[w.id] = { hp: maxHp, maxHp, turnCount: 0, slain: false };
    });

    session = {
      mode,
      packId: mode === "forge" ? `${packData.pack_id}-forge` : packData.pack_id,
      startedAtIso: started.iso,
      startedMs: Date.now(),
      turnStartMs: Date.now(),
      queue,
      idx: 0,
      stats,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      armor: stats.armor,
      mana: Math.min(5, stats.startMana),
      maxMana: 5,
      correct: 0,
      combo: 0,
      bestCombo: 0,
      xpEarned: 0,
      shardsEarned: 0,
      missedKeys: [],
      answered: false,
      bossAlertShown: false,
      bossDefeatedThisRun: false,
      secondWindUsed: false,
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
      selectedTileIndices: [],
      shuffledTiles: []
    };

    $("hero-battle-avatar").src = stats.cls.img;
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

    switchScreen("battle");
    renderTurn();
  }

  async function startBattle(mode = "trial") {
    ensureAudioContext();
    playSfx("tap");
    clearTimeout(feedbackDelayTimer);
    try {
      await loadSamplePack();
    } catch (_err) {
      showToast("Could not load question pack offline yet.");
      return;
    }

    if (mode === "trial" && !save.profile.story_seen_acts.includes(1)) {
      save.profile.story_seen_acts.push(1);
      persistSave(save);
      showStoryCard(0, () => launchBattleAfterStory(mode));
      return;
    }
    launchBattleAfterStory(mode);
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
    for (let i = 1; i <= 5; i++) {
      const pip = $(`mp-${i}`);
      if (pip) pip.classList.toggle("lit", session.mana >= i);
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
      const isArmed = session.armedSkill === sk.id;
      const canUse = !session.answered && session.mana >= sk.mana && !isArmed;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cast-skill-btn" + (isArmed ? " armed" : "");
      btn.disabled = !canUse && !isArmed;
      btn.title = sk.desc;
      btn.innerHTML = `<span>${sk.icon}</span><span>${escapeHtml(sk.name)}</span><span>(${sk.mana}💧)</span>`;
      btn.addEventListener("click", () => activateBattleSkill(sk));
      bar.appendChild(btn);
    });
  }

  function activateBattleSkill(sk) {
    if (!session || session.answered || session.mana < sk.mana) return;
    const q = session.queue[session.idx];

    // Instant Utility Skills
    if (sk.id === "mana_shield") {
      session.mana -= sk.mana;
      session.armor += 1;
      playSfx("block");
      renderPlayerHp();
      renderMana();
      retriggerClass($("hero-battle-wrap"), "blocked");
      showToast("🛡️ Mana Shield active! (+1 Armor Ward)");
      return;
    }

    if (sk.id === "truth_sight") {
      session.mana -= sk.mana;
      playSfx("skill");
      applySightAssist(q, false);
      renderMana();
      return;
    }

    if (sk.id === "time_warp") {
      session.mana -= sk.mana;
      session.armedSkill = sk.id;
      playSfx("skill");
      applySightAssist(q, true);
      renderMana();
      showToast("⏳ Time Warp armed! Next hit unleashes 1.6× Chain Lightning!");
      return;
    }

    if (sk.id === "aegis_slam") {
      session.mana -= sk.mana;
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

    if (sk.id === "volley") {
      session.mana -= sk.mana;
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

    // Empowered Next-Attack Skills (arcane_bolt, nova_rupture, void_execute)
    session.mana -= sk.mana;
    session.armedSkill = sk.id;
    playSfx("skill");
    renderMana();
    showToast(`${sk.icon} ${sk.name} armed for your next strike!`);
  }

  function applySightAssist(q, revealFirstTile) {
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
    else if (q.domain === "grammar") img.src = "assets/img/bg-library.webp";
    else img.src = "assets/img/bg-battle.webp";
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

    if (wave.boss && !session.bossAlertShown && session.mode === "trial") {
      session.bossAlertShown = true;
      $("modal-boss").classList.add("show");
      $("boss-warn-video").play().catch(() => {});
    }

    session.answered = false;
    session.turnStartMs = Date.now();
    session.prismUsedThisTurn = false;
    session.enemyStunned = false;
    session.armedSkill = null;
    session.selectedTileIndices = [];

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

    const modeMeta = {
      mcq_audio_context: { icon: "assets/img/icon-mode-vocab.webp", text: "🎧 Listen & Pick 1" },
      tile_cloze_spell: { icon: "assets/img/icon-mode-vocab.webp", text: "🧩 Tap Tiles to Spell" },
      grammar_fix_order: { icon: "assets/img/icon-mode-grammar.webp", text: "⚡ Tap Words in Order" }
    }[q.mechanic];

    $("q-mode-icon").src = modeMeta.icon;
    $("q-mode-text").textContent = modeMeta.text;

    const audioBtn = $("btn-play-audio");
    audioBtn.style.display = q.audio_en_gb ? "inline-flex" : "none";
    $("audio-btn-label").textContent = q.mechanic === "grammar_fix_order" ? "Hint en-GB" : "Play en-GB";

    $("q-prompt").innerHTML = formatPromptWithBlank(q.prompt, "");
    $("feedback-box").classList.remove("show", "wrong");

    renderMechanic(q);
    updateItemButtons(q);

    if (q.audio_en_gb && q.mechanic !== "grammar_fix_order" && !$("modal-boss").classList.contains("show")) {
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

      const elapsedSec = (Date.now() - session.turnStartMs) / 1000;
      const comboThreshold = hasSkill("chain_spark") ? 2 : 3;
      const isComboLightning = session.combo >= comboThreshold;

      // Crit calculation (Ranger Eagle Eye fast bonus + Leitner Bane guaranteed crit!)
      let critChance = session.stats.crit;
      if (cls.id === "ranger" && elapsedSec < 6) critChance += 25;
      const guaranteedCrit = isComboLightning || (q.isWeaknessBreak && hasSkill("leitner_bane"));
      const isCrit = guaranteedCrit || Math.random() * 100 < critChance;

      // Skill multipliers & Ward piercing
      let skillMult = 1.0;
      let pierceWard = false;
      const sk = session.armedSkill;
      if (sk === "arcane_bolt") skillMult = 1.3;
      else if (sk === "aegis_slam") skillMult = 1.5;
      else if (sk === "time_warp") skillMult = 1.6;
      else if (sk === "volley") { skillMult = 1.8; pierceWard = true; }
      else if (sk === "nova_rupture") { skillMult = 2.2; pierceWard = true; }
      else if (sk === "void_execute") {
        skillMult = waveSt.hp <= waveSt.maxHp * 0.5 ? 2.5 : 1.7;
        pierceWard = true;
      }

      const comboMult = 1 + Math.min(0.4, (session.combo - 1) * 0.12);
      const critMult = isCrit ? (q.isWeaknessBreak && hasSkill("leitner_bane") ? 2.0 : 1.5) : 1.0;
      let dmg = Math.round(session.stats.atk * comboMult * skillMult * critMult);

      // Storm Amulet +30% lightning crit DMG
      if (isComboLightning && hasEquippedGear("amulet")) dmg = Math.round(dmg * 1.3);

      // Shield reflect bonus from prior block
      if (session.shieldReflectReady) {
        dmg += 15;
        session.shieldReflectReady = false;
      }

      // Pet assist bonus on 3x Combo
      const eqPet = getPetById(save.profile.equipped_pet);
      const petAssist = isComboLightning && !!eqPet;
      if (petAssist) {
        dmg += eqPet.id === "drakelet" ? 15 : 12;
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
      }
      // Also count final boss hit on Q10 if player finished the 10th question cleanly
      if (wave.boss && session.idx === session.queue.length - 1) {
        session.bossDefeatedThisRun = true;
      }

      // Mana generation strictly from correct English answers!
      let manaGain = 1;
      if (cls.id === "weaver") manaGain += 1;
      if (isCrit && hasEquippedGear("blade")) manaGain += 1;
      if (q.isWeaknessBreak && hasEquippedGear("lantern")) manaGain += 1;
      if (petAssist && eqPet.id === "fox") manaGain += 1;
      session.mana = Math.min(session.maxMana, session.mana + manaGain);

      // Shadow Sentinel Soul Siphon heal on 3x Combo
      if (cls.id === "sentinel" && session.combo > 0 && session.combo % 3 === 0 && session.hp < session.maxHp) {
        session.hp = Math.min(session.maxHp, session.hp + 1);
        renderPlayerHp();
        showToast("🩸 Soul Siphon healed +1 HP!");
      }

      if (session.combo === 3) completeDailyQuest("combo3");
      if (session.mode === "forge") completeDailyQuest("forge");

      let xpGain = (wave.boss ? 30 : 18) + (isCrit ? 8 : 0) + (q.isWeaknessBreak ? 10 : 0);
      if (hasSkill("echo_sense")) xpGain = Math.round(xpGain * 1.1);
      if (q.isWeaknessBreak && hasSkill("leitner_bane")) xpGain = Math.round(xpGain * 1.5);
      let shardGain = (wave.boss ? 10 : 4) + (justSlain ? 8 : 0) + (petAssist && eqPet.id === "tortoise" ? 4 : 0);

      session.xpEarned += xpGain;
      session.shardsEarned += shardGain;

      const vfxSrc = sk === "nova_rupture" || (wave.boss && justSlain)
        ? "assets/img/vfx-nova-burst.webp"
        : isComboLightning || sk === "time_warp"
          ? "assets/img/vfx-lightning-strike.webp"
          : "assets/img/vfx-slash-cyan.webp";

      const popText = justSlain
        ? `💀 -${dmg} SLAIN!`
        : sk
          ? `✨ -${dmg} SKILL!`
          : isCrit
            ? `⚡ -${dmg} CRIT!`
            : warded
              ? `-${dmg} (Warded)`
              : `-${dmg}!`;

      playSfx(justSlain ? "victory" : isCrit || sk ? "crit" : "hit");
      playHeroAttackSequence({
        vfxSrc,
        popText,
        boltClass: hasEquippedGear("blade") ? "hero-gold" : cls.boltClass,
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
      const incomingHp = session.currentIntent === "heavy" ? 2 : 1;
      let blocked = false;
      let stunned = session.enemyStunned;
      let shatterIdx = -1;
      let secondWind = false;

      if (!stunned) {
        if (session.armor > 0) {
          session.armor -= 1;
          blocked = true;
          if (hasEquippedGear("shield")) session.shieldReflectReady = true;
        } else {
          shatterIdx = Math.max(0, session.hp - 1);
          session.hp = Math.max(0, session.hp - incomingHp);
          if (session.hp === 0 && hasSkill("second_wind") && !session.secondWindUsed) {
            session.secondWindUsed = true;
            session.hp = 1;
            secondWind = true;
          }
        }
      }

      playMonsterCounterSequence({ blocked, stunned, damageHp: incomingHp, shatterIdx, secondWind });

      fbBox.classList.add("wrong");
      fbHead.className = "feedback-head bad";
      fbTitle.textContent = stunned
        ? "💫 Monster Stunned — 0 Damage!"
        : blocked
          ? "🛡️ Armor Blocked the Hit!"
          : secondWind
            ? "🔥 Second Wind Saved You (1 HP)!"
            : incomingHp === 2
              ? `🔥 ${wave.name} Heavy Charge Hit!`
              : `${wave.name} Struck You!`;
      fbXp.textContent = stunned || blocked ? "0 HP Lost" : secondWind ? "1 HP Left!" : `-${incomingHp} HP`;
      fbAns.style.display = "block";
      fbAns.textContent = `Correct Answer: ${q.answer}`;
    }

    session.armedSkill = null;
    persistSave(save);
    renderMana();
    $("combo-count").textContent = `${session.combo}x`;
    $("combo-pill").classList.toggle("lit", session.combo >= 2);
    fbExpl.textContent = q.explanation_brief;

    document.querySelectorAll(".rune-tile, #btn-tile-clear, #btn-tile-submit").forEach((el) => { el.disabled = true; });
    updateItemButtons(q);

    if (q.mechanic === "grammar_fix_order" && q.audio_en_gb) {
      $("audio-btn-label").textContent = "Hear en-GB";
    }

    const isLast = session.idx >= session.queue.length - 1 || session.hp <= 0;
    $("btn-next-q").textContent = isLast ? "Claim Chest & Loot →" : "Next Turn →";

    clearTimeout(feedbackDelayTimer);
    feedbackDelayTimer = setTimeout(() => { fbBox.classList.add("show"); }, 260);
  }

  function updateItemButtons(q) {
    const canPrism =
      !session.answered &&
      q.mechanic === "mcq_audio_context" &&
      Array.isArray(q.hint_eliminates) &&
      q.hint_eliminates.length === 2 &&
      session.charges.prism > 0 &&
      !session.prismUsedThisTurn;
    $("item-prism").disabled = !canPrism;
    $("charge-prism").textContent = `×${session.charges.prism}`;

    $("item-echo").disabled = !q.audio_en_gb;

    const canPotion = !session.answered && session.charges.potion > 0 && session.hp < session.maxHp;
    $("item-potion").disabled = !canPotion;
    $("charge-potion").textContent = `×${session.charges.potion}`;
  }

  /* ---------------- Finish Session, Tap-to-Open Chest & Next Unlock ---------------- */
  function renderNextUnlockHook() {
    const p = save.profile;
    const unownedGear = GEAR_CATALOG.filter((g) => !p.owned_gear.includes(g.id) && p.level >= g.minLv).sort((a, b) => a.cost - b.cost);
    const unownedPets = PET_CATALOG.filter((pet) => !pet.bossUnlock && !p.owned_pets.includes(pet.id)).sort((a, b) => a.cost - b.cost);
    const combined = [...unownedGear, ...unownedPets].sort((a, b) => a.cost - b.cost);
    const target = combined[0] || (!p.owned_pets.includes("drakelet") ? getPetById("drakelet") : null);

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

  function finishSession() {
    stopCurrentSpeech();
    clearTimeout(feedbackDelayTimer);
    const durationSec = Math.max(1, Math.round((Date.now() - session.startedMs) / 1000));
    const total = session.idx + 1;
    const accuracy = Math.round((session.correct / total) * 100);
    const won = session.hp > 0 && accuracy >= 50;

    const shardBonus = Math.round(session.shardsEarned * (session.stats.shardPct / 100));
    const totalShards = session.shardsEarned + shardBonus;

    updateStreak();
    save.profile.shards += totalShards;
    const leveledUp = addXpAndCheckLevel(session.xpEarned);

    if (session.mode === "trial") completeDailyQuest("trial");
    if (won) {
      save.profile.battles_won = (save.profile.battles_won || 0) + 1;
      if (save.profile.heroic_mode) save.profile.heroic_wins = (save.profile.heroic_wins || 0) + 1;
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
    persistSave(save);

    const isLegendary = won && (session.bossDefeatedThisRun || save.profile.heroic_mode || accuracy >= 90);
    pendingResult = {
      won,
      leveledUp,
      isLegendary,
      hatchedWyvern,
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
      ? "Tap the glowing chest to reveal your battle loot!"
      : "Aldric's Tip: Watch 🔥 Heavy Charge (2 HP) and save Mana Shield or Aegis Slam!";
    $("result-rewards").style.display = "none";
    $("res-xp").textContent = `+${session.xpEarned} XP`;
    $("res-shards").textContent = `+${totalShards} ✦`;

    $("res-acc").textContent = `${accuracy}%`;
    $("res-time").textContent = formatDuration(durationSec);
    $("res-combo").textContent = `${session.bestCombo}x`;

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

    if (pendingResult.hatchedWyvern) {
      $("result-headline").textContent = "🐉 HATCHED: Spark Wyvern!";
      $("result-subline").textContent = "Boss defeated! Dragon companion equipped + Shadow Sentinel unlocked!";
    } else if (pendingResult.leveledUp) {
      $("result-headline").textContent = `🎉 LEVEL UP! Lv.${save.profile.level} (+1 Skill Pt!)`;
      $("result-subline").textContent = "Open Hero & Skills to unlock a new Magic Skill!";
    } else {
      $("result-headline").textContent = pendingResult.won ? "🏆 Victory Loot Claimed!" : "💪 All XP & Shards Kept!";
      $("result-subline").textContent = "Upgrade gear or learn Magic Skills before your next battle!";
    }
    $("result-rewards").style.display = "flex";
  }

  /* ---------------- Hidden Parent Dashboard ---------------- */
  function openParentDashboard() {
    const logs = save.session_logs;
    const totalSessions = logs.length;
    const avgAcc = totalSessions
      ? Math.round(logs.reduce((acc, l) => acc + (l.total_q ? (l.correct_q / l.total_q) * 100 : 0), 0) / totalSessions)
      : 0;
    const avgSec = totalSessions
      ? Math.round(logs.reduce((acc, l) => acc + (l.duration_sec || 0), 0) / totalSessions)
      : 0;

    $("parent-summary").innerHTML = `
      <div class="stat-tile"><div class="stat-val">${totalSessions}</div><div class="stat-lbl">Sessions</div></div>
      <div class="stat-tile"><div class="stat-val">${avgAcc}%</div><div class="stat-lbl">Avg Acc</div></div>
      <div class="stat-tile"><div class="stat-val">${formatDuration(avgSec)}</div><div class="stat-lbl">Avg Time</div></div>
    `;

    $("parent-sw-info").textContent =
      `Network: ${navigator.onLine ? "Online" : "OFFLINE (Airplane Mode)"} · SW: ${swStateLabel} · Cached files: ${cachedCount}`;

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
        swStateLabel = msg.stage === "shell" ? "Updating..." : `Warming ${msg.done}/${msg.total}`;
        refreshNetworkBadge();
      } else if (msg.type === "SW_READY" || msg.type === "CACHE_STATUS" || msg.type === "CACHE_COMPLETE") {
        cachedCount = msg.cachedCount || cachedCount;
        essentialCount = msg.essentialCount || essentialCount;
        swStateLabel = msg.type === "CACHE_COMPLETE" ? "All v1_core Cached" : "Active";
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
      p.skill_points = (p.skill_points || 0) + p.skills.length;
      p.skills = [];
      p.respecs_used = (p.respecs_used || 0) + 1;
      persistSave(save);
      playSfx("heal");
      showToast("✨ All Skill Points refunded!");
      renderHeroSheet();
      renderHome();
    });

    $("btn-continue-story").addEventListener("click", () => { playSfx("tap"); closeStoryCard(); });
    $("btn-skip-story").addEventListener("click", () => { playSfx("tap"); closeStoryCard(); });

    $("btn-start-trial").addEventListener("click", () => startBattle("trial"));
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
      if (q && q.audio_en_gb) playEnGbAudio(q.audio_en_gb, 1.0);
    });

    $("item-prism").addEventListener("click", () => {
      if (!session || session.answered) return;
      const q = session.queue[session.idx];
      if (!q.hint_eliminates || session.charges.prism <= 0 || session.prismUsedThisTurn) return;
      session.charges.prism -= 1;
      session.prismUsedThisTurn = true;
      playSfx("heal");
      document.querySelectorAll(".choice-btn").forEach((btn) => {
        if (q.hint_eliminates.includes(btn.dataset.choice)) { btn.classList.add("eliminated"); btn.disabled = true; }
      });
      updateItemButtons(q);
      showToast("Truth Prism removed 2 wrong answers!");
    });

    $("item-echo").addEventListener("click", () => {
      if (!session) return;
      const q = session.queue[session.idx];
      if (q && q.audio_en_gb) {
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
      if (session.idx >= session.queue.length - 1 || session.hp <= 0) {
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
        if (q && q.audio_en_gb && q.mechanic !== "grammar_fix_order") playEnGbAudio(q.audio_en_gb, 1.0);
      }
    });

    $("btn-tap-chest").addEventListener("click", openResultChest);
    $("btn-replay").addEventListener("click", () => startBattle("trial"));
    $("btn-go-home").addEventListener("click", () => { renderHome(); switchScreen("home"); });
    $("btn-close-forge-empty").addEventListener("click", () => { $("modal-forge-empty").classList.remove("show"); });
    $("btn-close-parent").addEventListener("click", () => { $("modal-parent").classList.remove("show"); });

    $("btn-test-offline-audio").addEventListener("click", async () => {
      const ok = await playEnGbAudio("assets/audio/s1-001-cautious.mp3", 1.0);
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

    setupParentLongPress();
  }

  /* ---------------- Boot ---------------- */
  renderHome();
  bindEvents();
  initServiceWorker();
  loadSamplePack().catch(() => {});

  if (!save.profile.tutorial_seen) {
    setTimeout(() => { $("modal-guide").classList.add("show"); }, 350);
  }
})();
