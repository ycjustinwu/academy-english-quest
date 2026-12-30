/* Academy English Quest — v3.3 Multi-Format HK Primary 5 Mechanics Engine (Schema v2.0)
 * Zero-dependency, mobile-first (390x844) renderers & hint handlers covering ALL 16 official categories:
 *   Section I (Usage): Cloze, Error correction, Rearranging sentences, Filling in the blanks,
 *                      Sentence writing, Matching, Form filling, Jumbled words, Punctuation, Labelling
 *   Section II (Reading): Summary Cloze, Complete sentence answers, Sequencing,
 *                         Multiple choice, Matching, True/False
 */
(() => {
  "use strict";

  const CURRICULUM_CATEGORIES = [
    "I.1 Cloze",
    "I.2 Error correction",
    "I.3 Rearranging sentences",
    "I.4 Filling in the blanks",
    "I.5 Sentence writing",
    "I.6 Matching",
    "I.7 Form filling",
    "I.8 Jumbled words",
    "I.9 Punctuation",
    "I.10 Labelling",
    "I.11 High-Frequency Vocab",
    "I.12 Parts of Speech",
    "I.13 Sentence Structure",
    "II.1 Summary Cloze",
    "II.2 Complete sentence answers",
    "II.3 Sequencing",
    "II.4 Multiple choice",
    "II.5 Matching",
    "II.6 True/False"
  ];

  const MODE_META = {
    mcq_audio_context: { icon: "assets/img/icon-mode-vocab.webp", text: "🎧 Listen & Pick 1" },
    tile_cloze_spell: { icon: "assets/img/icon-mode-vocab.webp", text: "🧩 Tap Tiles to Spell" },
    grammar_fix_order: { icon: "assets/img/icon-mode-grammar.webp", text: "⚡ Rearrange Words" },
    reading_mcq: { icon: "assets/img/icon-mode-vocab.webp", text: "📖 Reading · Pick 1" },
    cloze_bank_fill: { icon: "assets/img/icon-mode-grammar.webp", text: "📝 Fill the Blanks" },
    error_correction_tap: { icon: "assets/img/icon-mode-grammar.webp", text: "🔎 Find & Fix Error" },
    sequence_order: { icon: "assets/img/icon-mode-vocab.webp", text: "🔢 Put in Order (1→4)" },
    guided_sentence_write: { icon: "assets/img/icon-mode-grammar.webp", text: "✍️ Build / Type Sentence" },
    match_pairs: { icon: "assets/img/icon-mode-vocab.webp", text: "🔗 Match Pairs" },
    form_fill_extract: { icon: "assets/img/icon-mode-grammar.webp", text: "📋 Form Filling" },
    svg_labelling: { icon: "assets/img/icon-mode-vocab.webp", text: "🏷️ Label Diagram" },
    punctuation_editor: { icon: "assets/img/icon-mode-grammar.webp", text: "❗ Fix Punctuation" },
    true_false_check: { icon: "assets/img/icon-mode-vocab.webp", text: "⚖️ True or False" },
    pos_tag_pick: { icon: "assets/img/icon-mode-grammar.webp", text: "🏷️ Word & POS Lab" }
  };

  const V2_MECHANICS = new Set([
    "reading_mcq",
    "cloze_bank_fill",
    "error_correction_tap",
    "sequence_order",
    "guided_sentence_write",
    "match_pairs",
    "form_fill_extract",
    "svg_labelling",
    "punctuation_editor",
    "true_false_check",
    "pos_tag_pick"
  ]);

  function isV2Mechanic(mech) {
    return V2_MECHANICS.has(mech);
  }

  function getModeMeta(q) {
    const base = MODE_META[q.mechanic] || { icon: "assets/img/icon-mode-vocab.webp", text: "⚔️ Battle Quest" };
    if (q.curriculum_tag) {
      return { icon: base.icon, text: `${base.text.split(" ")[0]} ${q.curriculum_tag}` };
    }
    return base;
  }

  function canUsePrism(q) {
    return isV2Mechanic(q.mechanic);
  }

  function normalizeSentence(str) {
    return String(str || "")
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function stripEndPunct(str) {
    return normalizeSentence(str).replace(/[.!?]+$/, "").trim();
  }

  function checkAcceptedSentence(userInput, acceptedList, exactAnswer) {
    const norm = normalizeSentence(userInput);
    const bare = stripEndPunct(userInput);
    if (!norm) return false;
    const pool = Array.isArray(acceptedList) && acceptedList.length > 0 ? acceptedList : [exactAnswer];
    return pool.some((a) => normalizeSentence(a) === norm || stripEndPunct(a) === bare);
  }

  /* ================= Internal State per Active Turn ================= */
  let turnState = null;

  function makeActionsBar(onClear, onSubmit, submitLabel = "⚔️ Attack!") {
    const actions = document.createElement("div");
    actions.className = "tile-actions";
    actions.innerHTML = `
      <button id="v2-btn-clear" class="btn-clear" type="button">Clear</button>
      <button id="v2-btn-submit" class="btn-cast" type="button" disabled>${submitLabel}</button>
    `;
    actions.querySelector("#v2-btn-clear").addEventListener("click", onClear);
    actions.querySelector("#v2-btn-submit").addEventListener("click", onSubmit);
    return actions;
  }

  function setDisabledAll(container, disabled) {
    container.querySelectorAll("button, input").forEach((el) => { el.disabled = disabled; });
  }

  /* ================= 1. Reading MCQ ================= */
  function renderReadingMcq(q, container, ctx) {
    const grid = document.createElement("div");
    grid.className = "mcq-grid";
    const letters = ["A", "B", "C", "D"];
    const shuffledChoices = ctx.shuffle(q.choices);
    shuffledChoices.forEach((choice, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.dataset.choice = choice;
      btn.innerHTML = `<span class="choice-key">${letters[i]}</span><span>${ctx.escapeHtml(choice)}</span>`;
      btn.addEventListener("click", () => {
        if (ctx.session.answered) return;
        const ok = choice === q.answer;
        grid.querySelectorAll(".choice-btn").forEach((b) => {
          b.disabled = true;
          if (b.dataset.choice === q.answer) b.classList.add("correct");
          else if (b === btn && !ok) b.classList.add("wrong");
        });
        ctx.resolveTurn(q, ok, choice);
      });
      grid.appendChild(btn);
    });
    container.appendChild(grid);
  }

  /* ================= 2. Cloze & Fill in the Blanks (1–4 blanks) ================= */
  function renderClozeBank(q, container, ctx) {
    const n = q.blanks.length;
    const state = {
      filled: Array(n).fill(null), // bank index or null
      locked: Array(n).fill(false),
      activeBlank: 0,
      bank: ctx.shuffle(q.word_bank.map((text, id) => ({ id, text })))
    };
    turnState = { type: "cloze", state };

    const stemBox = document.createElement("div");
    stemBox.className = "v2-cloze-box";
    container.appendChild(stemBox);

    const bankWrap = document.createElement("div");
    bankWrap.className = "tile-bank v2-word-bank";
    container.appendChild(bankWrap);

    function nextEmptyIdx() {
      const idx = state.filled.findIndex((v) => v === null);
      return idx === -1 ? Math.min(n - 1, state.activeBlank) : idx;
    }

    function draw() {
      // Build stem HTML replacing (1) ___ / (2) ___ or plain ___ sequentially
      let html = ctx.escapeHtml(q.prompt);
      let replaced = 0;
      html = html.replace(/\((\d+)\)\s*___|___/g, (match, numStr) => {
        const idx = numStr ? Math.max(0, parseInt(numStr, 10) - 1) : replaced;
        replaced++;
        if (idx >= n) return match;
        const bIdx = state.filled[idx];
        const word = bIdx !== null ? ctx.escapeHtml(state.bank[bIdx].text) : "______";
        const cls = "cloze-blank-slot"
          + (state.activeBlank === idx && !ctx.session.answered ? " active" : "")
          + (bIdx !== null ? " filled" : "")
          + (state.locked[idx] ? " locked" : "");
        return `<button type="button" class="${cls}" data-bidx="${idx}"><small>(${idx + 1})</small> ${word}</button>`;
      });
      stemBox.innerHTML = html;

      stemBox.querySelectorAll(".cloze-blank-slot").forEach((btn) => {
        const idx = parseInt(btn.dataset.bidx, 10);
        btn.disabled = ctx.session.answered || state.locked[idx];
        btn.addEventListener("click", () => {
          if (ctx.session.answered || state.locked[idx]) return;
          ctx.playSfx("tap");
          if (state.filled[idx] !== null) state.filled[idx] = null;
          state.activeBlank = idx;
          draw();
        });
      });

      const used = new Set(state.filled.filter((v) => v !== null));
      bankWrap.innerHTML = "";
      state.bank.forEach((item, pos) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rune-tile" + (used.has(pos) ? " used" : "");
        btn.textContent = item.text;
        btn.disabled = used.has(pos) || ctx.session.answered;
        btn.addEventListener("click", () => {
          if (ctx.session.answered || used.has(pos)) return;
          ctx.playSfx("tap");
          let target = state.activeBlank;
          if (state.locked[target] || state.filled[target] !== null) target = nextEmptyIdx();
          if (state.locked[target]) return;
          state.filled[target] = pos;
          state.activeBlank = nextEmptyIdx();
          draw();
        });
        bankWrap.appendChild(btn);
      });

      const submitBtn = actions.querySelector("#v2-btn-submit");
      submitBtn.disabled = ctx.session.answered || state.filled.some((v) => v === null);
    }

    const actions = makeActionsBar(
      () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        state.filled = state.filled.map((v, i) => (state.locked[i] ? v : null));
        state.activeBlank = nextEmptyIdx();
        draw();
      },
      () => {
        if (ctx.session.answered || state.filled.some((v) => v === null)) return;
        const chosen = state.filled.map((pos) => state.bank[pos].text);
        const ok = chosen.every((w, i) => normalizeSentence(w) === normalizeSentence(q.blanks[i]));
        setDisabledAll(container, true);
        stemBox.querySelectorAll(".cloze-blank-slot").forEach((b, i) => {
          b.classList.add(normalizeSentence(chosen[i]) === normalizeSentence(q.blanks[i]) ? "ok" : "bad");
        });
        ctx.resolveTurn(q, ok, chosen.join(" / "));
      }
    );
    container.appendChild(actions);
    turnState.redraw = draw;
    draw();
  }

  /* ================= 3. Error Correction (Step 1 tap wrong word -> Step 2 pick fix) ================= */
  function renderErrorCorrection(q, container, ctx) {
    const state = { selectedIdx: null, lockedHint: false };
    turnState = { type: "error", state };

    const guide = document.createElement("div");
    guide.className = "tile-hint-note";
    guide.textContent = "Step 1: Tap the WRONG word in the sentence below.";
    container.appendChild(guide);

    const row = document.createElement("div");
    row.className = "err-sentence-row";
    container.appendChild(row);

    const fixWrap = document.createElement("div");
    fixWrap.className = "mcq-grid err-fix-grid";
    fixWrap.style.display = "none";
    container.appendChild(fixWrap);

    function draw() {
      row.innerHTML = "";
      q.error_segments.forEach((seg, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "err-token"
          + (state.selectedIdx === idx ? " selected" : "")
          + (state.lockedHint && idx === q.error_index ? " hint-target" : "");
        btn.textContent = seg;
        btn.disabled = ctx.session.answered || (state.lockedHint && idx !== q.error_index);
        btn.addEventListener("click", () => {
          if (ctx.session.answered) return;
          ctx.playSfx("tap");
          state.selectedIdx = idx;
          guide.textContent = `Step 2: Replace "${seg}" with the right word:`;
          draw();
        });
        row.appendChild(btn);
      });

      if (state.selectedIdx !== null) {
        fixWrap.style.display = "grid";
        fixWrap.innerHTML = "";
        ctx.shuffle(q.fix_choices).forEach((fix, i) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn";
          btn.dataset.choice = fix;
          btn.innerHTML = `<span class="choice-key">${["A", "B", "C", "D"][i]}</span><span>${ctx.escapeHtml(fix)}</span>`;
          btn.disabled = ctx.session.answered;
          btn.addEventListener("click", () => {
            if (ctx.session.answered) return;
            const ok = state.selectedIdx === q.error_index && fix === q.answer;
            row.querySelectorAll(".err-token").forEach((t, ti) => {
              t.disabled = true;
              if (ti === q.error_index) t.classList.add("bad-actual");
            });
            fixWrap.querySelectorAll(".choice-btn").forEach((b) => {
              b.disabled = true;
              if (b.dataset.choice === q.answer) b.classList.add("correct");
              else if (b === btn && !ok) b.classList.add("wrong");
            });
            ctx.resolveTurn(q, ok, `${q.error_segments[state.selectedIdx]} → ${fix}`);
          });
          fixWrap.appendChild(btn);
        });
      }
    }

    turnState.redraw = draw;
    turnState.guide = guide;
    draw();
  }

  /* ================= 4. Sequencing (1 → 2 → 3 → 4) ================= */
  function renderSequenceOrder(q, container, ctx) {
    const items = ctx.shuffle(q.sequence_items.map((text, idx) => ({ correctIdx: idx, text })));
    const state = { order: [], lockedFirst: false, items };
    turnState = { type: "sequence", state };

    const note = document.createElement("div");
    note.className = "tile-hint-note";
    note.textContent = "Tap events in the order they happened (1st → last).";
    container.appendChild(note);

    const list = document.createElement("div");
    list.className = "seq-list";
    container.appendChild(list);

    function draw() {
      list.innerHTML = "";
      state.items.forEach((item, pos) => {
        const rank = state.order.indexOf(pos);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "seq-card" + (rank >= 0 ? " picked" : "");
        btn.disabled = ctx.session.answered || (state.lockedFirst && rank === 0);
        btn.innerHTML = `<span class="seq-num">${rank >= 0 ? rank + 1 : "?"}</span><span class="seq-text">${ctx.escapeHtml(item.text)}</span>`;
        btn.addEventListener("click", () => {
          if (ctx.session.answered) return;
          ctx.playSfx("tap");
          if (rank >= 0) {
            if (state.lockedFirst && rank === 0) return;
            state.order.splice(rank, 1);
          } else {
            state.order.push(pos);
          }
          draw();
        });
        list.appendChild(btn);
      });
      actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || state.order.length !== state.items.length;
    }

    const actions = makeActionsBar(
      () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        state.order = state.lockedFirst ? [state.order[0]] : [];
        draw();
      },
      () => {
        if (ctx.session.answered || state.order.length !== state.items.length) return;
        const ok = state.order.every((pos, i) => state.items[pos].correctIdx === i);
        list.querySelectorAll(".seq-card").forEach((c, pos) => {
          c.disabled = true;
          const rank = state.order.indexOf(pos);
          c.classList.add(state.items[pos].correctIdx === rank ? "ok" : "bad");
        });
        actions.querySelector("#v2-btn-clear").disabled = true;
        actions.querySelector("#v2-btn-submit").disabled = true;
        const built = state.order.map((pos, i) => `${i + 1}. ${state.items[pos].text}`).join(" → ");
        ctx.resolveTurn(q, ok, built);
      }
    );
    container.appendChild(actions);
    turnState.redraw = draw;
    draw();
  }

  /* ================= 5. Hybrid Sentence Writing & Complete Sentence Answers ================= */
  function renderGuidedWrite(q, container, ctx) {
    const state = {
      mode: "tiles", // "tiles" | "type"
      tiles: ctx.shuffle(q.tiles.map((text, id) => ({ id, text }))),
      selected: [],
      typed: ""
    };
    turnState = { type: "write", state };

    const toggleBar = document.createElement("div");
    toggleBar.className = "hybrid-mode-bar";
    toggleBar.innerHTML = `
      <button type="button" class="hybrid-tab active" data-m="tiles">🧩 Tile Builder</button>
      <button type="button" class="hybrid-tab" data-m="type">⌨️ Type it myself (+20% CRIT!)</button>
    `;
    container.appendChild(toggleBar);

    const body = document.createElement("div");
    container.appendChild(body);

    const actions = makeActionsBar(
      () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        state.selected = [];
        state.typed = "";
        draw();
      },
      () => {
        if (ctx.session.answered) return;
        if (state.mode === "type") {
          const ok = checkAcceptedSentence(state.typed, q.accepted_answers, q.answer);
          ctx.session.typedBonusCrit = ok;
          setDisabledAll(container, true);
          ctx.resolveTurn(q, ok, state.typed.trim());
        } else {
          const built = state.selected.map((i) => state.tiles[i].text).join(" ");
          const ok = checkAcceptedSentence(built, q.accepted_answers, q.answer);
          ctx.session.typedBonusCrit = false;
          setDisabledAll(container, true);
          ctx.resolveTurn(q, ok, built);
        }
      }
    );
    container.appendChild(actions);

    function draw() {
      toggleBar.querySelectorAll(".hybrid-tab").forEach((b) => {
        b.classList.toggle("active", b.dataset.m === state.mode);
        b.disabled = ctx.session.answered;
      });
      body.innerHTML = "";

      if (state.mode === "type") {
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "type-answer-input";
        inp.placeholder = "Write a complete English sentence...";
        inp.value = state.typed;
        inp.autocapitalize = "sentences";
        inp.autocomplete = "off";
        inp.disabled = ctx.session.answered;
        inp.addEventListener("input", () => {
          state.typed = inp.value;
          actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || !state.typed.trim();
        });
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && state.typed.trim() && !ctx.session.answered) {
            actions.querySelector("#v2-btn-submit").click();
          }
        });
        body.appendChild(inp);
        actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || !state.typed.trim();
        return;
      }

      const zone = document.createElement("div");
      zone.className = "tile-answer-zone";
      if (state.selected.length === 0) {
        zone.innerHTML = `<span class="tile-placeholder">Tap word tiles below to build a complete sentence...</span>`;
      } else {
        state.selected.forEach((pos, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "rune-tile placed";
          btn.textContent = state.tiles[pos].text;
          btn.disabled = ctx.session.answered;
          btn.addEventListener("click", () => {
            if (ctx.session.answered) return;
            ctx.playSfx("tap");
            state.selected.splice(idx, 1);
            draw();
          });
          zone.appendChild(btn);
        });
      }
      body.appendChild(zone);

      const bank = document.createElement("div");
      bank.className = "tile-bank";
      state.tiles.forEach((t, pos) => {
        const used = state.selected.includes(pos);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rune-tile" + (used ? " used" : "");
        btn.textContent = t.text;
        btn.disabled = used || ctx.session.answered;
        btn.addEventListener("click", () => {
          if (ctx.session.answered || used) return;
          ctx.playSfx("tap");
          state.selected.push(pos);
          draw();
        });
        bank.appendChild(btn);
      });
      body.appendChild(bank);
      actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || state.selected.length === 0;
    }

    toggleBar.querySelectorAll(".hybrid-tab").forEach((b) => {
      b.addEventListener("click", () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        state.mode = b.dataset.m;
        draw();
      });
    });

    turnState.redraw = draw;
    draw();
  }

  /* ================= 6. Matching Pairs (2-column colour-coded links) ================= */
  function renderMatchPairs(q, container, ctx) {
    const rights = ctx.shuffle(q.pairs.map((p, idx) => ({ correctIdx: idx, text: p.right })));
    const state = {
      activeLeft: null,
      links: {}, // leftIdx -> rightPos
      locked: {}, // leftIdx -> true
      rights
    };
    turnState = { type: "match", state };

    const grid = document.createElement("div");
    grid.className = "match-grid";
    container.appendChild(grid);

    const colors = ["pcol-0", "pcol-1", "pcol-2", "pcol-3"];

    function draw() {
      const rightToLeft = {};
      Object.entries(state.links).forEach(([li, rp]) => { rightToLeft[rp] = parseInt(li, 10); });

      grid.innerHTML = "";
      const leftCol = document.createElement("div");
      leftCol.className = "match-col";
      q.pairs.forEach((p, li) => {
        const linked = state.links[li] !== undefined;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "match-card"
          + (state.activeLeft === li ? " active" : "")
          + (linked ? ` linked ${colors[li % 4]}` : "");
        btn.disabled = ctx.session.answered || !!state.locked[li];
        btn.innerHTML = `<span class="pair-badge">${li + 1}</span><span>${ctx.escapeHtml(p.left)}</span>`;
        btn.addEventListener("click", () => {
          if (ctx.session.answered || state.locked[li]) return;
          ctx.playSfx("tap");
          if (linked) { delete state.links[li]; state.activeLeft = li; }
          else state.activeLeft = li;
          draw();
        });
        leftCol.appendChild(btn);
      });

      const rightCol = document.createElement("div");
      rightCol.className = "match-col";
      state.rights.forEach((r, rp) => {
        const linkedLi = rightToLeft[rp];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "match-card" + (linkedLi !== undefined ? ` linked ${colors[linkedLi % 4]}` : "");
        btn.disabled = ctx.session.answered || (linkedLi !== undefined && !!state.locked[linkedLi]);
        btn.innerHTML = `${linkedLi !== undefined ? `<span class="pair-badge">${linkedLi + 1}</span>` : `<span class="pair-badge muted">?</span>`}<span>${ctx.escapeHtml(r.text)}</span>`;
        btn.addEventListener("click", () => {
          if (ctx.session.answered) return;
          ctx.playSfx("tap");
          if (state.activeLeft !== null) {
            // Remove any previous link pointing to this right card
            if (linkedLi !== undefined && !state.locked[linkedLi]) delete state.links[linkedLi];
            state.links[state.activeLeft] = rp;
            // Advance activeLeft to next unlinked left item
            const nextL = q.pairs.findIndex((_, idx) => state.links[idx] === undefined);
            state.activeLeft = nextL >= 0 ? nextL : null;
            draw();
          } else if (linkedLi !== undefined && !state.locked[linkedLi]) {
            delete state.links[linkedLi];
            state.activeLeft = linkedLi;
            draw();
          } else {
            const firstOpen = q.pairs.findIndex((_, idx) => state.links[idx] === undefined);
            if (firstOpen >= 0) {
              state.links[firstOpen] = rp;
              const nextL = q.pairs.findIndex((_, idx) => state.links[idx] === undefined);
              state.activeLeft = nextL >= 0 ? nextL : null;
              draw();
            }
          }
        });
        rightCol.appendChild(btn);
      });

      grid.appendChild(leftCol);
      grid.appendChild(rightCol);
      actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || Object.keys(state.links).length !== q.pairs.length;
    }

    const actions = makeActionsBar(
      () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        const nextLinks = {};
        Object.keys(state.locked).forEach((li) => { nextLinks[li] = state.links[li]; });
        state.links = nextLinks;
        state.activeLeft = q.pairs.findIndex((_, i) => state.links[i] === undefined);
        draw();
      },
      () => {
        if (ctx.session.answered || Object.keys(state.links).length !== q.pairs.length) return;
        const ok = q.pairs.every((_, li) => state.rights[state.links[li]].correctIdx === li);
        setDisabledAll(container, true);
        grid.querySelectorAll(".match-col:first-child .match-card").forEach((b, li) => {
          b.classList.add(state.rights[state.links[li]].correctIdx === li ? "ok" : "bad");
        });
        ctx.resolveTurn(q, ok, ok ? "All pairs matched!" : "Some pairs did not match.");
      }
    );
    container.appendChild(actions);
    turnState.redraw = draw;
    state.activeLeft = 0;
    draw();
  }

  /* ================= 7. Form Filling (Notice/Poster Card + Structured Table) ================= */
  function renderFormFill(q, container, ctx) {
    const n = q.form_fields.length;
    const state = {
      filled: Array(n).fill(null),
      locked: Array(n).fill(false),
      activeIdx: 0,
      bank: ctx.shuffle(q.word_bank.map((text, id) => ({ id, text })))
    };
    turnState = { type: "form", state };

    const card = document.createElement("div");
    card.className = "form-card-box";
    card.innerHTML = `
      <div class="form-card-title">📋 ${ctx.escapeHtml(q.form_card.title)}</div>
      ${q.form_card.lines.map((ln) => `<div class="form-card-line">${ctx.escapeHtml(ln)}</div>`).join("")}
    `;
    container.appendChild(card);

    const rows = document.createElement("div");
    rows.className = "form-rows";
    container.appendChild(rows);

    const bankWrap = document.createElement("div");
    bankWrap.className = "tile-bank v2-word-bank";
    container.appendChild(bankWrap);

    function nextEmpty() {
      const i = state.filled.findIndex((v) => v === null);
      return i === -1 ? Math.min(n - 1, state.activeIdx) : i;
    }

    function draw() {
      rows.innerHTML = "";
      q.form_fields.forEach((f, idx) => {
        const bIdx = state.filled[idx];
        const row = document.createElement("div");
        row.className = "form-field-row";
        row.innerHTML = `<span class="form-lbl">${ctx.escapeHtml(f.label)}</span>`;
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "cloze-blank-slot form-slot"
          + (state.activeIdx === idx && !ctx.session.answered ? " active" : "")
          + (bIdx !== null ? " filled" : "")
          + (state.locked[idx] ? " locked" : "");
        slot.textContent = bIdx !== null ? state.bank[bIdx].text : "Tap to fill...";
        slot.disabled = ctx.session.answered || state.locked[idx];
        slot.addEventListener("click", () => {
          if (ctx.session.answered || state.locked[idx]) return;
          ctx.playSfx("tap");
          if (state.filled[idx] !== null) state.filled[idx] = null;
          state.activeIdx = idx;
          draw();
        });
        row.appendChild(slot);
        rows.appendChild(row);
      });

      const used = new Set(state.filled.filter((v) => v !== null));
      bankWrap.innerHTML = "";
      state.bank.forEach((item, pos) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rune-tile" + (used.has(pos) ? " used" : "");
        btn.textContent = item.text;
        btn.disabled = used.has(pos) || ctx.session.answered;
        btn.addEventListener("click", () => {
          if (ctx.session.answered || used.has(pos)) return;
          ctx.playSfx("tap");
          let target = state.activeIdx;
          if (state.locked[target] || state.filled[target] !== null) target = nextEmpty();
          if (state.locked[target]) return;
          state.filled[target] = pos;
          state.activeIdx = nextEmpty();
          draw();
        });
        bankWrap.appendChild(btn);
      });

      actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || state.filled.some((v) => v === null);
    }

    const actions = makeActionsBar(
      () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        state.filled = state.filled.map((v, i) => (state.locked[i] ? v : null));
        state.activeIdx = nextEmpty();
        draw();
      },
      () => {
        if (ctx.session.answered || state.filled.some((v) => v === null)) return;
        const chosen = state.filled.map((pos) => state.bank[pos].text);
        const ok = chosen.every((val, i) => normalizeSentence(val) === normalizeSentence(q.form_fields[i].answer));
        setDisabledAll(container, true);
        rows.querySelectorAll(".form-slot").forEach((s, i) => {
          s.classList.add(normalizeSentence(chosen[i]) === normalizeSentence(q.form_fields[i].answer) ? "ok" : "bad");
        });
        ctx.resolveTurn(q, ok, chosen.join(" / "));
      }
    );
    container.appendChild(actions);
    turnState.redraw = draw;
    draw();
  }

  /* ================= 8. SVG Labelling (White Diagram Card + Pin Slots) ================= */
  function renderSvgLabelling(q, container, ctx) {
    const n = q.label_pins.length;
    const state = {
      filled: Array(n).fill(null),
      locked: Array(n).fill(false),
      activeIdx: 0,
      bank: ctx.shuffle(q.word_bank.map((text, id) => ({ id, text })))
    };
    turnState = { type: "label", state };

    const svgWrap = document.createElement("div");
    svgWrap.className = "svg-diagram-card";
    svgWrap.innerHTML = q.svg_diagram;
    container.appendChild(svgWrap);

    if (Array.isArray(q.label_clues) && q.label_clues.length > 0) {
      const clues = document.createElement("div");
      clues.className = "label-clues-box";
      clues.innerHTML = q.label_clues.map((c) => `<div>• ${ctx.escapeHtml(c)}</div>`).join("");
      container.appendChild(clues);
    }

    const pinsGrid = document.createElement("div");
    pinsGrid.className = "form-rows";
    container.appendChild(pinsGrid);

    const bankWrap = document.createElement("div");
    bankWrap.className = "tile-bank v2-word-bank";
    container.appendChild(bankWrap);

    function nextEmpty() {
      const i = state.filled.findIndex((v) => v === null);
      return i === -1 ? Math.min(n - 1, state.activeIdx) : i;
    }

    function draw() {
      pinsGrid.innerHTML = "";
      q.label_pins.forEach((p, idx) => {
        const bIdx = state.filled[idx];
        const row = document.createElement("div");
        row.className = "form-field-row";
        row.innerHTML = `<span class="pin-badge">Pin ${ctx.escapeHtml(p.pin)}</span>`;
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "cloze-blank-slot form-slot"
          + (state.activeIdx === idx && !ctx.session.answered ? " active" : "")
          + (bIdx !== null ? " filled" : "")
          + (state.locked[idx] ? " locked" : "");
        slot.textContent = bIdx !== null ? state.bank[bIdx].text : "Choose label...";
        slot.disabled = ctx.session.answered || state.locked[idx];
        slot.addEventListener("click", () => {
          if (ctx.session.answered || state.locked[idx]) return;
          ctx.playSfx("tap");
          if (state.filled[idx] !== null) state.filled[idx] = null;
          state.activeIdx = idx;
          draw();
        });
        row.appendChild(slot);
        pinsGrid.appendChild(row);
      });

      const used = new Set(state.filled.filter((v) => v !== null));
      bankWrap.innerHTML = "";
      state.bank.forEach((item, pos) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rune-tile" + (used.has(pos) ? " used" : "");
        btn.textContent = item.text;
        btn.disabled = used.has(pos) || ctx.session.answered;
        btn.addEventListener("click", () => {
          if (ctx.session.answered || used.has(pos)) return;
          ctx.playSfx("tap");
          let target = state.activeIdx;
          if (state.locked[target] || state.filled[target] !== null) target = nextEmpty();
          if (state.locked[target]) return;
          state.filled[target] = pos;
          state.activeIdx = nextEmpty();
          draw();
        });
        bankWrap.appendChild(btn);
      });

      actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || state.filled.some((v) => v === null);
    }

    const actions = makeActionsBar(
      () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        state.filled = state.filled.map((v, i) => (state.locked[i] ? v : null));
        state.activeIdx = nextEmpty();
        draw();
      },
      () => {
        if (ctx.session.answered || state.filled.some((v) => v === null)) return;
        const chosen = state.filled.map((pos) => state.bank[pos].text);
        const ok = chosen.every((val, i) => normalizeSentence(val) === normalizeSentence(q.label_pins[i].answer));
        setDisabledAll(container, true);
        pinsGrid.querySelectorAll(".form-slot").forEach((s, i) => {
          s.classList.add(normalizeSentence(chosen[i]) === normalizeSentence(q.label_pins[i].answer) ? "ok" : "bad");
        });
        ctx.resolveTurn(q, ok, chosen.join(" / "));
      }
    );
    container.appendChild(actions);
    turnState.redraw = draw;
    draw();
  }

  /* ================= 9. Punctuation Editor ================= */
  function renderPunctuation(q, container, ctx) {
    const n = q.punctuation_slots.length;
    const state = {
      picked: Array(n).fill(null),
      locked: Array(n).fill(false),
      activeIdx: 0
    };
    turnState = { type: "punct", state };

    const sentenceBox = document.createElement("div");
    sentenceBox.className = "v2-cloze-box punct-box";
    container.appendChild(sentenceBox);

    const paletteWrap = document.createElement("div");
    paletteWrap.className = "punct-palette";
    container.appendChild(paletteWrap);

    function nextEmpty() {
      const i = state.picked.findIndex((v) => v === null);
      return i === -1 ? Math.min(n - 1, state.activeIdx) : i;
    }

    function draw() {
      sentenceBox.innerHTML = "";
      let sIdx = 0;
      q.punctuation_tokens.forEach((tok) => {
        if (tok === "___") {
          const curIdx = sIdx++;
          const val = state.picked[curIdx];
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "punct-slot"
            + (state.activeIdx === curIdx && !ctx.session.answered ? " active" : "")
            + (val !== null ? " filled" : "")
            + (state.locked[curIdx] ? " locked" : "");
          btn.textContent = val !== null ? val : "?";
          btn.disabled = ctx.session.answered || state.locked[curIdx];
          btn.addEventListener("click", () => {
            if (ctx.session.answered || state.locked[curIdx]) return;
            ctx.playSfx("tap");
            state.activeIdx = curIdx;
            draw();
          });
          sentenceBox.appendChild(btn);
        } else {
          const span = document.createElement("span");
          span.className = "punct-word";
          span.textContent = tok + " ";
          sentenceBox.appendChild(span);
        }
      });

      const slotDef = q.punctuation_slots[state.activeIdx];
      paletteWrap.innerHTML = `<div class="tile-hint-note" style="margin:0 0 6px;">Pick mark for slot #${state.activeIdx + 1}:</div><div class="punct-opts"></div>`;
      const optsDiv = paletteWrap.querySelector(".punct-opts");
      if (slotDef) {
        slotDef.options.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "rune-tile punct-opt-btn" + (state.picked[state.activeIdx] === opt ? " placed" : "");
          btn.textContent = opt;
          btn.disabled = ctx.session.answered || state.locked[state.activeIdx];
          btn.addEventListener("click", () => {
            if (ctx.session.answered || state.locked[state.activeIdx]) return;
            ctx.playSfx("tap");
            state.picked[state.activeIdx] = opt;
            state.activeIdx = nextEmpty();
            draw();
          });
          optsDiv.appendChild(btn);
        });
      }

      actions.querySelector("#v2-btn-submit").disabled = ctx.session.answered || state.picked.some((v) => v === null);
    }

    const actions = makeActionsBar(
      () => {
        if (ctx.session.answered) return;
        ctx.playSfx("tap");
        state.picked = state.picked.map((v, i) => (state.locked[i] ? v : null));
        state.activeIdx = nextEmpty();
        draw();
      },
      () => {
        if (ctx.session.answered || state.picked.some((v) => v === null)) return;
        const ok = state.picked.every((val, i) => val === q.punctuation_slots[i].answer);
        setDisabledAll(container, true);
        sentenceBox.querySelectorAll(".punct-slot").forEach((s, i) => {
          s.classList.add(state.picked[i] === q.punctuation_slots[i].answer ? "ok" : "bad");
        });
        ctx.resolveTurn(q, ok, state.picked.join(" "));
      }
    );
    container.appendChild(actions);
    turnState.redraw = draw;
    draw();
  }

  /* ================= 10. True / False ================= */
  function renderTrueFalse(q, container, ctx) {
    const stmt = document.createElement("div");
    stmt.className = "tf-statement-box";
    stmt.textContent = q.statement;
    container.appendChild(stmt);

    const grid = document.createElement("div");
    grid.className = "tf-grid";
    ["True", "False"].forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tf-btn ${val.toLowerCase()}`;
      btn.dataset.val = val;
      btn.innerHTML = val === "True" ? "✅ TRUE" : "❌ FALSE";
      btn.addEventListener("click", () => {
        if (ctx.session.answered) return;
        const ok = val === q.answer;
        grid.querySelectorAll(".tf-btn").forEach((b) => {
          b.disabled = true;
          if (b.dataset.val === q.answer) b.classList.add("correct");
          else if (b === btn && !ok) b.classList.add("wrong");
        });
        ctx.resolveTurn(q, ok, val);
      });
      grid.appendChild(btn);
    });
    container.appendChild(grid);
  }

  /* ================= 11. Word & POS Lab (pos_tag_pick) ================= */
  function renderPosTagPick(q, container, ctx) {
    const card = document.createElement("div");
    card.className = "pos-sentence-card";
    if (q.pos_clue) {
      const pill = document.createElement("div");
      pill.className = "pos-clue-pill";
      pill.textContent = q.pos_clue;
      card.appendChild(pill);
    }
    const textEl = document.createElement("div");
    textEl.className = "pos-sentence-text";
    const escaped = ctx.escapeHtml(q.sentence_context || "");
    textEl.innerHTML = escaped.replace(/\[([^\]]+)\]/g, '<mark class="pos-highlight">$1</mark>');
    card.appendChild(textEl);
    container.appendChild(card);

    renderReadingMcq(q, container, ctx);
  }

  /* ================= Unified Entry Points ================= */
  function render(q, container, ctx) {
    turnState = null;
    if (ctx.session) ctx.session.typedBonusCrit = false;
    switch (q.mechanic) {
      case "reading_mcq": return renderReadingMcq(q, container, ctx);
      case "cloze_bank_fill": return renderClozeBank(q, container, ctx);
      case "error_correction_tap": return renderErrorCorrection(q, container, ctx);
      case "sequence_order": return renderSequenceOrder(q, container, ctx);
      case "guided_sentence_write": return renderGuidedWrite(q, container, ctx);
      case "match_pairs": return renderMatchPairs(q, container, ctx);
      case "form_fill_extract": return renderFormFill(q, container, ctx);
      case "svg_labelling": return renderSvgLabelling(q, container, ctx);
      case "punctuation_editor": return renderPunctuation(q, container, ctx);
      case "true_false_check": return renderTrueFalse(q, container, ctx);
      case "pos_tag_pick": return renderPosTagPick(q, container, ctx);
      default: return renderReadingMcq(q, container, ctx);
    }
  }

  function applyHint(q, container, ctx, _kind) {
    if ((q.mechanic === "reading_mcq" || q.mechanic === "pos_tag_pick") && Array.isArray(q.hint_eliminates)) {
      container.querySelectorAll(".choice-btn").forEach((btn) => {
        if (q.hint_eliminates.includes(btn.dataset.choice)) {
          btn.classList.add("eliminated");
          btn.disabled = true;
        }
      });
      ctx.showToast("🔮 Eliminated 2 wrong choices!");
      return true;
    }
    if (!turnState) {
      if (q.mechanic === "true_false_check") {
        const paper = document.getElementById("passage-paper");
        const wrap = document.getElementById("passage-drawer-wrap");
        if (wrap && wrap.style.display !== "none" && paper) paper.classList.add("open");
        ctx.showToast(q.evidence_quote ? `🔍 Clue: "${q.evidence_quote.slice(0, 56)}..."` : "🔍 Re-read the passage carefully!");
        return true;
      }
      return false;
    }
    const { type, state } = turnState;
    if (type === "cloze" || type === "form" || type === "label") {
      const targetList = type === "cloze" ? q.blanks : type === "form" ? q.form_fields.map((f) => f.answer) : q.label_pins.map((p) => p.answer);
      const openIdx = state.locked.findIndex((l) => !l);
      if (openIdx < 0) return false;
      const ansNorm = normalizeSentence(targetList[openIdx]);
      const bankPos = state.bank.findIndex((b) => normalizeSentence(b.text) === ansNorm);
      if (bankPos < 0) return false;
      // Clear if that bank word was placed elsewhere
      state.filled = state.filled.map((v, i) => (v === bankPos && i !== openIdx ? null : v));
      state.filled[openIdx] = bankPos;
      state.locked[openIdx] = true;
      const nxt = state.filled.findIndex((v) => v === null);
      state.activeBlank = nxt >= 0 ? nxt : openIdx;
      state.activeIdx = nxt >= 0 ? nxt : openIdx;
      turnState.redraw();
      ctx.showToast(`🔮 Filled & locked slot #${openIdx + 1}!`);
      return true;
    }
    if (type === "error") {
      state.selectedIdx = q.error_index;
      state.lockedHint = true;
      if (turnState.guide) turnState.guide.textContent = `🔮 Mistake found! Pick the right fix for "${q.error_segments[q.error_index]}":`;
      turnState.redraw();
      ctx.showToast(`🔮 Highlighted the wrong word: "${q.error_segments[q.error_index]}"!`);
      return true;
    }
    if (type === "sequence") {
      const firstPos = state.items.findIndex((it) => it.correctIdx === 0);
      if (firstPos < 0) return false;
      state.order = state.order.filter((p) => p !== firstPos);
      state.order.unshift(firstPos);
      state.lockedFirst = true;
      turnState.redraw();
      ctx.showToast("🔮 Locked Event #1 in order!");
      return true;
    }
    if (type === "write") {
      if (state.mode === "type") {
        const words = q.answer.split(" ");
        ctx.showToast(`🔮 Starts with: "${words.slice(0, 2).join(" ")} ..."`);
        return true;
      }
      if (state.selected.length === 0) {
        const firstPos = state.tiles.findIndex((t) => q.answer.startsWith(t.text));
        if (firstPos >= 0) {
          state.selected.push(firstPos);
          turnState.redraw();
          ctx.showToast("🔮 Placed the first tile for you!");
          return true;
        }
      }
      return false;
    }
    if (type === "match") {
      const openLeft = q.pairs.findIndex((_, i) => !state.locked[i]);
      if (openLeft < 0) return false;
      const rightPos = state.rights.findIndex((r) => r.correctIdx === openLeft);
      if (rightPos < 0) return false;
      Object.keys(state.links).forEach((li) => { if (state.links[li] === rightPos) delete state.links[li]; });
      state.links[openLeft] = rightPos;
      state.locked[openLeft] = true;
      const nextL = q.pairs.findIndex((_, i) => state.links[i] === undefined);
      state.activeLeft = nextL >= 0 ? nextL : null;
      turnState.redraw();
      ctx.showToast(`🔮 Matched pair #${openLeft + 1}!`);
      return true;
    }
    if (type === "punct") {
      const openIdx = state.locked.findIndex((l) => !l);
      if (openIdx < 0) return false;
      state.picked[openIdx] = q.punctuation_slots[openIdx].answer;
      state.locked[openIdx] = true;
      const nxt = state.picked.findIndex((v) => v === null);
      state.activeIdx = nxt >= 0 ? nxt : openIdx;
      turnState.redraw();
      ctx.showToast(`🔮 Placed mark for slot #${openIdx + 1}!`);
      return true;
    }
    return false;
  }

  window.AEQMechanicsV2 = {
    CURRICULUM_CATEGORIES,
    MODE_META,
    isV2Mechanic,
    getModeMeta,
    canUsePrism,
    normalizeSentence,
    checkAcceptedSentence,
    render,
    applyHint
  };
})();
