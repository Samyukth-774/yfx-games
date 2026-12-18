/* ==========================================================================
   ROCKET RUSH: REMASTERED (YFX). Original game by Nihal.

   Part 1 is the simulation: the original's rules and tuning numbers, with no
   DOM, so a Node script can drive it. Part 2 is the browser layer: canvas
   art, effects, HUD, input and sound. The sim reports what happened (horn,
   hit, star, sector, game over) through state.events; Part 2 drains them.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Part 1: simulation (numbers copied from nihal/rocket-game/game.js)
     ------------------------------------------------------------------------ */

  const W = 960;
  const H = 560;
  const CRUISE_SPEED = 220;
  const MAX_SPEED = 480;
  const MOVE_SPEED_X = 340;
  const ROCKET_R = 20;
  const CRUISE_Y = H - 105;
  const SHIELDS = 3;
  const INVULN_TIME = 1.4;
  const SHAKE_TIME = 0.35;
  const HORN_COOLDOWN = 0.18; // the original's 180 ms
  const HORN_RANGE = 220;
  const HORN_PUSH = 85;
  const STAR_POINTS = 50;
  const SECTOR_POINTS = 250;
  const CLOSE_CALL_GAP = 14; // cosmetic "close call" flourish only, never scored

  const PLANET_THEMES = [
    { bodyA: '#ffbe0b', bodyB: '#fb5607', glow: 'rgba(255, 190, 11, 0.35)', ring: '#ff7eb3' },
    { bodyA: '#4cc9f0', bodyB: '#3a0ca3', glow: 'rgba(76, 201, 240, 0.38)', ring: '#72efdd' },
    { bodyA: '#ff4d8d', bodyB: '#7209b7', glow: 'rgba(255, 77, 141, 0.35)', ring: null },
    { bodyA: '#06d6a0', bodyB: '#118ab2', glow: 'rgba(6, 214, 160, 0.35)', ring: '#ffd166' },
    { bodyA: '#ff6b6b', bodyB: '#9b2226', glow: 'rgba(255, 107, 107, 0.36)', ring: null }
  ];

  const ASTEROID_PALETTES = [
    ['#d4a373', '#7f5539'],
    ['#adb5bd', '#495057'],
    ['#c89f9c', '#6d597a'],
    ['#e09f3e', '#9e2a2b']
  ];

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const hitDistance = (o) => o.radius * 0.8 + ROCKET_R * 0.85;
  const difficultyFor = (sector) => 1 + Math.min(1.3, (sector - 1) * 0.14);
  const sectorFor = (score) => 1 + Math.floor(score / SECTOR_POINTS);

  function createSim(rng = Math.random) {
    const keys = { left: false, right: false, front: false, stop: false };
    const s = {
      mode: 'start', // 'start' | 'playing' | 'over'
      time: 0,
      score: 0,
      shields: SHIELDS,
      sector: 1,
      honks: 0,
      speed: CRUISE_SPEED,
      stopped: false,
      invuln: 0,
      shake: 0,
      spawnTimer: 0,
      starTimer: 1.5,
      lastHorn: -Infinity,
      rocket: newRocket(),
      obstacles: [],
      bonuses: [],
      events: []
    };
    const emit = (type, data) => s.events.push({ type, ...data });

    function newRocket() {
      return { x: W / 2, y: CRUISE_Y, vx: 0, vy: 0, tilt: 0, radius: ROCKET_R };
    }

    function start() {
      Object.assign(s, {
        mode: 'playing',
        time: 0,
        score: 0,
        shields: SHIELDS,
        sector: 1,
        honks: 0,
        speed: CRUISE_SPEED,
        stopped: false,
        invuln: 0,
        shake: 0,
        spawnTimer: 0.6,
        starTimer: 2.0,
        lastHorn: -Infinity,
        rocket: newRocket(),
        obstacles: [],
        bonuses: [],
        events: []
      });
      spawnObstacle();
      spawnObstacle();
    }

    function spawnObstacle() {
      const track = { minGap: Infinity, passed: false, grazed: false, pushedAt: -Infinity };
      if (rng() < 0.38) {
        const radius = 34 + rng() * 22;
        s.obstacles.push({
          kind: 'planet',
          radius,
          theme: PLANET_THEMES[Math.floor(rng() * PLANET_THEMES.length)],
          x: radius + 16 + rng() * (W - (radius + 16) * 2),
          y: -radius - 40,
          vx: (rng() - 0.5) * 22,
          speedFactor: 0.72 + rng() * 0.28,
          drift: 28 + rng() * 22,
          ringAngle: (rng() - 0.5) * 0.6,
          ...track
        });
      } else {
        const radius = 17 + rng() * 16;
        const sides = 7 + Math.floor(rng() * 4);
        const vertices = [];
        for (let i = 0; i < sides; i++) {
          vertices.push({ ang: (i / sides) * Math.PI * 2, dist: radius * (0.76 + rng() * 0.34) });
        }
        s.obstacles.push({
          kind: 'asteroid',
          radius,
          vertices,
          palette: ASTEROID_PALETTES[Math.floor(rng() * ASTEROID_PALETTES.length)],
          x: radius + 14 + rng() * (W - (radius + 14) * 2),
          y: -radius - 30,
          vx: (rng() - 0.5) * 75,
          speedFactor: 0.95 + rng() * 0.45,
          drift: 46 + rng() * 34,
          rot: rng() * Math.PI * 2,
          rotSpeed: (rng() - 0.5) * 3.2,
          ...track
        });
      }
    }

    function spawnBonus() {
      s.bonuses.push({ x: 40 + rng() * (W - 80), y: -25, radius: 14, rot: 0 });
    }

    // Space horn: nearby asteroids get nudged sideways (planets are too big to care).
    function horn() {
      if (s.mode !== 'playing' || s.time - s.lastHorn < HORN_COOLDOWN) return false;
      s.lastHorn = s.time;
      s.honks += 1;
      const r = s.rocket;
      for (const o of s.obstacles) {
        if (o.kind !== 'asteroid') continue;
        const dx = o.x - r.x;
        const dy = o.y - r.y;
        const dist = Math.hypot(dx, dy);
        if (dist < HORN_RANGE && dist > 1) {
          o.vx += (dx / dist) * HORN_PUSH;
          o.rotSpeed *= -1.15;
          o.pushedAt = s.time;
        }
      }
      emit('horn', { x: r.x, y: r.y - 24 });
      return true;
    }

    function step(dt) {
      if (s.mode !== 'playing') return;
      s.time += dt;
      const r = s.rocket;

      // 1. Controls: Down = stop (and stay stopped), Up = thrust, else cruise.
      if (keys.stop) {
        s.stopped = true;
        s.speed = Math.max(0, s.speed - 900 * dt);
        r.vx *= Math.pow(0.8, dt * 60); // the original did *0.8 per 60 Hz frame
        r.vy = 0;
      } else if (keys.front) {
        s.stopped = false;
        s.speed = Math.min(MAX_SPEED, Math.max(120, s.speed) + 380 * dt);
      } else if (!s.stopped) {
        s.speed += (CRUISE_SPEED - s.speed) * Math.min(1, dt * 2.5);
      }

      const targetVx = (keys.right ? MOVE_SPEED_X : 0) - (keys.left ? MOVE_SPEED_X : 0);
      if (keys.stop && !keys.left && !keys.right) r.vx = 0;
      else r.vx += (targetVx - r.vx) * Math.min(1, dt * 12);

      if (keys.front && !keys.stop) r.vy = -170;
      else if (s.stopped) r.vy = 0;
      else r.vy = (CRUISE_Y - r.y) * 2.2;

      r.x = clamp(r.x + r.vx * dt, 32, W - 32);
      r.y = clamp(r.y + r.vy * dt, 95, H - 60);
      r.tilt += ((r.vx / MOVE_SPEED_X) * 0.28 - r.tilt) * Math.min(1, dt * 10);

      // 2. Score and sector.
      if (!s.stopped) s.score += s.speed * 0.045 * dt;
      const sector = sectorFor(s.score);
      if (sector !== s.sector) {
        s.sector = sector;
        emit('sector', { sector });
      }

      // 3. Spawning (slower while stopped).
      const difficulty = difficultyFor(s.sector);
      s.spawnTimer -= dt * (s.stopped ? 0.25 : 1);
      if (s.spawnTimer <= 0) {
        spawnObstacle();
        s.spawnTimer = Math.max(0.32, 0.95 - (s.sector - 1) * 0.06 + rng() * 0.35);
      }
      s.starTimer -= dt * (s.stopped ? 0.2 : 1);
      if (s.starTimer <= 0) {
        spawnBonus();
        s.starTimer = 2.8 + rng() * 2.5;
      }

      // 4. Obstacles and collisions.
      if (s.invuln > 0) s.invuln -= dt;
      if (s.shake > 0) s.shake -= dt;

      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const o = s.obstacles[i];
        o.y += (s.stopped ? o.drift : s.speed * o.speedFactor * difficulty) * dt;
        o.x += o.vx * dt;
        if (o.kind === 'asteroid') o.rot += o.rotSpeed * dt;
        if (o.x < o.radius && o.vx < 0) o.vx *= -1;
        if (o.x > W - o.radius && o.vx > 0) o.vx *= -1;

        const gap = Math.hypot(o.x - r.x, o.y - r.y) - hitDistance(o);
        if (gap < 0) {
          if (s.invuln <= 0) {
            s.shields -= 1;
            s.invuln = INVULN_TIME;
            s.shake = SHAKE_TIME;
            s.obstacles.splice(i, 1);
            emit('hit', { x: r.x, y: r.y, ox: o.x, oy: o.y, kind: o.kind, shields: s.shields });
            if (s.shields <= 0) {
              s.mode = 'over';
              emit('over', { x: r.x, y: r.y, score: Math.floor(s.score), sector: s.sector, honks: s.honks });
              return;
            }
            continue;
          }
          o.grazed = true; // overlapped while invulnerable: not a "close call"
        } else if (gap < o.minGap) {
          o.minGap = gap;
        }

        if (!o.passed && o.y > r.y + o.radius) {
          o.passed = true;
          if (!o.grazed && o.minGap < CLOSE_CALL_GAP) emit('close', { x: o.x, y: o.y, side: Math.sign(o.x - r.x) || 1 });
        }
        if (o.y > H + o.radius + 60) s.obstacles.splice(i, 1);
      }

      // 5. Star bonuses.
      for (let i = s.bonuses.length - 1; i >= 0; i--) {
        const c = s.bonuses[i];
        c.y += (s.stopped ? 35 : s.speed * 0.85) * dt;
        c.rot += 3 * dt;
        if (Math.hypot(c.x - r.x, c.y - r.y) < c.radius + ROCKET_R + 4) {
          s.score += STAR_POINTS;
          s.bonuses.splice(i, 1);
          emit('star', { x: c.x, y: c.y, points: STAR_POINTS });
          continue;
        }
        if (c.y > H + 40) s.bonuses.splice(i, 1);
      }
    }

    return { state: s, keys, start, step, horn, spawnObstacle, spawnBonus };
  }

  const api = {
    W, H, CRUISE_SPEED, MAX_SPEED, MOVE_SPEED_X, ROCKET_R, CRUISE_Y, SHIELDS, INVULN_TIME, SHAKE_TIME,
    HORN_COOLDOWN, HORN_RANGE, HORN_PUSH, STAR_POINTS, SECTOR_POINTS, CLOSE_CALL_GAP,
    hitDistance, difficultyFor, sectorFor, createSim
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  /* ------------------------------------------------------------------------
     Part 2: browser
     ------------------------------------------------------------------------ */

  const TAU = Math.PI * 2;
  const BEST_KEY = 'rocketrush_remaster_best';
  const MUTE_KEY = 'rocketrush_remaster_muted';
  const OVER_DELAY = 1.1; // seconds of explosion before the game-over card
  const RESTART_LOCK = 700; // ms before Space can restart from the game-over card
  const TRAIL_LIFE = 0.45;
  const MAX_PARTICLES = 700;
  const HIT_COLORS = ['#ff4d6d', '#ffd166', '#00e5ff', '#ffffff'];
  const STAR_COLORS = ['#ffd166', '#06d6a0', '#ffffff'];
  const EXHAUST_COLORS = ['#ffbe0b', '#ff3e8a', '#00e5ff'];

  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const canvas = $('space');
  const ctx = canvas.getContext('2d');
  const stage = $('stage');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const el = {
    hudScore: $('hudScore'),
    hudScoreWrap: $('hudScoreWrap'),
    hudBest: $('hudBest'),
    hudBestWrap: $('hudBestWrap'),
    hudSector: $('hudSector'),
    hudSectorWrap: $('hudSectorWrap'),
    sectorBar: $('hudSectorBar'),
    hudSpeed: $('hudSpeed'),
    hudSpeedUnit: $('hudSpeedUnit'),
    hudSpeedWrap: $('hudSpeedWrap'),
    gaugeFill: $('gaugeFill'),
    hudShields: $('hudShields'),
    shields: [...document.querySelectorAll('#hudShields .shield')],
    banner: $('banner'),
    bannerKicker: $('bannerKicker'),
    bannerNum: $('bannerNum'),
    bannerSub: $('bannerSub'),
    titleBest: $('titleBest'),
    titleBestWrap: $('titleBestWrap'),
    pauseScore: $('pauseScore'),
    pauseSector: $('pauseSector'),
    overSummary: $('overSummary'),
    newBest: $('newBest'),
    statScore: $('statScore'),
    statBest: $('statBest'),
    statSector: $('statSector'),
    statHonks: $('statHonks'),
    confetti: $('confetti'),
    announcer: $('announcer'),
    btnLaunch: $('btnLaunch'),
    btnMute: $('btnMute'),
    btnPause: $('btnPause'),
    btnResume: $('btnResume'),
    btnRetry: $('btnRetry'),
    btnHorn: document.querySelector('.pad-btn[data-key="horn"]'),
    padBtns: [...document.querySelectorAll('.pad-btn[data-key]')]
  };

  const store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (_) {}
    }
  };

  const sim = createSim();
  const S = sim.state;
  let best = Number(store.get(BEST_KEY)) || 0;
  let muted = store.get(MUTE_KEY) === '1';
  let phase = 'title'; // 'title' | 'play' | 'paused' | 'over'
  let overAt = 0;
  let overTimer = 0;
  let lastFinal = null;

  /* ---------------- Sound (the original's WebAudio synth + a sector chime) */

  let ac = null;
  function audio() {
    if (muted) return null;
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) ac = new Ctx();
    }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }

  function tone(a, freq, type, vol, start, dur, endFreq) {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur * 0.94);
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(a.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  const sfx = {
    horn() {
      const a = audio();
      if (!a) return;
      const now = a.currentTime;
      [0, 0.14].forEach((off, i) => {
        [220, 277.18, 440].forEach((f) => tone(a, f * (i ? 1.06 : 1), 'sawtooth', 0.06, now + off, i ? 0.2 : 0.11));
      });
    },
    crash() {
      const a = audio();
      if (a) tone(a, 160, 'triangle', 0.22, a.currentTime, 0.34, 42);
    },
    star() {
      const a = audio();
      if (!a) return;
      [587.33, 880].forEach((f, i) => tone(a, f, 'sine', 0.12, a.currentTime + i * 0.06, 0.14));
    },
    chime() {
      const a = audio();
      if (!a) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(a, f, 'triangle', 0.07, a.currentTime + i * 0.07, 0.2));
    }
  };

  function setMuted(m, fromUser) {
    muted = m;
    body.classList.toggle('is-muted', m);
    el.btnMute.setAttribute('aria-pressed', String(m));
    if (!fromUser) return;
    store.set(MUTE_KEY, m ? '1' : '0');
    if (!m) audio();
  }

  /* ---------------- Canvas sizing: the 960x560 world is scaled to fit #stage */

  let dpr = 1;
  let cw = 0; // canvas size in CSS px
  let ch = 0;
  let scale = 1; // world px -> CSS px
  let ox = 0; // world origin in CSS px
  let oy = 0;
  let sprites = new WeakMap();
  let starSprite = null;
  let nebula = null;
  let bgGrad = null;
  let bgStars = [];
  let resizeQueued = false;

  function queueResize() {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      resize();
    });
  }

  function resize() {
    // ponytail: DPR capped at 2; sharper than that costs fill rate and nobody can see it at arm's length
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const box = canvas.getBoundingClientRect();
    cw = Math.max(1, box.width);
    ch = Math.max(1, box.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);

    const r = stage.getBoundingClientRect();
    scale = Math.max(0.05, Math.min(r.width / W, r.height / H));
    ox = Math.round(r.left + (r.width - W * scale) / 2);
    oy = Math.round(r.top + (r.height - H * scale) / 2);
    const rs = document.documentElement.style;
    rs.setProperty('--wx', ox + 'px');
    rs.setProperty('--wy', oy + 'px');
    rs.setProperty('--ww', Math.round(W * scale) + 'px');
    rs.setProperty('--wh', Math.round(H * scale) + 'px');

    sprites = new WeakMap();
    starSprite = null;
    buildBackdrop();
  }

  /* ---------------- Backdrop: gradient, nebula tile, 3 parallax star layers */

  const LAYERS = [
    { f: 0.16, a: 0.5, size: [0.6, 1.3], colors: ['#8ea2ff', '#c9d4ff', '#ffffff'] },
    { f: 0.5, a: 0.8, size: [1, 1.8], colors: ['#bde0fe', '#ffd6ff', '#ffffff'] },
    { f: 1.1, a: 1, size: [1.4, 2.4], colors: ['#ffffff', '#bde0fe', '#ffe5ec'] }
  ];
  let bgSpeed = 70;
  let nebulaY = 0;

  function buildBackdrop() {
    bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
    bgGrad.addColorStop(0, '#04020d');
    bgGrad.addColorStop(0.55, '#0d0730');
    bgGrad.addColorStop(1, '#061230');

    const count = clamp(Math.round((cw * ch) / 5200), 90, 380);
    bgStars = [];
    for (let i = 0; i < count; i++) {
      const z = i % 10 < 6 ? 0 : i % 10 < 9 ? 1 : 2;
      const L = LAYERS[z];
      bgStars.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        z,
        size: L.size[0] + Math.random() * (L.size[1] - L.size[0]),
        color: L.colors[i % L.colors.length],
        tw: 1 + Math.random() * 3,
        ph: Math.random() * TAU
      });
    }

    // Soft nebula + far dust + a distant gas giant, drawn once at half resolution
    // and scrolled very slowly. Every blob is drawn three times (y, y-h, y+h) so the tile wraps cleanly.
    const nw = Math.max(1, Math.round(cw / 2));
    const nh = Math.max(1, Math.round(ch / 2));
    nebula = document.createElement('canvas');
    nebula.width = nw;
    nebula.height = nh;
    const g = nebula.getContext('2d');
    const big = Math.max(nw, nh);
    const blobs = [
      { x: 0.16, y: 0.2, r: 0.5, c: '255, 62, 138', a: 0.2 },
      { x: 0.84, y: 0.36, r: 0.55, c: '0, 229, 255', a: 0.14 },
      { x: 0.46, y: 0.78, r: 0.6, c: '155, 93, 229', a: 0.2 },
      { x: 0.7, y: 0.92, r: 0.35, c: '6, 214, 160', a: 0.08 },
      { x: 0.3, y: 0.52, r: 0.3, c: '255, 190, 11', a: 0.05 }
    ];
    for (const b of blobs) {
      for (const dy of [-nh, 0, nh]) {
        const x = b.x * nw;
        const y = b.y * nh + dy;
        const rad = b.r * big;
        const grad = g.createRadialGradient(x, y, 0, x, y, rad);
        grad.addColorStop(0, `rgba(${b.c}, ${b.a})`);
        grad.addColorStop(0.5, `rgba(${b.c}, ${b.a * 0.4})`);
        grad.addColorStop(1, `rgba(${b.c}, 0)`);
        g.fillStyle = grad;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < Math.round((nw * nh) / 900); i++) {
      g.fillStyle = `rgba(200, 210, 255, ${0.08 + Math.random() * 0.22})`;
      g.fillRect(Math.random() * nw, Math.random() * nh, 0.7, 0.7);
    }
    const pr = Math.min(nw, nh) * 0.16;
    const px = nw * 0.8;
    const py = nh * 0.22;
    const pg = g.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.1, px, py, pr);
    pg.addColorStop(0, 'rgba(90, 70, 170, 0.5)');
    pg.addColorStop(1, 'rgba(20, 10, 50, 0.55)');
    g.fillStyle = pg;
    g.beginPath();
    g.arc(px, py, pr, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(150, 200, 255, 0.25)';
    g.lineWidth = Math.max(1, pr * 0.04);
    g.beginPath();
    g.arc(px, py, pr, Math.PI * 1.05, Math.PI * 1.6);
    g.stroke();
  }

  function drawBackdrop() {
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);
    const ny = nebulaY % ch;
    ctx.drawImage(nebula, 0, ny - ch, cw, ch);
    ctx.drawImage(nebula, 0, ny, cw, ch);

    const v = bgSpeed * scale;
    for (const st of bgStars) {
      const L = LAYERS[st.z];
      const tw = st.z === 0 ? 0.6 + 0.4 * Math.sin(time * st.tw + st.ph) : 1;
      const len = v * L.f * 0.055;
      ctx.globalAlpha = L.a * tw;
      ctx.fillStyle = st.color;
      if (len < 1.5) ctx.fillRect(st.x - st.size / 2, st.y - st.size / 2, st.size, st.size);
      else ctx.fillRect(st.x - st.size / 2, st.y - len, st.size * 0.8, len + st.size);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- Sprites (cached per object, rebuilt on resize) */

  function makeSprite(size) {
    const px = Math.max(2, Math.ceil(size * scale * dpr));
    const c = document.createElement('canvas');
    c.width = c.height = px;
    const g = c.getContext('2d');
    g.scale(px / size, px / size);
    g.translate(size / 2, size / 2);
    return { c, g, size };
  }

  function planetSprite(o) {
    let spr = sprites.get(o);
    if (spr) return spr;
    const R = o.radius;
    const t = o.theme;
    spr = makeSprite(R * 3);
    const g = spr.g;

    const glow = g.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 1.48);
    glow.addColorStop(0, t.glow);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, 0, R * 1.5, 0, TAU);
    g.fill();

    const bodyGrad = g.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05);
    bodyGrad.addColorStop(0, t.bodyA);
    bodyGrad.addColorStop(1, t.bodyB);
    g.fillStyle = bodyGrad;
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.fill();

    g.save();
    g.clip();
    g.rotate(-0.25);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)';
      g.beginPath();
      g.ellipse(0, (-0.7 + i * 0.32 + Math.random() * 0.08) * R, R * 1.3, R * (0.05 + Math.random() * 0.07), 0, 0, TAU);
      g.fill();
    }
    g.rotate(0.25);
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * TAU;
      const d = Math.random() * R * 0.6;
      const cr = R * (0.08 + Math.random() * 0.12);
      g.fillStyle = 'rgba(0, 0, 0, 0.14)';
      g.beginPath();
      g.arc(Math.cos(a) * d, Math.sin(a) * d, cr, 0, TAU);
      g.fill();
    }
    const shade = g.createRadialGradient(-R * 0.45, -R * 0.5, R * 0.5, 0, 0, R * 1.35);
    shade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(6, 2, 22, 0.72)');
    g.fillStyle = shade;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.restore();

    g.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    g.lineWidth = R * 0.05;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, 0, R * 0.96, Math.PI * 1.05, Math.PI * 1.55);
    g.stroke();

    sprites.set(o, spr);
    return spr;
  }

  function asteroidSprite(o) {
    let spr = sprites.get(o);
    if (spr) return spr;
    const R = o.radius;
    spr = makeSprite(R * 2.4);
    const g = spr.g;
    const path = new Path2D();
    o.vertices.forEach((v, i) => {
      const x = Math.cos(v.ang) * v.dist;
      const y = Math.sin(v.ang) * v.dist;
      if (i) path.lineTo(x, y);
      else path.moveTo(x, y);
    });
    path.closePath();

    const fill = g.createLinearGradient(-R, -R, R, R);
    fill.addColorStop(0, o.palette[0]);
    fill.addColorStop(1, o.palette[1]);
    g.fillStyle = fill;
    g.fill(path);

    g.save();
    g.clip(path);
    const shade = g.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.15, 0, 0, R * 1.2);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    shade.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(10, 4, 20, 0.6)');
    g.fillStyle = shade;
    g.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
    const craters = [[0.22, -0.12, 0.22]];
    for (let i = 0; i < 2; i++) craters.push([Math.random() - 0.5, Math.random() - 0.5, 0.1 + Math.random() * 0.12]);
    for (const [cx, cy, cr] of craters) {
      g.fillStyle = 'rgba(0, 0, 0, 0.26)';
      g.beginPath();
      g.arc(cx * R, cy * R, cr * R, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(cx * R, cy * R, cr * R, 0.2, Math.PI * 0.9);
      g.stroke();
    }
    g.restore();

    g.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    g.lineWidth = 1.6;
    g.lineJoin = 'round';
    g.stroke(path);

    sprites.set(o, spr);
    return spr;
  }

  function getStarSprite() {
    if (starSprite) return starSprite;
    const R = 14;
    starSprite = makeSprite(R * 4.4);
    const g = starSprite.g;
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, R * 2.2);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.6)');
    glow.addColorStop(0.35, 'rgba(255, 209, 102, 0.18)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    g.fillStyle = glow;
    g.fillRect(-R * 2.2, -R * 2.2, R * 4.4, R * 4.4);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? R : R * 0.46;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    const fill = g.createLinearGradient(0, -R, 0, R);
    fill.addColorStop(0, '#fff6cf');
    fill.addColorStop(0.5, '#ffd166');
    fill.addColorStop(1, '#ff9f1c');
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    g.lineWidth = 1.2;
    g.lineJoin = 'round';
    g.stroke();
    return starSprite;
  }

  /* ---------------- Effects (world space): particles, shockwaves, labels, trail */

  const parts = [];
  const rings = [];
  const labels = [];
  const trail = [];
  let time = 0;
  let shakeT = 0;
  let flash = 0;
  let flameLevel = 0;
  let exhaustAcc = 0;
  let lastClose = -10;

  const fxScale = () => (reduce.matches ? 0.3 : 1);

  function burst(x, y, colors, count, opts = {}) {
    const n = Math.round(count * fxScale());
    const [vMin, vMax] = opts.speed || [40, 250];
    const [sMin, sMax] = opts.size || [2.5, 7];
    for (let i = 0; i < n && parts.length < MAX_PARTICLES; i++) {
      const a = Math.random() * TAU;
      const v = vMin + Math.random() * (vMax - vMin);
      const life = (opts.life || 0.55) + Math.random() * 0.45;
      parts.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        size: sMin + Math.random() * (sMax - sMin),
        color: colors[i % colors.length],
        life,
        max: life,
        drag: opts.drag || 1.2,
        spark: !!opts.spark
      });
    }
  }

  function addLabel(x, y, text, color, size) {
    labels.push({ x: clamp(x, 70, W - 70), y: clamp(y, 30, H - 20), text, color, size, life: 1.1, max: 1.1 });
  }

  function updateFx(dt) {
    time += dt;
    const flying = phase === 'play' && S.mode === 'playing';
    const target = flying ? (S.stopped ? 0 : S.speed) : 70;
    bgSpeed += (target - bgSpeed) * Math.min(1, dt * 6);
    nebulaY += bgSpeed * scale * 0.025 * dt;
    const v = bgSpeed * scale;
    for (const st of bgStars) {
      st.y += v * LAYERS[st.z].f * dt;
      if (st.y > ch + 40) {
        st.y -= ch + 80;
        st.x = Math.random() * cw;
      }
    }

    if (shakeT > 0) shakeT -= dt;
    if (flash > 0) flash = Math.max(0, flash - dt * 1.8);

    const r = S.rocket;
    const thrusting = flying && sim.keys.front && !S.stopped;
    const flameTarget = flying && !S.stopped ? (thrusting ? 1 : 0.42) : 0;
    flameLevel += (flameTarget - flameLevel) * Math.min(1, dt * 10);

    const adv = flying && !S.stopped ? S.speed * dt : 0;
    for (const p of trail) {
      p.y += adv;
      p.age += dt;
    }
    while (trail.length && trail[0].age > TRAIL_LIFE) trail.shift();
    if (flying && !S.stopped) trail.push({ x: r.x - Math.sin(r.tilt) * 27, y: r.y + Math.cos(r.tilt) * 27, age: 0 });

    // Exhaust sparks (the original's thruster particles, as a rate instead of per-frame odds)
    if (flying && !S.stopped) {
      exhaustAcc += dt * (thrusting ? 57 : 33) * fxScale();
      while (exhaustAcc >= 1 && parts.length < MAX_PARTICLES) {
        exhaustAcc -= 1;
        const life = 0.28 + Math.random() * 0.18;
        parts.push({
          x: r.x - Math.sin(r.tilt) * 30 + (Math.random() - 0.5) * 10,
          y: r.y + Math.cos(r.tilt) * 30,
          vx: (Math.random() - 0.5) * 30,
          vy: 110 + (thrusting ? 140 : 40),
          size: thrusting ? 2.5 + Math.random() * 2.5 : 1.5 + Math.random() * 1.8,
          color: EXHAUST_COLORS[Math.floor(Math.random() * 3)],
          life,
          max: life,
          drag: 0
        });
      }
    } else if (flying && S.stopped && sim.keys.stop) {
      exhaustAcc += dt * 24 * fxScale();
      while (exhaustAcc >= 1) {
        exhaustAcc -= 1;
        parts.push({
          x: r.x + (Math.random() < 0.5 ? -18 : 18),
          y: r.y - 6,
          vx: (Math.random() - 0.5) * 55,
          vy: -40 - Math.random() * 30,
          size: 2.5 + Math.random() * 2,
          color: '#9bf6ff',
          life: 0.3,
          max: 0.3,
          drag: 1
        });
      }
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.drag) {
        const k = Math.max(0, 1 - p.drag * dt);
        p.vx *= k;
        p.vy *= k;
      }
      p.life -= dt;
      if (p.life <= 0) {
        parts[i] = parts[parts.length - 1];
        parts.pop();
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      rings[i].r += rings[i].speed * dt;
      if (rings[i].r >= rings[i].max) rings.splice(i, 1);
    }
    for (let i = labels.length - 1; i >= 0; i--) {
      labels[i].y -= 34 * dt;
      labels[i].life -= dt;
      if (labels[i].life <= 0) labels.splice(i, 1);
    }

    if (overTimer > 0) {
      overTimer -= dt;
      if (overTimer <= 0) showOver();
    }
  }

  /* ---------------- Sim events -> sound, effects, HUD */

  function handleEvents() {
    for (const ev of S.events) {
      if (ev.type === 'horn') {
        rings.push(
          { x: ev.x, y: ev.y, r: 18, max: 210, speed: 340, color: '255, 209, 102', w: 5 },
          { x: ev.x, y: ev.y, r: 8, max: 165, speed: 340, color: '0, 229, 255', w: 3 }
        );
        addLabel(ev.x, ev.y - 34, 'HONK!', '#ffd166', 17);
        sfx.horn();
        retrigger(el.btnHorn, 'is-honk');
      } else if (ev.type === 'hit') {
        burst(ev.x, ev.y, HIT_COLORS, 34);
        burst(ev.ox, ev.oy, ['#adb5bd', '#d4a373', '#ffffff'], 14, { speed: [60, 200], size: [1.5, 4], spark: true });
        rings.push({ x: ev.x, y: ev.y, r: 10, max: 130, speed: 420, color: '255, 77, 109', w: 6 });
        if (!reduce.matches) {
          shakeT = SHAKE_TIME;
          flash = 0.55;
        }
        sfx.crash();
        loseShield(ev.shields);
        if (ev.shields > 0) {
          addLabel(ev.x, ev.y - 46, 'SHIELD HIT', '#ff6b88', 15);
          announce(`Shield hit! ${ev.shields} ${ev.shields === 1 ? 'shield' : 'shields'} left.`);
        }
      } else if (ev.type === 'over') {
        burst(ev.x, ev.y, HIT_COLORS, 70, { speed: [60, 380], size: [3, 9], life: 0.8 });
        rings.push({ x: ev.x, y: ev.y, r: 14, max: 260, speed: 380, color: '255, 209, 102', w: 8 });
        if (!reduce.matches) {
          shakeT = 0.6;
          flash = 0.8;
        }
        finishRun(ev);
      } else if (ev.type === 'star') {
        burst(ev.x, ev.y, STAR_COLORS, 16, { speed: [40, 210], size: [2, 5] });
        burst(ev.x, ev.y, ['#fff6cf', '#ffd166'], 10, { speed: [80, 260], size: [4, 8], spark: true, drag: 2.5 });
        rings.push({ x: ev.x, y: ev.y, r: 6, max: 60, speed: 220, color: '255, 209, 102', w: 3 });
        addLabel(ev.x, ev.y - 22, `+${ev.points}`, '#ffd166', 22);
        sfx.star();
        retrigger(el.hudScoreWrap, 'pop');
      } else if (ev.type === 'sector') {
        showBanner(ev.sector);
        sfx.chime();
        retrigger(el.hudSectorWrap, 'pop');
        announce(`Sector ${ev.sector}. Traffic is speeding up.`);
      } else if (ev.type === 'close' && time - lastClose > 0.7) {
        lastClose = time;
        addLabel(S.rocket.x - ev.side * 60, S.rocket.y - 30, 'CLOSE CALL!', '#7ef9ff', 13);
        burst(S.rocket.x + ev.side * 24, S.rocket.y, ['#7ef9ff', '#ffffff'], 6, { speed: [120, 220], size: [1, 2.5], spark: true, drag: 3 });
      }
    }
    S.events.length = 0;
  }

  function retrigger(node, cls) {
    if (!node) return;
    node.classList.remove(cls);
    void node.offsetWidth; // restart the CSS animation
    node.classList.add(cls);
  }

  function announce(msg) {
    el.announcer.textContent = msg;
  }

  function showBanner(sector) {
    el.bannerKicker.textContent = sector === 1 ? 'Launch' : 'Entering';
    el.bannerNum.textContent = sector;
    el.bannerSub.textContent = sector === 1 ? 'Dodge, honk, grab the stars' : 'Traffic is speeding up';
    retrigger(el.banner, 'show');
  }

  function loseShield(left) {
    el.shields.forEach((s, i) => s.classList.toggle('lost', i >= left));
    el.hudShields.setAttribute('aria-label', `Shields: ${Math.max(0, left)} of ${SHIELDS}`);
    retrigger(el.hudShields, 'hit');
  }

  /* ---------------- Drawing */

  let rocketBody = null;
  let rocketNose = null;

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    drawBackdrop();
    if (phase === 'title') return;

    const ww = W * scale;
    const wh = H * scale;
    ctx.fillStyle = 'rgba(3, 2, 12, 0.5)';
    ctx.fillRect(0, 0, cw, oy);
    ctx.fillRect(0, oy + wh, cw, ch - oy - wh);
    ctx.fillRect(0, oy, ox, wh);
    ctx.fillRect(ox + ww, oy, cw - ox - ww, wh);

    let sx = 0;
    let sy = 0;
    if (shakeT > 0) {
      // the original's shake size (shakeTime * 20), driven by time so a paused frame holds still
      const m = shakeT * 20 * scale;
      sx = Math.sin(time * 87) * m * 0.5;
      sy = Math.cos(time * 73) * m * 0.5;
    }

    ctx.save();
    ctx.translate(ox + sx, oy + sy);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    drawWorld();
    ctx.restore();

    drawFrame(ww, wh);

    if (flash > 0.01) {
      const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.2, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
      g.addColorStop(0, `rgba(255, 40, 80, ${flash * 0.15})`);
      g.addColorStop(1, `rgba(255, 20, 60, ${flash * 0.85})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
    }
  }

  function drawFrame(ww, wh) {
    ctx.strokeStyle = 'rgba(120, 220, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(ox + 0.5, oy + 0.5, ww - 1, wh - 1);
    const L = Math.min(26, ww * 0.06);
    ctx.strokeStyle = 'rgba(46, 230, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const [x, y, dx, dy] of [
      [ox, oy, 1, 1],
      [ox + ww, oy, -1, 1],
      [ox, oy + wh, 1, -1],
      [ox + ww, oy + wh, -1, -1]
    ]) {
      ctx.moveTo(x, y + dy * L);
      ctx.lineTo(x, y);
      ctx.lineTo(x + dx * L, y);
    }
    ctx.stroke();
  }

  function drawWorld() {
    for (const c of S.bonuses) drawBonus(c);
    for (const o of S.obstacles) {
      if (o.kind === 'planet') drawPlanet(o);
      else drawAsteroid(o);
    }

    ctx.globalCompositeOperation = 'lighter';
    drawTrail();
    for (const p of parts) {
      const k = p.life / p.max;
      ctx.globalAlpha = k;
      ctx.fillStyle = p.color;
      if (p.spark) {
        const s = p.size * (0.5 + k);
        ctx.fillRect(p.x - s, p.y - 0.7, s * 2, 1.4);
        ctx.fillRect(p.x - 0.7, p.y - s, 1.4, s * 2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.35 + 0.65 * k), 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const w of rings) {
      const k = 1 - w.r / w.max;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, TAU);
      ctx.strokeStyle = `rgba(${w.color}, ${k * 0.22})`;
      ctx.lineWidth = w.w * 4 * k + 1;
      ctx.stroke();
      ctx.strokeStyle = `rgba(${w.color}, ${k})`;
      ctx.lineWidth = w.w * (0.4 + k * 0.6);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';

    if (S.mode === 'playing') drawRocket();
    drawLabels();
  }

  function drawBonus(c) {
    const spr = getStarSprite();
    const pulse = 1 + 0.1 * Math.sin(time * 6 + c.x);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255, 209, 102, ${0.22 + 0.12 * Math.sin(time * 4 + c.x)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + 3 * Math.sin(time * 4 + c.x), 0, TAU);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.rotate(c.rot);
    ctx.scale(pulse, pulse);
    ctx.drawImage(spr.c, -spr.size / 2, -spr.size / 2, spr.size, spr.size);
    ctx.restore();
  }

  function drawRing(o, back) {
    const R = o.radius;
    ctx.save();
    ctx.rotate(o.ringAngle);
    const a0 = back ? Math.PI : 0;
    const a1 = back ? TAU : Math.PI;
    ctx.globalAlpha = back ? 0.55 : 1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = o.theme.ring;
    ctx.globalAlpha *= 0.35;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.55, R * 0.42, 0, a0, a1);
    ctx.stroke();
    ctx.globalAlpha = back ? 0.55 : 1;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.5, R * 0.4, 0, a0, a1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.64, R * 0.45, 0, a0, a1);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlanet(o) {
    const spr = planetSprite(o);
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.theme.ring) drawRing(o, true);
    ctx.drawImage(spr.c, -spr.size / 2, -spr.size / 2, spr.size, spr.size);
    if (o.theme.ring) drawRing(o, false);
    ctx.restore();
  }

  function drawAsteroid(o) {
    const spr = asteroidSprite(o);
    if (!o.fx) o.fx = { tw: 1.2 + Math.random() * 2.4, ph: Math.random() * TAU };
    ctx.save();
    ctx.translate(o.x, o.y);
    const pushed = S.time - o.pushedAt;
    if (pushed < 0.4) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(0, 229, 255, ${0.7 * (1 - pushed / 0.4)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, o.radius * (1.15 + pushed), 0, TAU);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.rotate(o.rot);
    ctx.scale(1, 0.84 + 0.16 * Math.cos(time * o.fx.tw + o.fx.ph)); // tumble
    ctx.drawImage(spr.c, -spr.size / 2, -spr.size / 2, spr.size, spr.size);
    ctx.restore();
  }

  function drawTrail() {
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      const k = 1 - b.age / TRAIL_LIFE;
      if (k <= 0) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(255, 62, 138, ${k * 0.22})`;
      ctx.lineWidth = (8 + flameLevel * 6) * k;
      ctx.stroke();
      ctx.strokeStyle = `rgba(120, 240, 255, ${k * 0.45})`;
      ctx.lineWidth = (2.5 + flameLevel * 2) * k;
      ctx.stroke();
    }
  }

  function drawFlame() {
    const L = flameLevel;
    const flick = Math.sin(time * 52) * 0.5 + Math.sin(time * 31 + 1) * 0.3 + Math.sin(time * 97 + 2) * 0.3;
    const len = 16 + L * 38 + flick * (3 + L * 7);
    const hw = 6 + L * 4;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(0, 28, 0, 0, 28, 16 + L * 24);
    glow.addColorStop(0, `rgba(255, 150, 60, ${0.3 + L * 0.3})`);
    glow.addColorStop(1, 'rgba(255, 62, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-44, 0, 88, 80);
    flameLayer(hw * 1.25, len, '255, 62, 138', 0.85);
    flameLayer(hw * 0.8, len * 0.72, '255, 190, 11', 0.95);
    flameLayer(hw * 0.4, len * 0.42, '255, 255, 255', 1);
    ctx.restore();
  }

  function flameLayer(hw, len, rgb, a) {
    const g = ctx.createLinearGradient(0, 23, 0, 23 + len);
    g.addColorStop(0, `rgba(${rgb}, ${a})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-hw, 23);
    ctx.quadraticCurveTo(-hw * 0.9, 23 + len * 0.45, 0, 23 + len);
    ctx.quadraticCurveTo(hw * 0.9, 23 + len * 0.45, hw, 23);
    ctx.closePath();
    ctx.fill();
  }

  function drawRocket() {
    const r = S.rocket;
    const bank = clamp(r.tilt / 0.28, -1, 1);
    if (!rocketBody) {
      rocketBody = new Path2D('M0 -34 Q17 -10 13 24 L-13 24 Q-17 -10 0 -34 Z');
      rocketNose = new Path2D('M0 -34 Q9 -20 8 -14 L-8 -14 Q-9 -20 0 -34 Z');
    }

    ctx.save();
    ctx.translate(r.x, r.y);

    if (S.invuln > 0) {
      const k = S.invuln / INVULN_TIME;
      ctx.globalCompositeOperation = 'lighter';
      const bub = ctx.createRadialGradient(0, -2, 26, 0, -2, 42);
      bub.addColorStop(0, 'rgba(46, 230, 255, 0)');
      bub.addColorStop(1, `rgba(46, 230, 255, ${0.22 * k})`);
      ctx.fillStyle = bub;
      ctx.beginPath();
      ctx.arc(0, -2, 42, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(126, 249, 255, ${0.75 * k})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -2, 41 + Math.sin(time * 12) * 1.5, 0, TAU);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      // The original hid the rocket on alternate 1/24 s slots; reduced motion gets a steady ghost instead
      ctx.globalAlpha = reduce.matches ? 0.55 : Math.floor(S.invuln * 12) % 2 === 0 ? 0.25 : 1;
    }

    ctx.rotate(r.tilt);
    if (flameLevel > 0.03) drawFlame();
    ctx.scale(1 - Math.abs(bank) * 0.16, 1); // roll: the hull narrows as it banks

    for (const side of [-1, 1]) {
      const near = side * bank <= 0; // the fin on the outside of the turn rises toward us
      ctx.fillStyle = near ? '#ff3e8a' : '#b3125a';
      ctx.beginPath();
      ctx.moveTo(side * 12, 8);
      ctx.lineTo(side * (24 + (near ? 2 : -2) * Math.abs(bank)), 26 + (near ? 1 : -1) * Math.abs(bank));
      ctx.lineTo(side * 10, 22);
      ctx.closePath();
      ctx.fill();
    }

    const hl = clamp((-3 + bank * 6 + 14) / 28, 0.1, 0.9);
    const hull = ctx.createLinearGradient(-14, 0, 14, 0);
    hull.addColorStop(0, '#4f8fd0');
    hull.addColorStop(hl, '#ffffff');
    hull.addColorStop(1, '#2a5d9e');
    ctx.fillStyle = hull;
    ctx.fill(rocketBody);

    ctx.save();
    ctx.clip(rocketBody);
    ctx.fillStyle = '#ff3e8a';
    ctx.fillRect(-16, 10, 32, 4);
    ctx.fillStyle = 'rgba(10, 20, 60, 0.25)';
    ctx.fillRect(-16, 19, 32, 5);
    ctx.restore();

    const nose = ctx.createLinearGradient(-8, -30, 8, -14);
    nose.addColorStop(0, '#fff1b8');
    nose.addColorStop(1, '#ff9f1c');
    ctx.fillStyle = nose;
    ctx.fill(rocketNose);

    ctx.fillStyle = '#2b2d42';
    ctx.beginPath();
    ctx.moveTo(-9, 24);
    ctx.lineTo(9, 24);
    ctx.lineTo(7, 28);
    ctx.lineTo(-7, 28);
    ctx.closePath();
    ctx.fill();

    const wx = bank * 2.5;
    ctx.fillStyle = '#071d36';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(wx, -2, 7.5, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(wx, -2, 4.2, Math.PI * 1.1, Math.PI * 1.5);
    ctx.stroke();

    ctx.restore();
  }

  const easeOutBack = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);

  function drawLabels() {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const l of labels) {
      const age = l.max - l.life;
      const s = reduce.matches ? 1 : 0.5 + 0.5 * easeOutBack(Math.min(1, age / 0.18));
      ctx.save();
      ctx.globalAlpha = Math.min(1, l.life / 0.35);
      ctx.translate(l.x, l.y);
      ctx.scale(s, s);
      ctx.font = `800 ${l.size}px Orbitron, "Chakra Petch", system-ui, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(5, 3, 20, 0.85)';
      ctx.strokeText(l.text, 0, 0);
      ctx.fillStyle = l.color;
      ctx.fillText(l.text, 0, 0);
      ctx.restore();
    }
  }

  /* ---------------- HUD (DOM, only touched when a value changes) */

  const hud = { score: -1, best: -1, sector: -1, km: -1, stopped: null, boost: null };
  let shownScore = 0;

  function resetHud() {
    shownScore = 0;
    Object.assign(hud, { score: -1, best: -1, sector: -1, km: -1, stopped: null, boost: null });
    el.shields.forEach((s) => s.classList.remove('lost'));
    el.hudShields.setAttribute('aria-label', `Shields: ${SHIELDS} of ${SHIELDS}`);
    el.hudBestWrap.classList.remove('beat');
  }

  function updateHud(dt) {
    if (phase === 'title') return;
    const diff = S.score - shownScore;
    shownScore = diff < 1 ? S.score : shownScore + diff * Math.min(1, dt * 9);
    const sc = Math.floor(shownScore);
    if (sc !== hud.score) {
      hud.score = sc;
      el.hudScore.textContent = sc;
    }
    const bestNow = Math.max(best, Math.floor(S.score));
    if (bestNow !== hud.best) {
      hud.best = bestNow;
      el.hudBest.textContent = bestNow;
      el.hudBestWrap.classList.toggle('beat', best > 0 && Math.floor(S.score) > best);
    }
    if (S.sector !== hud.sector) {
      hud.sector = S.sector;
      el.hudSector.textContent = S.sector;
    }
    el.sectorBar.style.transform = `scaleX(${((S.score % SECTOR_POINTS) / SECTOR_POINTS).toFixed(3)})`;
    const km = S.stopped ? 0 : Math.round(S.speed * 1.9);
    if (km !== hud.km) {
      hud.km = km;
      el.hudSpeed.textContent = km;
      el.gaugeFill.style.strokeDashoffset = String(100 - (S.stopped ? 0 : (S.speed / MAX_SPEED) * 100));
    }
    if (S.stopped !== hud.stopped) {
      hud.stopped = S.stopped;
      el.hudSpeedWrap.classList.toggle('stopped', S.stopped);
      el.hudSpeedUnit.textContent = S.stopped ? 'stopped' : 'km/s';
    }
    const boost = sim.keys.front && !S.stopped && S.mode === 'playing';
    if (boost !== hud.boost) {
      hud.boost = boost;
      el.hudSpeedWrap.classList.toggle('boost', boost);
    }
  }

  /* ---------------- Phases */

  function setPhase(p) {
    phase = p;
    body.dataset.phase = p;
  }

  function launch() {
    sim.start();
    parts.length = rings.length = labels.length = trail.length = 0;
    shakeT = flash = overTimer = 0;
    flameLevel = 0.42;
    resetHud();
    touchHeld.clear();
    syncKeys();
    setPhase('play');
    audio(); // unlock sound inside the click / key press
    canvas.focus({ preventScroll: true });
    showBanner(1);
    announce('Launched. Sector 1. Three shields.');
  }

  function pause() {
    if (phase !== 'play' || S.mode !== 'playing') return;
    clearHeld();
    el.pauseScore.textContent = Math.floor(S.score);
    el.pauseSector.textContent = S.sector;
    setPhase('paused');
    el.btnResume.focus({ preventScroll: true });
    announce('Paused.');
  }

  function resume() {
    if (phase !== 'paused') return;
    setPhase('play');
    canvas.focus({ preventScroll: true });
  }

  function toTitle() {
    clearHeld();
    renderTitleBest();
    setPhase('title');
    el.btnLaunch.focus({ preventScroll: true });
  }

  function finishRun(ev) {
    const prevBest = best;
    if (ev.score > best) {
      best = ev.score;
      store.set(BEST_KEY, String(best));
    }
    lastFinal = { ...ev, best, newBest: ev.score > prevBest && ev.score > 0 };
    overTimer = OVER_DELAY;
  }

  function showOver() {
    const f = lastFinal;
    clearHeld();
    setPhase('over');
    overAt = performance.now();
    el.overSummary.textContent = `You reached Sector ${f.sector} dodging planets and asteroids!`;
    el.newBest.hidden = !f.newBest;
    body.classList.toggle('is-new-best', f.newBest);
    countUp(el.statScore, f.score, 0);
    countUp(el.statBest, f.best, 120);
    countUp(el.statSector, f.sector, 240);
    countUp(el.statHonks, f.honks, 360);
    if (f.newBest) {
      confetti();
      sfx.chime();
    }
    announce(`Game over. Final score ${f.score}. ${f.newBest ? 'New best score!' : `Best ${f.best}.`} You reached sector ${f.sector}.`);
    setTimeout(() => {
      if (phase === 'over') el.btnRetry.focus({ preventScroll: true });
    }, RESTART_LOCK);
  }

  function countUp(node, to, delay) {
    node.textContent = reduce.matches ? to : 0;
    if (reduce.matches || to === 0) return;
    const dur = 900;
    const t0 = performance.now() + delay;
    const tick = (now) => {
      const p = clamp((now - t0) / dur, 0, 1);
      node.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function confetti() {
    el.confetti.textContent = '';
    if (reduce.matches) return;
    const colors = ['#ff3e8a', '#ffd166', '#2ee6ff', '#06d6a0', '#9b5de5'];
    for (let i = 0; i < 44; i++) {
      const p = document.createElement('i');
      p.style.cssText =
        `--x:${Math.round((Math.random() * 2 - 1) * 280)}px;--y:${Math.round(-90 - Math.random() * 170)}px;` +
        `--r:${Math.round(Math.random() * 900 - 450)}deg;--d:${(1.1 + Math.random() * 0.9).toFixed(2)}s;` +
        `--c:${colors[i % colors.length]};left:${(44 + Math.random() * 12).toFixed(1)}%`;
      el.confetti.appendChild(p);
    }
  }

  function renderTitleBest() {
    el.titleBest.textContent = best;
    el.titleBestWrap.hidden = best <= 0;
  }

  /* ---------------- Input: keyboard + multi-touch pad (pointer events) */

  const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'front', ArrowDown: 'stop' };
  const keyHeld = { left: false, right: false, front: false, stop: false };
  const touchHeld = new Map(); // pointerId -> key

  function syncKeys() {
    const held = new Set(touchHeld.values());
    for (const k in sim.keys) sim.keys[k] = keyHeld[k] || held.has(k);
    for (const b of el.padBtns) {
      if (b.dataset.key !== 'horn') b.classList.toggle('is-down', held.has(b.dataset.key));
    }
  }

  function clearHeld() {
    for (const k in keyHeld) keyHeld[k] = false;
    touchHeld.clear();
    syncKeys();
  }

  function honk() {
    if (phase === 'play') sim.horn();
  }

  function primaryAction() {
    if (phase === 'title') launch();
    else if (phase === 'paused') resume();
    else if (phase === 'over' && performance.now() - overAt > RESTART_LOCK) launch();
  }

  const isControl = (t) => !!(t && t.closest && t.closest('button, a, input, select, textarea'));

  window.addEventListener('keydown', (e) => {
    const k = KEYMAP[e.code];
    if (k) {
      e.preventDefault();
      keyHeld[k] = true;
      syncKeys();
      return;
    }
    if (e.code === 'Space' && phase === 'play') {
      e.preventDefault();
      honk(); // key repeat keeps honking, throttled by the 180 ms cooldown like the original
      return;
    }
    // Space / Enter on a focused button activate that button; anywhere else they are "go"
    if ((e.code === 'Space' || e.code === 'Enter') && !isControl(e.target)) {
      e.preventDefault();
      if (!e.repeat) primaryAction();
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (phase === 'play') pause();
      else if (phase === 'paused') resume();
    } else if (e.code === 'KeyM' && !e.repeat) {
      setMuted(!muted, true);
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = KEYMAP[e.code];
    if (k) {
      keyHeld[k] = false;
      syncKeys();
    }
    if (e.code === 'Space' && phase === 'play') e.preventDefault();
  });

  function padKeyAt(x, y) {
    const hit = document.elementFromPoint(x, y);
    const b = hit && hit.closest('.pad-btn[data-key]');
    return b ? b.dataset.key : null;
  }

  function onPadDown(e) {
    const b = e.target.closest('.pad-btn[data-key]');
    if (!b) return;
    e.preventDefault(); // no focus steal, no text selection, no double-tap zoom
    if (b.dataset.key === 'horn') {
      honk();
      return;
    }
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    touchHeld.set(e.pointerId, b.dataset.key);
    syncKeys();
  }

  function onPadMove(e) {
    if (!touchHeld.has(e.pointerId)) return;
    // A thumb sliding from one button onto another switches to it; sliding off keeps the last one
    const k = padKeyAt(e.clientX, e.clientY);
    if (k && k !== 'horn' && k !== touchHeld.get(e.pointerId)) {
      touchHeld.set(e.pointerId, k);
      syncKeys();
    }
  }

  function onPadUp(e) {
    if (touchHeld.delete(e.pointerId)) syncKeys();
  }

  for (const pad of document.querySelectorAll('.pad')) {
    pad.addEventListener('pointerdown', onPadDown);
    pad.addEventListener('pointermove', onPadMove);
    pad.addEventListener('pointerup', onPadUp);
    pad.addEventListener('pointercancel', onPadUp);
    pad.addEventListener('lostpointercapture', onPadUp);
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  // Keyboard "click" on the horn pad (pointer taps already honked on pointerdown)
  el.btnHorn.addEventListener('click', (e) => {
    if (e.detail === 0) honk();
  });

  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' && body.dataset.input !== 'touch') body.dataset.input = 'touch';
    },
    true
  );
  if (matchMedia('(pointer: coarse)').matches) body.dataset.input = 'touch';

  el.btnLaunch.addEventListener('click', launch);
  el.btnRetry.addEventListener('click', () => phase === 'over' && launch());
  el.btnResume.addEventListener('click', resume);
  $('btnRestart').addEventListener('click', launch);
  $('btnPauseMenu').addEventListener('click', toTitle);
  $('btnOverMenu').addEventListener('click', toTitle);
  el.btnPause.addEventListener('click', () => (phase === 'paused' ? resume() : pause()));
  el.btnMute.addEventListener('click', () => setMuted(!muted, true));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('blur', () => {
    pause();
    clearHeld();
  });

  window.addEventListener('resize', queueResize);
  if ('ResizeObserver' in window) new ResizeObserver(queueResize).observe(stage);

  /* ---------------- Main loop: dt clamped to 50 ms, every rule is dt-based */

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (phase !== 'paused') {
      if (phase === 'play') sim.step(dt);
      handleEvents();
      updateFx(dt);
    }
    draw();
    updateHud(dt);
    requestAnimationFrame(frame);
  }

  setMuted(muted);
  renderTitleBest();
  resize();
  requestAnimationFrame(frame);
})();
