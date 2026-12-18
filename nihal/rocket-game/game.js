(() => {
  'use strict';

  const canvas = document.getElementById('space-canvas');
  const ctx = canvas.getContext('2d');

  const els = {
    scoreVal: document.getElementById('score-val'),
    speedVal: document.getElementById('speed-val'),
    speedPill: document.querySelector('.speed-pill'),
    shieldsVal: document.getElementById('shields-val'),
    sectorBadge: document.getElementById('sector-badge'),
    soundBtn: document.getElementById('sound-btn'),
    statusToast: document.getElementById('status-toast'),

    startOverlay: document.getElementById('start-overlay'),
    gameoverOverlay: document.getElementById('gameover-overlay'),
    launchBtn: document.getElementById('launch-btn'),
    retryBtn: document.getElementById('retry-btn'),
    gameoverSummary: document.getElementById('gameover-summary'),
    finalScore: document.getElementById('final-score'),
    bestScore: document.getElementById('best-score'),
    finalHonks: document.getElementById('final-honks'),

    btnLeft: document.getElementById('btn-left'),
    btnRight: document.getElementById('btn-right'),
    btnFront: document.getElementById('btn-front'),
    btnStop: document.getElementById('btn-stop'),
    btnHorn: document.getElementById('btn-horn')
  };

  // =========================================================================
  // GAME CONSTANTS & PALETTES
  // =========================================================================
  const W = canvas.width;
  const H = canvas.height;
  const DEFAULT_CRUISE_SPEED = 220;
  const MAX_FLIGHT_SPEED = 480;
  const MOVE_SPEED_X = 340;

  const PLANET_THEMES = [
    { bodyA: '#ffbe0b', bodyB: '#fb5607', glow: 'rgba(255, 190, 11, 0.35)', ring: '#ff7eb3', hasRing: true },
    { bodyA: '#4cc9f0', bodyB: '#3a0ca3', glow: 'rgba(76, 201, 240, 0.38)', ring: '#72efdd', hasRing: true },
    { bodyA: '#ff4d8d', bodyB: '#7209b7', glow: 'rgba(255, 77, 141, 0.35)', ring: null, hasRing: false },
    { bodyA: '#06d6a0', bodyB: '#118ab2', glow: 'rgba(6, 214, 160, 0.35)', ring: '#ffd166', hasRing: true },
    { bodyA: '#ff6b6b', bodyB: '#9b2226', glow: 'rgba(255, 107, 107, 0.36)', ring: null, hasRing: false }
  ];

  const ASTEROID_PALETTES = [
    ['#d4a373', '#7f5539'],
    ['#adb5bd', '#495057'],
    ['#c89f9c', '#6d597a'],
    ['#e09f3e', '#9e2a2b']
  ];

  // =========================================================================
  // STATE
  // =========================================================================
  const keys = {
    left: false,
    right: false,
    front: false,
    stop: false
  };

  const state = {
    mode: 'start', // 'start' | 'playing' | 'gameover'
    soundOn: true,
    score: 0,
    bestScore: 0,
    shields: 3,
    sector: 1,
    honkCount: 0,
    flightSpeed: DEFAULT_CRUISE_SPEED,
    isStopped: false,
    shakeTime: 0,
    invulnTime: 0,
    spawnTimer: 0,
    starSpawnTimer: 1.5,
    toastTimer: 0,
    lastHornAt: -1000,
    rocket: {
      x: W / 2,
      y: H - 105,
      vx: 0,
      vy: 0,
      tilt: 0,
      radius: 20
    },
    stars: [],
    nebulas: [],
    obstacles: [],
    collectibles: [],
    particles: [],
    hornWaves: []
  };

  try {
    state.bestScore = Number(localStorage.getItem('rocket_rush_best') || 0) || 0;
  } catch (_) {
    state.bestScore = 0;
  }

  // =========================================================================
  // WEB AUDIO SYNTH (ROCKET HORN, THRUST, CRASH, STAR)
  // =========================================================================
  let audioCtx = null;

  function getAudio() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playHornSound() {
    const ctxAudio = getAudio();
    if (!ctxAudio) return;
    const now = ctxAudio.currentTime;

    // Two-note sci-fi brass rocket horn ("HONK-HONK!")
    [0, 0.14].forEach((offset, idx) => {
      const dur = idx === 0 ? 0.11 : 0.2;
      [220, 277.18, 440].forEach((freq) => {
        const osc = ctxAudio.createOscillator();
        const gain = ctxAudio.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * (idx === 1 ? 1.06 : 1), now + offset);
        gain.gain.setValueAtTime(0.06, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(gain);
        gain.connect(ctxAudio.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.02);
      });
    });
  }

  function playCrashSound() {
    const ctxAudio = getAudio();
    if (!ctxAudio) return;
    const now = ctxAudio.currentTime;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.32);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(ctxAudio.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  function playStarSound() {
    const ctxAudio = getAudio();
    if (!ctxAudio) return;
    const now = ctxAudio.currentTime;
    [587.33, 880].forEach((f, i) => {
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.12, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.14);
      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.16);
    });
  }

  // =========================================================================
  // BACKGROUND STARFIELD & NEBULAS
  // =========================================================================
  function initBackdrop() {
    state.stars = [];
    for (let i = 0; i < 110; i++) {
      state.stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: 0.8 + Math.random() * 2.2,
        layer: 0.3 + Math.random() * 0.9,
        color: ['#ffffff', '#bde0fe', '#ffd6ff', '#ffe5ec'][i % 4]
      });
    }

    state.nebulas = [
      { x: 180, y: 120, r: 190, color: 'rgba(255, 62, 138, 0.12)' },
      { x: 760, y: 220, r: 230, color: 'rgba(0, 229, 255, 0.11)' },
      { x: 450, y: 420, r: 210, color: 'rgba(155, 93, 229, 0.12)' }
    ];
  }

  // =========================================================================
  // GAME LIFECYCLE
  // =========================================================================
  function startGame() {
    state.mode = 'playing';
    state.score = 0;
    state.shields = 3;
    state.sector = 1;
    state.honkCount = 0;
    state.flightSpeed = DEFAULT_CRUISE_SPEED;
    state.isStopped = false;
    state.shakeTime = 0;
    state.invulnTime = 0;
    state.spawnTimer = 0.6;
    state.starSpawnTimer = 2.0;
    state.toastTimer = 0;

    state.rocket = {
      x: W / 2,
      y: H - 105,
      vx: 0,
      vy: 0,
      tilt: 0,
      radius: 20
    };

    state.obstacles = [];
    state.collectibles = [];
    state.particles = [];
    state.hornWaves = [];

    spawnObstacle();
    spawnObstacle();

    els.startOverlay.classList.add('hidden');
    els.gameoverOverlay.classList.add('hidden');
    els.statusToast.classList.add('hidden');
    updateHud();
  }

  function endGame() {
    state.mode = 'gameover';
    if (state.score > state.bestScore) {
      state.bestScore = Math.floor(state.score);
      try {
        localStorage.setItem('rocket_rush_best', String(state.bestScore));
      } catch (_) {}
    }
    els.finalScore.textContent = Math.floor(state.score);
    els.bestScore.textContent = state.bestScore;
    els.finalHonks.textContent = state.honkCount;
    els.gameoverSummary.textContent = `You reached Sector ${state.sector} dodging planets and asteroids!`;
    els.gameoverOverlay.classList.remove('hidden');
  }

  function updateHud() {
    els.scoreVal.textContent = Math.floor(state.score);
    const displayKms = state.isStopped ? 0 : Math.round(state.flightSpeed * 1.9);
    els.speedVal.textContent = state.isStopped ? 'STOPPED (0 km/s)' : `${displayKms} km/s`;
    els.speedPill.classList.toggle('is-stopped', state.isStopped);
    els.shieldsVal.textContent = state.shields > 0 ? '🛡️'.repeat(state.shields) : '💥';
    els.sectorBadge.textContent = `Sector ${state.sector}`;
  }

  function showToast(msg) {
    els.statusToast.textContent = msg;
    els.statusToast.classList.remove('hidden');
    state.toastTimer = 0.9;
  }

  // =========================================================================
  // SPACE HORN (SPACE KEY)
  // =========================================================================
  function triggerHorn() {
    if (state.mode !== 'playing') return;
    const now = performance.now();
    if (now - state.lastHornAt < 180) return;
    state.lastHornAt = now;

    state.honkCount += 1;
    playHornSound();
    showToast('📣 HONK! HONK!');

    state.hornWaves.push({
      x: state.rocket.x,
      y: state.rocket.y - 24,
      r: 18,
      maxR: 210,
      alpha: 1,
      color: '#ffd166'
    });
    state.hornWaves.push({
      x: state.rocket.x,
      y: state.rocket.y - 24,
      r: 8,
      maxR: 165,
      alpha: 0.9,
      color: '#00e5ff'
    });

    // Small nearby asteroids get gently nudged aside by the sonic wave!
    for (const obs of state.obstacles) {
      if (obs.kind === 'asteroid') {
        const dx = obs.x - state.rocket.x;
        const dy = obs.y - state.rocket.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 220 && dist > 1) {
          obs.vx += (dx / dist) * 85;
          obs.rotSpeed *= -1.15;
        }
      }
    }
  }

  // =========================================================================
  // SPAWN OBSTACLES (PLANETS & ASTEROIDS) + COLLECTIBLES
  // =========================================================================
  function spawnObstacle() {
    const isPlanet = Math.random() < 0.38;

    if (isPlanet) {
      const radius = 34 + Math.random() * 22;
      const theme = PLANET_THEMES[Math.floor(Math.random() * PLANET_THEMES.length)];
      state.obstacles.push({
        kind: 'planet',
        x: radius + 16 + Math.random() * (W - (radius + 16) * 2),
        y: -radius - 40,
        radius,
        vx: (Math.random() - 0.5) * 22,
        speedFactor: 0.72 + Math.random() * 0.28,
        driftSpeed: 28 + Math.random() * 22,
        theme,
        ringAngle: (Math.random() - 0.5) * 0.6
      });
    } else {
      const radius = 17 + Math.random() * 16;
      const sides = 7 + Math.floor(Math.random() * 4);
      const vertices = [];
      for (let i = 0; i < sides; i++) {
        const ang = (i / sides) * Math.PI * 2;
        const dist = radius * (0.76 + Math.random() * 0.34);
        vertices.push({ ang, dist });
      }
      state.obstacles.push({
        kind: 'asteroid',
        x: radius + 14 + Math.random() * (W - (radius + 14) * 2),
        y: -radius - 30,
        radius,
        vx: (Math.random() - 0.5) * 75,
        speedFactor: 0.95 + Math.random() * 0.45,
        driftSpeed: 46 + Math.random() * 34,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 3.2,
        palette: ASTEROID_PALETTES[Math.floor(Math.random() * ASTEROID_PALETTES.length)],
        vertices
      });
    }
  }

  function spawnStarBonus() {
    state.collectibles.push({
      x: 40 + Math.random() * (W - 80),
      y: -25,
      radius: 14,
      rot: 0
    });
  }

  function spawnExplosion(x, y, colors, count = 26) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 210;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 4.5,
        color: colors[i % colors.length],
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1
      });
    }
  }

  // =========================================================================
  // UPDATE LOOP
  // =========================================================================
  function update(dt) {
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) {
        els.statusToast.classList.add('hidden');
      }
    }

    // Always animate background stars gently on start screen, or at flightSpeed during play
    const starScroll = state.mode === 'playing'
      ? (state.isStopped ? 0 : state.flightSpeed)
      : 70;

    for (const st of state.stars) {
      st.y += starScroll * st.layer * dt;
      if (st.y > H + 4) {
        st.y = -4;
        st.x = Math.random() * W;
      }
    }

    if (state.mode !== 'playing') return;

    // 1. Handle Rocket Controls
    // Back arrow (Down) means STOP
    if (keys.stop) {
      state.isStopped = true;
      state.flightSpeed = Math.max(0, state.flightSpeed - 900 * dt);
      state.rocket.vx *= 0.8;
      state.rocket.vy = 0;
    } else if (keys.front) {
      // Front / Up arrow means move front (thrust forward)
      state.isStopped = false;
      state.flightSpeed = Math.min(MAX_FLIGHT_SPEED, Math.max(120, state.flightSpeed) + 380 * dt);
    } else {
      // If neither Stop nor Front is held: if stopped, stay stopped until Front is pressed; otherwise cruise smoothly
      if (!state.isStopped) {
        const diff = DEFAULT_CRUISE_SPEED - state.flightSpeed;
        state.flightSpeed += diff * Math.min(1, dt * 2.5);
      }
    }

    // Left & Right steering
    let targetVx = 0;
    if (keys.left) targetVx -= MOVE_SPEED_X;
    if (keys.right) targetVx += MOVE_SPEED_X;

    if (keys.stop && !keys.left && !keys.right) {
      state.rocket.vx = 0;
    } else {
      state.rocket.vx += (targetVx - state.rocket.vx) * Math.min(1, dt * 12);
    }

    // Vertical positioning: nudge forward when pressing Front, hold position when Stopped, return smoothly to cruise Y
    if (keys.front && !keys.stop) {
      state.rocket.vy = -170;
    } else if (state.isStopped) {
      state.rocket.vy = 0;
    } else {
      const cruiseY = H - 105;
      state.rocket.vy = (cruiseY - state.rocket.y) * 2.2;
    }

    state.rocket.x += state.rocket.vx * dt;
    state.rocket.y += state.rocket.vy * dt;

    // Clamp rocket inside bounds
    state.rocket.x = Math.max(32, Math.min(W - 32, state.rocket.x));
    state.rocket.y = Math.max(95, Math.min(H - 60, state.rocket.y));

    // Smooth bank/tilt visual
    const targetTilt = (state.rocket.vx / MOVE_SPEED_X) * 0.28;
    state.rocket.tilt += (targetTilt - state.rocket.tilt) * Math.min(1, dt * 10);

    // Thruster flame particles
    if (!state.isStopped && Math.random() < (keys.front ? 0.95 : 0.55)) {
      state.particles.push({
        x: state.rocket.x + (Math.random() - 0.5) * 10,
        y: state.rocket.y + 30,
        vx: (Math.random() - 0.5) * 30,
        vy: 110 + (keys.front ? 140 : 40),
        size: keys.front ? 4.5 + Math.random() * 3.5 : 2.5 + Math.random() * 2.5,
        color: ['#ffbe0b', '#ff3e8a', '#00e5ff'][Math.floor(Math.random() * 3)],
        life: 0.28 + Math.random() * 0.18,
        maxLife: 0.46
      });
    } else if (state.isStopped && keys.stop && Math.random() < 0.4) {
      // Retro-brake puffs
      state.particles.push({
        x: state.rocket.x + (Math.random() < 0.5 ? -18 : 18),
        y: state.rocket.y - 6,
        vx: (Math.random() - 0.5) * 55,
        vy: -40 - Math.random() * 30,
        size: 2.5 + Math.random() * 2,
        color: '#9bf6ff',
        life: 0.22,
        maxLife: 0.22
      });
    }

    // 2. Score & Sector progression
    if (!state.isStopped) {
      state.score += (state.flightSpeed * 0.045) * dt;
    }
    state.sector = 1 + Math.floor(state.score / 250);

    // 3. Spawning planets & asteroids
    const difficultyMul = 1 + Math.min(1.3, (state.sector - 1) * 0.14);
    state.spawnTimer -= dt * (state.isStopped ? 0.25 : 1);
    if (state.spawnTimer <= 0) {
      spawnObstacle();
      state.spawnTimer = Math.max(0.32, (0.95 - (state.sector - 1) * 0.06) + Math.random() * 0.35);
    }

    state.starSpawnTimer -= dt * (state.isStopped ? 0.2 : 1);
    if (state.starSpawnTimer <= 0) {
      spawnStarBonus();
      state.starSpawnTimer = 2.8 + Math.random() * 2.5;
    }

    // 4. Update Obstacles & Collisions
    if (state.invulnTime > 0) state.invulnTime -= dt;
    if (state.shakeTime > 0) state.shakeTime -= dt;

    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const obs = state.obstacles[i];
      const forwardPush = state.isStopped ? obs.driftSpeed : state.flightSpeed * obs.speedFactor * difficultyMul;
      obs.y += forwardPush * dt;
      obs.x += obs.vx * dt;
      if (obs.kind === 'asteroid') obs.rot += obs.rotSpeed * dt;

      if (obs.x < obs.radius && obs.vx < 0) obs.vx *= -1;
      if (obs.x > W - obs.radius && obs.vx > 0) obs.vx *= -1;

      // Collision check
      const dist = Math.hypot(obs.x - state.rocket.x, obs.y - state.rocket.y);
      const hitDist = obs.radius * 0.8 + state.rocket.radius * 0.85;
      if (dist < hitDist && state.invulnTime <= 0) {
        state.shields -= 1;
        state.invulnTime = 1.4;
        state.shakeTime = 0.35;
        playCrashSound();
        spawnExplosion(state.rocket.x, state.rocket.y, ['#ff4d6d', '#ffd166', '#00e5ff', '#ffffff'], 34);
        state.obstacles.splice(i, 1);

        if (state.shields <= 0) {
          updateHud();
          endGame();
          return;
        }
        showToast('⚠️ Shield Hit!');
        continue;
      }

      if (obs.y > H + obs.radius + 60) {
        state.obstacles.splice(i, 1);
      }
    }

    // 5. Update Star Collectibles
    for (let i = state.collectibles.length - 1; i >= 0; i--) {
      const c = state.collectibles[i];
      c.y += (state.isStopped ? 35 : state.flightSpeed * 0.85) * dt;
      c.rot += 3 * dt;

      const dist = Math.hypot(c.x - state.rocket.x, c.y - state.rocket.y);
      if (dist < c.radius + state.rocket.radius + 4) {
        state.score += 50;
        playStarSound();
        spawnExplosion(c.x, c.y, ['#ffd166', '#06d6a0', '#ffffff'], 16);
        showToast('⭐ +50 Star Bonus!');
        state.collectibles.splice(i, 1);
        continue;
      }

      if (c.y > H + 40) {
        state.collectibles.splice(i, 1);
      }
    }

    // 6. Update Horn Waves
    for (let i = state.hornWaves.length - 1; i >= 0; i--) {
      const hw = state.hornWaves[i];
      hw.r += 340 * dt;
      hw.alpha = Math.max(0, 1 - hw.r / hw.maxR);
      if (hw.r >= hw.maxR) {
        state.hornWaves.splice(i, 1);
      }
    }

    // 7. Update Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    updateHud();
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  function draw() {
    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // Camera shake on hit
    if (state.shakeTime > 0) {
      const mag = state.shakeTime * 20;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Deep space background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#060318');
    bgGrad.addColorStop(0.55, '#120a36');
    bgGrad.addColorStop(1, '#09153a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Nebula glow clouds
    for (const nb of state.nebulas) {
      const g = ctx.createRadialGradient(nb.x, nb.y, 10, nb.x, nb.y, nb.r);
      g.addColorStop(0, nb.color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(nb.x, nb.y, nb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Twinkling stars / speed streaks
    for (const st of state.stars) {
      ctx.fillStyle = st.color;
      if (state.mode === 'playing' && !state.isStopped && state.flightSpeed > 280) {
        ctx.fillRect(st.x, st.y, st.size, st.size + (state.flightSpeed - 240) * 0.04);
      } else {
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Horn sonic waves
    for (const hw of state.hornWaves) {
      ctx.save();
      ctx.globalAlpha = hw.alpha;
      ctx.strokeStyle = hw.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(hw.x, hw.y, hw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Bonus star collectibles
    for (const c of state.collectibles) {
      drawStarBonus(c);
    }

    // Obstacles: Planets & Asteroids
    for (const obs of state.obstacles) {
      if (obs.kind === 'planet') {
        drawPlanet(obs);
      } else {
        drawAsteroid(obs);
      }
    }

    // Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rocket
    if (state.mode !== 'gameover') {
      drawRocket();
    }

    ctx.restore();
  }

  function drawPlanet(p) {
    ctx.save();
    ctx.translate(p.x, p.y);

    // Outer atmosphere glow
    const glow = ctx.createRadialGradient(0, 0, p.radius * 0.7, 0, 0, p.radius * 1.45);
    glow.addColorStop(0, p.theme.glow);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Planet sphere
    const grad = ctx.createRadialGradient(-p.radius * 0.3, -p.radius * 0.3, p.radius * 0.15, 0, 0, p.radius);
    grad.addColorStop(0, p.theme.bodyA);
    grad.addColorStop(1, p.theme.bodyB);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Surface bands / craters
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(-p.radius, -p.radius * 0.35, p.radius * 2, p.radius * 0.2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.arc(p.radius * 0.25, p.radius * 0.22, p.radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Planetary ring
    if (p.theme.hasRing && p.theme.ring) {
      ctx.save();
      ctx.rotate(p.ringAngle);
      ctx.strokeStyle = p.theme.ring;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 1.55, p.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawAsteroid(a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);

    const grad = ctx.createLinearGradient(-a.radius, -a.radius, a.radius, a.radius);
    grad.addColorStop(0, a.palette[0]);
    grad.addColorStop(1, a.palette[1]);

    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.6;

    ctx.beginPath();
    a.vertices.forEach((v, idx) => {
      const vx = Math.cos(v.ang) * v.dist;
      const vy = Math.sin(v.ang) * v.dist;
      if (idx === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crater dot
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.arc(a.radius * 0.22, -a.radius * 0.12, a.radius * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawStarBonus(c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = '#ffd166';
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? c.radius : c.radius * 0.46;
      const ang = (i * Math.PI) / 5;
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRocket() {
    const r = state.rocket;
    if (state.invulnTime > 0 && Math.floor(state.invulnTime * 12) % 2 === 0) {
      return; // Invulnerability blink
    }

    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.tilt);

    // Thruster flame (hidden when stopped!)
    if (!state.isStopped) {
      const flameLen = keys.front ? 34 + Math.random() * 14 : 18 + Math.random() * 8;
      const flameGrad = ctx.createLinearGradient(0, 22, 0, 22 + flameLen);
      flameGrad.addColorStop(0, '#ffffff');
      flameGrad.addColorStop(0.35, '#ffd166');
      flameGrad.addColorStop(1, '#ff3e8a');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-9, 22);
      ctx.lineTo(0, 22 + flameLen);
      ctx.lineTo(9, 22);
      ctx.closePath();
      ctx.fill();
    }

    // Left & Right vibrant fins
    ctx.fillStyle = '#ff3e8a';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(-24, 26);
    ctx.lineTo(-10, 22);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(12, 8);
    ctx.lineTo(24, 26);
    ctx.lineTo(10, 22);
    ctx.closePath();
    ctx.fill();

    // Rocket body
    const bodyGrad = ctx.createLinearGradient(-14, -30, 14, 24);
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.55, '#bde0fe');
    bodyGrad.addColorStop(1, '#4cc9f0');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.quadraticCurveTo(17, -10, 13, 24);
    ctx.lineTo(-13, 24);
    ctx.quadraticCurveTo(-17, -10, 0, -34);
    ctx.closePath();
    ctx.fill();

    // Nose cone accent
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.quadraticCurveTo(9, -20, 8, -14);
    ctx.lineTo(-8, -14);
    ctx.quadraticCurveTo(-9, -20, 0, -34);
    ctx.closePath();
    ctx.fill();

    // Glowing cockpit window
    ctx.fillStyle = '#071d36';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // MAIN ANIMATION LOOP
  // =========================================================================
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // INPUT HANDLERS
  // =========================================================================
  function setKeyState(code, pressed) {
    if (code === 'ArrowLeft') keys.left = pressed;
    if (code === 'ArrowRight') keys.right = pressed;
    if (code === 'ArrowUp') keys.front = pressed;
    if (code === 'ArrowDown') keys.stop = pressed;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'Space') {
      if (state.mode === 'playing') {
        triggerHorn();
      } else if (state.mode === 'start' || state.mode === 'gameover') {
        startGame();
      }
      return;
    }

    setKeyState(e.code, true);
  });

  window.addEventListener('keyup', (e) => {
    setKeyState(e.code, false);
  });

  // On-screen touch/mouse pad bindings
  function bindHoldButton(btn, keyName) {
    const on = (e) => {
      e.preventDefault();
      keys[keyName] = true;
      btn.classList.add('is-pressed');
    };
    const off = () => {
      keys[keyName] = false;
      btn.classList.remove('is-pressed');
    };
    btn.addEventListener('mousedown', on);
    btn.addEventListener('touchstart', on, { passive: false });
    window.addEventListener('mouseup', off);
    window.addEventListener('touchend', off);
    btn.addEventListener('mouseleave', off);
  }

  bindHoldButton(els.btnLeft, 'left');
  bindHoldButton(els.btnRight, 'right');
  bindHoldButton(els.btnFront, 'front');
  bindHoldButton(els.btnStop, 'stop');
  els.btnHorn.addEventListener('click', triggerHorn);

  els.launchBtn.addEventListener('click', startGame);
  els.retryBtn.addEventListener('click', startGame);

  els.soundBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    els.soundBtn.setAttribute('aria-pressed', String(state.soundOn));
    els.soundBtn.textContent = state.soundOn ? '🔊 Sound On' : '🔇 Sound Off';
  });

  // Boot
  initBackdrop();
  updateHud();
  requestAnimationFrame(loop);
})();
