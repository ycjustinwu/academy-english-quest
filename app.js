/* Academy English Quest — Phase 1 Offline-First PWA Prototype
 * Pure client-side static runtime (Plan B + Plan E). Zero live LLM calls.
 */
(() => {
  "use strict";

  const SAVE_KEY = "aeq_save_v1";
  const SFX_KEY = "aeq_sfx_enabled";
  const PACK_URL = "packs/v1-sample-10.json";
  const MAX_HP = 5;

  const HOUSES = {
    storm: { name: "Tempest Spire", crest: "assets/img/house-storm.webp" },
    ember: { name: "Ember Forge", crest: "assets/img/house-ember.webp" },
    aegis: { name: "Obsidian Aegis", crest: "assets/img/house-aegis.webp" },
    cipher: { name: "Cipher Vault", crest: "assets/img/house-cipher.webp" }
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

  const ENCOUNTER_WAVES = [
    {
      name: "Ink Wraith",
      rank: "Wave 1 · Mob",
      img: "assets/img/enemy-1-wraith.webp",
      anim: null,
      boss: false
    },
    {
      name: "Clockwork Gargoyle",
      rank: "Wave 2 · Mob",
      img: "assets/img/enemy-2-gargoyle.webp",
      anim: null,
      boss: false
    },
    {
      name: "Storm Wyvern",
      rank: "Wave 3 · Miniboss",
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

  /* ---------------- Persistence (aeq_save_v1) ---------------- */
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
        last_play_date: null
      },
      leitner_pool: {},
      session_logs: []
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const base = defaultSave();
      return {
        version: 1,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        leitner_pool: parsed.leitner_pool && typeof parsed.leitner_pool === "object" ? parsed.leitner_pool : {},
        session_logs: Array.isArray(parsed.session_logs) ? parsed.session_logs : []
      };
    } catch (_err) {
      return defaultSave();
    }
  }

  function persistSave(save) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (_err) {
      showToast("Storage full — export backup code in Parent Vault.");
    }
  }

  function encodeSaveBase64(save) {
    const json = JSON.stringify(save);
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
    const base = defaultSave();
    return {
      version: 1,
      profile: { ...base.profile, ...parsed.profile },
      leitner_pool: parsed.leitner_pool && typeof parsed.leitner_pool === "object" ? parsed.leitner_pool : {},
      session_logs: parsed.session_logs
    };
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
      tone(523.25, now, 0.12, "triangle", 0.08);
      tone(783.99, now + 0.06, 0.18, "sine", 0.09);
    } else if (kind === "crit") {
      tone(587.33, now, 0.1, "sawtooth", 0.06);
      tone(880, now + 0.06, 0.14, "triangle", 0.09);
      tone(1174.66, now + 0.12, 0.24, "sine", 0.1);
    } else if (kind === "miss") {
      tone(220, now, 0.16, "sawtooth", 0.06);
      tone(164.8, now + 0.09, 0.2, "triangle", 0.06);
    } else if (kind === "heal") {
      tone(440, now, 0.12, "sine", 0.07);
      tone(659.25, now + 0.08, 0.14, "sine", 0.07);
      tone(880, now + 0.16, 0.22, "sine", 0.08);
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
  let cachedCount = 0;
  let essentialCount = 70;
  let swStateLabel = "Initializing...";

  /* ---------------- DOM Helpers ---------------- */
  const $ = (id) => document.getElementById(id);

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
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
  function renderHome() {
    const p = save.profile;
    const reqXp = xpForNextLevel(p.level);
    const pct = Math.min(100, Math.round((p.xp / reqXp) * 100));

    $("hero-name-input").value = p.name;
    $("hero-level-badge").textContent = `LV. ${p.level}`;
    $("hero-house-label").textContent = (HOUSES[p.house] || HOUSES.storm).name;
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

    document.querySelectorAll(".mini-choice[data-avatar]").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.avatar === p.avatar);
    });
    document.querySelectorAll(".house-btn[data-house]").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.house === p.house);
    });

    const dueKeys = Object.keys(save.leitner_pool);
    $("forge-count-badge").textContent = `${dueKeys.length} due`;
  }

  function updateOfflineBadge(text, stateClass) {
    const pill = $("offline-pill");
    pill.classList.remove("offline-caching", "offline-ready", "offline-mode");
    pill.classList.add(stateClass);
    $("offline-status-text").textContent = text;
  }

  function refreshNetworkBadge() {
    if (!navigator.onLine) {
      updateOfflineBadge("Airplane Mode · Offline ✓", "offline-mode");
    } else if (cachedCount >= essentialCount) {
      updateOfflineBadge(`Offline Ready (${cachedCount})`, "offline-ready");
    } else {
      updateOfflineBadge(swStateLabel, "offline-caching");
    }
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
      // Dedicated Weakness Forge: only active Leitner pool items, sorted by box asc then misses desc
      const pooled = allQs
        .filter((q) => poolKeys.includes(q.leitner_key))
        .sort((a, b) => {
          const pa = save.leitner_pool[a.leitner_key];
          const pb = save.leitner_pool[b.leitner_key];
          return pa.box - pb.box || pb.misses - pa.misses;
        })
        .map((q) => ({ ...q, isWeaknessBreak: true }));
      return pooled;
    }

    // Standard 10-question Trial:
    // Re-inject 20–30% (up to 3) missed Leitner items tagged as Weakness Break,
    // while keeping Boss turns (Q9-Q10) as the final 2 questions.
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

    // Order gently by level_tier with weakness-break items surfaced early inside their tier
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
    try {
      await loadSamplePack();
    } catch (err) {
      showToast("Could not load question pack offline yet.");
      return;
    }

    const queue = buildSessionQueue(mode);
    if (queue.length === 0) {
      $("modal-forge-empty").classList.add("show");
      return;
    }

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
      xpEarned: 0,
      shardsEarned: 0,
      missedKeys: [],
      answered: false,
      bossAlertShown: false,
      charges: { prism: 2, potion: 1 },
      prismUsedThisTurn: false,
      selectedTileIndices: [],
      shuffledTiles: []
    };

    switchScreen("battle");
    renderTurn();
  }

  /* ---------------- Battle Rendering ---------------- */
  function renderPlayerHp() {
    const row = $("player-hp-row");
    row.innerHTML = "";
    for (let i = 0; i < MAX_HP; i++) {
      const img = document.createElement("img");
      img.src = "assets/img/icon-hp-crystal.webp";
      img.alt = "HP";
      img.className = "hp-crystal" + (i >= session.hp ? " lost" : "");
      row.appendChild(img);
    }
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

    // Wave HP bar reflects remaining questions in this wave
    const total = session.queue.length;
    const waveIndices = [];
    for (let i = 0; i < total; i++) {
      if (getEncounterForIndex(i, total).name === wave.name) waveIndices.push(i);
    }
    const posInWave = waveIndices.indexOf(session.idx);
    const remainingFrac = Math.max(0.15, (waveIndices.length - posInWave) / waveIndices.length);
    $("enemy-hp-fill").style.width = `${Math.round(remainingFrac * 100)}%`;
  }

  function formatPromptWithBlank(promptText, liveFill = "") {
    if (!promptText.includes("___")) return escapeHtml(promptText);
    const display = liveFill ? escapeHtml(liveFill) : "___";
    return escapeHtml(promptText).replace("___", `<span class="cloze-blank">${display}</span>`);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderTurn() {
    const q = session.queue[session.idx];
    const total = session.queue.length;
    const wave = getEncounterForIndex(session.idx, total);

    // Boss warning modal before entering Boss turn
    if (wave.boss && !session.bossAlertShown && session.mode === "trial") {
      session.bossAlertShown = true;
      $("modal-boss").classList.add("show");
      $("boss-warn-video").play().catch(() => {});
    }

    session.answered = false;
    session.prismUsedThisTurn = false;
    session.selectedTileIndices = [];

    renderPlayerHp();
    updateBattleBackdrop(q, wave);
    renderEnemy(q, wave);

    $("battle-q-counter").textContent = `Q ${session.idx + 1} / ${total}`;
    $("battle-cefr-tag").textContent = `${q.cefr} · T${q.level_tier}`;
    $("battle-progress-fill").style.width = `${Math.round(((session.idx + 1) / total) * 100)}%`;

    const comboPill = $("combo-pill");
    $("combo-count").textContent = `${session.combo}x`;
    comboPill.classList.toggle("lit", session.combo >= 2);

    const modeMeta = {
      mcq_audio_context: { icon: "assets/img/icon-mode-vocab.webp", text: "Audio Context · 4-Choice" },
      tile_cloze_spell: { icon: "assets/img/icon-mode-vocab.webp", text: "Spell Forge · Tap Tiles" },
      grammar_fix_order: { icon: "assets/img/icon-mode-grammar.webp", text: "Syntax Strike · Build Sentence" }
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

    // Auto-play en-GB word pronunciation for listening/vocab mechanics (not grammar so it doesn't spoil)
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

    // tile_cloze_spell or grammar_fix_order
    session.shuffledTiles = shuffle(q.tiles.map((text, idx) => ({ id: idx, text })));

    const sep = q.mechanic === "tile_cloze_spell" ? "" : " ";
    const fullTilesLen = q.tiles.join(sep).length;
    const hasTraps = fullTilesLen > q.answer.length;

    const answerZone = document.createElement("div");
    answerZone.id = "tile-answer-zone";
    answerZone.className = "tile-answer-zone";
    container.appendChild(answerZone);

    if (hasTraps) {
      const note = document.createElement("div");
      note.className = "tile-hint-note";
      note.textContent = q.mechanic === "tile_cloze_spell"
        ? "⚡ Trap spelling tiles mixed in — pick only the right chunks!"
        : "⚡ Trap word included — leave the wrong word out!";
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
      <button id="btn-tile-submit" class="btn-cast" type="button" disabled>Cast Spell</button>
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
        q.mechanic === "tile_cloze_spell" ? "Tap syllable tiles below to spell the word..." : "Tap word tiles in order to build the sentence..."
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

  function triggerVfx(src, popText) {
    const vfx = $("vfx-overlay");
    vfx.src = src;
    vfx.classList.remove("play");
    void vfx.offsetWidth;
    vfx.classList.add("play");

    const ev = $("enemy-visual");
    ev.classList.remove("hit");
    void ev.offsetWidth;
    ev.classList.add("hit");

    const pop = $("dmg-pop");
    pop.textContent = popText;
    pop.classList.remove("show");
    void pop.offsetWidth;
    pop.classList.add("show");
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
    persistSave(save);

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

      const isCrit = session.combo >= 3;
      const isFinalBossHit = wave.boss && session.idx === session.queue.length - 1;
      const xpGain = (wave.boss ? 30 : 18) + (isCrit ? 8 : 0) + (q.isWeaknessBreak ? 10 : 0);
      const shardGain = wave.boss ? 10 : 4;
      session.xpEarned += xpGain;
      session.shardsEarned += shardGain;

      if (isFinalBossHit) {
        triggerVfx("assets/img/vfx-nova-burst.webp", "BOSS DEFEATED!");
        playSfx("victory");
      } else if (isCrit) {
        triggerVfx("assets/img/vfx-lightning-strike.webp", `${session.combo}x CRIT!`);
        playSfx("crit");
      } else {
        triggerVfx("assets/img/vfx-slash-cyan.webp", "DIRECT HIT!");
        playSfx("hit");
      }

      fbBox.classList.remove("wrong");
      fbHead.className = "feedback-head ok";
      fbTitle.textContent = leitnerState === "graduated"
        ? "Weakness Mastered! (Graduated)"
        : isCrit
          ? `${session.combo}x Critical Strike!`
          : "Direct Hit!";
      fbXp.textContent = `+${xpGain} XP · +${shardGain} ✦`;
      fbAns.style.display = "none";

      if (q.mechanic === "tile_cloze_spell") {
        $("q-prompt").innerHTML = formatPromptWithBlank(q.prompt, q.answer);
      }
      if (leitnerState === "graduated") {
        showToast(`Mastered "${q.leitner_key}" — graduated from Weakness Pool!`);
      }
    } else {
      session.combo = 0;
      session.hp = Math.max(0, session.hp - 1);
      renderPlayerHp();
      playSfx("miss");

      fbBox.classList.add("wrong");
      fbHead.className = "feedback-head bad";
      fbTitle.textContent = "Spell Fizzled — Added to Weakness Pool";
      fbXp.textContent = "-1 HP";
      fbAns.style.display = "block";
      fbAns.textContent = `Correct Answer: ${q.answer}`;
    }

    $("combo-count").textContent = `${session.combo}x`;
    $("combo-pill").classList.toggle("lit", session.combo >= 2);
    fbExpl.textContent = q.explanation_brief;
    fbBox.classList.add("show");

    // Disable tile buttons cleanly
    document.querySelectorAll(".rune-tile, #btn-tile-clear, #btn-tile-submit").forEach((el) => {
      el.disabled = true;
    });
    updateItemButtons(q);

    // Update audio button label after answering grammar questions so players can hear it
    if (q.mechanic === "grammar_fix_order" && q.audio_en_gb) {
      $("audio-btn-label").textContent = "Hear en-GB";
    }

    const isLast = session.idx >= session.queue.length - 1 || session.hp <= 0;
    $("btn-next-q").textContent = isLast ? "Claim Rewards →" : "Next Turn →";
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

  /* ---------------- Finish Session & Results ---------------- */
  function finishSession() {
    stopCurrentSpeech();
    const durationSec = Math.max(1, Math.round((Date.now() - session.startedMs) / 1000));
    const total = session.idx + 1;
    const accuracy = Math.round((session.correct / total) * 100);
    const won = session.hp > 0 && accuracy >= 50;

    updateStreak();
    save.profile.shards += session.shardsEarned;
    const leveledUp = addXpAndCheckLevel(session.xpEarned);

    // Log session per PHASE0-README.md schema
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

    const bannerVid = $("result-banner-video");
    bannerVid.poster = won ? "assets/img/banner-victory.webp" : "assets/img/banner-defeat.webp";
    bannerVid.src = won ? "assets/anim/anim-victory.mp4" : "assets/anim/anim-defeat.mp4";
    bannerVid.load();
    bannerVid.play().catch(() => {});

    const chestVid = $("result-chest-video");
    if (leveledUp) {
      chestVid.poster = "assets/img/badge-levelup.webp";
      chestVid.src = "assets/anim/anim-levelup.mp4";
      $("result-headline").textContent = `LEVEL UP! Now Lv. ${save.profile.level}`;
      $("result-subline").textContent = won ? "Boss vanquished & rank advanced!" : "Solid battle — keep training!";
    } else {
      chestVid.poster = "assets/img/reward-chest.webp";
      chestVid.src = "assets/anim/anim-chest-open.mp4";
      $("result-headline").textContent = won ? "Trial Conquered!" : "Retreat & Regroup";
      $("result-subline").textContent = won
        ? "Reward chest opened. Ready for the next run."
        : "Missed words are saved in your Weakness Forge.";
    }
    chestVid.load();
    chestVid.play().catch(() => {});

    $("res-xp").textContent = `+${session.xpEarned} XP`;
    $("res-shards").textContent = `+${session.shardsEarned}`;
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
      $("res-missed-title").textContent = `Queued for Leitner Re-Injection (${session.missedKeys.length})`;
      session.missedKeys.forEach((k) => {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = k;
        missedList.appendChild(chip);
      });
    }

    if (won) playSfx("victory");
    renderHome();
    switchScreen("result");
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
          swStateLabel = `Warming v1 (${msg.done}/${msg.total})...`;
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
        showToast("Offline cache ready — safe for Airplane Mode!");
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
  function bindEvents() {
    window.addEventListener("online", refreshNetworkBadge);
    window.addEventListener("offline", refreshNetworkBadge);

    // Unlock audio cleanly on first touch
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

    $("btn-start-trial").addEventListener("click", () => startBattle("trial"));
    $("btn-start-forge").addEventListener("click", () => startBattle("forge"));

    $("btn-quit-battle").addEventListener("click", () => {
      stopCurrentSpeech();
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
      showToast("Truth Prism removed 2 distractors!");
    });

    $("item-echo").addEventListener("click", () => {
      if (!session) return;
      const q = session.queue[session.idx];
      if (q && q.audio_en_gb) {
        showToast("Echo Crystal — 0.75× slow British English");
        playEnGbAudio(q.audio_en_gb, 0.75);
      }
    });

    $("item-potion").addEventListener("click", () => {
      if (!session || session.answered || session.charges.potion <= 0 || session.hp >= MAX_HP) return;
      session.charges.potion -= 1;
      session.hp = Math.min(MAX_HP, session.hp + 1);
      renderPlayerHp();
      triggerVfx("assets/img/vfx-heal-aura.webp", "+1 HP!");
      playSfx("heal");
      updateItemButtons(session.queue[session.idx]);
    });

    $("btn-next-q").addEventListener("click", () => {
      if (!session) return;
      stopCurrentSpeech();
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
      if (!confirm("Reset local save, XP, Leitner pool, and session logs?")) return;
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
})();
