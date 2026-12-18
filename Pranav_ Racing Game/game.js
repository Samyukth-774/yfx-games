(() => {
  'use strict';

  // =========================================================================
  // DOM References
  // =========================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const radarCanvas = document.getElementById('track-radar');
  const radarCtx = radarCanvas ? radarCanvas.getContext('2d') : null;

  const quickTip = document.getElementById('quick-tip');
  const muteBtn = document.getElementById('mute-btn');

  const biomeLabel = document.getElementById('biome-label');
  const distanceLabel = document.getElementById('distance-label');
  const scoreLabel = document.getElementById('score-label');
  const alertBanner = document.getElementById('alert-banner');
  const alertText = document.getElementById('alert-text');
  const statusReadout = document.getElementById('status-readout');

  const speedValueEl = document.getElementById('speed-value');
  const speedNeedleEl = document.getElementById('speed-needle');
  const speedArcEl = document.getElementById('speed-arc');
  const gaugeTicksEl = document.getElementById('gauge-ticks');

  const trackNodes = [
    document.getElementById('track-node-0'),
    document.getElementById('track-node-1'),
    document.getElementById('track-node-2'),
  ];

  const btnUp = document.getElementById('btn-up');
  const btnDown = document.getElementById('btn-down');
  const btnLeft = document.getElementById('btn-left');
  const btnRight = document.getElementById('btn-right');
  const btnSpace = document.getElementById('btn-space');

  // =========================================================================
  // Constants & Configuration
  // =========================================================================
  const MAX_SPEED = 160; // km/h
  const ACCEL_RATE = 38; // km/h per sec when holding Up
  const BRAKE_RATE = 86; // km/h per sec when holding Down
  const COAST_DRAG = 3.0; // km/h per sec gentle rolling resistance

  const SEG_LEN = 3.2; // meters per track segment
  const VISIBLE_SEGS = 90; // ~288m draw distance
  const TRACK_SPACING = 3.9; // meters between parallel tracks
  const RAIL_GAUGE = 1.435; // standard gauge in meters

  const BIOMES = [
    {
      name: 'COUNTRYSIDE LINE',
      skyTop: '#1d4ed8',
      skyBot: '#93c5fd',
      sunColor: '#fef08a',
      mountainFar: '#475569',
      mountainNear: '#334155',
      grassA: '#15803d',
      grassB: '#166534',
      ballastA: '#57534e',
      ballastB: '#44403c',
      isNight: false,
    },
    {
      name: 'ALPINE FOREST',
      skyTop: '#0369a1',
      skyBot: '#bae6fd',
      sunColor: '#fde047',
      mountainFar: '#1e3a5f',
      mountainNear: '#0f2942',
      grassA: '#14532d',
      grassB: '#052e16',
      ballastA: '#4b5563',
      ballastB: '#374151',
      isNight: false,
    },
    {
      name: 'SUNSET CANYON',
      skyTop: '#4c1d95',
      skyBot: '#fb923c',
      sunColor: '#fdba74',
      mountainFar: '#581c87',
      mountainNear: '#3b0764',
      grassA: '#92400e',
      grassB: '#78350f',
      ballastA: '#57534e',
      ballastB: '#44403c',
      isNight: false,
    },
    {
      name: 'MIDNIGHT EXPRESS',
      skyTop: '#020617',
      skyBot: '#1e293b',
      sunColor: '#e2e8f0',
      mountainFar: '#0f172a',
      mountainNear: '#020617',
      grassA: '#064e3b',
      grassB: '#022c22',
      ballastA: '#334155',
      ballastB: '#1e293b',
      isNight: true,
    },
  ];

  // =========================================================================
  // Game State
  // =========================================================================
  const state = {
    started: false,
    speed: 0, // km/h
    distance: 0, // meters traveled
    score: 0,
    targetLane: 0, // -1 (left), 0 (center), +1 (right)
    lanePos: 0, // smooth interpolated float [-1, 1]
    switchFromLane: 0,
    switchProgress: 1, // 0..1 when riding turnout switch rails
    steerBend: 0, // extra left/right track bend when steering
    cabRoll: 0, // visual lean angle
    cabShake: 0, // bump/emergency shake
    hornVisual: 0, // 0..1 glow/pulse
    hornHoldUntil: 0,
    wiperAngle: -0.9,
    wiperEnabled: false,
    alertTimer: 0,
    statusTimer: 0,
    customStatus: '',
    nextSpawnSeg: 42,
    nextStationSeg: 250,
    stationRewardedAt: -1,
    stationStopTimer: 0,
    clouds: Array.from({ length: 8 }, (_, i) => ({
      x: (i * 0.17) % 1,
      y: 0.08 + (i % 3) * 0.06,
      w: 0.08 + (i % 4) * 0.03,
      speed: 0.004 + (i % 3) * 0.002,
    })),
  };

  const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    Space: false,
  };

  // Dynamic world events keyed by segment index
  const worldEvents = new Map();

  // =========================================================================
  // Web Audio API Synthesizer (Train Horn, Engine, Rail Clack, Brakes)
  // =========================================================================
  class TrainAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.initialized = false;
      this.engineGain = null;
      this.engineOsc = null;
      this.hornActive = false;
      this.hornGain = null;
      this.hornOscs = [];
      this.lastClackDist = 0;
      this.lastBrakeTime = 0;
    }

    init() {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.value = 46;

        const engineFilter = this.ctx.createBiquadFilter();
        engineFilter.type = 'lowpass';
        engineFilter.frequency.value = 180;

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0.0;

        this.engineOsc.connect(engineFilter);
        engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);
        this.engineOsc.start();

        this.initialized = true;
      } catch (_) {}
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopHorn(true);
        if (this.engineGain && this.ctx) {
          this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
        }
      }
      return this.muted;
    }

    startHorn() {
      this.init();
      if (this.muted || !this.ctx || this.hornActive) return;
      try {
        const now = this.ctx.currentTime;
        const master = this.ctx.createGain();
        master.gain.setValueAtTime(0.001, now);
        master.gain.exponentialRampToValueAtTime(0.24, now + 0.06);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1350;

        master.connect(filter);
        filter.connect(this.ctx.destination);

        // Classic 3-chime locomotive airhorn chord (D#4, F#4, A#4)
        const freqs = [311.13, 369.99, 466.16];
        const oscs = freqs.map((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = idx === 1 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(f * 0.985, now);
          osc.frequency.exponentialRampToValueAtTime(f, now + 0.08);
          osc.connect(master);
          osc.start(now);
          return osc;
        });

        this.hornGain = master;
        this.hornOscs = oscs;
        this.hornActive = true;
      } catch (_) {}
    }

    stopHorn(immediate = false) {
      if (!this.hornActive || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const release = immediate ? 0.04 : 0.22;
        if (this.hornGain) {
          this.hornGain.gain.cancelScheduledValues(now);
          this.hornGain.gain.setValueAtTime(Math.max(0.001, this.hornGain.gain.value), now);
          this.hornGain.gain.exponentialRampToValueAtTime(0.0001, now + release);
        }
        const oscsToStop = this.hornOscs;
        setTimeout(() => {
          oscsToStop.forEach((o) => {
            try { o.stop(); o.disconnect(); } catch (_) {}
          });
        }, release * 1000 + 40);
      } catch (_) {}
      this.hornOscs = [];
      this.hornGain = null;
      this.hornActive = false;
    }

    playSwitchClack() {
      this.init();
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        [0, 0.09].forEach((offset, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(idx === 0 ? 155 : 115, now + offset);
          osc.frequency.exponentialRampToValueAtTime(52, now + offset + 0.055);
          gain.gain.setValueAtTime(0.08, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.065);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.07);
        });
      } catch (_) {}
    }

    playRailJoint() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.045);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } catch (_) {}
    }

    playBrakeHiss() {
      if (this.muted || !this.ctx) return;
      const nowMs = performance.now();
      if (nowMs - this.lastBrakeTime < 280) return;
      this.lastBrakeTime = nowMs;
      try {
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.22;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.4;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 2200;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
      } catch (_) {}
    }

    playChime() {
      this.init();
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.11);
          gain.gain.setValueAtTime(0.09, now + i * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.35);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 0.38);
        });
      } catch (_) {}
    }

    update(speed, distance, isBraking) {
      if (!this.initialized || !this.ctx || this.muted) return;
      try {
        const now = this.ctx.currentTime;
        const ratio = speed / MAX_SPEED;
        const targetGain = speed > 0.5 ? 0.025 + ratio * 0.055 : 0.0;
        const targetFreq = 44 + ratio * 74;
        this.engineGain.gain.setTargetAtTime(targetGain, now, 0.08);
        this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);

        if (speed > 4 && distance - this.lastClackDist >= 16) {
          this.lastClackDist = distance;
          this.playRailJoint();
        }
        if (isBraking && speed > 5) {
          this.playBrakeHiss();
        }
      } catch (_) {}
    }
  }

  const audio = new TrainAudio();

  // =========================================================================
  // Speedometer Gauge Tick Setup
  // =========================================================================
  let speedArcLength = 275;
  function buildSpeedGaugeTicks() {
    if (typeof speedArcEl.getTotalLength === 'function') {
      speedArcLength = speedArcEl.getTotalLength();
      speedArcEl.setAttribute('stroke-dasharray', speedArcLength.toFixed(1));
      speedArcEl.setAttribute('stroke-dashoffset', speedArcLength.toFixed(1));
    }
    const cx = 90;
    const cy = 76;
    const rOuter = 66;
    const rInner = 57;
    let svgContent = '';
    for (let spd = 0; spd <= MAX_SPEED; spd += 20) {
      const t = spd / MAX_SPEED;
      const deg = -110 + t * 220;
      const rad = ((deg - 90) * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * rInner;
      const y1 = cy + Math.sin(rad) * rInner;
      const x2 = cx + Math.cos(rad) * rOuter;
      const y2 = cy + Math.sin(rad) * rOuter;
      const color = spd >= 120 ? '#f97316' : '#94a3b8';
      svgContent += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
    }
    gaugeTicksEl.innerHTML = svgContent;
  }
  buildSpeedGaugeTicks();

  // =========================================================================
  // Helpers & Procedural Route Math
  // =========================================================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function curveAt(segIdx) {
    return (
      Math.sin(segIdx * 0.022) * 0.052 +
      Math.sin(segIdx * 0.0075 + 1.3) * 0.038 +
      state.steerBend
    );
  }

  function hillAt(segIdx) {
    return Math.sin(segIdx * 0.031) * 2.1 + Math.cos(segIdx * 0.014) * 1.3;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function showAlert(msg, duration = 2.4) {
    alertText.textContent = msg;
    alertBanner.hidden = false;
    state.alertTimer = duration;
  }

  function setTempStatus(msg, duration = 2.0) {
    state.customStatus = msg;
    state.statusTimer = duration;
  }

  function updateTrackUI() {
    trackNodes.forEach((node, idx) => {
      node.classList.toggle('active', idx - 1 === state.targetLane);
    });
  }

  function markStarted() {
    if (!state.started) {
      state.started = true;
      audio.init();
      if (quickTip) quickTip.classList.add('fade-out');
    }
  }

  // =========================================================================
  // Input Handling (Keyboard + On-Screen Arrow Buttons)
  // =========================================================================
  function switchLane(dir) {
    markStarted();
    const next = Math.max(-1, Math.min(1, state.targetLane + dir));
    if (next !== state.targetLane) {
      state.switchFromLane = state.lanePos;
      state.targetLane = next;
      state.switchProgress = 0;
      audio.playSwitchClack();
      updateTrackUI();
      const laneName = next === -1 ? 'LEFT TRACK' : next === 1 ? 'RIGHT TRACK' : 'CENTER TRACK';
      setTempStatus(`SWITCHING TO ${laneName}`, 1.6);
    } else {
      state.cabShake = Math.max(state.cabShake, 0.25);
      const dirLabel = dir < 0 ? 'LEFT' : 'RIGHT';
      setTempStatus(`STEERING TRACK ${dirLabel}`, 1.1);
    }
  }

  function triggerHornDown() {
    markStarted();
    if (!keys.Space) {
      keys.Space = true;
      btnSpace.classList.add('active');
      state.hornHoldUntil = performance.now() + 260;
      audio.startHorn();
      checkCourtesyHonk();
    }
  }

  function triggerHornUp() {
    keys.Space = false;
    btnSpace.classList.remove('active');
  }

  function checkCourtesyHonk() {
    const currSeg = Math.floor(state.distance / SEG_LEN);
    for (let s = currSeg; s <= currSeg + 42; s++) {
      const ev = worldEvents.get(s);
      if (ev && ev.type === 'crossing' && !ev.honked) {
        ev.honked = true;
        state.score += 50;
        showAlert('📢 COURTESY HONK AT CROSSING! +50', 2.2);
        audio.playChime();
        break;
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key) || e.code === 'Space') {
      e.preventDefault();
    }

    if (e.key === 'm' || e.key === 'M') {
      const muted = audio.toggleMute();
      muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound On';
      return;
    }

    if (e.key === 'w' || e.key === 'W') {
      state.wiperEnabled = !state.wiperEnabled;
      setTempStatus(state.wiperEnabled ? 'WIPERS ON' : 'WIPERS OFF', 1.3);
      return;
    }

    if (e.code === 'ArrowUp' || e.key === 'ArrowUp') {
      markStarted();
      if (!keys.ArrowUp && state.speed < 8) {
        state.speed = 8; // Instant crisp launch off the mark
      }
      keys.ArrowUp = true;
      btnUp.classList.add('active');
    } else if (e.code === 'ArrowDown' || e.key === 'ArrowDown') {
      markStarted();
      keys.ArrowDown = true;
      btnDown.classList.add('active');
    } else if ((e.code === 'ArrowLeft' || e.key === 'ArrowLeft') && !e.repeat) {
      keys.ArrowLeft = true;
      btnLeft.classList.add('active');
      switchLane(-1);
    } else if ((e.code === 'ArrowRight' || e.key === 'ArrowRight') && !e.repeat) {
      keys.ArrowRight = true;
      btnRight.classList.add('active');
      switchLane(1);
    } else if ((e.code === 'Space' || e.key === ' ') && !e.repeat) {
      triggerHornDown();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp' || e.key === 'ArrowUp') {
      keys.ArrowUp = false;
      btnUp.classList.remove('active');
    } else if (e.code === 'ArrowDown' || e.key === 'ArrowDown') {
      keys.ArrowDown = false;
      btnDown.classList.remove('active');
    } else if (e.code === 'ArrowLeft' || e.key === 'ArrowLeft') {
      keys.ArrowLeft = false;
      btnLeft.classList.remove('active');
    } else if (e.code === 'ArrowRight' || e.key === 'ArrowRight') {
      keys.ArrowRight = false;
      btnRight.classList.remove('active');
    } else if (e.code === 'Space' || e.key === ' ') {
      triggerHornUp();
    }
  });

  window.addEventListener('blur', () => {
    keys.ArrowUp = false;
    keys.ArrowDown = false;
    keys.ArrowLeft = false;
    keys.ArrowRight = false;
    triggerHornUp();
    [btnUp, btnDown, btnLeft, btnRight, btnSpace].forEach((b) => b.classList.remove('active'));
  });

  function bindHoldButton(btn, onDown, onUp) {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      onDown();
    });
    const endHandler = (e) => {
      e.preventDefault();
      onUp();
    };
    btn.addEventListener('pointerup', endHandler);
    btn.addEventListener('pointercancel', endHandler);
  }

  bindHoldButton(
    btnUp,
    () => {
      markStarted();
      if (state.speed < 8) state.speed = 8;
      keys.ArrowUp = true;
      btnUp.classList.add('active');
    },
    () => {
      keys.ArrowUp = false;
      btnUp.classList.remove('active');
    }
  );
  bindHoldButton(
    btnDown,
    () => {
      markStarted();
      keys.ArrowDown = true;
      btnDown.classList.add('active');
    },
    () => {
      keys.ArrowDown = false;
      btnDown.classList.remove('active');
    }
  );
  bindHoldButton(
    btnLeft,
    () => {
      keys.ArrowLeft = true;
      btnLeft.classList.add('active');
      switchLane(-1);
    },
    () => {
      keys.ArrowLeft = false;
      btnLeft.classList.remove('active');
    }
  );
  bindHoldButton(
    btnRight,
    () => {
      keys.ArrowRight = true;
      btnRight.classList.add('active');
      switchLane(1);
    },
    () => {
      keys.ArrowRight = false;
      btnRight.classList.remove('active');
    }
  );
  bindHoldButton(btnSpace, triggerHornDown, triggerHornUp);

  muteBtn.addEventListener('click', () => {
    audio.init();
    const muted = audio.toggleMute();
    muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound On';
  });

  // =========================================================================
  // Procedural World Event Spawner (Crossings, Obstacles, Stations)
  // =========================================================================
  function ensureWorldEvents(currSeg) {
    const horizonSeg = currSeg + VISIBLE_SEGS + 40;

    for (const seg of worldEvents.keys()) {
      if (seg < currSeg - 12) {
        worldEvents.delete(seg);
      }
    }

    while (state.nextSpawnSeg < horizonSeg) {
      const s = state.nextSpawnSeg;
      if (s >= state.nextStationSeg) {
        worldEvents.set(s, {
          type: 'station',
          lane: Math.random() < 0.5 ? -1 : 1,
          stopped: false,
        });
        state.nextStationSeg = s + 240 + Math.floor(Math.random() * 80);
        state.nextSpawnSeg += 55;
      } else {
        const roll = Math.random();
        if (roll < 0.34) {
          worldEvents.set(s, { type: 'crossing', honked: false });
        } else {
          const blockedLane = [-1, 0, 1][Math.floor(Math.random() * 3)];
          worldEvents.set(s, {
            type: Math.random() < 0.55 ? 'parked_train' : 'signal_stop',
            lane: blockedLane,
            passed: false,
          });
        }
        state.nextSpawnSeg += 38 + Math.floor(Math.random() * 32);
      }
    }
  }

  // =========================================================================
  // Update Simulation
  // =========================================================================
  function update(dt) {
    // Speed physics
    if (keys.ArrowDown) {
      state.speed = Math.max(0, state.speed - BRAKE_RATE * dt);
    } else if (keys.ArrowUp) {
      state.speed = Math.min(MAX_SPEED, state.speed + ACCEL_RATE * dt);
    } else {
      state.speed = Math.max(0, state.speed - COAST_DRAG * dt);
    }

    const metersPerSec = state.speed / 3.6;
    state.distance = Math.max(0, state.distance + metersPerSec * dt);

    if (state.speed > 5) {
      state.score += metersPerSec * dt * 0.25;
    }

    // Track switching along physical turnout rails
    if (state.switchProgress < 1) {
      const switchRate = state.speed > 10 ? 2.2 : 1.7;
      state.switchProgress = Math.min(1, state.switchProgress + switchRate * dt);
      const t = easeInOut(state.switchProgress);
      state.lanePos = state.switchFromLane + (state.targetLane - state.switchFromLane) * t;
    } else {
      state.lanePos = state.targetLane;
    }

    // Holding Left / Right also curves the track left / right smoothly
    const targetSteer = (keys.ArrowRight ? 0.085 : 0) - (keys.ArrowLeft ? 0.085 : 0);
    state.steerBend += (targetSteer - state.steerBend) * Math.min(1, 4.5 * dt);

    // Cab roll leans into turnout switches and curves
    const currSeg = Math.floor(state.distance / SEG_LEN);
    const laneDiff = state.targetLane - state.lanePos;
    const targetRoll = -laneDiff * 0.045 - curveAt(currSeg) * (0.28 + (state.speed / MAX_SPEED) * 0.22);
    state.cabRoll += (targetRoll - state.cabRoll) * Math.min(1, 7 * dt);

    state.cabShake = Math.max(0, state.cabShake - dt * 1.8);

    // Horn sustain & minimum tap duration
    const nowMs = performance.now();
    const hornOn = keys.Space || nowMs < state.hornHoldUntil;
    if (!hornOn && audio.hornActive) {
      audio.stopHorn(false);
    }
    state.hornVisual += ((hornOn ? 1 : 0) - state.hornVisual) * Math.min(1, 14 * dt);

    // Wiper animation
    if (state.wiperEnabled) {
      state.wiperAngle = -0.9 + Math.sin(nowMs * 0.004) * 0.75 + 0.75;
    } else {
      state.wiperAngle += (-0.9 - state.wiperAngle) * Math.min(1, 8 * dt);
    }

    for (const c of state.clouds) {
      c.x = (c.x + c.speed * dt) % 1.2;
    }

    if (state.alertTimer > 0) {
      state.alertTimer -= dt;
      if (state.alertTimer <= 0) alertBanner.hidden = true;
    }
    if (state.statusTimer > 0) {
      state.statusTimer -= dt;
    }

    ensureWorldEvents(currSeg);

    const activeEvent = worldEvents.get(currSeg) || worldEvents.get(currSeg + 1);
    if (activeEvent) {
      if ((activeEvent.type === 'parked_train' || activeEvent.type === 'signal_stop') && !activeEvent.passed) {
        if (Math.abs(state.lanePos - activeEvent.lane) < 0.45 && state.speed > 5) {
          activeEvent.passed = true;
          state.speed = Math.max(0, state.speed * 0.22);
          state.cabShake = 1.0;
          state.score = Math.max(0, state.score - 40);
          showAlert('⚠️ SWITCH TRACKS TO AVOID BLOCKED RAIL! (-40)', 2.6);
          audio.playBrakeHiss();
        } else if (Math.abs(state.lanePos - activeEvent.lane) >= 0.55) {
          activeEvent.passed = true;
          state.score += 25;
        }
      }
    }

    for (let s = currSeg - 4; s <= currSeg + 6; s++) {
      const ev = worldEvents.get(s);
      if (ev && ev.type === 'station' && !ev.stopped) {
        if (state.speed < 2.5 && state.stationRewardedAt !== s) {
          state.stationStopTimer += dt;
          if (state.stationStopTimer > 0.35) {
            ev.stopped = true;
            state.stationRewardedAt = s;
            state.score += 150;
            showAlert('🚉 STATION STOP COMPLETE! +150 PASSENGER BONUS', 2.8);
            audio.playChime();
          }
        }
      }
    }
    if (state.speed >= 3) state.stationStopTimer = 0;

    audio.update(state.speed, state.distance, keys.ArrowDown);
    updateHUD(currSeg);
    renderRadar(currSeg);
  }

  function updateHUD(currSeg) {
    const kmh = Math.round(state.speed);
    speedValueEl.textContent = kmh;

    const ratio = Math.min(1, state.speed / MAX_SPEED);
    const angle = -110 + ratio * 220;
    speedNeedleEl.setAttribute('transform', `rotate(${angle.toFixed(1)} 90 76)`);

    const dashOffset = speedArcLength * (1 - ratio);
    speedArcEl.setAttribute('stroke-dashoffset', dashOffset.toFixed(1));
    speedArcEl.setAttribute('stroke', kmh >= 120 ? '#f97316' : '#38bdf8');

    distanceLabel.textContent = `${(state.distance / 1000).toFixed(2)} km`;
    scoreLabel.textContent = Math.floor(state.score).toString();

    const biomeIdx = ((Math.floor(state.distance / 1200) % BIOMES.length) + BIOMES.length) % BIOMES.length;
    biomeLabel.textContent = BIOMES[biomeIdx].name;

    if (state.statusTimer > 0) {
      statusReadout.textContent = state.customStatus;
    } else if (keys.Space) {
      statusReadout.textContent = '📢 HORN ACTIVE!';
    } else if (keys.ArrowDown && state.speed > 0.5) {
      statusReadout.textContent = '🛑 BRAKING TO STOP...';
    } else if (state.speed < 0.5) {
      statusReadout.textContent = 'STOPPED — PRESS ▲ UP ARROW TO GO';
    } else if (keys.ArrowUp) {
      statusReadout.textContent = '⚡ DRIVING ALONG TRACK';
    } else {
      statusReadout.textContent = 'CRUISING — ◀ ▶ SWITCH TRACKS • ▼ STOP';
    }

    for (let s = currSeg + 4; s <= currSeg + 24; s++) {
      const ev = worldEvents.get(s);
      if (ev && (ev.type === 'parked_train' || ev.type === 'signal_stop') && !ev.passed) {
        if (Math.abs(state.targetLane - ev.lane) < 0.3 && state.alertTimer <= 0) {
          const dirHint = ev.lane === -1 ? '▶ RIGHT' : ev.lane === 1 ? '◀ LEFT' : '◀ LEFT OR ▶ RIGHT';
          showAlert(`⚠️ TRACK BLOCKED AHEAD — PRESS ${dirHint}`, 0.5);
        }
        break;
      }
      if (ev && ev.type === 'station' && !ev.stopped && state.alertTimer <= 0) {
        showAlert('🚉 STATION AHEAD — PRESS ▼ DOWN TO STOP FOR BONUS', 0.5);
        break;
      }
    }
  }

  function renderRadar(currSeg) {
    if (!radarCtx) return;
    const w = radarCanvas.width;
    const h = radarCanvas.height;
    radarCtx.clearRect(0, 0, w, h);

    // Draw 3 horizontal track lines representing tracks ahead (left -> right)
    const laneYs = [10, 22, 34];
    laneYs.forEach((y, idx) => {
      const isSelected = idx - 1 === state.targetLane;
      radarCtx.strokeStyle = isSelected ? 'rgba(56, 189, 248, 0.7)' : 'rgba(148, 163, 184, 0.25)';
      radarCtx.lineWidth = isSelected ? 2 : 1;
      radarCtx.beginPath();
      radarCtx.moveTo(8, y);
      radarCtx.lineTo(w - 8, y);
      radarCtx.stroke();
    });

    // Draw upcoming events on the radar
    for (let s = currSeg; s <= currSeg + VISIBLE_SEGS; s++) {
      const ev = worldEvents.get(s);
      if (!ev) continue;
      const x = 22 + ((s - currSeg) / VISIBLE_SEGS) * (w - 32);
      if (ev.type === 'crossing') {
        radarCtx.strokeStyle = ev.honked ? '#22c55e' : '#fbbf24';
        radarCtx.lineWidth = 2;
        radarCtx.beginPath();
        radarCtx.moveTo(x, 4);
        radarCtx.lineTo(x, h - 4);
        radarCtx.stroke();
      } else if (ev.type === 'station') {
        const y = ev.lane < 0 ? 5 : h - 9;
        radarCtx.fillStyle = ev.stopped ? '#22c55e' : '#38bdf8';
        radarCtx.fillRect(x - 5, y, 10, 4);
      } else {
        const y = laneYs[ev.lane + 1];
        radarCtx.fillStyle = '#ef4444';
        radarCtx.beginPath();
        radarCtx.arc(x, y, 4, 0, Math.PI * 2);
        radarCtx.fill();
      }
    }

    // Draw player's train icon on left side of radar
    const trainY = 22 + state.lanePos * 12;
    radarCtx.fillStyle = '#f97316';
    radarCtx.fillRect(10, trainY - 4, 14, 8);
    radarCtx.fillStyle = '#fef08a';
    radarCtx.fillRect(22, trainY - 2, 3, 4);
  }

  // =========================================================================
  // 3D Perspective Rendering
  // =========================================================================
  function drawPoly(points, fillStyle) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  function drawSingleTrackSegment(pNear, pFar, nearCenterX, farCenterX, railColor) {
    // Sleeper (wooden tie)
    const tieHalf = RAIL_GAUGE * 0.85;
    const tieNearY = pNear.sy;
    const tieFarY = pNear.sy - (pNear.sy - pFar.sy) * 0.42;
    const tieNearX = nearCenterX;
    const tieFarX = nearCenterX + (farCenterX - nearCenterX) * 0.42;
    const tieNearS = pNear.scale;
    const tieFarS = pNear.scale + (pFar.scale - pNear.scale) * 0.42;

    drawPoly(
      [
        [tieFarX - tieHalf * tieFarS, tieFarY],
        [tieFarX + tieHalf * tieFarS, tieFarY],
        [tieNearX + tieHalf * tieNearS, tieNearY],
        [tieNearX - tieHalf * tieNearS, tieNearY],
      ],
      '#292524'
    );

    // Twin steel rails
    const halfG = RAIL_GAUGE * 0.5;
    const railW = Math.max(1.2, 0.095 * pNear.scale);

    // Left rail
    drawPoly(
      [
        [farCenterX - halfG * pFar.scale - railW * 0.35, pFar.sy],
        [farCenterX - halfG * pFar.scale + railW * 0.35, pFar.sy],
        [nearCenterX - halfG * pNear.scale + railW * 0.5, pNear.sy + 1],
        [nearCenterX - halfG * pNear.scale - railW * 0.5, pNear.sy + 1],
      ],
      railColor
    );

    // Right rail
    drawPoly(
      [
        [farCenterX + halfG * pFar.scale - railW * 0.35, pFar.sy],
        [farCenterX + halfG * pFar.scale + railW * 0.35, pFar.sy],
        [nearCenterX + halfG * pNear.scale + railW * 0.5, pNear.sy + 1],
        [nearCenterX + halfG * pNear.scale - railW * 0.5, pNear.sy + 1],
      ],
      railColor
    );
  }

  function render() {
    const W = window.innerWidth;
    const H = window.innerHeight;

    const biomeIdx = ((Math.floor(state.distance / 1200) % BIOMES.length) + BIOMES.length) % BIOMES.length;
    const biome = BIOMES[biomeIdx];

    const currSegExact = state.distance / SEG_LEN;
    const baseSeg = Math.floor(currSegExact);
    const fracSeg = currSegExact - baseSeg;

    const vibY = (state.speed > 2 ? Math.sin(performance.now() * 0.045) * 0.014 * (state.speed / MAX_SPEED) : 0) +
      (Math.random() - 0.5) * state.cabShake * 0.14;
    const vibX = (Math.random() - 0.5) * state.cabShake * 0.14;

    const camY = 2.75 + hillAt(currSegExact) + vibY;
    const camX = state.lanePos * TRACK_SPACING + vibX;
    const fov = Math.min(W, H) * 0.9;
    const horizonY = H * 0.43 - (hillAt(currSegExact + 4) - hillAt(currSegExact)) * 9;

    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.rotate(state.cabRoll);
    ctx.translate(-W * 0.5, -H * 0.5);

    // 1. Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, -40, 0, horizonY + 10);
    skyGrad.addColorStop(0, biome.skyTop);
    skyGrad.addColorStop(1, biome.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-60, -60, W + 120, horizonY + 80);

    if (biome.isNight) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 45; i++) {
        const sx = ((i * 197.3) % 1) * W;
        const sy = ((i * 89.7) % 0.38) * H;
        ctx.fillRect(sx, sy, (i % 2) + 1, (i % 2) + 1);
      }
    }

    // Sun / Moon
    const sunX = W * 0.72 - curveAt(baseSeg) * 320;
    const sunY = horizonY * 0.36;
    ctx.beginPath();
    ctx.arc(sunX, sunY, biome.isNight ? 24 : 36, 0, Math.PI * 2);
    ctx.fillStyle = biome.sunColor;
    ctx.fill();

    // Clouds
    if (!biome.isNight) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      const span = W + 200;
      for (const c of state.clouds) {
        const rawX = c.x * W - curveAt(baseSeg) * 200;
        const cx = (((rawX % span) + span) % span) - 100;
        const cy = c.y * H;
        const cw = c.w * W;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cw, cw * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Distant Mountains
    const mShift = curveAt(baseSeg) * 520;
    ctx.fillStyle = biome.mountainFar;
    ctx.beginPath();
    ctx.moveTo(-60, horizonY + 6);
    for (let x = -60; x <= W + 80; x += 60) {
      const mh = Math.sin((x + mShift) * 0.008) * 36 + Math.cos((x + mShift) * 0.019) * 22 + 54;
      ctx.lineTo(x, horizonY - mh);
    }
    ctx.lineTo(W + 80, horizonY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = biome.mountainNear;
    ctx.beginPath();
    ctx.moveTo(-60, horizonY + 6);
    for (let x = -60; x <= W + 80; x += 50) {
      const mh = Math.sin((x + mShift * 1.4 + 90) * 0.011) * 24 + Math.cos((x + mShift * 1.4) * 0.025) * 14 + 28;
      ctx.lineTo(x, horizonY - mh);
    }
    ctx.lineTo(W + 80, horizonY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = biome.grassB;
    ctx.fillRect(-60, horizonY, W + 120, H - horizonY + 80);

    // 2. Collect 3D track points, clip at near plane, then project & draw Back-to-Front
    const worldPts = [];
    let accCurve = 0;
    let dxPerSeg = 0;

    for (let i = 0; i <= VISIBLE_SEGS; i++) {
      const segIdx = baseSeg + i;
      const z = (i - fracSeg) * SEG_LEN;
      const c = curveAt(segIdx);
      if (i > 0) {
        dxPerSeg += c;
        accCurve += dxPerSeg;
      }
      worldPts.push({
        segIdx,
        z,
        x: accCurve,
        y: hillAt(segIdx),
      });
    }

    const projectPt = (wx, wy, wz) => {
      const scale = fov / wz;
      return {
        scale,
        cx: W * 0.5 + (wx - camX) * scale,
        sy: horizonY + (camY - wy) * scale,
      };
    };

    const NEAR_CLIP = 0.65;
    const SWITCH_SEGS = 14; // turnout crossover length in segments

    for (let i = VISIBLE_SEGS - 1; i >= 0; i--) {
      const wNear = worldPts[i];
      const wFar = worldPts[i + 1];

      if (wFar.z <= NEAR_CLIP) continue;

      let nx = wNear.x;
      let ny = wNear.y;
      let nz = wNear.z;
      if (nz < NEAR_CLIP) {
        const t = (NEAR_CLIP - nz) / (wFar.z - nz);
        nx = wNear.x + (wFar.x - wNear.x) * t;
        ny = wNear.y + (wFar.y - wNear.y) * t;
        nz = NEAR_CLIP;
      }

      const pNear = { segIdx: wNear.segIdx, z: nz, ...projectPt(nx, ny, nz) };
      const pFar = { segIdx: wFar.segIdx, z: wFar.z, ...projectPt(wFar.x, wFar.y, wFar.z) };

      if (pNear.sy < horizonY - 2 && pFar.sy < horizonY - 2) continue;

      const alt = pNear.segIdx % 4 < 2;
      const grassCol = alt ? biome.grassA : biome.grassB;
      const ballastCol = alt ? biome.ballastA : biome.ballastB;

      // Ground strip
      drawPoly(
        [
          [-60, pFar.sy],
          [W + 80, pFar.sy],
          [W + 80, pNear.sy + 1],
          [-60, pNear.sy + 1],
        ],
        grassCol
      );

      // Railway corridor ballast bed
      const bedHalf = 6.5;
      drawPoly(
        [
          [pFar.cx - bedHalf * pFar.scale, pFar.sy],
          [pFar.cx + bedHalf * pFar.scale, pFar.sy],
          [pNear.cx + bedHalf * pNear.scale, pNear.sy + 1],
          [pNear.cx - bedHalf * pNear.scale, pNear.sy + 1],
        ],
        ballastCol
      );

      // 3 Parallel Tracks
      for (let lane = -1; lane <= 1; lane++) {
        const lx = lane * TRACK_SPACING;
        const nearTrackX = pNear.cx + lx * pNear.scale;
        const farTrackX = pFar.cx + lx * pFar.scale;
        const railCol = lane === state.targetLane ? '#f1f5f9' : '#94a3b8';
        drawSingleTrackSegment(pNear, pFar, nearTrackX, farTrackX, railCol);
      }

      // Draw physical diagonal turnout/switch rails connecting old lane to target lane while switching
      if (state.switchProgress < 1 && i < SWITCH_SEGS) {
        const tNear = Math.min(1, state.switchProgress + (i / SWITCH_SEGS) * (1 - state.switchProgress));
        const tFar = Math.min(1, state.switchProgress + ((i + 1) / SWITCH_SEGS) * (1 - state.switchProgress));
        const swNearLane = state.switchFromLane + (state.targetLane - state.switchFromLane) * easeInOut(tNear);
        const swFarLane = state.switchFromLane + (state.targetLane - state.switchFromLane) * easeInOut(tFar);
        const swNearX = pNear.cx + swNearLane * TRACK_SPACING * pNear.scale;
        const swFarX = pFar.cx + swFarLane * TRACK_SPACING * pFar.scale;
        drawSingleTrackSegment(pNear, pFar, swNearX, swFarX, '#fde047');
      }

      // Roadside scenery
      if (pNear.segIdx % 7 === 0) {
        drawCatenaryGantry(pNear);
      }
      if (pNear.segIdx % 3 === 0) {
        const treeSide = (pNear.segIdx * 17) % 2 === 0 ? -1 : 1;
        const offsetM = treeSide * (8.5 + ((pNear.segIdx * 31) % 10));
        drawTree(pNear.cx + offsetM * pNear.scale, pNear.sy, pNear.scale, biome.isNight);
      }
      if (pNear.segIdx % 5 === 2) {
        const offsetM = -((pNear.segIdx % 2 === 0 ? 1 : -1) * (10 + ((pNear.segIdx * 13) % 12)));
        drawTree(pNear.cx + offsetM * pNear.scale, pNear.sy, pNear.scale * 0.85, biome.isNight);
      }

      // World events
      const ev = worldEvents.get(pNear.segIdx);
      if (ev) {
        if (ev.type === 'crossing') {
          drawCrossing(pNear, ev.honked);
        } else if (ev.type === 'parked_train') {
          drawOtherTrain(pNear, ev.lane);
        } else if (ev.type === 'signal_stop') {
          drawSignalGate(pNear, ev.lane);
        } else if (ev.type === 'station') {
          drawStation(pNear, ev.lane, ev.stopped);
        }
      }
    }

    // Night Headlight Beam
    if (biome.isNight) {
      const beamGrad = ctx.createRadialGradient(
        W * 0.5,
        H * 0.82,
        20,
        W * 0.5,
        horizonY + 90,
        W * 0.45
      );
      const boost = state.hornVisual * 0.14;
      beamGrad.addColorStop(0, `rgba(254, 249, 195, ${0.3 + boost})`);
      beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(W * 0.35, H);
      ctx.lineTo(W * 0.5 - 180, horizonY + 10);
      ctx.lineTo(W * 0.5 + 180, horizonY + 10);
      ctx.lineTo(W * 0.65, H);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Draw Locomotive Front Nose (riding the track) & Driver's Cab Frame
    drawTrainNoseAndCab(W, H);

    ctx.restore();
  }

  function drawTree(x, y, scale, isNight) {
    if (scale < 2) return;
    const h = 4.6 * scale;
    const w = 1.8 * scale;
    ctx.fillStyle = isNight ? '#1c1917' : '#573b26';
    ctx.fillRect(x - w * 0.14, y - h * 0.35, w * 0.28, h * 0.36);

    ctx.fillStyle = isNight ? '#064e3b' : '#166534';
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x - w * 0.65, y - h * 0.28);
    ctx.lineTo(x + w * 0.65, y - h * 0.28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isNight ? '#047857' : '#22c55e';
    ctx.beginPath();
    ctx.moveTo(x, y - h * 1.12);
    ctx.lineTo(x - w * 0.5, y - h * 0.55);
    ctx.lineTo(x + w * 0.5, y - h * 0.55);
    ctx.closePath();
    ctx.fill();
  }

  function drawCatenaryGantry(p) {
    if (p.scale < 2.2) return;
    const postXLeft = p.cx - 6.8 * p.scale;
    const postXRight = p.cx + 6.8 * p.scale;
    const topY = p.sy - 6.2 * p.scale;
    const w = Math.max(1.5, 0.2 * p.scale);

    ctx.fillStyle = '#475569';
    ctx.fillRect(postXLeft - w * 0.5, topY, w, p.sy - topY);
    ctx.fillRect(postXRight - w * 0.5, topY, w, p.sy - topY);
    ctx.fillRect(postXLeft, topY, postXRight - postXLeft, Math.max(1.5, 0.18 * p.scale));
  }

  function drawCrossing(p, honked) {
    if (p.scale < 2) return;
    const xL = p.cx - 7.4 * p.scale;
    const xR = p.cx + 7.4 * p.scale;

    ctx.fillStyle = '#334155';
    ctx.fillRect(xL - 3 * p.scale, p.sy - 0.5 * p.scale, (xR - xL) + 6 * p.scale, 0.65 * p.scale);

    [xL, xR].forEach((px) => {
      const pw = Math.max(2, 0.22 * p.scale);
      const ph = 3.2 * p.scale;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px - pw * 0.5, p.sy - ph, pw, ph);

      const blink = Math.floor(performance.now() / 250) % 2 === 0;
      ctx.beginPath();
      ctx.arc(px, p.sy - ph * 0.85, Math.max(2.5, 0.35 * p.scale), 0, Math.PI * 2);
      ctx.fillStyle = honked ? '#22c55e' : blink ? '#ef4444' : '#7f1d1d';
      ctx.fill();
    });
  }

  function drawOtherTrain(p, lane) {
    if (p.scale < 1.5) return;
    const tx = p.cx + lane * TRACK_SPACING * p.scale;
    const bw = 2.7 * p.scale;
    const bh = 3.5 * p.scale;

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tx - bw * 0.5, p.sy - bh, bw, bh);

    ctx.fillStyle = '#991b1b';
    ctx.fillRect(tx - bw * 0.46, p.sy - bh * 1.07, bw * 0.92, bh * 0.08);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(tx - bw * 0.5, p.sy - bh * 0.28, bw, bh * 0.14);

    const lr = Math.max(2, 0.18 * p.scale);
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(tx - bw * 0.3, p.sy - bh * 0.48, lr, 0, Math.PI * 2);
    ctx.arc(tx + bw * 0.3, p.sy - bh * 0.48, lr, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSignalGate(p, lane) {
    if (p.scale < 1.8) return;
    const tx = p.cx + lane * TRACK_SPACING * p.scale;
    const bw = 2.4 * p.scale;
    const ph = 3.4 * p.scale;

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(tx - bw * 0.5, p.sy - ph * 0.42, bw, 0.45 * p.scale);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(tx - bw * 0.25, p.sy - ph * 0.42, bw * 0.2, 0.45 * p.scale);
    ctx.fillRect(tx + bw * 0.15, p.sy - ph * 0.42, bw * 0.2, 0.45 * p.scale);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx - 0.15 * p.scale, p.sy - ph, 0.3 * p.scale, ph);
    ctx.beginPath();
    ctx.arc(tx, p.sy - ph * 0.9, Math.max(3, 0.36 * p.scale), 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
  }

  function drawStation(p, sideLane, stopped) {
    if (p.scale < 1.8) return;
    const sx = p.cx + sideLane * (TRACK_SPACING * 1.95) * p.scale;
    const pw = 3.2 * p.scale;
    const ph = 1.1 * p.scale;
    const roofH = 4.2 * p.scale;

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(sx - pw * 0.5, p.sy - ph, pw, ph);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx - pw * 0.5, p.sy - ph, pw, ph * 0.18);

    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - pw * 0.35, p.sy - roofH, 0.22 * p.scale, roofH - ph);
    ctx.fillRect(sx + pw * 0.25, p.sy - roofH, 0.22 * p.scale, roofH - ph);
    ctx.fillStyle = stopped ? '#16a34a' : '#0284c7';
    ctx.fillRect(sx - pw * 0.55, p.sy - roofH, pw * 1.1, 0.55 * p.scale);
  }

  function drawTrainNoseAndCab(W, H) {
    // 1. Visible Front Locomotive Hood riding squarely on the active rails ahead of the driver's seat
    const cx = W * 0.5;
    const hoodTopY = H * 0.725;
    const hoodBotY = H * 0.89;
    const topHalfW = Math.min(130, W * 0.12);
    const botHalfW = Math.min(240, W * 0.21);

    // Main locomotive nose body (blue/slate diesel-electric hood)
    const hoodGrad = ctx.createLinearGradient(0, hoodTopY, 0, hoodBotY);
    hoodGrad.addColorStop(0, '#0284c7');
    hoodGrad.addColorStop(0.55, '#0369a1');
    hoodGrad.addColorStop(1, '#0c4a6e');
    drawPoly(
      [
        [cx - topHalfW, hoodTopY],
        [cx + topHalfW, hoodTopY],
        [cx + botHalfW, hoodBotY],
        [cx - botHalfW, hoodBotY],
      ],
      hoodGrad
    );

    // Yellow/orange safety nose chevron stripe
    drawPoly(
      [
        [cx - topHalfW * 0.88, hoodTopY + (hoodBotY - hoodTopY) * 0.18],
        [cx + topHalfW * 0.88, hoodTopY + (hoodBotY - hoodTopY) * 0.18],
        [cx + topHalfW * 1.18, hoodTopY + (hoodBotY - hoodTopY) * 0.36],
        [cx - topHalfW * 1.18, hoodTopY + (hoodBotY - hoodTopY) * 0.36],
      ],
      '#facc15'
    );

    // Center hood ridge & grab handrail
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, hoodTopY + 3);
    ctx.lineTo(cx, hoodBotY);
    ctx.moveTo(cx - topHalfW * 0.96, hoodTopY + 2);
    ctx.lineTo(cx - botHalfW * 0.92, hoodBotY - 12);
    ctx.moveTo(cx + topHalfW * 0.96, hoodTopY + 2);
    ctx.lineTo(cx + botHalfW * 0.92, hoodBotY - 12);
    ctx.stroke();

    // Twin Headlights on nose (flare brighter when honking!)
    const lightGlow = 0.75 + state.hornVisual * 0.25;
    [-1, 1].forEach((side) => {
      const lx = cx + side * topHalfW * 0.56;
      const ly = hoodTopY + 13;
      ctx.beginPath();
      ctx.arc(lx, ly, 7 + state.hornVisual * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(254, 240, 138, ${lightGlow})`;
      ctx.fill();
    });

    // 2. Top cab roof visor
    const roofGrad = ctx.createLinearGradient(0, 0, 0, 56);
    roofGrad.addColorStop(0, '#020617');
    roofGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(-40, -40);
    ctx.lineTo(W + 40, -40);
    ctx.lineTo(W + 40, 46);
    ctx.lineTo(W * 0.85, 30);
    ctx.lineTo(W * 0.15, 30);
    ctx.lineTo(-40, 46);
    ctx.closePath();
    ctx.fill();

    // 3. Left & Right Windshield A-pillars
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.lineTo(W * 0.042, 0);
    ctx.lineTo(W * 0.022, H);
    ctx.lineTo(-40, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W + 40, 0);
    ctx.lineTo(W * 0.958, 0);
    ctx.lineTo(W * 0.978, H);
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.042, 32);
    ctx.lineTo(W * 0.022, H - 90);
    ctx.moveTo(W * 0.958, 32);
    ctx.lineTo(W * 0.978, H - 90);
    ctx.stroke();

    // 4. Windshield wiper anchored above locomotive hood
    ctx.save();
    ctx.translate(cx, hoodTopY + 6);
    ctx.rotate(state.wiperAngle);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -H * 0.24);
    ctx.stroke();
    ctx.restore();

    // 5. Horn sound-wave pulse when Space is pressed
    if (state.hornVisual > 0.05) {
      ctx.save();
      ctx.strokeStyle = `rgba(251, 191, 36, ${state.hornVisual * 0.6})`;
      ctx.lineWidth = 3;
      const r = 24 + (1 - state.hornVisual) * 70;
      ctx.beginPath();
      ctx.arc(cx, 54, r, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Lower driver's desk sill right above the HUD gauges
    const dashGrad = ctx.createLinearGradient(0, H - 96, 0, H + 20);
    dashGrad.addColorStop(0, '#1e293b');
    dashGrad.addColorStop(0.24, '#0f172a');
    dashGrad.addColorStop(1, '#020617');
    ctx.fillStyle = dashGrad;
    ctx.beginPath();
    ctx.moveTo(-40, H - 64);
    ctx.lineTo(W * 0.2, H - 88);
    ctx.lineTo(W * 0.8, H - 88);
    ctx.lineTo(W + 40, H - 64);
    ctx.lineTo(W + 40, H + 40);
    ctx.lineTo(-40, H + 40);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, H - 64);
    ctx.lineTo(W * 0.2, H - 88);
    ctx.lineTo(W * 0.8, H - 88);
    ctx.lineTo(W + 20, H - 64);
    ctx.stroke();
  }

  // =========================================================================
  // Main Loop
  // =========================================================================
  let lastTime = null;
  function loop(now) {
    if (lastTime === null) lastTime = now;
    const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
    lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  updateTrackUI();
  requestAnimationFrame(loop);
})();
