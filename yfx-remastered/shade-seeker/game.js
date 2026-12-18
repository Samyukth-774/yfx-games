/* ==========================================================================
   SHADE SEEKER (YFX Remastered): screens, board, HUD, dialogs and effects.
   The rules live in data.js (window.ShadeSeeker); this file draws them.
   ========================================================================== */

(function () {
  'use strict';

  const S = window.ShadeSeeker;
  const { ROWS, COLS, ROW_LABELS, CHARACTERS, DIFFICULTIES } = S;
  const engine = S.createEngine();
  const st = engine.state;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const charOf = S.getCharacter;
  const isSolo = () => st.mode === 'solo' || st.mode === 'challenge';
  const radioVal = (name) => $(`input[name="${name}"]:checked`).value;
  const setRadio = (name, value) => {
    const el = $(`input[name="${name}"][value="${value}"]`);
    if (el) el.checked = true;
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Keep in sync with the "board on its side" media query at the end of style.css
  const TRANSPOSED = matchMedia('(max-width: 640px) and (orientation: portrait)');
  const OUTCOME_COLOR = { miss: '#9aa0b4', close: '#a78bfa', exact: '#ffd166' };

  /* ------------------------------------------------------------------------
     Storage (new keys; the original's saves are left alone)
     ------------------------------------------------------------------------ */

  const KEY = { profile: 'shadeseeker_profile', board: 'shadeseeker_leaderboard', muted: 'shadeseeker_muted' };

  function load(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v == null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      /* storage blocked: play on without saving */
    }
  }

  const profile = Object.assign(
    { characterId: CHARACTERS[0].id, name: CHARACTERS[0].name, difficulty: 'classic', rounds: 5 },
    load(KEY.profile, {})
  );
  profile.characterId = charOf(profile.characterId).id;
  if (!DIFFICULTIES[profile.difficulty]) profile.difficulty = 'classic';
  if (![5, 8, 10].includes(profile.rounds)) profile.rounds = 5;
  if (typeof profile.name !== 'string' || !profile.name.trim()) profile.name = charOf(profile.characterId).name;

  function loadBoard() {
    const v = load(KEY.board, null);
    return Array.isArray(v) && v.length ? v : S.DEFAULT_LEADERBOARD.slice();
  }

  function addToBoard(entry) {
    const list = S.rankLeaderboard(loadBoard().concat(entry));
    save(KEY.board, list);
    return list;
  }

  /* ------------------------------------------------------------------------
     Small helpers: sound, toasts, confetti, number ticker
     ------------------------------------------------------------------------ */

  let muted = load(KEY.muted, false) === true;
  let actx = null;

  function tone(freq, dur, type = 'sine', vol = 0.05, delay = 0) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime + delay;
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(actx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    } catch (_) {
      /* no audio */
    }
  }

  const sfx = {
    tick: () => tone(1046, 0.05, 'triangle', 0.025),
    hint: () => {
      tone(784, 0.12);
      tone(1175, 0.16, 'sine', 0.04, 0.08);
    },
    miss: () => {
      tone(220, 0.2, 'triangle', 0.06);
      tone(165, 0.25, 'triangle', 0.05, 0.1);
    },
    close: () => {
      tone(523, 0.12, 'triangle');
      tone(659, 0.18, 'triangle', 0.05, 0.1);
    },
    exact: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.06, i * 0.08)),
    reveal: () => {
      tone(392, 0.15);
      tone(587, 0.22, 'sine', 0.05, 0.12);
    },
    end: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.05, i * 0.11))
  };

  function toast(msg, color) {
    const box = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    if (color) el.style.setProperty('--tc', color);
    box.appendChild(el);
    while (box.children.length > 3) box.firstElementChild.remove();
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  function announce(msg) {
    const sr = $('#sr');
    sr.textContent = '';
    requestAnimationFrame(() => (sr.textContent = msg));
  }

  function retrigger(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  const fx = { parts: [], raf: 0, ctx: null };

  function spawn(parts) {
    if (reduceMotion.matches) return;
    const cv = $('#fx');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    fx.ctx = fx.ctx || cv.getContext('2d');
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    fx.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fx.parts.push(...parts);
    if (!fx.raf) fx.raf = requestAnimationFrame(stepFx);
  }

  function particle(x, y, vx, vy) {
    return {
      x, y, vx, vy,
      size: 5 + Math.random() * 7,
      rot: Math.random() * 6.3,
      vr: (Math.random() - 0.5) * 0.3,
      color: `hsl(${Math.floor(Math.random() * 360)}, 95%, 62%)`,
      round: Math.random() < 0.35,
      life: 0
    };
  }

  // Colour burst from a tile (exact hit)
  function burstAt(el) {
    const b = el.getBoundingClientRect();
    const x = b.left + b.width / 2;
    const y = b.top + b.height / 2;
    spawn(
      Array.from({ length: 90 }, () => {
        const a = Math.random() * Math.PI * 2;
        const s = 3 + Math.random() * 9;
        return particle(x, y, Math.cos(a) * s, Math.sin(a) * s - 3);
      })
    );
  }

  // Confetti rain (end of a good match)
  function confetti() {
    spawn(
      Array.from({ length: 170 }, () =>
        particle(Math.random() * innerWidth, -20 - Math.random() * innerHeight * 0.5, (Math.random() - 0.5) * 4, 2 + Math.random() * 4)
      )
    );
  }

  function stepFx() {
    const ctx = fx.ctx;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    fx.parts = fx.parts.filter((p) => p.life < 240 && p.y < innerHeight + 40);
    for (const p of fx.parts) {
      p.life++;
      p.vy += 0.16;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (240 - p.life) / 40);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, 6.283);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      }
      ctx.restore();
    }
    fx.raf = fx.parts.length ? requestAnimationFrame(stepFx) : 0;
  }

  function tickTo(el, from, to) {
    if (from === to || reduceMotion.matches) {
      el.textContent = to;
      return;
    }
    retrigger(el, 'bump');
    const t0 = performance.now();
    const dur = 600 + Math.min(900, Math.abs(to - from) * 60);
    (function frame(now) {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(frame);
    })(t0);
  }

  function ava(id, size = '') {
    const ch = charOf(id);
    return `<span class="ava ${size}" style="--ac:${ch.accent}" aria-hidden="true">${ch.emoji}</span>`;
  }

  function setSwatch(el, tile) {
    el.classList.toggle('empty', !tile);
    el.style.setProperty('--tc', tile ? tile.hsl : 'transparent');
  }

  // Skip DOM rebuilds (and their entrance animations) when nothing changed
  const memo = {};
  function changed(key, sig) {
    if (memo[key] === sig) return false;
    memo[key] = sig;
    return true;
  }

  function go(phase) {
    document.body.dataset.phase = phase;
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------------
     Dialogs (native <dialog>: focus trap + Esc for free)
     ------------------------------------------------------------------------ */

  function openDialog(d) {
    if (!d.open) d.showModal();
  }

  $$('dialog').forEach((d) =>
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-close]')) d.close();
    })
  );

  function confirmBox(msg, okLabel) {
    const d = $('#dlgConfirm');
    $('#confirmMsg').textContent = msg;
    $('#confirmOk').textContent = okLabel;
    d.returnValue = '';
    openDialog(d);
    return new Promise((resolve) => d.addEventListener('close', () => resolve(d.returnValue === 'ok'), { once: true }));
  }

  /* ------------------------------------------------------------------------
     Welcome
     ------------------------------------------------------------------------ */

  // A fan of paint chips, each showing light / core / deep shades of a real board hue
  function buildHero() {
    $('#heroFan').innerHTML = [0, 4, 6, 9, 12, 16, 19]
      .map((col, i) => ({ col, i, a: (i - 3) * 14 }))
      .sort((x, y) => Math.abs(y.a) - Math.abs(x.a))
      .map(({ col, i, a }) => {
        const shades = [2, 7, 12]
          .map((r, k) => `<rect x="160" y="${72 + k * 62}" width="80" height="56" rx="7" fill="${S.getTileColor(r, col).hsl}"/>`)
          .join('');
        return (
          `<g class="chip" style="--a:${a}deg;--i:${Math.abs(i - 3)}">` +
          '<rect x="152" y="62" width="96" height="236" rx="13" fill="#15151d" stroke="rgba(255,255,255,.16)"/>' +
          shades +
          '<rect x="162" y="262" width="46" height="6" rx="3" fill="rgba(255,255,255,.55)"/>' +
          '<rect x="162" y="275" width="28" height="5" rx="2.5" fill="rgba(255,255,255,.25)"/></g>'
        );
      })
      .join('');
  }

  $('#btnPlay').addEventListener('click', openSetup);
  $('#btnWelcomeHow').addEventListener('click', () => openDialog($('#dlgHow')));
  $('#btnWelcomeBoard').addEventListener('click', openLeaderboard);
  $('#btnWelcomeCode').addEventListener('click', () => openFriends('code'));

  /* ------------------------------------------------------------------------
     Setup: solo seeker or pass & play roster, difficulty, rounds
     ------------------------------------------------------------------------ */

  let draftChar = profile.characterId;
  const partyDraft = [];

  function buildCharGrid() {
    $('#charGrid').insertAdjacentHTML(
      'beforeend',
      CHARACTERS.map(
        (ch) =>
          `<label class="char-card" style="--ac:${ch.accent}"><input type="radio" name="char" value="${ch.id}" />${ava(ch.id, 'lg')}` +
          `<span><strong>${esc(ch.name)}</strong><small>${esc(ch.title)}</small></span></label>`
      ).join('')
    );
  }

  function renderSoloPreview() {
    const ch = charOf(draftChar);
    $('#soloAva').innerHTML = ava(ch.id, 'lg');
    $('#soloQuote').textContent = `${ch.title} · ${ch.quote}`;
  }

  function renderRoster() {
    $('#partyCount').textContent = partyDraft.length;
    $('#btnAddPlayer').disabled = partyDraft.length >= 4;
    const options = (sel) =>
      CHARACTERS.map((c) => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${c.emoji} ${esc(c.name)}</option>`).join('');
    $('#roster').innerHTML = partyDraft
      .map(
        (p, i) =>
          `<li data-i="${i}">${ava(p.characterId, 'lg')}` +
          `<input type="text" class="roster-name" maxlength="24" value="${esc(p.name)}" placeholder="Friend ${i + 1}" aria-label="Player ${i + 1} name" autocomplete="off" />` +
          `<select class="roster-char" aria-label="Player ${i + 1} character">${options(p.characterId)}</select>` +
          `<button type="button" class="icon-btn roster-remove" aria-label="Remove player ${i + 1}"${partyDraft.length <= 2 ? ' disabled' : ''}><svg><use href="#i-close" /></svg></button></li>`
      )
      .join('');
  }

  function applySetupMode() {
    const party = radioVal('smode') === 'party';
    $('#soloPanel').hidden = party;
    $('#partyPanel').hidden = !party;
    // Cue-Giver rounds use the players' own hints, so difficulty doesn't apply
    $('#diffPanel').hidden = party && radioVal('ptype') === 'party-cuegiver';
  }

  function syncSetup() {
    draftChar = profile.characterId;
    setRadio('char', draftChar);
    setRadio('diff', profile.difficulty);
    setRadio('rounds', profile.rounds);
    $('#soloName').value = profile.name;
    renderSoloPreview();
    if (!partyDraft.length) {
      const other = CHARACTERS.find((c) => c.id !== profile.characterId);
      partyDraft.push({ characterId: profile.characterId, name: profile.name }, { characterId: other.id, name: other.name });
    }
    renderRoster();
    applySetupMode();
  }

  function openSetup() {
    syncSetup();
    go('setup');
  }

  function commitSolo() {
    profile.characterId = draftChar;
    profile.name = $('#soloName').value.trim() || charOf(draftChar).name;
    save(KEY.profile, profile);
  }

  const soloPlayer = () => ({ characterId: profile.characterId, name: profile.name });

  $('.screen-setup').addEventListener('change', (e) => {
    if (e.target.name === 'smode' || e.target.name === 'ptype') applySetupMode();
  });

  $('#charGrid').addEventListener('change', (e) => {
    draftChar = e.target.value;
    const ch = charOf(draftChar);
    const cur = $('#soloName').value.trim();
    // Keep a custom name; swap a preset one for the new character's name
    if (!cur || CHARACTERS.some((c) => c.name === cur)) $('#soloName').value = ch.name;
    renderSoloPreview();
    sfx.tick();
  });

  $('#btnDice').addEventListener('click', () => {
    $('#soloName').value = S.generateQuirkyName();
    sfx.tick();
  });

  $('#roster').addEventListener('input', (e) => {
    if (e.target.matches('.roster-name')) partyDraft[+e.target.closest('li').dataset.i].name = e.target.value;
  });

  $('#roster').addEventListener('change', (e) => {
    if (!e.target.matches('.roster-char')) return;
    const li = e.target.closest('li');
    const p = partyDraft[+li.dataset.i];
    const prev = charOf(p.characterId);
    const next = charOf(e.target.value);
    p.characterId = next.id;
    if (!p.name.trim() || p.name === prev.name) p.name = next.name;
    li.querySelector('.ava').outerHTML = ava(next.id, 'lg');
    li.querySelector('.roster-name').value = p.name;
  });

  $('#roster').addEventListener('click', (e) => {
    const btn = e.target.closest('.roster-remove');
    if (!btn || partyDraft.length <= 2) return;
    partyDraft.splice(+btn.closest('li').dataset.i, 1);
    renderRoster();
    $('#btnAddPlayer').focus();
  });

  $('#btnAddPlayer').addEventListener('click', () => {
    if (partyDraft.length >= 4) return;
    const ch = CHARACTERS.find((c) => !partyDraft.some((p) => p.characterId === c.id));
    partyDraft.push({ characterId: ch.id, name: ch.name });
    renderRoster();
    $('#roster li:last-child .roster-name').focus();
  });

  $('#btnSetupBack').addEventListener('click', () => go('welcome'));
  $('#btnSetupCode').addEventListener('click', () => openFriends('code'));

  $('#btnStart').addEventListener('click', () => {
    profile.difficulty = radioVal('diff');
    profile.rounds = Number(radioVal('rounds'));
    let opts;
    if (radioVal('smode') === 'solo') {
      commitSolo();
      opts = { mode: 'solo', players: [soloPlayer()] };
    } else {
      save(KEY.profile, profile);
      opts = {
        mode: radioVal('ptype'),
        players: partyDraft.map((p, i) => ({ characterId: p.characterId, name: p.name.trim() || `Friend ${i + 1}` }))
      };
    }
    startMatch({ ...opts, difficulty: profile.difficulty, rounds: profile.rounds });
  });

  /* ------------------------------------------------------------------------
     The board
     ------------------------------------------------------------------------ */

  const board = $('#board');
  let cells = [];
  let hueLabels = [];
  let shadeLabels = [];
  let rov = 0; // the one cell with tabindex=0 (roving focus)
  let loupeTimer = 0;
  let introTimer = 0;
  let lastPointer = 'mouse';
  const cellAt = (r, c) => cells[r * COLS + c];

  function buildBoard() {
    let html = '';
    for (let r = 0; r < ROWS; r++) {
      html += '<div class="brow" role="row">';
      for (let c = 0; c < COLS; c++) {
        const t = st.boardMatrix[r][c];
        html +=
          `<div class="cell" role="gridcell" tabindex="-1" aria-selected="false" data-r="${r}" data-c="${c}" ` +
          `style="--tc:${t.hsl};--d:${(r + c) * 14}ms" aria-label="${t.coord}, ${t.familyName}, shade ${r + 1} of 15"></div>`;
      }
      html += '</div>';
    }
    board.insertAdjacentHTML('afterbegin', html);
    cells = $$('.cell', board);
    cells[0].tabIndex = 0;
    $('#labelsHue').innerHTML = Array.from({ length: COLS }, (_, c) => `<span>${c + 1}</span>`).join('');
    $('#labelsShade').innerHTML = ROW_LABELS.map((l) => `<span>${l}</span>`).join('');
    hueLabels = $$('#labelsHue span');
    shadeLabels = $$('#labelsShade span');
  }

  // Put an overlay on tile(s); CSS swaps rows/cols when the board is turned on its side
  function place(el, r, c, rs = 1, cs = 1) {
    el.style.setProperty('--r1', r + 1);
    el.style.setProperty('--c1', c + 1);
    el.style.setProperty('--rs', rs);
    el.style.setProperty('--cs', cs);
  }

  function setRoving(i) {
    cells[rov].tabIndex = -1;
    rov = i;
    cells[i].tabIndex = 0;
  }

  function showLoupe(r, c) {
    clearTimeout(loupeTimer);
    const t = st.boardMatrix[r][c];
    const L = $('#loupe');
    place(L, r, c);
    L.style.setProperty('--tc', t.hsl);
    $('#loupeCoord').textContent = t.coord;
    $('#loupeName').textContent = `${t.familyName} · shade ${r + 1}/15`;
    const T = TRANSPOSED.matches;
    const vr = T ? c : r;
    const vc = T ? r : c;
    const ncols = T ? ROWS : COLS;
    L.dataset.v = vr < 2 ? 'below' : 'above';
    L.dataset.h = vc < 3 ? 'start' : vc > ncols - 4 ? 'end' : 'mid';
    L.classList.add('on');
    hueLabels.forEach((s, i) => s.classList.toggle('on', i === c));
    shadeLabels.forEach((s, i) => s.classList.toggle('on', i === r));
  }

  function hideLoupe() {
    $('#loupe').classList.remove('on');
    hueLabels.forEach((s) => s.classList.remove('on'));
    shadeLabels.forEach((s) => s.classList.remove('on'));
  }

  board.addEventListener('pointerdown', (e) => (lastPointer = e.pointerType));

  board.addEventListener('click', (e) => {
    const el = e.target.closest('.cell');
    if (!el) return;
    const r = +el.dataset.r;
    const c = +el.dataset.c;
    pickTile(r, c, false);
    if (lastPointer !== 'mouse') {
      // fingers cover the tile: show the readout for a moment
      showLoupe(r, c);
      loupeTimer = setTimeout(hideLoupe, 1500);
    }
  });

  board.addEventListener('keydown', (e) => {
    const el = e.target.closest('.cell');
    if (!el) return;
    let r = +el.dataset.r;
    let c = +el.dataset.c;
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (step) {
      const [dr, dc] = TRANSPOSED.matches ? [step[1], step[0]] : step;
      r = Math.max(0, Math.min(ROWS - 1, r + dr));
      c = Math.max(0, Math.min(COLS - 1, c + dc));
    } else if (e.key === 'Home') {
      c = 0;
    } else if (e.key === 'End') {
      c = COLS - 1;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pickTile(r, c, true);
      return;
    } else {
      return;
    }
    e.preventDefault();
    setRoving(r * COLS + c);
    cellAt(r, c).focus();
  });

  board.addEventListener('focusin', (e) => {
    const el = e.target.closest('.cell');
    if (!el) return;
    setRoving(+el.dataset.r * COLS + +el.dataset.c);
    showLoupe(+el.dataset.r, +el.dataset.c);
  });

  board.addEventListener('focusout', (e) => {
    if (!board.contains(e.relatedTarget)) hideLoupe();
  });

  board.addEventListener('pointerover', (e) => {
    const el = e.target.closest('.cell');
    if (el && e.pointerType === 'mouse') showLoupe(+el.dataset.r, +el.dataset.c);
  });

  board.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') hideLoupe();
  });

  function introBoard() {
    board.classList.add('intro');
    clearTimeout(introTimer);
    introTimer = setTimeout(() => board.classList.remove('intro'), 1400);
  }

  /* ---- pins, points pop-ups ---- */

  const pins = new Map();

  function clearPins() {
    pins.forEach((el) => el.remove());
    pins.clear();
  }

  function wantedPins() {
    const n = st.currentRoundIndex;
    // Solo: every try stays pinned (numbered, coloured by result) until the round ends
    if (isSolo()) {
      return st.roundTries.map((t, i) => ({ key: `${n}t${i}`, r: t.row, c: t.col, label: String(i + 1), color: OUTCOME_COLOR[t.outcome], i: 0 }));
    }
    // Pass & play: guesses stay hidden until everyone has locked in
    if (st.phase !== 'round-reveal') return [];
    return st.matchHistory[st.matchHistory.length - 1].playerResults.map((p, i) => {
      const ch = charOf(p.characterId);
      return { key: `${n}p${p.playerId}`, r: p.guess.row, c: p.guess.col, label: ch.emoji, color: ch.accent, i, party: true };
    });
  }

  function syncPins() {
    const want = wantedPins();
    const keys = new Set(want.map((p) => p.key));
    pins.forEach((el, k) => {
      if (!keys.has(k)) {
        el.remove();
        pins.delete(k);
      }
    });
    const stack = {};
    want.forEach((p) => {
      const spot = `${p.r},${p.c}`;
      stack[spot] = spot in stack ? stack[spot] + 1 : 0;
      if (pins.has(p.key)) return;
      const el = document.createElement('span');
      el.className = `placed pin${p.party ? ' party' : ''}`;
      el.setAttribute('aria-hidden', 'true');
      place(el, p.r, p.c);
      el.style.setProperty('--pc', p.color);
      el.style.setProperty('--i', p.i);
      el.style.setProperty('--dx', `${stack[spot] * 8}px`);
      el.innerHTML =
        '<span class="pin-body"><svg viewBox="0 0 24 32"><path d="M12 31C12 31 1.5 19.4 1.5 11.5a10.5 10.5 0 0 1 21 0C22.5 19.4 12 31 12 31z"/></svg>' +
        `<b>${esc(p.label)}</b></span>`;
      board.appendChild(el);
      pins.set(p.key, el);
    });
  }

  function pop(r, c, text, kind, delay) {
    const el = document.createElement('span');
    el.className = `placed pop ${kind}`;
    el.textContent = text;
    el.setAttribute('aria-hidden', 'true');
    el.style.animationDelay = `${delay}ms`;
    place(el, r, c);
    board.appendChild(el);
    setTimeout(() => el.remove(), delay + 1600);
  }

  function renderBoard() {
    const round = engine.getCurrentRound();
    const reveal = st.phase === 'round-reveal';
    const sel = st.phase === 'cue-setup' ? st.customCueDraft.targetTile : st.phase === 'guessing' ? st.previewTile : null;
    // Cozy: once all 5 hints are out, Hint 5 spotlights a 5×5 zone (as in the original)
    const zone =
      st.phase === 'guessing' && st.difficulty === 'cozy' && st.mode !== 'party-cuegiver' && round && st.revealedHintsCount >= 5
        ? round.hints[4].highlightZone
        : null;

    board.dataset.phase = st.phase;
    cells.forEach((el, i) => {
      const r = (i / COLS) | 0;
      const c = i % COLS;
      const isSel = !!sel && sel.row === r && sel.col === c;
      el.classList.toggle('is-selected', isSel);
      el.setAttribute('aria-selected', String(isSel));
      el.classList.toggle('dim', !!zone && (r < zone.minR || r > zone.maxR || c < zone.minC || c > zone.maxC));
      el.classList.toggle('is-target', reveal && round.tile.row === r && round.tile.col === c);
    });

    const Z = $('#zone');
    Z.hidden = !zone;
    if (zone) place(Z, zone.minR, zone.minC, zone.maxR - zone.minR + 1, zone.maxC - zone.minC + 1);

    // The 3×3 scoring frame (clipped at the board edges)
    const F = $('#frame3');
    F.hidden = !reveal;
    if (reveal) {
      const t = round.tile;
      const r0 = Math.max(0, t.row - 1);
      const c0 = Math.max(0, t.col - 1);
      place(F, r0, c0, Math.min(ROWS - 1, t.row + 1) - r0 + 1, Math.min(COLS - 1, t.col + 1) - c0 + 1);
    }

    syncPins();
  }

  /* ------------------------------------------------------------------------
     HUD
     ------------------------------------------------------------------------ */

  function modeLabel() {
    const b = DIFFICULTIES[st.difficulty].badge;
    return {
      solo: `Solo · ${b}`,
      challenge: `Challenge · ${b}`,
      'party-algo': `Pass & Play · ${b}`,
      'party-cuegiver': 'Cue-Giver Party'
    }[st.mode];
  }

  function promptText() {
    if (st.phase === 'cue-setup') return `${st.players[st.cueGiverIndex].name}: pick a secret shade. Everyone else, look away!`;
    if (st.phase === 'round-reveal') return `The target was ${engine.getCurrentRound().tile.coord}. The glowing box is the +1 zone.`;
    const pick = st.previewTile;
    if (isSolo()) return pick ? `${pick.coord} picked. Submit it, or pick another tile.` : 'Read the hints, then pick the tile you think matches.';
    const name = st.players[st.activePlayerTurnIndex].name;
    return pick ? `${name}: lock in ${pick.coord}, or pick another tile.` : `${name}'s turn: pick a tile and lock it in.`;
  }

  function renderPrompt() {
    const el = $('#boardPrompt');
    const text = promptText();
    if (el.textContent === text) return;
    el.textContent = text;
    retrigger(el, 'flash');
  }

  function renderTop() {
    $('#modeChip').textContent = modeLabel();
    $('#roundText').textContent = `Round ${st.currentRoundIndex + 1}/${st.roundsPerMatch}`;
    if (changed('pips', `${st.seed}|${st.roundsPerMatch}|${st.currentRoundIndex}|${st.matchHistory.length}`)) {
      $('#roundPips').innerHTML = Array.from({ length: st.roundsPerMatch }, (_, i) => {
        const h = st.matchHistory[i];
        const cls = [h ? 'done' : '', i === st.currentRoundIndex ? 'now' : ''].join(' ').trim();
        return `<li class="${cls}"${h ? ` style="--tc:${h.target.hsl}"` : ''}></li>`;
      }).join('');
    }
    const cm = st.challengeMeta;
    $('#challengeCard').hidden = !cm;
    if (cm) $('#challengeText').textContent = `Playing ${cm.challenger}'s board · code ${cm.code}`;
  }

  function renderTurn() {
    const show = !isSolo() && st.phase !== 'round-reveal';
    $('#turnCard').hidden = !show;
    if (!show) return;
    const giverTurn = st.phase === 'cue-setup';
    const p = st.players[giverTurn ? st.cueGiverIndex : st.activePlayerTurnIndex];
    $('#turnCard').style.setProperty('--ac', charOf(p.characterId).accent);
    $('#turnAva').innerHTML = ava(p.characterId, 'lg');
    $('#turnRole').textContent = giverTurn ? 'Secret Cue-Giver' : 'Current guesser';
    $('#turnName').textContent = p.name;
  }

  function validateCue() {
    $('#btnStartCue').disabled = !(st.customCueDraft.targetTile && $('#cue0').value.trim());
  }

  function renderCue() {
    const on = st.phase === 'cue-setup';
    $('#cueCard').hidden = !on;
    $('#hintsCard').hidden = on;
    $('#actionCard').hidden = on;
    if (!on) return;
    $('#cueGiver').textContent = st.players[st.cueGiverIndex].name;
    const t = st.customCueDraft.targetTile;
    setSwatch($('#secretSwatch'), t);
    $('#secretLabel').textContent = t ? `${t.coord} · ${t.familyName}` : 'No tile chosen yet';
    validateCue();
  }

  let hintRound = null;
  let hintsDrawn = 0;

  function renderHints() {
    const round = engine.getCurrentRound();
    if (!round || st.phase === 'cue-setup') return;
    if (round !== hintRound) {
      hintRound = round;
      hintsDrawn = 0;
    }
    const total = Math.min(5, round.hints.length);
    const shown = Math.min(st.revealedHintsCount, total);
    const canMore = st.phase === 'guessing' && shown < total;
    $('#hintsTitle').textContent = st.mode === 'party-cuegiver' ? "Cue-Giver's hints" : 'Hints';
    $('#hintCount').textContent = `${shown}/${total}`;

    let html = '';
    for (let i = 0; i < total; i++) {
      const h = round.hints[i];
      if (i < shown) {
        const isNew = i >= hintsDrawn;
        html +=
          `<li class="hint${isNew ? ' is-new' : ''}" style="--d:${isNew ? (i - hintsDrawn) * 140 : 0}ms">` +
          `<span class="hint-n" style="--n:${i}">${h.step}</span><div><small>${esc(h.label)}</small><p>${esc(h.text)}</p></div></li>`;
      } else if (i === shown && canMore) {
        html += `<li class="hint locked next"><button type="button" class="hint-reveal"><span class="hint-n">+</span>Reveal hint ${i + 1}</button></li>`;
      } else {
        html += `<li class="hint locked" aria-hidden="true"><span class="hint-n">${i + 1}</span>Locked</li>`;
      }
    }
    $('#hintsList').innerHTML = html;
    hintsDrawn = shown;
  }

  function renderGuess() {
    const solo = isSolo();
    const p = st.previewTile;
    const tryNum = Math.min(st.maxTriesPerRound, st.roundTries.length + 1);
    const prior = p && solo && st.roundTries.find((t) => t.row === p.row && t.col === p.col);
    setSwatch($('#selSwatch'), p);
    $('#selKicker').textContent = solo ? 'Your pick' : `${st.players[st.activePlayerTurnIndex].name}'s pick`;
    $('#selTitle').textContent = p ? `${p.coord} · ${p.familyName}` : 'Pick a tile';
    $('#selMeta').textContent = p
      ? prior
        ? `Already tried: ${prior.outcome === 'close' ? 'inside the 3×3 box' : 'outside'}`
        : `Shade ${p.row + 1} of 15`
      : 'Exact = 3 pts · 3×3 box = 1 pt';

    $('#triesRow').hidden = !solo;
    if (solo) {
      $('#triesLabel').textContent = `Try ${tryNum} of ${st.maxTriesPerRound}`;
      const pips = $('#tryPips');
      pips.setAttribute('aria-label', `${st.roundTries.length} of ${st.maxTriesPerRound} tries used`);
      if (changed('tries', `${st.seed}|${st.currentRoundIndex}|${st.roundTries.length}`)) {
        pips.innerHTML = Array.from({ length: st.maxTriesPerRound }, (_, i) => {
          const t = st.roundTries[i];
          const cls = t ? t.outcome : i === st.roundTries.length ? 'now' : '';
          return `<li class="${cls}" title="${t ? `Try ${i + 1}: ${t.coord}, ${t.label}` : `Try ${i + 1}`}"></li>`;
        }).join('');
      }
    }
    const btn = $('#btnSubmit');
    btn.disabled = !p;
    btn.textContent = solo ? `Submit try ${tryNum}/${st.maxTriesPerRound}` : 'Lock in guess';
  }

  function cmpBox(tile, label) {
    return (
      `<div class="cmp"><span class="swatch" style="--tc:${tile.hsl}"></span><div><small>${label}</small>` +
      `<strong>${tile.coord}</strong><span>${esc(tile.familyName)} · shade ${tile.row + 1}</span></div></div>`
    );
  }

  function renderReveal() {
    const s = st.matchHistory[st.matchHistory.length - 1];
    const out = $('#outcome');
    const compare = $('#compare');
    if (isSolo()) {
      const r = s.playerResults[0];
      out.className = `outcome ${r.outcome}`;
      out.textContent = r.label;
      compare.className = 'compare';
      compare.innerHTML = cmpBox(s.target, 'Target') + cmpBox(st.boardMatrix[r.guess.row][r.guess.col], 'Best try');
      $('#roundResults').innerHTML = '';
    } else {
      out.className = 'outcome party';
      out.textContent = `Round ${s.roundNumber} results`;
      compare.className = 'compare one';
      compare.innerHTML = cmpBox(s.target, 'Target');
      const giver = st.mode === 'party-cuegiver' ? st.players[st.cueGiverIndex] : null;
      const row = (characterId, name, tag, pts, outcome, i) =>
        `<li style="--i:${i}">${ava(characterId)}<span class="grow">${esc(name)} <code>${tag}</code></span><b class="pts ${outcome}">+${pts}</b></li>`;
      $('#roundResults').innerHTML =
        s.playerResults.map((p, i) => row(p.characterId, p.name, p.guess.coord, p.points, p.outcome, i)).join('') +
        (giver ? row(giver.characterId, giver.name, 'Cue-Giver bonus', giver.lastResult.points, giver.lastResult.outcome, s.playerResults.length) : '');
    }
    $('#btnNext').textContent = st.currentRoundIndex + 1 >= st.roundsPerMatch ? 'See final results' : 'Next round →';
  }

  function renderAction() {
    if (st.phase === 'cue-setup') return;
    const reveal = st.phase === 'round-reveal';
    $('#guessPanel').hidden = reveal;
    $('#revealPanel').hidden = !reveal;
    if (reveal) renderReveal();
    else renderGuess();
  }

  const shownScores = new Map();

  function renderScores() {
    $('#maxPts').textContent = `Max ${st.roundsPerMatch * 3} pts`;
    const active =
      isSolo() || st.phase === 'round-reveal' ? null : st.players[st.phase === 'cue-setup' ? st.cueGiverIndex : st.activePlayerTurnIndex].id;
    const sorted = st.players.slice().sort((a, b) => b.score - a.score);
    $('#standings').innerHTML = sorted
      .map(
        (p) =>
          `<li class="${p.id === active ? 'active' : ''}">${ava(p.characterId)}<div class="st-meta"><strong>${esc(p.name)}</strong>` +
          `<small>${p.exactHits} exact · ${p.closeHits} close</small></div><span class="st-score" data-id="${p.id}">${shownScores.get(p.id) || 0}</span></li>`
      )
      .join('');
    $$('#standings .st-score').forEach((el) => {
      const p = st.players.find((x) => x.id === el.dataset.id);
      tickTo(el, shownScores.get(p.id) || 0, p.score);
      shownScores.set(p.id, p.score);
    });
  }

  function render() {
    renderTop();
    renderTurn();
    renderCue();
    renderHints();
    renderAction();
    renderScores();
    renderBoard();
    renderPrompt();
  }

  /* ------------------------------------------------------------------------
     Turn flow
     ------------------------------------------------------------------------ */

  function startMatch(opts) {
    engine.startNewMatch(opts);
    shownScores.clear();
    clearPins();
    hideLoupe();
    go('game');
    introBoard();
    render();
    flashRound();
    if (st.mode === 'party-cuegiver') handoff(st.cueGiverIndex, 'giver');
    else if (st.players.length > 1) handoff(0, 'guesser');
  }

  function flashRound() {
    const f = $('#roundFlash');
    f.textContent = st.currentRoundIndex + 1 === st.roundsPerMatch && st.roundsPerMatch > 1 ? 'Final round' : `Round ${st.currentRoundIndex + 1}`;
    retrigger(f, 'go');
  }

  // Pass & play: a curtain between turns so nobody sees the last pick
  function handoff(i, role) {
    const p = st.players[i];
    const giver = role === 'giver';
    $('#hoAva').innerHTML = ava(p.characterId, 'xl');
    $('#hoRole').textContent = `Round ${st.currentRoundIndex + 1} · ${giver ? 'Cue-Giver' : 'Guesser'}`;
    $('#hoName').textContent = `Pass to ${p.name}`;
    $('#hoNote').textContent = giver
      ? 'Everyone else, look away while a secret shade is chosen.'
      : 'Earlier guesses stay hidden until the reveal.';
    openDialog($('#dlgHandoff'));
  }

  function pickTile(r, c, viaKey) {
    const tile = st.boardMatrix[r][c];
    if (st.phase === 'cue-setup') {
      st.customCueDraft.targetTile = tile;
      sfx.tick();
      renderCue();
      renderBoard();
      return;
    }
    if (st.phase !== 'guessing') return;
    const p = st.previewTile;
    if (viaKey && p && p.row === r && p.col === c) {
      submitGuess();
      return;
    }
    engine.selectPreviewTile(r, c);
    sfx.tick();
    renderAction();
    renderBoard();
    renderPrompt();
    retrigger($('#selSwatch'), 'picked');
  }

  function revealHint(e) {
    if (st.phase !== 'guessing' || !engine.revealNextHint()) return;
    sfx.hint();
    const h = engine.getCurrentRound().hints[st.revealedHintsCount - 1];
    announce(`Hint ${h.step}, ${h.label}: ${h.text}`);
    renderHints();
    renderBoard();
    if (e.detail === 0) ($('.hint-reveal') || cells[rov]).focus();
  }

  function submitGuess() {
    const hintsBefore = st.revealedHintsCount;
    const res = engine.lockInCurrentGuess();
    if (!res) return;

    if (res.tryContinued) {
      const t = res.tryResult;
      const left = `${res.triesLeft} ${res.triesLeft === 1 ? 'try' : 'tries'} left`;
      const unlocked = st.revealedHintsCount > hintsBefore;
      sfx[t.outcome]();
      toast(t.outcome === 'close' ? `So close! Inside the 3×3 box, +1 secured · ${left}` : `Missed · ${left}`, OUTCOME_COLOR[t.outcome]);
      if (unlocked) {
        const h = engine.getCurrentRound().hints[st.revealedHintsCount - 1];
        announce(`New hint ${h.step}, ${h.label}: ${h.text}`);
      }
      render();
      return;
    }

    if (!res.roundFinished) {
      sfx.tick();
      render();
      handoff(st.activePlayerTurnIndex, 'guesser');
      return;
    }

    render();
    revealFx(res.summary);
  }

  function revealFx(summary) {
    const t = summary.target;
    const targetEl = cellAt(t.row, t.col);
    const results = summary.playerResults;
    results.forEach((p, i) => pop(p.guess.row, p.guess.col, p.points ? `+${p.points}` : '0', p.outcome, 650 + i * 160));
    setTimeout(isSolo() ? sfx[results[0].outcome] : sfx.reveal, 300);
    if (results.some((p) => p.outcome === 'exact')) setTimeout(() => burstAt(targetEl), 700);

    announce(
      isSolo()
        ? `${results[0].label} The target was ${t.coord}, ${t.familyName}.`
        : `The target was ${t.coord}, ${t.familyName}. ` + results.map((p) => `${p.name}: ${p.points}`).join(', ')
    );
    // Phones: the result sheet covers the bottom, so bring the target into view
    if (getComputedStyle($('#actionCard')).position === 'fixed') {
      targetEl.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
    $('#btnNext').focus({ preventScroll: true });
  }

  $('#hintsList').addEventListener('click', (e) => {
    if (e.target.closest('.hint-reveal')) revealHint(e);
  });

  $('#btnSubmit').addEventListener('click', submitGuess);

  $('#cueCard').addEventListener('input', validateCue);

  $('#btnStartCue').addEventListener('click', () => {
    const inputs = $$('.cue-input');
    if (!engine.submitCustomRound(st.customCueDraft.targetTile, inputs.map((i) => i.value))) return;
    inputs.forEach((i) => (i.value = ''));
    sfx.hint();
    render();
    handoff(st.activePlayerTurnIndex, 'guesser');
  });

  $('#btnNext').addEventListener('click', (e) => {
    const adv = engine.advanceAfterReveal();
    if (adv.matchComplete) {
      showSummary(adv.entry);
      return;
    }
    render();
    flashRound();
    if (st.mode === 'party-cuegiver') handoff(st.cueGiverIndex, 'giver');
    else if (st.players.length > 1) handoff(0, 'guesser');
    else if (e.detail === 0) cells[rov].focus();
  });

  /* ------------------------------------------------------------------------
     Summary
     ------------------------------------------------------------------------ */

  function showSummary(entry) {
    const list = addToBoard(entry);
    const rank = list.findIndex((e) => e.id === entry.id) + 1;
    const sorted = st.players.slice().sort((a, b) => b.score - a.score);
    const w = sorted[0];
    const max = st.roundsPerMatch * 3;
    const multi = sorted.length > 1;
    const tie = multi && sorted[1].score === w.score;
    const pct = w.score / max;

    $('#sumKicker').textContent = `Match complete · ${modeLabel()}`;
    $('#sumAva').innerHTML = ava(w.characterId, 'xl');
    $('#sumTitle').textContent = tie
      ? "It's a tie!"
      : multi
        ? `${w.name} wins!`
        : pct >= 0.8
          ? 'Eagle eye!'
          : pct >= 0.5
            ? 'Nicely seen!'
            : 'Match complete';
    $('#sumMax').textContent = `/ ${max}`;
    $('#sumStats').textContent =
      `${multi ? `${w.name}: ` : ''}${w.exactHits} exact · ${w.closeHits} close` +
      (w.hintsTotal ? ` · ${(w.hintsTotal / st.roundsPerMatch).toFixed(1)} hints per round` : '');
    const rk = $('#sumRank');
    rk.hidden = !rank;
    rk.textContent = `#${rank} on the leaderboard`;

    const sp = $('#sumPlayers');
    sp.hidden = !multi;
    sp.innerHTML = multi
      ? sorted
          .map(
            (p, i) =>
              `<li>${ava(p.characterId)}<div class="st-meta"><strong>${i + 1}. ${esc(p.name)}</strong>` +
              `<small>${p.exactHits} exact · ${p.closeHits} close</small></div><span class="st-score">${p.score}</span></li>`
          )
          .join('')
      : '';

    $('#sumRounds').innerHTML = st.matchHistory
      .map((m, i) => {
        const me = !multi && m.playerResults[0];
        return (
          `<li style="--i:${i}"><span class="swatch" style="--tc:${m.target.hsl}"></span>R${m.roundNumber} ${m.target.coord}` +
          `${me ? ` <b class="pts ${me.outcome}">+${me.points}</b>` : ''}</li>`
        );
      })
      .join('');

    $('#btnSumCode').hidden = st.mode === 'party-cuegiver';
    go('summary');

    const ring = $('#ringFg');
    ring.style.setProperty('--pct', 0);
    requestAnimationFrame(() => requestAnimationFrame(() => ring.style.setProperty('--pct', Math.round(pct * 100))));
    tickTo($('#sumScore'), 0, w.score);
    sfx.end();
    if (w.score >= Math.ceil(max * 0.5)) setTimeout(confetti, 350);
    $('#sumTitle').focus({ preventScroll: true });
  }

  $('#btnAgain').addEventListener('click', () =>
    startMatch({
      mode: st.mode === 'challenge' ? 'solo' : st.mode,
      difficulty: st.difficulty,
      rounds: st.roundsPerMatch,
      players: st.players.map((p) => ({ characterId: p.characterId, name: p.name }))
    })
  );
  $('#btnSumCode').addEventListener('click', (e) => copyCode(e.currentTarget));
  $('#btnSumMenu').addEventListener('click', openSetup);
  $('#btnSumBoard').addEventListener('click', openLeaderboard);

  /* ------------------------------------------------------------------------
     Top bar
     ------------------------------------------------------------------------ */

  function setMuted(m) {
    muted = m;
    save(KEY.muted, m);
    const b = $('#btnSound');
    b.classList.toggle('off', m);
    b.setAttribute('aria-pressed', String(!m));
    b.title = m ? 'Sound off' : 'Sound on';
  }

  $('#btnSound').addEventListener('click', () => {
    setMuted(!muted);
    sfx.tick();
  });
  $('#btnFriends').addEventListener('click', () => openFriends('code'));
  $('#btnBoard').addEventListener('click', openLeaderboard);
  $('#btnHelp').addEventListener('click', () => openDialog($('#dlgHow')));
  $('#btnMenu').addEventListener('click', async () => {
    const started = st.matchHistory.length > 0 || st.roundTries.length > 0 || st.players.some((p) => p.roundGuess);
    if (started && !(await confirmBox('Leave this match? Your progress will be lost.', 'Leave match'))) return;
    openSetup();
  });

  /* ------------------------------------------------------------------------
     Leaderboard
     ------------------------------------------------------------------------ */

  function renderLeaderboard() {
    const f = radioVal('lbf');
    const rows = loadBoard().filter((e) => f === 'all' || e.difficulty === f);
    $('#lbBody').innerHTML = rows.length
      ? '<table class="lb"><thead><tr><th>#</th><th>Player</th><th>Mode</th><th>Score</th>' +
        '<th class="hide-sm">Exact / Close</th><th class="hide-sm">Avg hints</th><th class="hide-sm">Tag</th></tr></thead><tbody>' +
        rows
          .map(
            (e, i) =>
              `<tr style="--i:${i}"><td class="lb-rank">${i + 1}</td>` +
              `<td><span class="lb-player">${ava(e.characterId)}<strong>${esc(e.name)}</strong></span></td>` +
              `<td>${(DIFFICULTIES[e.difficulty] || DIFFICULTIES.classic).badge}</td>` +
              `<td><b>${Number(e.score)}</b> / ${Number(e.maxScore)}</td>` +
              `<td class="hide-sm">${Number(e.exactHits)} / ${Number(e.closeHits)}</td>` +
              `<td class="hide-sm">${esc(e.avgHints || '-')}</td>` +
              `<td class="hide-sm"><span class="lb-tag${e.isBot ? ' bot' : ''}">${esc(e.isBot ? 'Hall Rival' : e.tag || 'Solo')}</span></td></tr>`
          )
          .join('') +
        '</tbody></table>'
      : `<p class="empty">No ${DIFFICULTIES[f].badge} runs yet. Finish a match to claim a spot.</p>`;
  }

  function openLeaderboard() {
    renderLeaderboard();
    openDialog($('#dlgBoard'));
  }

  $('#lbFilter').addEventListener('change', renderLeaderboard);

  let resetTimer = 0;
  $('#btnLbReset').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (!resetTimer) {
      btn.textContent = 'Click again to reset';
      resetTimer = setTimeout(() => {
        resetTimer = 0;
        btn.textContent = 'Reset to Hall Rivals';
      }, 3000);
      return;
    }
    clearTimeout(resetTimer);
    resetTimer = 0;
    btn.textContent = 'Reset to Hall Rivals';
    save(KEY.board, S.DEFAULT_LEADERBOARD);
    renderLeaderboard();
    announce('Leaderboard reset to Hall Rivals.');
  });

  /* ------------------------------------------------------------------------
     Challenge a friend: codes + nearby tabs (BroadcastChannel)
     ------------------------------------------------------------------------ */

  const hasCode = () =>
    ['game', 'summary'].includes(document.body.dataset.phase) && st.players.length > 0 && st.mode !== 'party-cuegiver';

  function copyCode(btn) {
    const code = engine.challengeCode();
    const label = btn.textContent;
    const done = (ok) => {
      btn.textContent = ok ? 'Copied!' : code;
      setTimeout(() => (btn.textContent = label), 1600);
      if (!$('#dlgFriends').open) toast(ok ? `Code ${code} copied. Send it to a friend!` : `Your challenge code: ${code}`);
    };
    const p = navigator.clipboard && navigator.clipboard.writeText(code);
    if (p) p.then(() => done(true), () => done(false));
    else done(false);
  }

  function showFriendTab() {
    const t = radioVal('ftab');
    $('#tabCode').hidden = t !== 'code';
    $('#tabRadar').hidden = t !== 'radar';
  }

  function openFriends(tab) {
    const ok = hasCode();
    $('#myCodeBox').hidden = !ok;
    const note = $('#noCodeNote');
    note.hidden = ok;
    note.textContent =
      st.mode === 'party-cuegiver' && ['game', 'summary'].includes(document.body.dataset.phase)
        ? 'Cue-Giver rounds are written by players, so there is no code to share. You can still join a code below.'
        : 'Start a match to get a code you can share.';
    if (ok) {
      $('#myCode').innerHTML = [...engine.challengeCode()]
        .map((d, i) => `<span style="--i:${i};--tc:${S.getTileColor(4, (Number(d) * 5 + i * 7) % COLS).hsl}">${d}</span>`)
        .join('');
    }
    $('#joinInput').value = '';
    $('#joinError').hidden = true;
    setRadio('ftab', tab);
    showFriendTab();
    renderRadar();
    openDialog($('#dlgFriends'));
  }

  function joinCode(raw, from) {
    const code = String(raw || '').trim();
    const parsed = S.decodeChallengeCode(code);
    if (!parsed) {
      const err = $('#joinError');
      err.textContent = 'Please enter a valid 4-digit code (e.g. 4827).';
      err.hidden = false;
      $('#joinInput').focus();
      return;
    }
    if (document.body.dataset.phase === 'setup') commitSolo();
    $('#dlgFriends').close();
    const challenger = from || parsed.challenger;
    startMatch({
      mode: 'challenge',
      difficulty: parsed.difficulty,
      rounds: parsed.rounds,
      seed: parsed.seed,
      challengeMeta: { challenger, code },
      players: [soloPlayer()]
    });
    toast(`Playing ${challenger}'s challenge · ${DIFFICULTIES[parsed.difficulty].badge}`);
  }

  $$('input[name="ftab"]').forEach((i) => i.addEventListener('change', showFriendTab));
  $('#btnCopyCode').addEventListener('click', (e) => copyCode(e.currentTarget));
  $('#joinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    joinCode($('#joinInput').value, null);
  });
  $('#joinInput').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    $('#joinError').hidden = true;
  });

  // Nearby tabs radar (same idea as the original: ping / pong / invite / bye)
  const tabId = `tab-${Math.random().toString(36).slice(2, 8)}`;
  const seen = new Map();
  let peers = [];
  let channel = null;

  function radarSend(msg) {
    if (channel) channel.postMessage({ ...msg, tabId });
  }

  function presence(type) {
    radarSend({ type, name: profile.name, characterId: profile.characterId, difficulty: profile.difficulty });
  }

  function prunePeers() {
    const now = Date.now();
    seen.forEach((p, id) => {
      if (now - p.lastSeen > 10000) seen.delete(id);
    });
    peers = [...seen.values()];
    const badge = $('#radarBadge');
    badge.hidden = !peers.length;
    badge.textContent = peers.length;
    if ($('#dlgFriends').open && changed('radar', peers.map((p) => p.tabId + p.name).join())) renderRadar();
  }

  function renderRadar() {
    const ok = hasCode();
    memo.radar = peers.map((p) => p.tabId + p.name).join();
    $('#radarList').innerHTML = peers.length
      ? peers
          .map(
            (p) =>
              `<li>${ava(p.characterId)}<span class="grow"><strong>${esc(p.name)}</strong>` +
              `<small>${(DIFFICULTIES[p.difficulty] || DIFFICULTIES.classic).badge}</small></span>` +
              `<button class="btn btn-primary btn-sm" type="button" data-tab="${esc(p.tabId)}"${ok ? '' : ' disabled title="Start a match first"'}>Send challenge</button></li>`
          )
          .join('')
      : '<li class="empty">No other Shade Seeker tabs found yet.</li>';
  }

  let pendingInvite = null;

  function showInvite(m) {
    pendingInvite = m;
    ['#dlgFriends', '#dlgBoard', '#dlgHow'].forEach((id) => $(id).close());
    $('#invAva').innerHTML = ava(m.fromCharacterId, 'lg');
    $('#invTitle').textContent = `${m.fromName} challenged you!`;
    $('#invCode').textContent = `Code ${m.code}`;
    $('#invite').hidden = false;
    sfx.hint();
  }

  function initRadar() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      channel = new BroadcastChannel('shadeseeker_radar');
    } catch (_) {
      return;
    }
    channel.onmessage = ({ data: m }) => {
      if (!m || m.tabId === tabId) return;
      if (m.type === 'ping' || m.type === 'pong') {
        seen.set(m.tabId, { tabId: m.tabId, name: String(m.name), characterId: m.characterId, difficulty: m.difficulty, lastSeen: Date.now() });
        if (m.type === 'ping') presence('pong');
        prunePeers();
      } else if (m.type === 'invite' && m.targetTabId === tabId) {
        showInvite(m);
      } else if (m.type === 'bye') {
        seen.delete(m.tabId);
        prunePeers();
      }
    };
    presence('ping');
    setInterval(() => {
      presence('ping');
      prunePeers();
    }, 4000);
    addEventListener('pagehide', () => radarSend({ type: 'bye' }));
  }

  $('#radarList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    radarSend({ type: 'invite', targetTabId: b.dataset.tab, fromName: profile.name, fromCharacterId: profile.characterId, code: engine.challengeCode() });
    b.textContent = 'Sent ✓';
    b.disabled = true;
  });

  $('#btnScan').addEventListener('click', () => {
    presence('ping');
    prunePeers();
    renderRadar();
    retrigger($('.radar-dish'), 'scan');
  });

  $('#btnInvAccept').addEventListener('click', () => {
    $('#invite').hidden = true;
    if (pendingInvite) joinCode(pendingInvite.code, String(pendingInvite.fromName));
  });
  $('#btnInvDismiss').addEventListener('click', () => ($('#invite').hidden = true));

  /* ------------------------------------------------------------------------
     How to play: the 3×3 diagram uses real board colours
     ------------------------------------------------------------------------ */

  function buildHowBox() {
    const r0 = 6;
    const c0 = 8;
    let html = '';
    for (let r = r0 - 1; r <= r0 + 1; r++) {
      for (let c = c0 - 1; c <= c0 + 1; c++) {
        const mid = r === r0 && c === c0;
        html += `<span class="${mid ? 'mid' : ''}" style="--tc:${st.boardMatrix[r][c].hsl}">${mid ? '+3' : '+1'}</span>`;
      }
    }
    $('#howBox').innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     Start
     ------------------------------------------------------------------------ */

  buildHero();
  buildBoard();
  buildCharGrid();
  buildHowBox();
  syncSetup();
  setMuted(muted);
  initRadar();
})();
