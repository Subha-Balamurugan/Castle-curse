/**
 * audio.js — Procedural Web Audio API synthesizer for G0441: Castle Curse.
 * Generates fantasy ambient background music and crisp retro-arcane sound effects.
 * Never initializes or plays audio until the browser receives user interaction.
 */
(function (global) {
  "use strict";

  const AudioEngine = {
    ctx: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    unlocked: false,
    sfxEnabled: true,
    musicEnabled: true,
    volume: 0.7,
    musicTimer: null,
    musicStep: 0,
    lastStepTime: 0,

    // D minor / Dorian medieval castle arpeggio frequencies (Hz)
    scaleNotes: [
      146.83, 174.61, 220.0, 261.63,
      293.66, 261.63, 220.0, 174.61,
      130.81, 164.81, 196.0, 246.94,
      220.0, 196.0, 164.81, 146.83
    ],

    initContext() {
      if (this.ctx) return true;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();

        this.sfxGain.connect(this.masterGain);
        this.musicGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.applyVolumes();
        return true;
      } catch (err) {
        return false;
      }
    },

    unlock() {
      if (!this.initContext()) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      this.applyVolumes();
      if (this.musicEnabled && !this.musicTimer) {
        this.startMusicLoop();
      }
    },

    configure(settings) {
      if (typeof settings.sfxEnabled === "boolean") {
        this.sfxEnabled = settings.sfxEnabled;
      }
      if (typeof settings.musicEnabled === "boolean") {
        this.musicEnabled = settings.musicEnabled;
      }
      if (typeof settings.volume === "number") {
        this.volume = Math.max(0, Math.min(1, settings.volume));
      }
      this.applyVolumes();
      if (this.unlocked) {
        if (this.musicEnabled && !this.musicTimer) {
          this.startMusicLoop();
        } else if (!this.musicEnabled && this.musicTimer) {
          this.stopMusicLoop();
        }
      }
    },

    applyVolumes() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.volume, now, 0.02);
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.9 : 0, now, 0.02);
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.24 : 0, now, 0.05);
    },

    startMusicLoop() {
      if (this.musicTimer || !this.unlocked || !this.musicEnabled) return;
      this.musicTimer = global.setInterval(() => {
        if (!this.ctx || this.ctx.state !== "running" || !this.musicEnabled) return;
        const note = this.scaleNotes[this.musicStep % this.scaleNotes.length];
        this.playMusicNote(note, this.musicStep % 4 === 0);
        this.musicStep = (this.musicStep + 1) % this.scaleNotes.length;
      }, 480);
    },

    stopMusicLoop() {
      if (this.musicTimer) {
        global.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    },

    playMusicNote(freq, withBass) {
      if (!this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.46);

      if (withBass) {
        const bass = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(freq * 0.5, now);

        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.exponentialRampToValueAtTime(0.22, now + 0.08);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

        bass.connect(bassGain);
        bassGain.connect(this.musicGain);
        bass.start(now);
        bass.stop(now + 1.65);
      }
    },

    playTone(freq, duration, type, volume, delay, slideToFreq) {
      if (!this.unlocked || !this.sfxEnabled || !this.ctx || !this.sfxGain) return;
      const start = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, start);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideToFreq, start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.2, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    },

    playUiClick() {
      this.playTone(580, 0.07, "triangle", 0.14, 0, 760);
    },

    playStep() {
      const now = performance.now();
      if (now - this.lastStepTime < 230) return;
      this.lastStepTime = now;
      this.playTone(115, 0.045, "triangle", 0.055, 0, 82);
    },

    playActivate(countIndex) {
      const base = 392 + (countIndex || 0) * 55;
      this.playTone(base, 0.18, "triangle", 0.22, 0, base * 1.25);
      this.playTone(base * 1.5, 0.26, "sine", 0.2, 0.07);
      this.playTone(base * 2, 0.34, "sine", 0.15, 0.14);
    },

    playCurseBreak() {
      const chord = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
      chord.forEach((f, idx) => {
        this.playTone(f, 0.7, idx % 2 === 0 ? "triangle" : "sine", 0.18, idx * 0.09);
      });
    },

    playUnlock() {
      this.playTone(523.25, 0.18, "triangle", 0.2, 0);
      this.playTone(659.25, 0.18, "triangle", 0.2, 0.1);
      this.playTone(783.99, 0.35, "sine", 0.24, 0.2);
    },

    playHit() {
      this.playTone(210, 0.24, "sawtooth", 0.22, 0, 68);
      this.playTone(140, 0.28, "square", 0.14, 0.03, 55);
    },

    playGameOver() {
      this.playTone(329.63, 0.28, "triangle", 0.2, 0);
      this.playTone(293.66, 0.28, "triangle", 0.2, 0.22);
      this.playTone(246.94, 0.32, "triangle", 0.2, 0.44);
      this.playTone(196.0, 0.6, "sine", 0.22, 0.68);
    }
  };

  global.CastleAudio = AudioEngine;
})(window);
