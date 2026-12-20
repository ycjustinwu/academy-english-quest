/* Academy English Quest — Phase 1.2 Offline-First PWA Prototype
 * Pure client-side static runtime (Plan B + Plan E). Zero live LLM calls.
 * Adds: Luminous UI, Big Duel Arena, Two-Way Combat Animations, 3x Overcharge,
 *       Armory & Companion Pets, Tap-to-Open Chest, Daily 3 Mini-Quests, Mentor Guide.
 */
(() => {
  "use strict";

  const SAVE_KEY = "aeq_save_v1";
  const SFX_KEY = "aeq_sfx_enabled";
  const PACK_URL = "packs/v1-sample-10.json";
  const MAX_HP = 5;

  const HOUSES = {
    storm: {
      name: "Tempest Spire",
      crest: "assets/img/house-storm.webp",
      motto: "Tempest Spire — Lightning scouts who strike fast!"
    },
    ember: {
      name: "Ember Forge",
      crest: "assets/img/house-ember.webp",
      motto: "Ember Forge — Fearless fire-smiths who never give up!"
    },
    aegis: {
      name: "Obsidian Aegis",
      crest: "assets/img/house-aegis.webp",
      motto: "Obsidian Aegis — Unbreakable guardians of the Academy!"
    },
    cipher: {
      name: "Cipher Vault",
      crest: "assets/img/house-cipher.webp",
      motto: "Cipher Vault — Clever codebreakers who master every word!"
    }
  };

  const AVATARS = {
    ranger: {
      name: "Astral Ranger",
      img: "assets/img/avatar-ranger.webp",
      anim: "assets/anim/anim-avatar-ranger.mp4"
    },
    knight: {
      name: "Rune Forger",
      img: "assets/img/avatar-knight.webp",
      anim: "assets/anim/anim-avatar-knight.mp4"
    }
  };

  const GEAR_CATALOG = [
    {
      id: "blade",
      name: "Runic Blade",
      cost: 35,
      img: "assets/img/gear-blade.webp",
      desc: "Golden slash + bonus attack power & +4 XP per hit"
    },
    {
      id: "lantern",
      name: "Arcane Lantern",
      cost: 50,
      img: "assets/img/gear-lantern.webp",
      desc: "Start every battle with +1 extra 50/50 Prism (×3)"
    },
    {
      id: "shield",
      name: "Aether Shield",
      cost: 65,
      img: "assets/img/gear-shield.webp",
      desc: "Auto-blocks your first mistake each battle (0 HP lost!)"
    },
    {
      id: "amulet",
      name: "Storm Amulet",
      cost: 80,
      img: "assets/img/gear-amulet.webp",
      desc: "Earn +25% bonus Star Shards every battle"
    }
  ];

  const PET_CATALOG = [
    {
      id: "drakelet",
      name: "Spark Wyvern",
      cost: 0,
      bossUnlock: true,
      img: "assets/img/pet-drakelet.webp",
      desc: "Beat The Void Archivist Boss once to hatch FREE!"
    },
    {
      id: "kestrel",
      name: "Clockwork Kestrel",
      cost: 45,
      img: "assets/img/pet-kestrel.webp",
      desc: "Tempest companion · Flies in to assist on 3× Combo!"
    },
    {
      id: "finch",
      name: "Ember Finch",
      cost: 45,
      img: "assets/img/pet-finch.webp",
      desc: "Ember companion · Fire dive assist on 3× Combo!"
    },
    {
      id: "tortoise",
      name: "Aegis Tortoise",
      cost: 45,
      img: "assets/img/pet-tortoise.webp",
      desc: "Aegis companion · Rune shell assist on 3× Combo!"
    },
    {
      id: "fox",
      name: "Cipher Fox",
      cost: 45,
      img: "assets/img/pet-fox.webp",
      desc: "Cipher companion · Starlight assist on 3× Combo!"
    }
  ];

  const DAILY_QUEST_DEFS = [
    { id: "trial", label: "Finish 1 Battle", reward: 20 },
    { id: "combo3", label: "Hit 3× Combo", reward: 25 },
    { id: "forge", label: "Clear 1 Forge Word", reward: 30 }
  ];

  const ENCOUNTER_WAVES = [
    {
      name: "Ink Wraith",
      rank: "Wave 1",
      img: "assets/img/enemy-1-wraith.webp",
      anim: null,
      boss: false
    },
    {
      name: "Clockwork Gargoyle",
      rank: "Wave 2",
      img: "assets/img/enemy-2-gargoyle.webp",
      anim: null,
      boss: false
    },
    {
      name: "Storm Wyvern",
      rank: "Miniboss",
      img: "assets/img/enemy-3-drake.webp",
      anim: "assets/anim/anim-boss-drake.mp4",
      boss: false
    },
    {
      name: "The Void Archivist",
      rank: "Ch.1 Boss",
      img: "assets/img/enemy-4-boss.webp",
      anim: "assets/anim/anim-boss-void.mp4",
      boss: true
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
    return {
      date: dateStr,
      time: timeStr,
      iso: `${dateStr}T${timeStr}+08:00`
    };
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, "0")}`;
  }

  /* ---------------- Persistence (aeq_save_v1, Backward-Compatible) ---------------- */
  function defaultDailyQuests() {
    return {
      date: nowHKTParts().date,
      trial: false,
      combo3: false,
      forge: false
    };
  }

  function defaultSave() {
    return {
      version: 1,
      profile: {
        name: "Cadet",
        house: "storm",
        avatar: "ranger",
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
        equipped_gear: null,
        owned_pets: [],
        equipped_pet: null,
        boss_defeats: 0,
        tutorial_seen: false,
        daily_quests: defaultDailyQuests()
      },
      leitner_pool: {},
      session_logs: []
    };
  }

  function normalizeSave(parsed) {
    const base = defaultSave();
    const mergedProfile = { ...base.profile, ...(parsed.profile || {}) };
    if (!Array.isArray(mergedProfile.owned_gear)) mergedProfile.owned_gear = [];
    if (!Array.isArray(mergedProfile.owned_pets)) mergedProfile.owned_pets = [];
    if (!mergedProfile.equipped_pet && mergedProfile.companion) {
      mergedProfile.equipped_pet = mergedProfile.companion;
    }
    const today = nowHKTParts().date;
    if (!mergedProfile.daily_quests || mergedProfile.daily_quests.date !== today) {
      mergedProfile.daily_quests = { date: today, trial: false, combo3: false, forge: false };
    }
    return {
      version: 1,
      profile: mergedProfile,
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
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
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
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopCurrentSpeech() {
    if (currentSource) {
      try { currentSource.stop(); } catch (_e) {}
      currentSource = null;
    }
    if (fallbackAudioEl) {
      try {
        fallbackAudioEl.pause();
        fallbackAudioEl.currentTime = 0;
      } catch (_e) {}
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
      } catch (_err) {
        // Fall through to HTMLAudioElement
      }
    }

    try {
      if (!fallbackAudioEl) fallbackAudioEl = new Audio();
      fallbackAudioEl.src = url;
      fallbackAudioEl.playbackRate = rate;
      fallbackAudioEl.onended = () => {
        if (btn) btn.classList.remove("playing");
      };
      fallbackAudioEl.onerror = () => {
        if (btn) btn.classList.remove("playing");
      };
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
  let cachedCount = 0;
  let essentialCount = 88;
  let swStateLabel = "Caching...";
  let feedbackDelayTimer = null;

  /* ---------------- DOM Helpers ---------------- */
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

  function getGearById(id) {
    return GEAR_CATALOG.find((g) => g.id === id) || null;
  }

  function getPetById(id) {
    return PET_CATALOG.find((p) => p.id === id) || null;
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

  function countAffordableUnlocks() {
    const shards = save.profile.shards;
    const gearAffordable = GEAR_CATALOG.filter((g) => !save.profile.owned_gear.includes(g.id) && shards >= g.cost).length;
    const petAffordable = PET_CATALOG.filter((p) => !p.bossUnlock && !save.profile.owned_pets.includes(p.id) && shards >= p.cost).length;
    return gearAffordable + petAffordable;
  }

  function renderHome() {
    const p = save.profile;
    const reqXp = xpForNextLevel(p.level);
    const pct = Math.min(100, Math.round((p.xp / reqXp) * 100));
    const houseObj = HOUSES[p.house] || HOUSES.storm;

    $("hero-name-input").value = p.name;
    $("hero-level-badge").textContent = `LV. ${p.level}`;
    $("hero-house-label").textContent = houseObj.name;
    $("house-motto").textContent = houseObj.motto;

    const eqGear = getGearById(p.equipped_gear);
    const eqPet = getPetById(p.equipped_pet);
    const loadoutBits = [];
    if (eqGear) loadoutBits.push(eqGear.name);
    if (eqPet) loadoutBits.push(eqPet.name);
    $("hero-loadout-label").textContent = loadoutBits.length ? loadoutBits.join(" + ") : "No gear equipped";

    $("hero-xp-fill").style.width = `${pct}%`;
    $("hero-xp-text").textContent = `${p.xp} / ${reqXp}`;
    $("hud-streak").textContent = `${p.streak_days}d`;
    $("hud-shards").textContent = String(p.shards);
    $("btn-sfx-toggle").textContent = sfxEnabled ? "🔊" : "🔇";

    const av = AVATARS[p.avatar] || AVATARS.ranger;
    const avVid = $("home-avatar-video");
    if (avVid.getAttribute("src") !== av.anim) {
      avVid.poster = av.img;
      avVid.src = av.anim;
      avVid.load();
      avVid.play().catch(() => {});
    }

    const petBadge = $("home-pet-badge");
    if (eqPet) {
      petBadge.src = eqPet.img;
      petBadge.classList.add("visible");
    } else {
      petBadge.classList.remove("visible");
    }

    document.querySelectorAll(".mini-choice[data-avatar]").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.avatar === p.avatar);
    });
    document.querySelectorAll(".house-btn[data-house]").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.house === p.house);
    });

    const dueCount = Object.keys(save.leitner_pool).length;
    $("forge-count-badge").textContent = dueCount === 1 ? "1 word waiting" : `${dueCount} words waiting`;

    const buyable = countAffordableUnlocks();
    $("armory-sub-badge").textContent = buyable > 0 ? `${buyable} ready to buy!` : `${p.owned_gear.length + p.owned_pets.length} unlocked`;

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
    } else if (cachedCount >= essentialCount) {
      updateOfflineBadge("Offline Ready ✓", "offline-ready");
    } else {
      updateOfflineBadge(swStateLabel, "offline-caching");
    }
  }

  /* ---------------- Armory & Pets Modal ---------------- */
  function openArmoryModal() {
    playSfx("tap");
    renderArmoryModal();
    $("modal-armory").classList.add("show");
  }

  function renderArmoryModal() {
    const p = save.profile;
    $("armory-shards-count").textContent = String(p.shards);

    const gearGrid = $("armory-gear-grid");
    gearGrid.innerHTML = "";
    GEAR_CATALOG.forEach((item) => {
      const owned = p.owned_gear.includes(item.id);
      const equipped = p.equipped_gear === item.id;
      const canBuy = !owned && p.shards >= item.cost;

      const card = document.createElement("div");
      card.className = "loot-card" + (equipped ? " equipped" : owned ? " owned" : " locked");
      card.innerHTML = `
        <img src="${item.img}" alt="${escapeHtml(item.name)}">
        <strong>${escapeHtml(item.name)}</strong>
        <small>${escapeHtml(item.desc)}</small>
        <button type="button" class="loot-action-btn ${equipped ? "equipped" : owned ? "equip" : canBuy ? "" : "locked-btn"}">
          ${equipped ? "Equipped ✓" : owned ? "Equip" : `Buy · ${item.cost} ✦`}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (equipped) {
          p.equipped_gear = null;
          persistSave(save);
          playSfx("tap");
          renderArmoryModal();
          renderHome();
          return;
        }
        if (owned) {
          p.equipped_gear = item.id;
          persistSave(save);
          playSfx("heal");
          showToast(`Equipped ${item.name}!`);
          renderArmoryModal();
          renderHome();
          return;
        }
        if (p.shards >= item.cost) {
          p.shards -= item.cost;
          p.owned_gear.push(item.id);
          p.equipped_gear = item.id;
          persistSave(save);
          playSfx("chest");
          showToast(`Unlocked & equipped ${item.name}!`);
          renderArmoryModal();
          renderHome();
        } else {
          playSfx("miss");
          showToast(`Need ${item.cost - p.shards} more Star Shards!`);
        }
      });
      gearGrid.appendChild(card);
    });

    const petGrid = $("armory-pet-grid");
    petGrid.innerHTML = "";
    PET_CATALOG.forEach((pet) => {
      const owned = p.owned_pets.includes(pet.id);
      const equipped = p.equipped_pet === pet.id;
      const canBuy = !owned && !pet.bossUnlock && p.shards >= pet.cost;

      const card = document.createElement("div");
      card.className = "loot-card" + (equipped ? " equipped" : owned ? " owned" : " locked");
      const btnText = equipped
        ? "Fighting With You ✓"
        : owned
          ? "Bring to Battle"
          : pet.bossUnlock
            ? "Beat Boss to Hatch"
            : `Hatch · ${pet.cost} ✦`;
      card.innerHTML = `
        <img src="${pet.img}" alt="${escapeHtml(pet.name)}">
        <strong>${escapeHtml(pet.name)}</strong>
        <small>${escapeHtml(pet.desc)}</small>
        <button type="button" class="loot-action-btn ${equipped ? "equipped" : owned ? "equip" : canBuy ? "" : "locked-btn"}">
          ${btnText}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (equipped) {
          p.equipped_pet = null;
          persistSave(save);
          playSfx("tap");
          renderArmoryModal();
          renderHome();
          return;
        }
        if (owned) {
          p.equipped_pet = pet.id;
          persistSave(save);
          playSfx("heal");
          showToast(`${pet.name} joined your battle team!`);
          renderArmoryModal();
          renderHome();
          return;
        }
        if (pet.bossUnlock) {
          playSfx("tap");
          showToast("Defeat The Void Archivist (Q9–Q10 Boss) to hatch Spark Wyvern!");
          return;
        }
        if (p.shards >= pet.cost) {
          p.shards -= pet.cost;
          p.owned_pets.push(pet.id);
          p.equipped_pet = pet.id;
          persistSave(save);
          playSfx("chest");
          showToast(`Hatched ${pet.name}! Ready for battle!`);
          renderArmoryModal();
          renderHome();
        } else {
          playSfx("miss");
          showToast(`Need ${pet.cost - p.shards} more Star Shards!`);
        }
      });
      petGrid.appendChild(card);
    });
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

    const flaggedNonBoss = nonBoss.map((q) => ({
      ...q,
      isWeaknessBreak: reinjectSet.has(q.leitner_key)
    }));
    const flaggedBoss = bossQs.map((q) => ({
      ...q,
      isWeaknessBreak: reinjectSet.has(q.leitner_key)
    }));

    flaggedNonBoss.sort((a, b) => a.level_tier - b.level_tier || (b.isWeaknessBreak ? 1 : 0) - (a.isWeaknessBreak ? 1 : 0));
    return [...flaggedNonBoss, ...flaggedBoss];
  }

  function getEncounterForIndex(idx, total) {
    if (total <= 4) {
      return idx === total - 1 ? ENCOUNTER_WAVES[3] : ENCOUNTER_WAVES[0];
    }
    if (idx <= 2) return ENCOUNTER_WAVES[0];
    if (idx <= 5) return ENCOUNTER_WAVES[1];
    if (idx <= 7) return ENCOUNTER_WAVES[2];
    return ENCOUNTER_WAVES[3];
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

    const queue = buildSessionQueue(mode);
    if (queue.length === 0) {
      $("modal-forge-empty").classList.add("show");
      return;
    }

    const eqGear = save.profile.equipped_gear;
    const started = nowHKTParts();
    session = {
      mode,
      packId: mode === "forge" ? `${packData.pack_id}-forge` : packData.pack_id,
      startedAtIso: started.iso,
      startedMs: Date.now(),
      queue,
      idx: 0,
      hp: MAX_HP,
      correct: 0,
      combo: 0,
      bestCombo: 0,
      overcharge: 0,
      xpEarned: 0,
      shardsEarned: 0,
      missedKeys: [],
      answered: false,
      bossAlertShown: false,
      bossDefeatedThisRun: false,
      charges: {
        prism: eqGear === "lantern" ? 3 : 2,
        potion: 1
      },
      shieldReady: eqGear === "shield",
      prismUsedThisTurn: false,
      selectedTileIndices: [],
      shuffledTiles: []
    };

    // Sync Hero & Pet visuals into Duel Arena
    const av = AVATARS[save.profile.avatar] || AVATARS.ranger;
    $("hero-battle-avatar").src = av.img;
    $("hero-battle-name").textContent = (save.profile.name || "YOU").slice(0, 10);

    const eqPet = getPetById(save.profile.equipped_pet);
    const petSlot = $("battle-pet-slot");
    if (eqPet) {
      petSlot.src = eqPet.img;
      petSlot.classList.add("visible");
    } else {
      petSlot.classList.remove("visible");
    }

    $("shield-pip").classList.toggle("active", session.shieldReady);

    switchScreen("battle");
    renderTurn();
  }

  /* ---------------- Battle Rendering ---------------- */
  function renderPlayerHp(shatterIdx = -1) {
    const row = $("player-hp-row");
    row.innerHTML = "";
    for (let i = 0; i < MAX_HP; i++) {
      const img = document.createElement("img");
      img.src = "assets/img/icon-hp-crystal.webp";
      img.alt = "HP";
      let cls = "hp-crystal";
      if (i === shatterIdx) cls += " shatter";
      else if (i >= session.hp) cls += " lost";
      img.className = cls;
      row.appendChild(img);
    }
  }

  function renderOvercharge() {
    const oc = session.overcharge;
    $("oc-1").classList.toggle("lit", oc >= 1);
    $("oc-2").classList.toggle("lit", oc >= 2);
    $("oc-3").classList.toggle("lit", oc >= 3);
    const ready = oc >= 3;
    $("overcharge-wrap").classList.toggle("ready", ready);
    $("hero-battle-wrap").classList.toggle("overcharged", ready);
  }

  function updateBattleBackdrop(q, wave) {
    const img = $("battle-img-bg");
    if (wave.boss) {
      img.src = "assets/img/bg-boss.webp";
    } else if (q.domain === "grammar") {
      img.src = "assets/img/bg-library.webp";
    } else {
      img.src = "assets/img/bg-battle.webp";
    }
  }

  function computeWaveHpPct(idx, afterHit = false) {
    const total = session.queue.length;
    const wave = getEncounterForIndex(idx, total);
    const waveIndices = [];
    for (let i = 0; i < total; i++) {
      if (getEncounterForIndex(i, total).name === wave.name) waveIndices.push(i);
    }
    const posInWave = waveIndices.indexOf(idx);
    const remaining = waveIndices.length - posInWave - (afterHit ? 1 : 0);
    return Math.max(0, Math.round((remaining / waveIndices.length) * 100));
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
    rankTag.textContent = wave.rank;
    tags.appendChild(rankTag);

    if (q.isWeaknessBreak) {
      const wb = document.createElement("span");
      wb.className = "tag weakness";
      wb.innerHTML = `<img src="assets/img/fx-shield-break.webp" alt="">Weakness Break`;
      tags.appendChild(wb);
    }

    const pct = computeWaveHpPct(session.idx, false);
    $("enemy-hp-trail").style.width = `${pct}%`;
    $("enemy-hp-fill").style.width = `${pct}%`;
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
    session.prismUsedThisTurn = false;
    session.selectedTileIndices = [];

    renderPlayerHp();
    renderOvercharge();
    updateBattleBackdrop(q, wave);
    renderEnemy(q, wave);

    $("battle-q-counter").textContent = `Q ${session.idx + 1} / ${total}`;
    $("battle-cefr-tag").textContent = `${q.cefr} · T${q.level_tier}`;
    $("battle-progress-fill").style.width = `${Math.round(((session.idx + 1) / total) * 100)}%`;

    const comboPill = $("combo-pill");
    $("combo-count").textContent = `${session.combo}x`;
    comboPill.classList.toggle("lit", session.combo >= 2);

    const modeMeta = {
      mcq_audio_context: { icon: "assets/img/icon-mode-vocab.webp", text: "🎧 Listen & Pick 1 Answer" },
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

  function playHeroAttackSequence({ vfxSrc, popText, goldenBolt, petAssist, newEnemyHpPct }) {
    retriggerClass($("hero-battle-wrap"), "lunge");
    fireProjectile(goldenBolt ? "hero-gold" : "hero-fire");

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

      $("enemy-hp-fill").style.width = `${newEnemyHpPct}%`;
      setTimeout(() => {
        $("enemy-hp-trail").style.width = `${newEnemyHpPct}%`;
      }, 240);
    }, 150);
  }

  function playMonsterCounterSequence({ blocked, shatterIdx }) {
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
        $("shield-pip").classList.remove("active");
        return;
      }

      playSfx("miss");
      retriggerClass($("hero-battle-wrap"), "hurt");
      retriggerClass($("hero-hurt-slash"), "play");
      retriggerClass($("app-shell"), "arena-shake");
      retriggerClass($("damage-vignette"), "flash");

      const hpop = $("hero-dmg-pop");
      hpop.textContent = "-1 HP!";
      hpop.className = "dmg-pop hero-pop";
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
      if (!session.missedKeys.includes(key)) {
        session.missedKeys.push(key);
      }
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
    const leitnerState = updateLeitner(q, isCorrect);
    const hasBlade = save.profile.equipped_gear === "blade";
    const hasPet = !!save.profile.equipped_pet;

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

      const triggeredOverdrive = session.overcharge >= 3;
      if (triggeredOverdrive) {
        session.overcharge = 1;
      } else {
        session.overcharge = Math.min(3, session.overcharge + 1);
      }

      if (session.combo === 3) {
        completeDailyQuest("combo3");
      }
      if (session.mode === "forge") {
        completeDailyQuest("forge");
      }

      const isCrit = session.combo >= 3 || triggeredOverdrive;
      const isFinalBossHit = wave.boss && session.idx === session.queue.length - 1;
      if (isFinalBossHit) session.bossDefeatedThisRun = true;

      const baseDmg = (wave.boss ? 35 : 25) + (hasBlade ? 5 : 0);
      const totalDmg = isCrit ? Math.round(baseDmg * 1.6) : baseDmg;
      const xpGain = (wave.boss ? 30 : 18) + (isCrit ? 10 : 0) + (q.isWeaknessBreak ? 10 : 0) + (hasBlade ? 4 : 0);
      const shardGain = (wave.boss ? 10 : 4) + (triggeredOverdrive ? 5 : 0) + (isCrit && hasPet ? 3 : 0);
      session.xpEarned += xpGain;
      session.shardsEarned += shardGain;

      const vfxSrc = isFinalBossHit
        ? "assets/img/vfx-nova-burst.webp"
        : isCrit
          ? "assets/img/vfx-lightning-strike.webp"
          : "assets/img/vfx-slash-cyan.webp";

      const popText = isFinalBossHit
        ? "💥 BOSS KO!"
        : triggeredOverdrive
          ? `⚡ -${totalDmg} OVERDRIVE!`
          : isCrit
            ? `⚡ -${totalDmg} CRIT!`
            : `-${totalDmg}!`;

      playSfx(isFinalBossHit ? "victory" : isCrit ? "crit" : "hit");
      playHeroAttackSequence({
        vfxSrc,
        popText,
        goldenBolt: hasBlade || isCrit,
        petAssist: isCrit && hasPet,
        newEnemyHpPct: computeWaveHpPct(session.idx, true)
      });

      fbBox.classList.remove("wrong");
      fbHead.className = "feedback-head ok";
      fbTitle.textContent = leitnerState === "graduated"
        ? "Weakness Mastered! (Graduated)"
        : triggeredOverdrive
          ? "⚡ Lightning Overdrive Hit!"
          : isCrit && hasPet
            ? `${session.combo}× Crit + Pet Assist!`
            : isCrit
              ? `${session.combo}× Critical Strike!`
              : "Direct Hit!";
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
      session.overcharge = 0;
      let blocked = false;
      let shatterIdx = -1;

      if (session.shieldReady) {
        blocked = true;
        session.shieldReady = false;
      } else {
        shatterIdx = Math.max(0, session.hp - 1);
        session.hp = Math.max(0, session.hp - 1);
      }

      playMonsterCounterSequence({ blocked, shatterIdx });

      fbBox.classList.add("wrong");
      fbHead.className = "feedback-head bad";
      fbTitle.textContent = blocked
        ? "🛡️ Aether Shield Blocked the Hit!"
        : `${wave.name} Hit You!`;
      fbXp.textContent = blocked ? "0 HP Lost" : "-1 HP";
      fbAns.style.display = "block";
      fbAns.textContent = `Correct Answer: ${q.answer}`;
    }

    persistSave(save);
    renderOvercharge();
    $("combo-count").textContent = `${session.combo}x`;
    $("combo-pill").classList.toggle("lit", session.combo >= 2);
    fbExpl.textContent = q.explanation_brief;

    document.querySelectorAll(".rune-tile, #btn-tile-clear, #btn-tile-submit").forEach((el) => {
      el.disabled = true;
    });
    updateItemButtons(q);

    if (q.mechanic === "grammar_fix_order" && q.audio_en_gb) {
      $("audio-btn-label").textContent = "Hear en-GB";
    }

    const isLast = session.idx >= session.queue.length - 1 || session.hp <= 0;
    $("btn-next-q").textContent = isLast ? "Claim Chest & Loot →" : "Next Turn →";

    // Slight delay (260ms) so player watches hero attack / monster hit land cleanly first
    clearTimeout(feedbackDelayTimer);
    feedbackDelayTimer = setTimeout(() => {
      fbBox.classList.add("show");
    }, 260);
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

    const canPotion = !session.answered && session.charges.potion > 0 && session.hp < MAX_HP;
    $("item-potion").disabled = !canPotion;
    $("charge-potion").textContent = `×${session.charges.potion}`;
  }

  /* ---------------- Finish Session, Tap-to-Open Chest & Next Unlock Hook ---------------- */
  function renderNextUnlockHook() {
    const p = save.profile;
    const unownedGear = GEAR_CATALOG.filter((g) => !p.owned_gear.includes(g.id)).sort((a, b) => a.cost - b.cost);
    const unownedPets = PET_CATALOG.filter((pet) => !pet.bossUnlock && !p.owned_pets.includes(pet.id)).sort((a, b) => a.cost - b.cost);

    let target = null;
    if (!p.owned_pets.includes("drakelet") && p.boss_defeats === 0) {
      const drake = getPetById("drakelet");
      if (unownedGear.length === 0 || p.shards < unownedGear[0].cost) {
        // Show closest shard gear if close, else drakelet boss goal
        target = unownedGear[0] || drake;
      } else {
        target = unownedGear[0];
      }
    } else {
      const combined = [...unownedGear, ...unownedPets].sort((a, b) => a.cost - b.cost);
      target = combined[0] || null;
    }

    const box = $("next-unlock-box");
    if (!target) {
      box.style.display = "none";
      return;
    }
    box.style.display = "block";
    $("next-unlock-img").src = target.img;

    if (target.bossUnlock) {
      $("next-unlock-title").textContent = `Boss Reward: ${target.name}`;
      $("next-unlock-sub").textContent = "Defeat The Void Archivist on Q9–Q10 to hatch FREE!";
      $("next-unlock-fill").style.width = "50%";
      return;
    }

    const remaining = Math.max(0, target.cost - p.shards);
    const pct = Math.min(100, Math.round((p.shards / target.cost) * 100));
    $("next-unlock-fill").style.width = `${pct}%`;

    if (remaining === 0) {
      $("next-unlock-title").textContent = `🎉 Ready to Unlock: ${target.name}!`;
      $("next-unlock-sub").textContent = `You have ${p.shards} ✦ — tap Open Armory to grab it now!`;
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

    // Storm Amulet bonus shards (+25%)
    const hasAmulet = save.profile.equipped_gear === "amulet";
    const amuletBonus = hasAmulet ? Math.max(2, Math.round(session.shardsEarned * 0.25)) : 0;
    const totalShards = session.shardsEarned + amuletBonus;

    // Zero-waste rule: always keep 100% of XP and Star Shards earned
    updateStreak();
    save.profile.shards += totalShards;
    const leveledUp = addXpAndCheckLevel(session.xpEarned);

    if (session.mode === "trial") {
      completeDailyQuest("trial");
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
      pack_id: session.packId,
      total_q: total,
      correct_q: session.correct,
      missed_keys: session.missedKeys.slice()
    });
    if (save.session_logs.length > 100) save.session_logs.length = 100;
    persistSave(save);

    const isLegendary = won && (session.bossDefeatedThisRun || accuracy >= 90);
    pendingResult = {
      won,
      leveledUp,
      isLegendary,
      hatchedWyvern,
      xpEarned: session.xpEarned,
      totalShards,
      amuletBonus,
      chestOpened: false
    };

    const bannerVid = $("result-banner-video");
    bannerVid.poster = won ? "assets/img/banner-victory.webp" : "assets/img/banner-defeat.webp";
    bannerVid.src = won ? "assets/anim/anim-victory.mp4" : "assets/anim/anim-defeat.mp4";
    bannerVid.load();
    bannerVid.play().catch(() => {});

    // Set up unopened shaking chest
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
      : "Zero progress lost — tap the chest to claim everything you earned!";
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
      $("result-subline").textContent = "Your new dragon companion is now equipped for your next battle!";
      showToast("🐉 Boss Victory! Spark Wyvern hatched & equipped!");
    } else if (pendingResult.leveledUp) {
      $("result-headline").textContent = `🎉 LEVEL UP! Now Lv. ${save.profile.level}`;
      $("result-subline").textContent = pendingResult.won ? "Rank up & loot claimed!" : "You still leveled up — grab gear and strike back!";
    } else {
      $("result-headline").textContent = pendingResult.won ? "🏆 Victory Loot Claimed!" : "💪 All Battle Loot Kept!";
      $("result-subline").textContent = pendingResult.amuletBonus > 0
        ? `Includes +${pendingResult.amuletBonus} ✦ Storm Amulet bonus!`
        : pendingResult.won
          ? "Spend Star Shards in the Armory or jump right back in!"
          : "Try Aether Shield in the Armory to block monster hits!";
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
      const pct = Math.min(100, (elapsed / HOLD_MS) * 100);
      fill.style.width = `${pct}%`;
      if (elapsed >= HOLD_MS) {
        cancelHold();
        playSfx("heal");
        openParentDashboard();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function beginHold(ev) {
      if (ev.button && ev.button !== 0) return;
      startTs = Date.now();
      bar.classList.add("holding");
      rafId = requestAnimationFrame(tick);
    }

    zone.addEventListener("pointerdown", beginHold);
    zone.addEventListener("pointerup", cancelHold);
    zone.addEventListener("pointerleave", cancelHold);
    zone.addEventListener("pointercancel", cancelHold);
    zone.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* ---------------- Service Worker Registration ---------------- */
  async function initServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      swStateLabel = "Unsupported";
      refreshNetworkBadge();
      return;
    }

    navigator.serviceWorker.addEventListener("message", (event) => {
      const msg = event.data || {};
      if (msg.type === "CACHE_PROGRESS") {
        if (msg.stage === "essential") {
          swStateLabel = `Caching ${msg.done}/${msg.total}...`;
        } else {
          swStateLabel = `Warming (${msg.done}/${msg.total})...`;
        }
        refreshNetworkBadge();
      } else if (msg.type === "SW_READY" || msg.type === "CACHE_STATUS") {
        cachedCount = msg.cachedCount || cachedCount;
        essentialCount = msg.essentialCount || essentialCount;
        swStateLabel = "Active";
        refreshNetworkBadge();
      } else if (msg.type === "CACHE_COMPLETE") {
        cachedCount = msg.cachedCount || cachedCount;
        swStateLabel = "All v1_core Cached";
        refreshNetworkBadge();
      }
    });

    try {
      const reg = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      swStateLabel = reg.active ? "Active" : "Installing...";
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

    document.querySelectorAll(".mini-choice[data-avatar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("tap");
        save.profile.avatar = btn.dataset.avatar;
        persistSave(save);
        renderHome();
      });
    });

    document.querySelectorAll(".house-btn[data-house]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("tap");
        save.profile.house = btn.dataset.house;
        persistSave(save);
        renderHome();
      });
    });

    $("btn-sfx-toggle").addEventListener("click", () => {
      sfxEnabled = !sfxEnabled;
      localStorage.setItem(SFX_KEY, String(sfxEnabled));
      renderHome();
      if (sfxEnabled) playSfx("tap");
    });

    $("btn-open-guide").addEventListener("click", () => {
      playSfx("tap");
      $("modal-guide").classList.add("show");
    });
    $("btn-close-guide").addEventListener("click", () => {
      playSfx("tap");
      closeGuideModal();
    });
    $("btn-close-guide-x").addEventListener("click", () => {
      playSfx("tap");
      closeGuideModal();
    });

    $("btn-open-armory").addEventListener("click", openArmoryModal);
    $("btn-result-armory").addEventListener("click", () => {
      openResultChest();
      openArmoryModal();
    });
    $("btn-close-armory").addEventListener("click", () => {
      playSfx("tap");
      $("modal-armory").classList.remove("show");
      renderNextUnlockHook();
    });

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
        if (q.hint_eliminates.includes(btn.dataset.choice)) {
          btn.classList.add("eliminated");
          btn.disabled = true;
        }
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
      if (!session || session.answered || session.charges.potion <= 0 || session.hp >= MAX_HP) return;
      session.charges.potion -= 1;
      session.hp = Math.min(MAX_HP, session.hp + 1);
      renderPlayerHp();

      const hvfx = $("hero-vfx-overlay");
      hvfx.src = "assets/img/vfx-heal-aura.webp";
      retriggerClass(hvfx, "play");

      const hpop = $("hero-dmg-pop");
      hpop.textContent = "+1 HP!";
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
        if (q && q.audio_en_gb && q.mechanic !== "grammar_fix_order") {
          playEnGbAudio(q.audio_en_gb, 1.0);
        }
      }
    });

    $("btn-tap-chest").addEventListener("click", openResultChest);
    $("btn-replay").addEventListener("click", () => startBattle("trial"));
    $("btn-go-home").addEventListener("click", () => {
      renderHome();
      switchScreen("home");
    });

    $("btn-close-forge-empty").addEventListener("click", () => {
      $("modal-forge-empty").classList.remove("show");
    });

    $("btn-close-parent").addEventListener("click", () => {
      $("modal-parent").classList.remove("show");
    });

    $("btn-test-offline-audio").addEventListener("click", async () => {
      const ok = await playEnGbAudio("assets/audio/s1-001-cautious.mp3", 1.0);
      showToast(ok ? "en-GB MP3 playback OK!" : "Audio blocked — check device mute switch.");
    });

    $("btn-warm-v1-cache").addEventListener("click", async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      const sw = navigator.serviceWorker.controller || (reg && reg.active);
      if (sw) {
        sw.postMessage({ type: "WARM_ALL_V1" });
        showToast("Verifying & warming offline v1_core cache...");
      } else {
        showToast("Service Worker not active yet — reload once online.");
      }
    });

    $("btn-copy-backup").addEventListener("click", async () => {
      const code = encodeSaveBase64(save);
      $("parent-backup-code").value = code;
      try {
        await navigator.clipboard.writeText(code);
        showToast("Base64 progress backup code copied!");
      } catch (_err) {
        $("parent-backup-code").select();
        document.execCommand("copy");
        showToast("Backup code selected — copy from box.");
      }
    });

    $("btn-restore-backup").addEventListener("click", () => {
      const raw = $("parent-backup-code").value;
      try {
        const restored = decodeSaveBase64(raw);
        save = restored;
        persistSave(save);
        renderHome();
        openParentDashboard();
        showToast("Progress restored from backup code!");
      } catch (_err) {
        showToast("Invalid backup code — existing progress untouched.");
      }
    });

    $("btn-reset-save").addEventListener("click", () => {
      if (!confirm("Reset local save, XP, gear, pets, Leitner pool, and session logs?")) return;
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

  // Auto-open Mentor Quick Guide on very first visit
  if (!save.profile.tutorial_seen) {
    setTimeout(() => {
      $("modal-guide").classList.add("show");
    }, 350);
  }
})();
