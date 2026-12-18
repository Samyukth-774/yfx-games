/* Word Quest Buddies: Remastered — UI, input, animation and sound.
   Rules, words and the puzzle generator live in data.js (window.WQB). */
(() => {
  'use strict';

  const W = window.WQB;
  const { WORLDS, WORD_INFO, WORD_COLORS, RULES } = W;

  // ---------- small helpers ----------
  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionOK = () => !reducedMotion.matches;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const restartClass = (node, cls) => {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  };
  const tween = (ms, fn) => new Promise((done) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      fn(1 - Math.pow(1 - k, 3));
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(`wqb_remaster_${key}`);
        return v === null ? fallback : JSON.parse(v);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(`wqb_remaster_${key}`, JSON.stringify(value));
      } catch {
        // storage blocked (private mode / file://): play on without saving
      }
    },
  };

  // ---------- buddy art (original characters, with shading, blink + mood extras) ----------
  const INK = '#1f1b38';
  const spark = (x, y, s, c) =>
    `<path class="spark" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${c}"/>`;

  function buddySVG(id, mood = 'happy') {
    const oops = mood === 'oops';
    const sad = mood === 'sad';
    const excited = mood === 'excited' || mood === 'celebrate';
    const hint = mood === 'hint';
    const face = (happy, surprised, down) => (oops ? surprised : sad ? down : happy);

    const eyes = (x1, x2, y, r = 5.5, ink = INK) => {
      if (excited) {
        return `<path d="M${x1 - 5} ${y + 1}Q${x1} ${y - 7} ${x1 + 5} ${y + 1}M${x2 - 5} ${y + 1}Q${x2} ${y - 7} ${x2 + 5} ${y + 1}" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`;
      }
      if (sad) {
        return `<path d="M${x1 - 5} ${y - 1}Q${x1} ${y + 5} ${x1 + 5} ${y - 1}M${x2 - 5} ${y - 1}Q${x2} ${y + 5} ${x2 + 5} ${y - 1}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
      }
      if (hint) {
        return `<g class="eyes"><circle cx="${x1}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x1 - 1.5}" cy="${y - 1.5}" r="2" fill="#fff"/></g><path d="M${x2 - 5} ${y}Q${x2} ${y - 5} ${x2 + 5} ${y}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
      }
      const er = oops ? r + 2 : r;
      const pr = oops ? 3 : r - 1.5;
      const one = (x) =>
        `<circle cx="${x}" cy="${y}" r="${er}" fill="#fff" stroke="${ink}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${pr}" fill="${ink}"/><circle cx="${x - 1.5}" cy="${y - 1.8}" r="1.8" fill="#fff"/>`;
      return `<g class="eyes">${one(x1)}${one(x2)}</g>`;
    };

    const extras = (tx, ty) =>
      (oops ? '<path class="drop" d="M98 22C103 30 104 37 98 40 92 37 93 30 98 22Z" fill="#4cc9f0" stroke="#0077b6" stroke-width="1.5"/>' : '') +
      (sad ? `<path class="tear" d="M${tx} ${ty}c-3.5 5-3.5 8.5 0 9.5 3.5-1 3.5-4.5 0-9.5z" fill="#7cd3ff"/>` : '') +
      (excited ? spark(14, 24, 7, '#ffb703') + spark(104, 22, 6, '#ff4f8b') + spark(108, 56, 4, '#4cc9f0') + spark(12, 60, 4, '#7c4dff') : '') +
      (hint
        ? '<g class="think"><circle cx="102" cy="20" r="11" fill="#fff" stroke="#ffb703" stroke-width="2.5"/><path d="M98.6 16.8a3.6 3.6 0 1 1 5 3.3c-.9.4-1.6 1-1.6 2v.6M102 26.2v.1" fill="none" stroke="#f08c00" stroke-width="2.6" stroke-linecap="round"/></g>'
        : '');

    const wrap = (inner, tx, ty) =>
      `<svg viewBox="0 0 120 124" aria-hidden="true" focusable="false"><ellipse class="bd-shadow" cx="60" cy="117" rx="30" ry="4.5" fill="${INK}" opacity=".16"/><g class="bd-body">${inner}${extras(tx, ty)}</g></svg>`;
    const sheen = (cx, cy, rx, ry) =>
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#bd-shade)"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#bd-sheen)"/>`;

    switch (id) {
      case 'toucan':
        return wrap(`
          <path d="M52 20C42 6 62 4 62 18Z" fill="#2ec4b6"/><path d="M62 18C68 5 84 10 72 22Z" fill="#15b77e"/>
          <ellipse cx="56" cy="74" rx="29" ry="33" fill="#262247"/>
          <ellipse cx="58" cy="72" rx="20" ry="22" fill="#ffd43b"/>
          <ellipse cx="57" cy="49" rx="17" ry="10" fill="#fff1c2"/>
          ${sheen(56, 74, 29, 33)}
          <ellipse cx="34" cy="78" rx="10" ry="18" transform="rotate(14 34 78)" fill="#181530"/>
          <path d="M70 46C98 42 111 55 106 67 94 69 76 66 68 62Z" fill="#ff9f1c" stroke="#262247" stroke-width="2"/>
          <path d="M88 47C99 48 108 56 106 65 99 66 92 65 88 64Z" fill="#ff4d6d"/>
          <path d="M100 52C106 55 108 60 106 65H100Z" fill="#2ec4b6"/>
          <path d="M74 50C84 48 94 49 100 52" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
          ${eyes(49, 64, 49, 5)}
          <circle cx="43" cy="58" r="4" fill="#ff8fa3" opacity=".75"/>
          <path d="M46 105l-4 8M50 105v8M64 105l-2 8M68 105l3 8" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>`, 47, 55);

      case 'alien':
        return wrap(`
          <path d="M60 28V14" stroke="#00bfa5" stroke-width="4" stroke-linecap="round"/>
          <circle cx="60" cy="11" r="7" fill="#ffd43b" stroke="#00bfa5" stroke-width="2"/>
          <path d="M27 72Q15 62 18 52M93 72Q105 62 102 52" fill="none" stroke="#38d9a9" stroke-width="7" stroke-linecap="round"/>
          <ellipse cx="60" cy="68" rx="34" ry="38" fill="#63e6be" stroke="#12b886" stroke-width="2.5"/>
          <ellipse cx="60" cy="86" rx="18" ry="13" fill="#c3fae8"/>
          <polygon points="60,78 63,84 69,84 64,88 66,94 60,90 54,94 56,88 51,84 57,84" fill="#7c4dff"/>
          ${sheen(60, 68, 34, 38)}
          ${eyes(45, 75, 53, 5.5)}
          <g class="eyes"><circle cx="60" cy="40" r="${oops ? 6.5 : 5}" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="60" cy="40" r="2.8" fill="${INK}"/></g>
          ${face(
            `<path d="M49 64Q60 74 71 64" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
            `<ellipse cx="60" cy="68" rx="4.5" ry="5.5" fill="${INK}"/>`,
            `<path d="M51 70Q60 63 69 70" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
          )}`, 43, 60);

      case 'cat':
        return wrap(`
          <polygon points="31,48 25,22 50,35" fill="#ff8fab" stroke="#ff4f8b" stroke-width="2"/>
          <polygon points="89,48 95,22 70,35" fill="#ff8fab" stroke="#ff4f8b" stroke-width="2"/>
          <path d="M40 34C32 22 46 12 60 15 74 12 88 22 80 34Z" fill="#fff" stroke="#ffc2d4" stroke-width="2"/>
          <rect x="42" y="31" width="36" height="8" rx="3" fill="#fff" stroke="#ffc2d4" stroke-width="2"/>
          <circle cx="60" cy="12" r="5" fill="#ff4f8b"/>
          <ellipse cx="60" cy="73" rx="32" ry="33" fill="#ffb3c6" stroke="#ff4f8b" stroke-width="2.2"/>
          <ellipse cx="60" cy="86" rx="18" ry="15" fill="#ffe5ec"/>
          ${sheen(60, 73, 32, 33)}
          ${eyes(46, 74, 58, 5)}
          <circle cx="38" cy="66" r="4.5" fill="#ff758f" opacity=".65"/><circle cx="82" cy="66" r="4.5" fill="#ff758f" opacity=".65"/>
          <polygon points="60,64 56,60 64,60" fill="#ff4f8b"/>
          <path d="M24 62l14 2M24 69l14-1M96 62l-14 2M96 69l-14-1" stroke="#9d4edd" stroke-width="2" stroke-linecap="round"/>
          ${face(
            '<path d="M52 67Q56 73 60 68 64 73 68 67" fill="none" stroke="#590d22" stroke-width="2.8" stroke-linecap="round"/>',
            '<ellipse cx="60" cy="72" rx="4" ry="5" fill="#590d22"/>',
            '<path d="M53 74Q60 68 67 74" fill="none" stroke="#590d22" stroke-width="2.8" stroke-linecap="round"/>'
          )}`, 44, 65);

      case 'octopus':
        return wrap(`
          <path d="M32 84C20 92 22 106 33 106 41 106 40 94 46 92" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
          <path d="M46 90C44 102 48 112 55 110 60 108 58 96 60 92" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
          <path d="M62 92C63 103 68 112 74 109 80 106 75 95 76 90" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
          <path d="M77 88C86 96 86 108 95 104 102 100 95 88 86 82" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
          <ellipse cx="60" cy="58" rx="33" ry="34" fill="#ff758f" stroke="#ee5253" stroke-width="2.2"/>
          ${sheen(60, 58, 33, 34)}
          <rect x="33" y="30" width="24" height="14" rx="7" fill="#72efdd" stroke="#0095ff" stroke-width="3"/>
          <rect x="63" y="30" width="24" height="14" rx="7" fill="#72efdd" stroke="#0095ff" stroke-width="3"/>
          <path d="M57 37h6" stroke="#0095ff" stroke-width="3"/>
          ${eyes(46, 74, 60, 5.2)}
          <circle cx="37" cy="68" r="4.5" fill="#ffb3c1" opacity=".8"/><circle cx="83" cy="68" r="4.5" fill="#ffb3c1" opacity=".8"/>
          ${face(
            '<path d="M50 71Q60 80 70 71" fill="none" stroke="#590d22" stroke-width="3" stroke-linecap="round"/>',
            '<ellipse cx="60" cy="74" rx="4.5" ry="5.5" fill="#590d22"/>',
            '<path d="M51 77Q60 70 69 77" fill="none" stroke="#590d22" stroke-width="3" stroke-linecap="round"/>'
          )}`, 44, 67);

      case 'dino':
        return wrap(`
          <polygon points="36,34 44,22 50,32" fill="#ff9f1c"/><polygon points="48,29 58,17 64,29" fill="#ff9f1c"/><polygon points="62,30 72,20 75,33" fill="#ff9f1c"/>
          <path d="M34 86Q14 82 18 66 26 74 38 74Z" fill="#38b000"/>
          <ellipse cx="59" cy="78" rx="28" ry="28" fill="#52b788" stroke="#2d6a4f" stroke-width="2.2"/>
          <ellipse cx="64" cy="48" rx="26" ry="22" fill="#74c69d" stroke="#2d6a4f" stroke-width="2.2"/>
          <ellipse cx="63" cy="83" rx="16" ry="18" fill="#d8f3dc"/>
          ${sheen(64, 48, 26, 22)}
          ${eyes(53, 74, 45, 4.8)}
          <circle cx="44" cy="54" r="4" fill="#ff8fa3" opacity=".7"/><circle cx="82" cy="54" r="4" fill="#ff8fa3" opacity=".7"/>
          ${face(
            '<path d="M52 55Q64 65 76 55" fill="none" stroke="#1b4332" stroke-width="2.8" stroke-linecap="round"/><polygon points="58,58 61,63 64,58" fill="#fff"/><polygon points="66,58 69,63 72,58" fill="#fff"/>',
            '<ellipse cx="64" cy="59" rx="4" ry="5" fill="#1b4332"/>',
            '<path d="M54 61Q64 55 74 61" fill="none" stroke="#1b4332" stroke-width="2.8" stroke-linecap="round"/>'
          )}`, 51, 51);

      case 'robot':
        return wrap(`
          <path d="M60 28V14" stroke="#4cc9f0" stroke-width="4" stroke-linecap="round"/>
          <circle cx="60" cy="12" r="6" fill="#ffd166" stroke="#3a86ff" stroke-width="2"/>
          <rect x="20" y="45" width="9" height="20" rx="4" fill="#ffbe0b" stroke="#3a86ff" stroke-width="2"/>
          <rect x="91" y="45" width="9" height="20" rx="4" fill="#ffbe0b" stroke="#3a86ff" stroke-width="2"/>
          <rect x="36" y="79" width="48" height="28" rx="10" fill="#48cae4" stroke="#0077b6" stroke-width="2.2"/>
          <circle cx="60" cy="93" r="7" fill="#ff4f8b" stroke="#fff" stroke-width="2"/>
          <rect x="28" y="28" width="64" height="48" rx="14" fill="#90e0ef" stroke="#0077b6" stroke-width="2.5"/>
          <rect x="35" y="35" width="50" height="24" rx="8" fill="#03045e"/>
          ${sheen(60, 52, 32, 24)}
          ${eyes(47, 73, 47, 5, '#4cc9f0')}
          ${face(
            '<rect x="44" y="63" width="32" height="7" rx="3.5" fill="#fff" stroke="#0077b6" stroke-width="1.8"/>',
            '<ellipse cx="60" cy="67" rx="4" ry="5" fill="#03045e"/>',
            '<path d="M48 70Q60 63 72 70" fill="none" stroke="#03045e" stroke-width="3" stroke-linecap="round"/>'
          )}`, 45, 54);

      case 'owl':
      default:
        return wrap(`
          <ellipse cx="60" cy="72" rx="31" ry="34" fill="#7b2cbf" stroke="#5a189a" stroke-width="2.2"/>
          <ellipse cx="60" cy="83" rx="19" ry="20" fill="#ffd166"/>
          <path d="M50 78q5 4 10 0 5 4 10 0M50 88q5 4 10 0 5 4 10 0" fill="none" stroke="#f4a940" stroke-width="2" stroke-linecap="round"/>
          ${sheen(60, 72, 31, 34)}
          <ellipse cx="29" cy="76" rx="9" ry="18" transform="rotate(14 29 76)" fill="#5a189a"/>
          <ellipse cx="91" cy="76" rx="9" ry="18" transform="rotate(-14 91 76)" fill="#5a189a"/>
          <polygon points="36,42 60,6 84,42" fill="#3c096c" stroke="#ffbe0b" stroke-width="2"/>
          <ellipse cx="60" cy="42" rx="32" ry="6" fill="#5a189a" stroke="#ffbe0b" stroke-width="2"/>
          <path d="M60 22l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#ffbe0b"/>
          <circle cx="46" cy="58" r="11" fill="#fff8e7" stroke="#ff9f1c" stroke-width="3"/>
          <circle cx="74" cy="58" r="11" fill="#fff8e7" stroke="#ff9f1c" stroke-width="3"/>
          <path d="M57 58h6" stroke="#ff9f1c" stroke-width="3"/>
          ${eyes(46, 74, 58, 4.8)}
          <polygon points="60,71 55,63 65,63" fill="#ff9f1c" stroke="#e85d04" stroke-width="1.5"/>`, 44, 66);
    }
  }

  // ---------- sound (Web Audio blips, from the original) ----------
  const SoundFX = (() => {
    let ctx = null;
    let enabled = store.get('sound', true) !== false;

    function getCtx() {
      if (!enabled) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, duration, type = 'sine', gain = 0.08, delay = 0) {
      const audio = getCtx();
      if (!audio) return;
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      vol.gain.setValueAtTime(0.001, now);
      vol.gain.exponentialRampToValueAtTime(gain, now + 0.015);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(vol);
      vol.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      isEnabled: () => enabled,
      toggle: () => (enabled = !enabled),
      tick: (step = 0) => tone(420 + step * 30, 0.06, 'triangle', 0.045),
      found: () => {
        tone(523.25, 0.14, 'triangle', 0.09, 0);
        tone(659.25, 0.14, 'triangle', 0.09, 0.07);
        tone(783.99, 0.22, 'triangle', 0.1, 0.14);
      },
      hint: () => {
        tone(698.46, 0.12, 'sine', 0.08, 0);
        tone(880, 0.22, 'sine', 0.08, 0.09);
      },
      oops: () => {
        tone(260, 0.16, 'sawtooth', 0.06, 0);
        tone(185, 0.24, 'sawtooth', 0.06, 0.11);
      },
      win: () => [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, 0.24, 'triangle', 0.09, i * 0.09)),
      lose: () => {
        tone(330, 0.22, 'triangle', 0.08, 0);
        tone(293.66, 0.22, 'triangle', 0.08, 0.16);
        tone(246.94, 0.35, 'triangle', 0.08, 0.32);
      },
    };
  })();

  // ---------- confetti (from the original, drawn inside the result dialog) ----------
  const Confetti = (() => {
    const canvas = $('confetti');
    const ctx = canvas.getContext('2d');
    let pieces = [];
    let rafId = 0;

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces = pieces.filter((p) => p.life > 0);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        }
        ctx.restore();
      }
      rafId = pieces.length ? requestAnimationFrame(loop) : 0;
    }

    return {
      burst(colors, count = 150) {
        if (!motionOK()) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        for (let i = 0; i < count; i++) {
          pieces.push({
            x: canvas.width * (0.15 + Math.random() * 0.7),
            y: canvas.height * 0.32,
            vx: (Math.random() - 0.5) * 13,
            vy: -Math.random() * 11 - 3,
            size: 7 + Math.random() * 7,
            color: colors[i % colors.length],
            round: i % 3 === 0,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.3,
            life: 120 + Math.random() * 50,
          });
        }
        if (!rafId) loop();
      },
    };
  })();

  // ---------- state + elements ----------
  const savedDiff = store.get('difficulty', 'easy');
  const state = {
    worldIndex: 0,
    difficulty: W.DIFFICULTIES[savedDiff] ? savedDiff : 'easy',
    bank: 0, // score banked from finished (won) rounds; HUD shows bank + round.points
    round: null,
    askWord: null,
    cleared: new Set(store.get('cleared', [])),
    cells: [],
    drag: null, // { start, moved, path }
    anchor: null, // first letter of a tap / keyboard selection
    focus: { r: 0, c: 0 },
    hoverKey: '',
    busy: false,
    typer: 0,
    moodTimer: 0,
    previewTimer: 0,
    wrongTimer: 0,
    dealTimer: 0,
  };

  const el = {
    motes: $('motes'),
    parade: $('parade'),
    track: $('world-track'),
    mapResume: $('map-resume'),
    customForm: $('custom-form'),
    customInput: $('custom-input'),
    customBtn: $('custom-btn'),
    creatorStatus: $('creator-status'),
    playTitle: $('play-title'),
    toMap: $('to-map'),
    hudIcon: $('hud-icon'),
    hudWorld: $('hud-world'),
    hearts: $('hearts'),
    score: $('score'),
    scorePill: $('score-pill'),
    streak: $('streak'),
    streakN: $('streak-n'),
    soundBtn: $('sound-btn'),
    buddy: $('buddy'),
    bubble: $('bubble'),
    bubbleText: $('bubble-text'),
    buddyName: $('buddy-name'),
    buddyRole: $('buddy-role'),
    bank: $('bank'),
    progress: $('progress'),
    progressFill: $('progress-fill'),
    preview: $('preview'),
    board: $('board'),
    boardInner: $('board-inner'),
    caps: $('caps'),
    capsFound: $('caps-found'),
    capLive: $('cap-live'),
    grid: $('grid'),
    hintBtn: $('hint-btn'),
    hintCount: $('hint-count'),
    askBtn: $('ask-btn'),
    askName: $('ask-name'),
    askPanel: $('ask-panel'),
    askSelect: $('ask-select'),
    askInput: $('ask-input'),
    askReply: $('ask-reply'),
    announcer: $('announcer'),
    modal: $('modal'),
    modalCard: document.querySelector('.modal-card'),
    modalBuddy: $('modal-buddy'),
    modalTitle: $('modal-title'),
    modalMsg: $('modal-msg'),
    modalBody: $('modal-body'),
    modalActions: $('modal-actions'),
  };

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const playable = () => Boolean(state.round) && !state.round.won && !state.round.over;
  const shortName = (name) => name.split(' the ')[0];
  const firstUnfound = () => state.round.world.words.find((w) => !state.round.found.has(w)) || state.round.world.words[0];
  const letterAt = ({ r, c }) => state.round.puzzle.grid[r][c];
  const palStyle = (pal) => ['g1', 'g2', 'g3', 'p', 's', 't', 'b'].map((k) => `--${k}:${pal[k]}`).join(';');

  function announce(msg) {
    el.announcer.textContent = '';
    requestAnimationFrame(() => {
      el.announcer.textContent = msg;
    });
  }

  // ---------- theme + phases ----------
  function applyTheme(world) {
    const s = document.body.style;
    for (const k of ['g1', 'g2', 'g3', 'p', 's', 't', 'b']) s.setProperty(`--${k}`, world.pal[k]);
    document.body.dataset.world = world.id.startsWith('custom-') ? 'custom' : world.id;
    document.body.dataset.dark = String(Boolean(world.dark));
    themeMeta.content = world.pal.g1;
  }

  function setPhase(phase) {
    document.body.dataset.phase = phase;
    if (phase !== 'play') closeAsk(false);
    if (phase === 'map') showMap(state.worldIndex);
    window.scrollTo(0, 0);
  }

  // ---------- world map ----------
  function showMap(centerIndex) {
    const r = state.round;
    const live = r && !r.won && !r.over;
    el.mapResume.hidden = !live;
    if (live) el.mapResume.textContent = `↩ Back to ${r.world.name}`;

    el.track.innerHTML = WORLDS.map((w, i) => {
      const inProgress = live && r.world === w && r.difficulty === state.difficulty;
      const done = state.cleared.has(w.id);
      const label = `${w.name}. Buddy: ${w.character.name}. ${w.words.length} words.${done ? ' Cleared.' : ''}${inProgress ? ' In progress, continue playing.' : ''}`;
      return `<li style="--i:${i}"><button type="button" class="world-card" data-index="${i}" style="${palStyle(w.pal)}" aria-label="${esc(label)}">
        <span class="wc-art wc-${w.id.startsWith('custom-') ? 'custom' : w.id}"></span>
        <span class="wc-icon" aria-hidden="true">${esc(w.icon)}</span>
        <span class="wc-badges" aria-hidden="true">${done ? '<span class="wc-badge done">★ Cleared</span>' : ''}${inProgress ? '<span class="wc-badge live">In progress</span>' : ''}</span>
        <span class="wc-buddy buddy" aria-hidden="true">${buddySVG(w.character.id)}</span>
        <span class="wc-plate" aria-hidden="true"><span class="wc-name">${esc(w.name)}</span><span class="wc-meta">${esc(w.character.name)} · ${w.words.length} words</span></span>
      </button></li>`;
    }).join('');

    requestAnimationFrame(() => {
      const card = el.track.querySelector(`[data-index="${centerIndex}"]`);
      if (card) centerCard(card, false);
      previewCentered();
    });
  }

  function centerCard(card, smooth) {
    el.track.scrollTo({
      left: card.offsetLeft - (el.track.clientWidth - card.offsetWidth) / 2,
      behavior: smooth && motionOK() ? 'smooth' : 'auto',
    });
  }

  // As the carousel scrolls, the sky morphs into the centred world.
  let previewRaf = 0;
  function previewCentered() {
    previewRaf = 0;
    if (document.body.dataset.phase !== 'map') return;
    const mid = el.track.scrollLeft + el.track.clientWidth / 2;
    let best = null;
    let bestD = Infinity;
    for (const card of el.track.querySelectorAll('.world-card')) {
      const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = card;
      }
    }
    if (!best || best.classList.contains('is-center')) return;
    el.track.querySelectorAll('.is-center').forEach((c) => c.classList.remove('is-center'));
    best.classList.add('is-center');
    applyTheme(WORLDS[Number(best.dataset.index)]);
  }

  function stepCarousel(dir) {
    const cards = [...el.track.querySelectorAll('.world-card')];
    const i = cards.findIndex((c) => c.classList.contains('is-center'));
    const next = cards[Math.max(0, Math.min(cards.length - 1, i + dir))];
    if (next) centerCard(next, true);
    return next;
  }

  function chooseWorld(index) {
    const r = state.round;
    const resume = r && index === state.worldIndex && r.difficulty === state.difficulty && !r.won && !r.over;
    state.worldIndex = index;
    if (resume) applyTheme(r.world);
    else startRound();
    setPhase('play');
    el.playTitle.focus({ preventScroll: true });
  }

  // ---------- round setup ----------
  function startRound() {
    if (state.round && state.round.won) state.bank += state.round.points; // unfinished rounds don't keep points
    const world = WORLDS[state.worldIndex];
    const round = W.newRound(world, state.difficulty);
    state.round = round;
    state.askWord = world.words[0];
    state.anchor = null;
    state.drag = null;
    state.focus = { r: 0, c: 0 };
    [state.previewTimer, state.wrongTimer, state.moodTimer].forEach(clearTimeout);

    applyTheme(world);
    el.hudIcon.textContent = world.icon;
    el.hudWorld.textContent = world.name;
    el.toMap.setAttribute('aria-label', `World map. Current world: ${world.name}`);
    el.buddyName.textContent = world.character.name;
    el.buddyRole.textContent = world.character.role;
    el.askName.textContent = shortName(world.character.name);

    renderGrid();
    renderCaps();
    hideLive();
    refreshTiles();
    renderBank();
    renderHearts();
    syncAskSelect();
    updateHUD(true);
    el.askReply.textContent = '🕵️ Every word is a mystery! Pick one and ask me about it.';
    say('happy', world.character.quotes.start, false);
    setPreview();
  }

  function renderGrid() {
    const { grid, size } = state.round.puzzle;
    const frag = document.createDocumentFragment();
    state.cells = [];
    for (let r = 0; r < size; r++) {
      const row = document.createElement('div');
      row.className = 'row';
      row.setAttribute('role', 'row');
      const line = [];
      for (let c = 0; c < size; c++) {
        const t = document.createElement('div');
        t.className = 'tile';
        t.setAttribute('role', 'gridcell');
        t.tabIndex = r === 0 && c === 0 ? 0 : -1;
        t.dataset.r = r;
        t.dataset.c = c;
        t.style.setProperty('--d', `${(r + c) * 22}ms`);
        t.textContent = grid[r][c];
        t.setAttribute('aria-label', `${grid[r][c]}, row ${r + 1}, column ${c + 1}`);
        row.appendChild(t);
        line.push(t);
      }
      frag.appendChild(row);
      state.cells.push(line);
    }
    el.grid.replaceChildren(frag);
    el.boardInner.style.setProperty('--n', size);
    el.caps.setAttribute('viewBox', `0 0 ${size} ${size}`);
    clearTimeout(state.dealTimer);
    if (motionOK()) {
      el.grid.classList.add('dealing');
      state.dealTimer = setTimeout(() => el.grid.classList.remove('dealing'), size * 44 + 600);
    }
  }

  // ---------- highlighter capsules (an SVG under the tiles, one unit per cell) ----------
  const SVGNS = 'http://www.w3.org/2000/svg';
  const capPath = (a, b) => `M${a.c + 0.5} ${a.r + 0.5}L${b.c + 0.5} ${b.r + 0.5}`;

  function addCap(color, coords, animate) {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', capPath(coords[0], coords[coords.length - 1]));
    p.setAttribute('pathLength', '1');
    p.setAttribute('class', animate && motionOK() ? 'cap draw' : 'cap');
    p.style.stroke = color;
    el.capsFound.appendChild(p);
  }

  function renderCaps() {
    el.capsFound.replaceChildren();
    for (const f of state.round.found.values()) addCap(f.color, f.coords, false);
  }

  function showLive(from, to) {
    el.capLive.setAttribute('d', capPath(from, to));
    el.capLive.style.stroke = WORD_COLORS[state.round.found.size % WORD_COLORS.length];
    el.capLive.classList.remove('wrong');
    el.capLive.classList.add('on');
  }

  function hideLive() {
    el.capLive.classList.remove('on', 'wrong');
  }

  function refreshTiles(path = []) {
    const r = state.round;
    const sel = new Set(path.map((p) => W.cellKey(p.r, p.c)));
    const found = new Set();
    for (const f of r.found.values()) f.coords.forEach((p) => found.add(W.cellKey(p.r, p.c)));
    const anchorKey = state.anchor ? W.cellKey(state.anchor.r, state.anchor.c) : '';
    state.cells.forEach((line, rr) =>
      line.forEach((t, cc) => {
        const k = W.cellKey(rr, cc);
        const isSel = sel.has(k) || k === anchorKey;
        t.classList.toggle('sel', sel.has(k));
        t.classList.toggle('found', found.has(k));
        t.classList.toggle('hint', r.hintCells.has(k) && !found.has(k));
        t.classList.toggle('anchor', k === anchorKey);
        if (t.getAttribute('aria-selected') !== String(isSel)) t.setAttribute('aria-selected', String(isSel));
      })
    );
  }

  // ---------- selection preview pill ----------
  function setPreview(path) {
    clearTimeout(state.previewTimer);
    const r = state.round;
    const p = el.preview;
    p.className = 'preview';
    if (path && path.length) {
      p.classList.add('is-sel');
      p.innerHTML = path.map((c) => `<span class="pl">${letterAt(c)}</span>`).join('');
    } else if (r.won) {
      p.classList.add('is-good');
      p.textContent = '🏆 World cleared! Tap New grid or pick another world.';
    } else if (r.over) {
      p.classList.add('is-bad');
      p.textContent = '💔 Out of hearts. Tap New grid to try again.';
    } else if (state.anchor) {
      p.classList.add('is-sel');
      p.innerHTML = `<span class="pl">${letterAt(state.anchor)}</span><span class="pt">now pick the last letter</span>`;
    } else {
      p.textContent = 'Drag across the letters, or tap the first and last letter';
    }
  }

  function flashPreview(kind, html) {
    clearTimeout(state.previewTimer);
    el.preview.className = `preview is-${kind}`;
    if (motionOK()) restartClass(el.preview, 'flash');
    el.preview.innerHTML = html;
    state.previewTimer = setTimeout(() => {
      if (!state.drag) setPreview();
    }, 1600);
  }

  // ---------- pointer + keyboard input ----------
  function pointerCell(e) {
    const rect = el.grid.getBoundingClientRect();
    const n = state.round.puzzle.size;
    return { x: ((e.clientX - rect.left) / rect.width) * n, y: ((e.clientY - rect.top) / rect.height) * n };
  }

  function clampCell({ x, y }) {
    const n = state.round.puzzle.size;
    return { r: Math.min(n - 1, Math.max(0, Math.floor(y))), c: Math.min(n - 1, Math.max(0, Math.floor(x))) };
  }

  function moveFocus(cell, doFocus) {
    const prev = state.cells[state.focus.r] && state.cells[state.focus.r][state.focus.c];
    if (prev) prev.tabIndex = -1;
    state.focus = cell;
    const t = state.cells[cell.r][cell.c];
    t.tabIndex = 0;
    if (doFocus) t.focus();
  }

  function clearSelection() {
    state.anchor = null;
    state.hoverKey = '';
    hideLive();
    refreshTiles();
    setPreview();
  }

  // Tap / Enter on a letter: first one starts a selection, second one finishes it.
  function tapCell(cell) {
    if (!playable()) return;
    clearTimeout(state.wrongTimer);
    const a = state.anchor;
    if (!a) {
      state.anchor = cell;
      state.hoverKey = '';
      SoundFX.tick(0);
      hideLive();
      refreshTiles();
      setPreview();
      announce(`First letter ${letterAt(cell)}. Now pick the last letter.`);
      return;
    }
    if (a.r === cell.r && a.c === cell.c) {
      clearSelection();
      return;
    }
    state.anchor = null;
    state.hoverKey = '';
    commit(W.computeLinePath(a, cell, state.round.puzzle.size));
  }

  function previewFromAnchor(cell) {
    const key = W.cellKey(cell.r, cell.c);
    if (key === state.hoverKey) return;
    state.hoverKey = key;
    const path = W.computeLinePath(state.anchor, cell, state.round.puzzle.size);
    showLive(state.anchor, path[path.length - 1]);
    refreshTiles(path);
    setPreview(path.length > 1 ? path : null);
  }

  function dragTo(pt) {
    const d = state.drag;
    if (Math.floor(pt.x) !== d.start.c || Math.floor(pt.y) !== d.start.r) d.moved = true;
    const snap = W.snapDrag(d.start, pt.x, pt.y, state.round.puzzle.size);
    showLive(d.start, { r: d.start.r + snap.dr * snap.t, c: d.start.c + snap.dc * snap.t });
    const last = snap.path[snap.path.length - 1];
    const prev = d.path[d.path.length - 1];
    if (snap.path.length !== d.path.length || last.r !== prev.r || last.c !== prev.c) {
      d.path = snap.path;
      SoundFX.tick(Math.min(8, d.path.length));
      refreshTiles(d.path);
      setPreview(d.path);
    }
  }

  el.grid.addEventListener('pointerdown', (e) => {
    if (!playable() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const pt = pointerCell(e);
    const cell = clampCell(pt);
    moveFocus(cell, false);
    if (state.anchor) {
      tapCell(cell); // second tap of a two-tap selection
      return;
    }
    clearTimeout(state.wrongTimer);
    state.drag = { start: cell, moved: false, path: [cell] };
    try {
      el.grid.setPointerCapture(e.pointerId);
    } catch {
      // capture is a nicety; dragging still works without it
    }
    SoundFX.tick(0);
    refreshTiles(state.drag.path);
    setPreview(state.drag.path);
    dragTo(pt);
  });

  el.grid.addEventListener('pointermove', (e) => {
    if (state.drag) dragTo(pointerCell(e));
    else if (state.anchor && e.pointerType === 'mouse' && playable()) previewFromAnchor(clampCell(pointerCell(e)));
  });

  el.grid.addEventListener('pointerup', () => {
    const d = state.drag;
    if (!d) return;
    state.drag = null;
    if (!d.moved) {
      tapCell(d.start); // a tap, not a drag: it becomes the first letter
    } else if (d.path.length >= 2) {
      commit(d.path);
    } else {
      clearSelection();
    }
  });

  el.grid.addEventListener('pointercancel', () => {
    if (!state.drag) return;
    state.drag = null;
    clearSelection();
  });

  el.grid.addEventListener('keydown', (e) => {
    if (!state.round) return;
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      const n = state.round.puzzle.size;
      const cell = {
        r: Math.min(n - 1, Math.max(0, state.focus.r + step[0])),
        c: Math.min(n - 1, Math.max(0, state.focus.c + step[1])),
      };
      moveFocus(cell, true);
      if (state.anchor && playable()) previewFromAnchor(cell);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      tapCell(state.focus);
    } else if (e.key === 'Escape' && state.anchor) {
      e.preventDefault();
      e.stopPropagation();
      clearSelection();
      announce('Selection cancelled.');
    }
  });

  el.grid.addEventListener('focusin', (e) => {
    const t = e.target.closest('.tile');
    if (t) moveFocus({ r: Number(t.dataset.r), c: Number(t.dataset.c) }, false);
  });

  // one-shot tile animations clean themselves up so they never replay
  el.grid.addEventListener('animationend', (e) => {
    if (e.target.classList) e.target.classList.remove('pop', 'bad', 'reveal');
  });

  // ---------- results ----------
  function commit(path) {
    const res = W.submitPath(state.round, path);
    if (res.type === 'found') return onFound(res);
    if (res.type === 'wrong') return onWrong(res, path);
    clearSelection();
    if (res.type === 'repeat') {
      say('happy', `You already found ${res.word}! Keep hunting!`);
      flashPreview('info', `Already found <b>${res.word}</b>`);
    }
    return undefined;
  }

  function onFound(res) {
    const r = state.round;
    const world = r.world;
    hideLive();
    addCap(res.color, res.path, true);
    refreshTiles();
    res.path.forEach((p, i) => {
      const t = state.cells[p.r][p.c];
      t.style.setProperty('--i', i);
      if (motionOK()) restartClass(t, 'pop');
      t.setAttribute('aria-label', `${t.textContent}, row ${p.r + 1}, column ${p.c + 1}, part of ${res.word}`);
    });
    flyLetters(res);
    floatPoints(res);
    SoundFX.found();

    let quote = pick(world.character.quotes.found).replace('{WORD}', res.word);
    if (res.bonusHint) {
      quote = `🔥 ${r.streak}-word streak! You earned +1 Bonus Hint! (${res.word} found!)`;
      if (motionOK()) restartClass(el.hintBtn, 'bonus');
    }
    say('excited', quote);
    if (state.askWord === res.word) state.askWord = firstUnfound();
    syncAskSelect();
    updateHUD();
    flashPreview('good', `✓ <b>${res.word}</b> +${res.points}`);
    announce(`Found ${res.word}! Plus ${res.points} points.${res.bonusHint ? ' Streak bonus: one extra hint.' : ''}`);

    if (res.won) {
      state.cleared.add(world.id);
      store.set('cleared', [...state.cleared]);
      setTimeout(showWin, motionOK() ? 1150 : 150);
    }
  }

  function onWrong(res, path) {
    const r = state.round;
    const world = r.world;
    SoundFX.oops();
    refreshTiles();
    if (motionOK()) {
      showLive(path[0], path[path.length - 1]);
      el.capLive.classList.add('wrong');
      path.forEach((p) => restartClass(state.cells[p.r][p.c], 'bad'));
      restartClass(el.board, 'shake');
      clearTimeout(state.wrongTimer);
      state.wrongTimer = setTimeout(() => {
        if (!state.drag && !state.anchor) hideLive();
      }, 560);
    } else {
      hideLive();
    }
    breakHeart(r.lives);
    updateHUD();
    flashPreview('bad', '✗ Not a mystery word');

    if (res.lost) {
      say('sad', world.character.quotes.lose, false);
      announce('Not a mystery word. Out of hearts!');
      setTimeout(showLose, motionOK() ? 950 : 150);
    } else {
      const livesText = r.lives === 1 ? '1 life' : `${r.lives} lives`;
      say('oops', pick(world.character.quotes.oops).replace('{LIVES}', livesText));
      announce(`Not a mystery word. ${livesText} left.`);
    }
  }

  // The found letters hop off the board and land in their word-bank slots.
  function flyLetters(res) {
    const animate = motionOK();
    renderBank(animate ? res.word : null);
    if (!animate) return;
    const idx = state.round.world.words.indexOf(res.word);
    const slots = el.bank.querySelectorAll(`[data-i="${idx}"] .slot`);
    const n = res.path.length;
    res.path.forEach((p, i) => {
      const si = res.forward ? i : n - 1 - i;
      const slot = slots[si];
      if (!slot) return;
      const from = state.cells[p.r][p.c].getBoundingClientRect();
      const to = slot.getBoundingClientRect();
      const fly = document.createElement('span');
      fly.className = 'flyer';
      fly.textContent = res.word[si];
      fly.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;font-size:${from.height * 0.52}px;--wc:${res.color}`;
      document.body.appendChild(fly);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const scale = Math.max(0.3, to.height / Math.max(1, from.height));
      const anim = fly.animate(
        [
          { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
          { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 70}px) scale(1.25) rotate(${i % 2 ? 14 : -14}deg)`, offset: 0.4 },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(0deg)` },
        ],
        { duration: 760, delay: 280 + i * 60, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'both' }
      );
      const land = () => {
        fly.remove();
        slot.textContent = res.word[si];
        slot.classList.add('landed'); // not 'land': that class is the scenery's ground SVG
      };
      anim.onfinish = land;
      anim.oncancel = land;
    });
  }

  function floatPoints(res) {
    if (!motionOK()) return;
    const n = state.round.puzzle.size;
    const a = res.path[0];
    const b = res.path[res.path.length - 1];
    const tag = document.createElement('span');
    tag.className = 'pts';
    tag.textContent = `+${res.points}`;
    tag.style.left = `${(((a.c + b.c) / 2 + 0.5) / n) * 100}%`;
    tag.style.top = `${(((a.r + b.r) / 2 + 0.5) / n) * 100}%`;
    tag.style.setProperty('--wc', res.color);
    el.boardInner.appendChild(tag);
    tag.addEventListener('animationend', () => tag.remove());
  }

  function doHint() {
    const r = state.round;
    const res = W.useHint(r);
    if (!res) return;
    const label = W.wordLabel(r, res.target.word);
    const quote = res.both
      ? `Extra sparkle! Look between the two gold stars ★ for ${label} (${res.dir})!`
      : r.world.character.quotes.hint.replace('{WORD}', label).replace('{DIR}', res.dir);
    SoundFX.hint();
    say('hint', quote);
    refreshTiles();
    renderBank();
    updateHUD();
    if (motionOK()) res.cells.forEach((p) => restartClass(state.cells[p.r][p.c], 'reveal'));
    const [s, e] = res.cells;
    const dir = res.dir.replace(/[^\w -]/g, '').trim();
    announce(`Hint for ${label}: starts at row ${s.r + 1}, column ${s.c + 1}${e ? `, ends at row ${e.r + 1}, column ${e.c + 1}` : ''}, heading ${dir}.`);
  }

  // ---------- HUD ----------
  const HEART = 'M16 28L4.5 16.5C1 13 1 7.5 4.5 4.5 8 1.5 13 2.5 16 6.5 19 2.5 24 1.5 27.5 4.5 31 7.5 31 13 27.5 16.5Z';
  const HEART_L = 'M16 6.5C13 2.5 8 1.5 4.5 4.5 1 7.5 1 13 4.5 16.5L16 28 14 22 17.5 17 14.5 12Z';
  const HEART_R = 'M16 6.5C19 2.5 24 1.5 27.5 4.5 31 7.5 31 13 27.5 16.5L16 28 14 22 17.5 17 14.5 12Z';
  el.hearts.innerHTML = Array.from(
    { length: RULES.lives },
    () =>
      `<span class="heart alive"><svg viewBox="0 0 32 30" aria-hidden="true" focusable="false"><path class="h-empty" d="${HEART}"/><g class="h-whole"><path d="${HEART}"/><path class="h-shine" d="M7.6 7.6c-1.8.9-2.7 2.6-2.4 4.5"/></g><path class="h-half h-l" d="${HEART_L}"/><path class="h-half h-r" d="${HEART_R}"/></svg></span>`
  ).join('');

  function heartsLabel() {
    el.hearts.setAttribute('aria-label', `${state.round.lives} of ${RULES.lives} hearts left`);
  }

  function renderHearts() {
    [...el.hearts.children].forEach((h, i) => {
      h.className = `heart ${i < state.round.lives ? 'alive' : 'lost'}`;
    });
    heartsLabel();
  }

  function breakHeart(i) {
    heartsLabel();
    const h = el.hearts.children[i];
    if (!h) return;
    if (!motionOK()) {
      h.className = 'heart lost';
      return;
    }
    h.className = 'heart breaking';
    setTimeout(() => {
      if (h.classList.contains('breaking')) h.className = 'heart lost';
    }, 950);
  }

  function updateHUD(instant = false) {
    const r = state.round;
    const total = state.bank + r.points;
    const shown = Number(el.score.dataset.v || 0);
    el.score.dataset.v = total;
    if (instant || !motionOK() || shown === total) {
      el.score.textContent = total;
    } else {
      restartClass(el.scorePill, 'bump');
      tween(700, (k) => {
        if (Number(el.score.dataset.v) === total) el.score.textContent = Math.round(shown + (total - shown) * k);
      });
    }
    if (String(r.streak) !== el.streakN.textContent && r.streak > 0 && motionOK()) restartClass(el.streak, 'bump');
    el.streakN.textContent = r.streak;
    el.streak.classList.toggle('hot', r.streak > 0);
    el.hintCount.textContent = r.hintsLeft;
    el.hintBtn.disabled = r.hintsLeft <= 0 || r.over || r.won;
    el.hintBtn.setAttribute('aria-label', `Hint, ${r.hintsLeft} left`);
    el.progress.textContent = `${r.found.size} / ${r.world.words.length}`;
    el.progressFill.style.width = `${(r.found.size / r.world.words.length) * 100}%`;
  }

  // ---------- word bank + ask panel ----------
  function renderBank(pending) {
    const r = state.round;
    el.bank.innerHTML = r.world.words
      .map((w, i) => {
        const f = r.found.get(w);
        const hinted = r.hinted.has(w);
        const showLetters = f && w !== pending;
        const slots = Array.from(w, (ch) => `<span class="slot">${showLetters ? ch : ''}</span>`).join('');
        const label = f ? `${w}, found` : `Mystery word ${i + 1}, ${w.length} letters${hinted ? ', hint shown' : ''}`;
        const cls = `word${f ? ' found' : ''}${hinted ? ' hinted' : ''}${state.askWord === w ? ' asking' : ''}`;
        return `<li data-i="${i}"><button type="button" class="${cls}"${f ? ` style="--wc:${f.color}"` : ''} aria-label="${label}. Ask about it."><span class="num">${i + 1}</span><span class="slots">${slots}</span>${hinted ? '<span class="star" aria-hidden="true">★</span>' : ''}</button></li>`;
      })
      .join('');
  }

  function syncAskSelect() {
    const r = state.round;
    if (!r.world.words.includes(state.askWord)) state.askWord = firstUnfound();
    el.askSelect.innerHTML = r.world.words
      .map((w, i) => `<option value="${w}">${r.found.has(w) ? `${w} ✓` : `Mystery #${i + 1} · ${w.length} letters`}</option>`)
      .join('');
    el.askSelect.value = state.askWord;
  }

  function selectAskWord(word) {
    state.askWord = word;
    el.askSelect.value = word;
    el.bank.querySelectorAll('.word').forEach((b, i) => b.classList.toggle('asking', state.round.world.words[i] === word));
    el.askReply.textContent = `Ready! Ask me anything about ${W.wordLabel(state.round, word)}.`;
  }

  function ask(question, intent) {
    const res = W.answerQuestion(state.round, state.askWord, question, intent);
    SoundFX.hint();
    el.askReply.textContent = res.text;
    if (motionOK()) restartClass(el.askReply, 'fresh');
    say(res.mood, res.text);
  }

  function openAsk() {
    el.askPanel.hidden = false;
    el.askBtn.setAttribute('aria-expanded', 'true');
    document.body.dataset.ask = 'open';
    el.askSelect.focus({ preventScroll: true });
  }

  function closeAsk(returnFocus = true) {
    if (el.askPanel.hidden) return;
    el.askPanel.hidden = true;
    el.askBtn.setAttribute('aria-expanded', 'false');
    delete document.body.dataset.ask;
    if (returnFocus) el.askBtn.focus({ preventScroll: true });
  }

  // ---------- buddy speech (typewriter) ----------
  function setMood(mood) {
    el.buddy.dataset.mood = mood;
    el.buddy.innerHTML = buddySVG(state.round.world.character.id, mood);
    if (motionOK()) restartClass(el.buddy, 'swap');
  }

  function typeText(text) {
    clearInterval(state.typer);
    const p = el.bubbleText;
    if (!motionOK()) {
      p.textContent = text;
      return;
    }
    restartClass(el.bubble, 'pop');
    const chars = Array.from(text); // emoji-safe
    const shown = document.createTextNode('');
    const ghost = document.createElement('span'); // keeps the bubble at full size while typing
    ghost.className = 'ghost';
    ghost.textContent = text;
    p.replaceChildren(shown, ghost);
    let i = 0;
    state.typer = setInterval(() => {
      i = Math.min(chars.length, i + 2);
      shown.data = chars.slice(0, i).join('');
      ghost.textContent = chars.slice(i).join('');
      if (i >= chars.length) {
        clearInterval(state.typer);
        p.textContent = text;
      }
    }, 26);
  }

  function say(mood, text, autoReset = true) {
    setMood(mood);
    if (text) typeText(text);
    clearTimeout(state.moodTimer);
    if (autoReset && !['happy', 'sad', 'celebrate'].includes(mood)) {
      state.moodTimer = setTimeout(() => {
        if (playable()) setMood('happy');
      }, 1900);
    }
  }

  // ---------- modals ----------
  function openModal({ kind, mood, charId, title, message, html = '', actions = [] }) {
    el.modalCard.dataset.kind = kind;
    el.modalBuddy.dataset.mood = mood;
    el.modalBuddy.innerHTML = buddySVG(charId, mood);
    el.modalTitle.textContent = title;
    el.modalMsg.textContent = message;
    el.modalBody.innerHTML = html;
    el.modalActions.replaceChildren(
      ...actions.map((a) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `btn ${a.primary ? 'btn-primary' : 'btn-soft'}`;
        b.textContent = a.label;
        b.addEventListener('click', a.fn);
        return b;
      })
    );
    if (el.modal.open) el.modal.close();
    el.modal.showModal();
    if (motionOK()) restartClass(el.modalCard, 'in');
  }

  function closeModal() {
    if (el.modal.open) el.modal.close();
  }

  async function runTally() {
    for (const dd of el.modalBody.querySelectorAll('dd[data-to]')) {
      const to = Number(dd.dataset.to);
      const fmt = (v) => `${'plus' in dd.dataset ? '+' : ''}${v}${dd.dataset.of ? ` / ${dd.dataset.of}` : ''}`;
      if (!motionOK()) {
        dd.textContent = fmt(to);
        continue;
      }
      await tween(Math.min(900, 300 + to), (k) => {
        dd.textContent = fmt(Math.round(to * k));
      });
      SoundFX.tick(5);
    }
  }

  const starsHTML = (n) =>
    `<div class="stars" role="img" aria-label="${n} of ${RULES.lives} stars">${Array.from(
      { length: RULES.lives },
      (_, i) => `<svg class="star-i${i < n ? ' on' : ''}" style="--i:${i}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-star"/></svg>`
    ).join('')}</div>`;

  function showWin() {
    const r = state.round;
    if (!r.won) return; // a new grid may have started during the pause
    const world = r.world;
    const nextIndex = (state.worldIndex + 1) % WORLDS.length;
    const next = WORLDS[nextIndex];
    const total = state.bank + r.points;
    SoundFX.win();
    say('celebrate', world.character.quotes.win, false);
    openModal({
      kind: 'win',
      mood: 'celebrate',
      charId: world.character.id,
      title: `${world.name} complete!`,
      message: world.character.quotes.win,
      html: `${starsHTML(r.lives)}<dl class="tally">
        <div><dt>Words found</dt><dd data-to="${r.points - r.lifeBonus}">0</dd></div>
        <div><dt>Heart bonus <span aria-hidden="true">${'❤️'.repeat(r.lives)}</span></dt><dd data-to="${r.lifeBonus}" data-plus>+0</dd></div>
        <div><dt>Hints left</dt><dd data-to="${r.hintsLeft}">0</dd></div>
        <div class="total"><dt>Total score</dt><dd data-to="${total}">0</dd></div>
      </dl>`,
      actions: [
        { label: `Next: ${next.icon} ${next.name}`, primary: true, fn: () => { closeModal(); state.worldIndex = nextIndex; startRound(); } },
        { label: 'Play again', fn: () => { closeModal(); startRound(); } },
      ],
    });
    Confetti.burst([world.pal.p, world.pal.s, world.pal.t, '#ff6b6b', '#ffd93d', '#4d96ff', '#c77dff']);
    runTally();
    announce(`${world.name} complete! ${r.lives} stars. Total score ${total}.`);
  }

  function showLose() {
    const r = state.round;
    if (!r.over) return;
    const world = r.world;
    SoundFX.lose();
    openModal({
      kind: 'lose',
      mood: 'sad',
      charId: world.character.id,
      title: 'Out of hearts!',
      message: world.character.quotes.lose,
      html: `<dl class="tally">
        <div><dt>Words found</dt><dd data-to="${r.found.size}" data-of="${r.world.words.length}">0</dd></div>
        <div class="total"><dt>Score</dt><dd data-to="${state.bank + r.points}">0</dd></div>
      </dl><p class="modal-note">Trying again resets this round’s points.</p>`,
      actions: [
        { label: 'Try again (3 hearts)', primary: true, fn: () => { closeModal(); startRound(); } },
        { label: 'Pick another world', fn: () => { closeModal(); setPhase('map'); } },
      ],
    });
    runTally();
  }

  function showHelp() {
    const world = state.round ? state.round.world : WORLDS[state.worldIndex];
    openModal({
      kind: 'help',
      mood: 'happy',
      charId: world.character.id,
      title: 'How to play',
      message: `Team up with ${world.character.name} and find all ${world.words.length} hidden words!`,
      html: `<ul class="help-list">
        <li><span class="hi" aria-hidden="true">👆</span><span><b>Find words:</b> drag across letters in a straight line, or tap the first letter and then the last one. Keyboard: arrow keys, then Enter on the first and last letter.</span></li>
        <li><span class="hi" aria-hidden="true">❤️</span><span><b>Only 3 hearts:</b> picking 2 or more letters that aren’t a mystery word costs a heart. Re-finding a word you already have is always safe.</span></li>
        <li><span class="hi" aria-hidden="true">💡</span><span><b>Hints:</b> stuck? A hint makes a word’s first letter glow ★ and tells you which way it goes.</span></li>
        <li><span class="hi" aria-hidden="true">💬</span><span><b>Ask your buddy:</b> every word is a mystery! Ask about its meaning, a fun fact, its letters, crossings or where it hides, then find it yourself.</span></li>
        <li><span class="hi" aria-hidden="true">🎨</span><span><b>Any theme:</b> on the world map, type any topic (Dinosaurs, Chess, Volcanoes…) to build your own world, colours and buddy.</span></li>
        <li><span class="hi" aria-hidden="true">🔥</span><span><b>Streak bonus:</b> find 3 words in a row without a mistake to earn +1 bonus hint.</span></li>
      </ul>`,
      actions: [{ label: 'Got it, let’s play!', primary: true, fn: closeModal }],
    });
    el.modalBody.insertAdjacentHTML('beforeend', '<p class="modal-credit">Remastered by YFX · original game by Rashika</p>');
  }

  // ---------- custom themes (Datamuse with a timeout, offline fallback) ----------
  async function fetchDatamuseWords(query, themeTitle) {
    const collected = [];
    const seen = new Set();
    const endpoints = [
      `https://api.datamuse.com/words?ml=${encodeURIComponent(query)}&md=d&max=55`,
      `https://api.datamuse.com/words?topics=${encodeURIComponent(query)}&md=d&max=45`,
    ];

    for (const url of endpoints) {
      if (collected.length >= 10) break;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3200);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) continue;
        const data = await res.json();
        for (const item of Array.isArray(data) ? data : []) {
          if (!item || typeof item.word !== 'string') continue;
          const clean = item.word.toUpperCase();
          if (!/^[A-Z]{4,9}$/.test(clean) || seen.has(clean)) continue;
          seen.add(clean);
          let def = '';
          if (Array.isArray(item.defs) && item.defs.length > 0) {
            def = String(item.defs[0]).replace(/^[a-z]+\t/i, '').trim();
            if (def) def = def.charAt(0).toUpperCase() + def.slice(1) + (def.endsWith('.') ? '' : '.');
          }
          collected.push({ word: clean, def });
        }
      } catch {
        // offline / blocked / timed out: the offline fallback fills the gaps
      } finally {
        clearTimeout(timer);
      }
    }

    collected.sort((a, b) => Number(Boolean(b.def)) - Number(Boolean(a.def)));
    const picked = collected.slice(0, 8);
    for (const { word, def } of picked) {
      if (!WORD_INFO[word]) {
        WORD_INFO[word] = {
          category: themeTitle,
          meaning: def || `A ${word.length}-letter word closely linked to ${themeTitle}.`,
          fact: `"${word}" has ${word.length} letters and fits right into the ${themeTitle} theme!`,
          sentence: `We spotted "${word.toLowerCase()}" while exploring our ${themeTitle} puzzle.`,
          rhyme: `It ends with the "-${word.slice(-3).toLowerCase()}" sound!`,
        };
      }
    }
    return picked.map((x) => x.word);
  }

  async function createCustomWorld(raw) {
    const trimmed = raw.trim();
    if (!trimmed || state.busy) return;
    const id = `custom-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const existing = WORLDS.findIndex((w) => w.id === id);
    if (existing !== -1) {
      state.worldIndex = existing;
      startRound();
      setPhase('play');
      el.playTitle.focus({ preventScroll: true });
      return;
    }

    state.busy = true;
    el.customBtn.disabled = true;
    el.customBtn.textContent = 'Building…';
    el.creatorStatus.textContent = `Gathering words for “${trimmed}”…`;
    try {
      const title = W.titleCase(trimmed);
      const curated = W.findCuratedTopicMatch(trimmed);
      let world;
      if (curated) {
        world = W.buildCustomWorld(
          id,
          curated.name,
          { icon: curated.icon, charId: curated.charId, charName: curated.charName, role: curated.charRole },
          curated.palette,
          curated.entries.map((e) => e[0])
        );
      } else {
        const apiWords = await fetchDatamuseWords(trimmed, title);
        const words = apiWords.length >= 8 ? apiWords.slice(0, 8) : W.offlineFallbackWords(trimmed, apiWords);
        world = W.buildCustomWorld(id, title, W.pickThemeMeta(trimmed), W.buildDynamicPalette(trimmed), words);
      }
      WORLDS.push(world);
      state.worldIndex = WORLDS.length - 1;
      el.customInput.value = '';
      el.creatorStatus.textContent = '';
      startRound();
      setPhase('play');
      el.playTitle.focus({ preventScroll: true });
    } catch {
      el.creatorStatus.textContent = 'Hmm, that theme didn’t work. Try another word!';
    } finally {
      state.busy = false;
      el.customBtn.disabled = false;
      el.customBtn.textContent = 'Create world';
    }
  }

  // ---------- wiring ----------
  $('start-btn').addEventListener('click', () => setPhase('map'));
  $('welcome-help').addEventListener('click', showHelp);
  $('help-btn').addEventListener('click', showHelp);
  el.toMap.addEventListener('click', () => setPhase('map'));
  el.mapResume.addEventListener('click', () => {
    // resume exactly as left; a changed difficulty applies to the next grid
    applyTheme(state.round.world);
    setPhase('play');
    el.playTitle.focus({ preventScroll: true });
  });
  el.hintBtn.addEventListener('click', doHint);
  $('new-btn').addEventListener('click', () => {
    closeAsk(false);
    startRound();
  });

  el.track.addEventListener('scroll', () => {
    if (!previewRaf) previewRaf = requestAnimationFrame(previewCentered);
  }, { passive: true });
  el.track.addEventListener('click', (e) => {
    const card = e.target.closest('.world-card');
    if (card) chooseWorld(Number(card.dataset.index));
  });
  el.track.addEventListener('focusin', (e) => {
    const card = e.target.closest('.world-card');
    if (card && !card.classList.contains('is-center')) centerCard(card, true);
  });
  el.track.addEventListener('keydown', (e) => {
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const cards = [...el.track.querySelectorAll('.world-card')];
    const next = cards[cards.indexOf(e.target.closest('.world-card')) + dir];
    if (next) next.focus({ preventScroll: true });
  });
  $('car-prev').addEventListener('click', () => stepCarousel(-1));
  $('car-next').addEventListener('click', () => stepCarousel(1));

  document.querySelectorAll('input[name="diff"]').forEach((input) => {
    input.checked = input.value === state.difficulty;
    input.addEventListener('change', () => {
      state.difficulty = input.value;
      store.set('difficulty', input.value);
      const centred = el.track.querySelector('.is-center');
      showMap(centred ? Number(centred.dataset.index) : state.worldIndex);
    });
  });

  el.customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    createCustomWorld(el.customInput.value);
  });
  $('idea-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (chip) createCustomWorld(chip.dataset.theme);
  });

  el.bank.addEventListener('click', (e) => {
    const li = e.target.closest('li[data-i]');
    if (!li) return;
    selectAskWord(state.round.world.words[Number(li.dataset.i)]);
    openAsk();
  });
  el.askBtn.addEventListener('click', () => (el.askPanel.hidden ? openAsk() : closeAsk()));
  $('ask-close').addEventListener('click', () => closeAsk());
  el.askSelect.addEventListener('change', () => selectAskWord(el.askSelect.value));
  $('q-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (chip) ask('', chip.dataset.q);
  });
  $('ask-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = el.askInput.value.trim();
    if (!q) return;
    ask(q);
    el.askInput.value = '';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !el.modal.open && !el.askPanel.hidden) closeAsk();
  });

  el.modal.addEventListener('click', (e) => {
    if (e.target === el.modal && el.modalCard.dataset.kind === 'help') closeModal();
  });

  function syncSound() {
    const on = SoundFX.isEnabled();
    el.soundBtn.setAttribute('aria-pressed', String(on));
    el.soundBtn.querySelector('use').setAttribute('href', on ? '#i-sound' : '#i-mute');
  }
  el.soundBtn.addEventListener('click', () => {
    SoundFX.toggle();
    store.set('sound', SoundFX.isEnabled());
    syncSound();
  });

  // ---------- boot ----------
  el.motes.innerHTML = Array.from({ length: 16 }, (_, i) => {
    const colors = ['#ff4f8b', '#ffc82c', '#54a0ff', '#1dd1a1', '#ff9f43'];
    return `<i class="mote" style="--x:${(i * 61) % 100}%;--y:${(i * 37) % 88}%;--delay:${-(i * 1.7).toFixed(1)}s;--dur:${10 + (i % 5) * 2.5}s;--size:${0.7 + (i % 4) * 0.25};--c:${colors[i % 5]}"></i>`;
  }).join('');
  el.parade.innerHTML = WORLDS.slice(0, 5)
    .map((w, i) => `<span class="buddy parade-buddy" style="--i:${i}">${buddySVG(w.character.id, i === 2 ? 'excited' : 'happy')}</span>`)
    .join('');
  syncSound();
  applyTheme(WORLDS[0]);
})();
