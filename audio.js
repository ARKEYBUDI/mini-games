(() => {
  "use strict";

  // =========================================================
  // SHADOW THIEF — SISTEM AUDIO PROSEDURAL (WEB AUDIO API)
  // Tanpa file audio eksternal (.mp3/.wav)
  // =========================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.muted = false;
      this.unlocked = false;

      // State BGM Stealth
      this.bgmMode = "normal"; // 'normal' | 'alert' | 'panic'
      this.bgmPlaying = false;
      this.bgmStep = 0;
      this.nextNoteTime = 0;
      this.schedulerId = null;

      // Throttle agar SFX beruntun tetap halus
      this.lastLaserSoundAt = 0;
      this.footstepToggle = 0;

      this._bindAutoUnlock();
    }

    _bindAutoUnlock() {
      const unlock = () => {
        this.ensureContext();
      };
      window.addEventListener("keydown", unlock, { passive: true });
      window.addEventListener("pointerdown", unlock, { passive: true });
      window.addEventListener("mousedown", unlock, { passive: true });
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;

        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.24;
        this.bgmGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.78;
        this.sfxGain.connect(this.masterGain);

        this._createNoiseBuffer();
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }

      if (!this.unlocked && this.ctx.state !== "closed") {
        this.unlocked = true;
        this.startBGM();
      }

      return true;
    }

    _createNoiseBuffer() {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.0);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    toggleMute() {
      this.ensureContext();
      this.muted = !this.muted;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, now, 0.02);
      }
      if (!this.muted) {
        this.playUIClick();
      }
      return this.muted;
    }

    isMuted() {
      return this.muted;
    }

    // ---------------------------------------------------------
    // BGM STEALTH MINIMALIS (Bassline + Brush Pulse)
    // Tempo naik saat berlian diambil / Panic Mode aktif
    // ---------------------------------------------------------
    setBGMMode(mode) {
      this.bgmMode = mode; // 'normal' | 'alert' | 'panic'
    }

    startBGM() {
      if (this.bgmPlaying || !this.ctx) return;
      this.bgmPlaying = true;
      this.bgmStep = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.06;

      // Pola bassline stealth D-minor (frekuensi Hz, 0 = istirahat)
      const normalPattern = [
        73.42, 0, 73.42, 87.31, 98.0, 0, 87.31, 0,
        65.41, 0, 65.41, 82.41, 73.42, 0, 55.0, 65.41,
      ];
      const panicPattern = [
        73.42, 146.83, 73.42, 87.31, 98.0, 146.83, 98.0, 87.31,
        69.3, 138.59, 69.3, 82.41, 73.42, 146.83, 110.0, 87.31,
      ];

      const schedule = () => {
        if (!this.bgmPlaying || !this.ctx) return;

        const lookahead = 0.12;
        while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
          const step = this.bgmStep % 16;
          const pattern =
            this.bgmMode === "panic" ? panicPattern : normalPattern;
          const freq = pattern[step];

          if (freq > 0) {
            this._scheduleBassNote(
              freq,
              this.nextNoteTime,
              this.bgmMode === "panic" ? 0.14 : 0.19
            );
          }

          // Hi-hat / shaker halus di ketukan off-beat
          if (step % 4 === 2 || (this.bgmMode !== "normal" && step % 2 === 1)) {
            this._scheduleBrushHat(
              this.nextNoteTime,
              step % 4 === 2 ? 0.032 : 0.018
            );
          }

          // Denyut radar tipis saat Panic Mode
          if (this.bgmMode === "panic" && step % 8 === 0) {
            this._schedulePanicPing(this.nextNoteTime);
          }

          // Durasi per step 1/8-1/16 (tempo naik saat berlian diambil)
          let stepDur = 0.23; // ~130 BPM 8th stealth
          if (this.bgmMode === "alert") stepDur = 0.185; // lebih cepat saat berlian diambil
          if (this.bgmMode === "panic") stepDur = 0.145; // intens saat Panic Mode

          this.nextNoteTime += stepDur;
          this.bgmStep++;
        }

        this.schedulerId = window.setTimeout(schedule, 40);
      };

      schedule();
    }

    _scheduleBassNote(freq, time, dur) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, time);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(
        this.bgmMode === "panic" ? 520 : 340,
        time
      );
      filter.frequency.exponentialRampToValueAtTime(130, time + dur);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.42, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    _scheduleBrushHat(time, peak) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(5500, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);

      src.start(time, 0, 0.05);
    }

    _schedulePanicPing(time) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, time);
      osc.frequency.exponentialRampToValueAtTime(660, time + 0.09);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.08, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.1);

      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + 0.11);
    }

    // ---------------------------------------------------------
    // EFEK SUARA (SFX) PER AKSI GAMEPLAY
    // ---------------------------------------------------------

    // 1. Langkah Kaki (tap pelan berirama kiri-kanan)
    playFootstep() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;
      this.footstepToggle = 1 - this.footstepToggle;

      // Thump lembut sepatu stealth di lantai marmer
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const baseFreq = this.footstepToggle ? 128 : 112;
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.045);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.055);

      // Gesekan halus kain/sol
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(this.footstepToggle ? 1500 : 1250, now);
        bp.Q.value = 1.8;

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.035, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.sfxGain);
        src.start(now, Math.random() * 0.4, 0.04);
      }
    }

    // 2a. Masuk Mode Kardus (gesekan kardus + pop membal)
    playBoxEnter() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      // Gesekan lipatan kardus
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(650, now);
        bp.frequency.exponentialRampToValueAtTime(1400, now + 0.09);
        bp.Q.value = 1.4;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(now, 0.1, 0.11);
      }

      // Pop berongga kardus
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, now + 0.015);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(135, now + 0.12);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    // 2b. Keluar Mode Kardus (suara lembut lipatan terbuka)
    playBoxExit() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.09);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.1);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = "bandpass";
        lp.frequency.setValueAtTime(950, now);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        src.start(now, 0.2, 0.08);
      }
    }

    // 2c. Cooldown Kardus Siap ("ting" jernih)
    playBoxReady() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      [1318.5, 1975.5].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.025);

        gain.gain.setValueAtTime(0.001, now + idx * 0.025);
        gain.gain.linearRampToValueAtTime(
          idx === 0 ? 0.16 : 0.1,
          now + idx * 0.025 + 0.008
        );
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + idx * 0.025);
        osc.stop(now + 0.28);
      });
    }

    // 2d. Spasi Ditekan Saat Masih Cooldown (buzz pelan)
    playBoxDeny() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.065;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(125 - i * 18, t);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(420, t);

        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.055);
      }
    }

    // 3a. Menginjak Saklar Lantai (klik mekanik tegas)
    playSwitchClick() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      // Klik pegas mekanik
      const osc1 = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      osc1.type = "square";
      osc1.frequency.setValueAtTime(920, now);
      osc1.frequency.exponentialRampToValueAtTime(240, now + 0.04);
      g1.gain.setValueAtTime(0.18, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc1.connect(g1);
      g1.connect(this.sfxGain);
      osc1.start(now);
      osc1.stop(now + 0.05);

      // Konfirmasi kunci terbuka
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(520, now + 0.045);
      osc2.frequency.setValueAtTime(780, now + 0.095);
      g2.gain.setValueAtTime(0.18, now + 0.045);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc2.connect(g2);
      g2.connect(this.sfxGain);
      osc2.start(now + 0.045);
      osc2.stop(now + 0.23);
    }

    // 3b. Dengungan Listrik Halus Saat Laser Menyala / Mati
    playLaserToggle(isOn, isAmbientTimed = false) {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;
      if (now - this.lastLaserSoundAt < 0.07) return;
      this.lastLaserSoundAt = now;

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      if (isOn) {
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.09);
      } else {
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);
      }

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(520, now);
      filter.Q.value = 2.5;

      const vol = isAmbientTimed ? 0.045 : 0.11;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    // 4. Ambil Berlian (kristal berkilau) + Mekanik Pintu Exit Terbuka
    playDiamondAndDoor(isPanicLevel = false) {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      // Arpeggio kristal berlian berkilau
      const notes = [1046.5, 1318.5, 1567.98, 2093.0];
      notes.forEach((freq, i) => {
        const t = now + i * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.34);
      });

      // Diikuti suara mekanik gerbang pintu keluar terbuka
      const doorTime = now + 0.24;
      const doorOsc = this.ctx.createOscillator();
      const doorGain = this.ctx.createGain();
      doorOsc.type = "triangle";
      doorOsc.frequency.setValueAtTime(150, doorTime);
      doorOsc.frequency.linearRampToValueAtTime(230, doorTime + 0.14);

      doorGain.gain.setValueAtTime(0.18, doorTime);
      doorGain.gain.exponentialRampToValueAtTime(0.001, doorTime + 0.22);

      doorOsc.connect(doorGain);
      doorGain.connect(this.sfxGain);
      doorOsc.start(doorTime);
      doorOsc.stop(doorTime + 0.24);

      // Jika Level 5 (Panic Mode), bunyikan peringatan alarm singkat
      if (isPanicLevel) {
        const alarmT = now + 0.35;
        const sir = this.ctx.createOscillator();
        const sGain = this.ctx.createGain();
        sir.type = "sawtooth";
        sir.frequency.setValueAtTime(580, alarmT);
        sir.frequency.linearRampToValueAtTime(860, alarmT + 0.18);
        sir.frequency.linearRampToValueAtTime(580, alarmT + 0.36);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 1600;

        sGain.gain.setValueAtTime(0.14, alarmT);
        sGain.gain.exponentialRampToValueAtTime(0.001, alarmT + 0.38);

        sir.connect(lp);
        lp.connect(sGain);
        sGain.connect(this.sfxGain);
        sir.start(alarmT);
        sir.stop(alarmT + 0.4);
      }
    }

    // 5a. Ketahuan (Sirine tajam + benturan thud berat)
    playCaught() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      // Benturan (Thud) rendah
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(145, now);
      thud.frequency.exponentialRampToValueAtTime(34, now + 0.24);

      thudGain.gain.setValueAtTime(0.45, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      thud.connect(thudGain);
      thudGain.connect(this.sfxGain);
      thud.start(now);
      thud.stop(now + 0.27);

      // Sirine/Alarm tajam dua nada
      const siren = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const sGain = this.ctx.createGain();

      siren.type = "sawtooth";
      siren.frequency.setValueAtTime(880, now);
      siren.frequency.setValueAtTime(622.25, now + 0.11);
      siren.frequency.setValueAtTime(880, now + 0.22);
      siren.frequency.exponentialRampToValueAtTime(440, now + 0.38);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, now);

      sGain.gain.setValueAtTime(0.24, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      siren.connect(filter);
      filter.connect(sGain);
      sGain.connect(this.sfxGain);
      siren.start(now);
      siren.stop(now + 0.42);
    }

    // 5b. Jingle Menang Level / Tamat Semua Level
    playLevelWin(isFinalVictory = false) {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      const melody = isFinalVictory
        ? [587.33, 739.99, 880.0, 1174.66, 1479.98]
        : [587.33, 739.99, 880.0, 1174.66];

      melody.forEach((freq, i) => {
        const t = now + i * 0.08;
        const dur = i === melody.length - 1 ? 0.42 : 0.18;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      });
    }

    // 5c. Klik Halus untuk Tombol UI
    playUIClick() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.045);
    }

    // 6. Smoke Bomb (Klik pin granat + semburan asap bertekanan "pssshhh")
    playSmokeBomb() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      // Klik pin logam dilepas
      const pin = this.ctx.createOscillator();
      const pinGain = this.ctx.createGain();
      pin.type = "triangle";
      pin.frequency.setValueAtTime(1650, now);
      pin.frequency.exponentialRampToValueAtTime(620, now + 0.03);
      pinGain.gain.setValueAtTime(0.16, now);
      pinGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      pin.connect(pinGain);
      pinGain.connect(this.sfxGain);
      pin.start(now);
      pin.stop(now + 0.04);

      // Thump letupan tabung asap
      const pop = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      pop.type = "sine";
      pop.frequency.setValueAtTime(190, now + 0.03);
      pop.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      popGain.gain.setValueAtTime(0.28, now + 0.03);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      pop.connect(popGain);
      popGain.connect(this.sfxGain);
      pop.start(now + 0.03);
      pop.stop(now + 0.19);

      // Semburan gas asap bertekanan ("pssshhhh")
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2400, now + 0.03);
        bp.frequency.exponentialRampToValueAtTime(680, now + 0.58);
        bp.Q.value = 0.85;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now + 0.03);
        g.gain.linearRampToValueAtTime(0.28, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(now + 0.03, 0, 0.65);
      }
    }

    // 7. Fanfare Singkat Rekor Baru (New Best Time)
    playNewRecord() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime + 0.22;
      [1174.66, 1479.98, 1760.0].forEach((freq, i) => {
        const t = now + i * 0.06;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }

    // 8. Penjaga Curiga "?" (Nada naik singkat ala stealth alert lembut)
    playSuspicionPing() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;
      if (this._lastSuspicionAt && now - this._lastSuspicionAt < 0.45) return;
      this._lastSuspicionAt = now;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(698.46, now + 0.12);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.17, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    // 9. Beep Terminal Kode PIN / Tombol Keypad Brankas
    playKeypadBeep(pitchMul = 1.0) {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(980 * pitchMul, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.085);
    }

    // 10. Pintu Brankas Baja Terbuka (Dentuman kunci hidrolik berat)
    playVaultUnlock() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      // Nada konfirmasi akses diterima
      [880, 1174.66].forEach((f, i) => {
        const t = now + i * 0.07;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(t);
        o.stop(t + 0.15);
      });

      // Suara gerendel baja berat bergeser
      const bolt = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bolt.type = "sawtooth";
      bolt.frequency.setValueAtTime(115, now + 0.14);
      bolt.frequency.linearRampToValueAtTime(68, now + 0.42);

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(360, now + 0.14);

      bGain.gain.setValueAtTime(0.24, now + 0.14);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      bolt.connect(lp);
      lp.connect(bGain);
      bGain.connect(this.sfxGain);
      bolt.start(now + 0.14);
      bolt.stop(now + 0.47);
    }

    // 11. Mencopet Keycard Berhasil (Gesekan cepat + kilau kartu emas)
    playPickpocketSuccess() {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = "bandpass";
        hp.frequency.setValueAtTime(2200, now);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.sfxGain);
        src.start(now, 0.1, 0.08);
      }

      [1318.5, 1760.0].forEach((f, i) => {
        const t = now + 0.04 + i * 0.055;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g);
        g.connect(this.sfxGain);
        o.start(t);
        o.stop(t + 0.24);
      });
    }

    // 12. Detak Hitung Mundur Saklar Berwaktu (Tik-Tok)
    playCountdownTick(urgent = false) {
      if (!this.ensureContext() || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(urgent ? 1240 : 860, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.03);

      gain.gain.setValueAtTime(urgent ? 0.11 : 0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  }

  window.ShadowAudio = new SoundEngine();
})();
