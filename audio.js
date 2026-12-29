/**
 * audio.js — Procedural Web Audio synthesizer for Mycelium Planisphere.
 * Zero external audio assets required; unlocks cleanly on first user gesture.
 */
(function (global) {
  'use strict';

  const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

  class MyceliumAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.droneGain = null;
      this.musicMuted = false;
      this.sfxMuted = false;
      this.muted = false;
      this.comboStep = 0;
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.master.connect(this.ctx.destination);

      this._startAmbientDrone();
      return true;
    }

    _startAmbientDrone() {
      if (!this.ctx || this.droneGain) return;
      const now = this.ctx.currentTime;
      const droneGain = this.ctx.createGain();
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.exponentialRampToValueAtTime(0.045, now + 2.5);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 65.41; // C2

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 98.0; // G2

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(droneGain);
      droneGain.connect(this.master);

      osc1.start(now);
      osc2.start(now);
      this.droneGain = droneGain;
    }

    setMusicMuted(muted) {
      this.musicMuted = Boolean(muted);
      if (this.droneGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.droneGain.gain.cancelScheduledValues(now);
        this.droneGain.gain.setTargetAtTime(this.musicMuted ? 0 : 0.045, now, 0.08);
      }
      return this.musicMuted;
    }

    toggleMusic() {
      return this.setMusicMuted(!this.musicMuted);
    }

    setSfxMuted(muted) {
      this.sfxMuted = Boolean(muted);
      this.muted = this.sfxMuted;
      return this.sfxMuted;
    }

    toggleSfx() {
      return this.setSfxMuted(!this.sfxMuted);
    }

    playRotateTick() {
      if (!this.ensureContext() || this.sfxMuted) return;
      this._playTone(196 + Math.random() * 24, 0.06, 'sine', 0.045);
    }

    setMuted(muted) {
      return this.setSfxMuted(muted);
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    _playTone(freq, duration, type, volume, delay = 0) {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.master);

      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    playConnect(isFortified = false) {
      const idx = this.comboStep % PENTATONIC.length;
      this.comboStep = (this.comboStep + 1) % PENTATONIC.length;
      const freq = PENTATONIC[idx];
      this._playTone(freq, 0.55, 'sine', 0.24);
      this._playTone(freq * 2, 0.35, 'triangle', 0.08, 0.02);
      if (isFortified) {
        this._playTone(freq * 1.5, 0.7, 'sine', 0.16, 0.06);
      }
    }

    playBloom() {
      this._playTone(523.25, 0.65, 'sine', 0.2);
      this._playTone(659.25, 0.7, 'sine', 0.16, 0.05);
      this._playTone(783.99, 0.85, 'triangle', 0.1, 0.1);
    }

    playSever() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.26);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500;

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playLevelComplete() {
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      chord.forEach((f, i) => {
        this._playTone(f, 1.35, 'sine', 0.16, i * 0.09);
      });
    }

    playGameOver() {
      const notes = [293.66, 261.63, 220.0, 174.61];
      notes.forEach((f, i) => {
        this._playTone(f, 0.65, 'triangle', 0.14, i * 0.12);
      });
    }

    playDeny() {
      this._playTone(150, 0.14, 'triangle', 0.1);
    }
  }

  global.MyceliumAudio = MyceliumAudio;
})(window);
