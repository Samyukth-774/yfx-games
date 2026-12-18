(function (global) {
  'use strict';

  const AeroCraft = (global.AeroCraft = global.AeroCraft || {});

  class AeroAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.running = false;
      this.master = null;
      this.engineOsc = null;
      this.engineSubOsc = null;
      this.engineGain = null;
      this.engineFilter = null;
      this.windGain = null;
      this.windFilter = null;
      this.stallTimer = 0;
      this.engineKind = 'prop';
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.master.connect(this.ctx.destination);

      // Noise buffer for wind & jet hiss
      const bufSize = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // Wind rush layer
      this.windSource = this.ctx.createBufferSource();
      this.windSource.buffer = noiseBuf;
      this.windSource.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 340;
      this.windFilter.Q.value = 0.8;

      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0;

      this.windSource.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.master);
      this.windSource.start();

      // Engine layer
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 55;

      this.engineSubOsc = this.ctx.createOscillator();
      this.engineSubOsc.type = 'triangle';
      this.engineSubOsc.frequency.value = 27.5;

      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 260;

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;

      this.engineOsc.connect(this.engineFilter);
      this.engineSubOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.master);

      this.engineOsc.start();
      this.engineSubOsc.start();
      this.running = true;
    }

    setMuted(mute) {
      this.muted = Boolean(mute);
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime, 0.05);
      }
    }

    setEngineKind(kind) {
      this.engineKind = kind || 'prop';
      if (!this.engineOsc) return;
      if (kind === 'jet') {
        this.engineOsc.type = 'sawtooth';
        this.engineSubOsc.type = 'sine';
      } else if (kind === 'electric') {
        this.engineOsc.type = 'sine';
        this.engineSubOsc.type = 'triangle';
      } else {
        this.engineOsc.type = 'sawtooth';
        this.engineSubOsc.type = 'square';
      }
    }

    updateFlight(dt, throttle, speedMs, boosting, isStalling, inFlight) {
      if (!this.running || !this.ctx) return;
      const now = this.ctx.currentTime;

      if (!inFlight) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
        this.windGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }

      const speedNorm = Math.min(1, speedMs / 110);
      const windLevel = Math.pow(speedNorm, 1.3) * 0.24;
      this.windGain.gain.setTargetAtTime(windLevel, now, 0.08);
      this.windFilter.frequency.setTargetAtTime(220 + speedNorm * 950, now, 0.08);

      if (this.engineKind === 'glider') {
        this.engineGain.gain.setTargetAtTime(boosting ? 0.08 : 0.0, now, 0.08);
        this.engineOsc.frequency.setTargetAtTime(140, now, 0.08);
      } else if (this.engineKind === 'jet') {
        const eff = Math.min(1.25, throttle * (boosting ? 1.25 : 1.0));
        this.engineOsc.frequency.setTargetAtTime(95 + eff * 145 + speedNorm * 40, now, 0.06);
        this.engineSubOsc.frequency.setTargetAtTime(48 + eff * 65, now, 0.06);
        this.engineFilter.frequency.setTargetAtTime(350 + eff * 1400, now, 0.06);
        this.engineGain.gain.setTargetAtTime(0.05 + eff * 0.14, now, 0.06);
        if (boosting) {
          this.windGain.gain.setTargetAtTime(windLevel + 0.14, now, 0.05);
        }
      } else if (this.engineKind === 'electric') {
        const eff = throttle * (boosting ? 1.2 : 1.0);
        this.engineOsc.frequency.setTargetAtTime(160 + eff * 280, now, 0.05);
        this.engineSubOsc.frequency.setTargetAtTime(80 + eff * 140, now, 0.05);
        this.engineFilter.frequency.setTargetAtTime(600 + eff * 1200, now, 0.05);
        this.engineGain.gain.setTargetAtTime(0.02 + eff * 0.09, now, 0.05);
      } else {
        // Prop
        const eff = throttle * (boosting ? 1.2 : 1.0);
        this.engineOsc.frequency.setTargetAtTime(34 + eff * 62 + speedNorm * 14, now, 0.06);
        this.engineSubOsc.frequency.setTargetAtTime(17 + eff * 31, now, 0.06);
        this.engineFilter.frequency.setTargetAtTime(180 + eff * 420, now, 0.06);
        this.engineGain.gain.setTargetAtTime(0.06 + eff * 0.16, now, 0.06);
      }

      // Stall warning beep
      if (isStalling) {
        this.stallTimer -= dt;
        if (this.stallTimer <= 0) {
          this.stallTimer = 0.42;
          this.playTone(880, 0.09, 'square', 0.14);
        }
      } else {
        this.stallTimer = 0;
      }
    }

    playTone(freq, duration, type, volume) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume || 0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playRing(combo) {
      this.init();
      const base = 523.25 * Math.pow(1.06, Math.min(12, combo || 0));
      this.playTone(base, 0.14, 'triangle', 0.22);
      setTimeout(() => this.playTone(base * 1.25, 0.22, 'sine', 0.2), 75);
    }

    playTouchdown(intensity) {
      this.init();
      const vol = Math.min(0.3, Math.max(0.06, intensity * 0.25));
      this.playTone(95, 0.14, 'triangle', vol);
    }

    playSplash() {
      this.init();
      this.playTone(220, 0.22, 'sine', 0.2);
      setTimeout(() => this.playTone(150, 0.25, 'triangle', 0.15), 50);
    }

    playClick() {
      this.init();
      this.playTone(620, 0.045, 'sine', 0.08);
    }
  }

  AeroCraft.Audio = new AeroAudio();
})(window);
