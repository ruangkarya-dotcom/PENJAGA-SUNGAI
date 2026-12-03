class SoundSystem {
  private ctx: AudioContext | null = null;
  public isMuted: boolean = false;

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private isRainPlaying: boolean = false;
  private rainStopTimeout: ReturnType<typeof setTimeout> | null = null;

  // Nature Ambience Synthesizers (River Flow & Wind Breeze)
  private riverSource: AudioBufferSourceNode | null = null;
  private riverGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private birdTimer: number = 3.0;
  private cricketTimer: number = 4.0;
  private isAmbientStarted: boolean = false;

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      if (this.ctx) {
        const t = this.ctx.currentTime;
        if (this.riverGain) {
          this.riverGain.gain.cancelScheduledValues(t);
          this.riverGain.gain.setValueAtTime(this.isMuted ? 0 : 0.05, t);
        }
        if (this.rainGain) {
          this.rainGain.gain.cancelScheduledValues(t);
          this.rainGain.gain.setValueAtTime(this.isMuted ? 0 : 0.07, t);
        }
        if (this.windGain) {
          this.windGain.gain.cancelScheduledValues(t);
          this.windGain.gain.setValueAtTime(this.isMuted ? 0 : 0.03, t);
        }
      }
    } catch {
      // Audio safety
    }
    return this.isMuted;
  }

  // Initialize and start background nature ambience loops (river murmur & wind)
  public startAmbientNature() {
    if (this.isAmbientStarted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const sampleRate = this.ctx.sampleRate;
      const bufferLen = sampleRate * 3; // 3 second loop

      // 1. Procedural River Water Noise Loop
      const riverBuf = this.ctx.createBuffer(1, bufferLen, sampleRate);
      const rData = riverBuf.getChannelData(0);
      let lastR = 0;
      for (let i = 0; i < bufferLen; i++) {
        const white = Math.random() * 2 - 1;
        lastR = (lastR + 0.025 * white) / 1.025;
        rData[i] = lastR * 3.5;
      }
      this.riverSource = this.ctx.createBufferSource();
      this.riverSource.buffer = riverBuf;
      this.riverSource.loop = true;

      const riverFilter = this.ctx.createBiquadFilter();
      riverFilter.type = 'bandpass';
      riverFilter.frequency.setValueAtTime(420, this.ctx.currentTime);
      riverFilter.Q.setValueAtTime(1.2, this.ctx.currentTime);

      this.riverGain = this.ctx.createGain();
      this.riverGain.gain.setValueAtTime(this.isMuted ? 0 : 0.04, this.ctx.currentTime);

      this.riverSource.connect(riverFilter);
      riverFilter.connect(this.riverGain);
      this.riverGain.connect(this.ctx.destination);
      this.riverSource.start();

      // 2. Procedural Wind Breeze Noise Loop
      const windBuf = this.ctx.createBuffer(1, bufferLen, sampleRate);
      const wData = windBuf.getChannelData(0);
      let lastW = 0;
      for (let i = 0; i < bufferLen; i++) {
        const white = Math.random() * 2 - 1;
        lastW = (lastW + 0.012 * white) / 1.012;
        wData[i] = lastW * 2.8;
      }
      this.windSource = this.ctx.createBufferSource();
      this.windSource.buffer = windBuf;
      this.windSource.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'lowpass';
      this.windFilter.frequency.setValueAtTime(260, this.ctx.currentTime);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(this.isMuted ? 0 : 0.025, this.ctx.currentTime);

      this.windSource.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.ctx.destination);
      this.windSource.start();

      this.isAmbientStarted = true;
    } catch {
      // Audio safety
    }
  }

  // Update dynamic ambient soundscape per tick based on player distance to river, time, and weather
  public updateAmbientAudio(timeOfDay: number, weather: string, playerZ: number, delta: number) {
    if (!this.isAmbientStarted) {
      this.startAmbientNature();
    }
    if (this.isMuted || !this.ctx) return;

    try {
      const t = this.ctx.currentTime;

      // 1. River murmur volume: louder when standing near river (z: 18 - 32)
      if (this.riverGain) {
        const distToRiver = Math.abs(playerZ - 25.0);
        const riverFactor = Math.max(0.12, Math.min(1.0, 1.0 - (distToRiver - 4.0) / 28.0));
        const targetRiverVol = 0.015 + riverFactor * 0.065;
        this.riverGain.gain.setTargetAtTime(targetRiverVol, t, 0.4);
      }

      // 2. Wind breeze volume: louder during mendung, hujan, or berawan
      if (this.windGain && this.windFilter) {
        let targetWindVol = 0.02;
        let windCutoff = 260;
        if (weather === 'mendung') {
          targetWindVol = 0.045;
          windCutoff = 380;
        } else if (weather === 'hujan') {
          targetWindVol = 0.06;
          windCutoff = 480;
        } else if (weather === 'pasca_hujan') {
          targetWindVol = 0.03;
          windCutoff = 310;
        }
        this.windGain.gain.setTargetAtTime(targetWindVol, t, 0.5);
        this.windFilter.frequency.setTargetAtTime(windCutoff, t, 0.5);
      }

      // 3. Birds chirping: during morning & day (06:00 to 17:30) when NOT raining
      const isDaytime = timeOfDay >= 5.8 && timeOfDay <= 17.5;
      if (isDaytime && weather !== 'hujan' && weather !== 'mendung') {
        this.birdTimer -= delta;
        if (this.birdTimer <= 0) {
          this.birdTimer = 6.0 + Math.random() * 8.0;
          this.playBirdChirp();
        }
      }

      // 4. Crickets / night insects: during night (19:00 to 05:30)
      const isNight = timeOfDay >= 18.5 || timeOfDay < 5.8;
      if (isNight && weather !== 'hujan') {
        this.cricketTimer -= delta;
        if (this.cricketTimer <= 0) {
          this.cricketTimer = 5.0 + Math.random() * 7.0;
          this.playCricketChirp();
        }
      }
    } catch {
      // Audio safety
    }
  }

  // Realistic synthesized birdsong chirps
  public playBirdChirp() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const baseFreq = 2600 + Math.random() * 800;
      const t = this.ctx.currentTime;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t + 0.06);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, t + 0.12);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, t + 0.18);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.025, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.24);
    } catch {}
  }

  // Gentle synthesized night cricket / cicada trill
  public playCricketChirp() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const t = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(4600 + i * 200, t + i * 0.06);

        gain.gain.setValueAtTime(0.001, t + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.015, t + i * 0.06 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.045);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.05);
      }
    } catch {}
  }

  // Continuous immersive rain audio (synthesized pink noise lowpass filter)
  public startRainSound(volume: number = 0.07) {
    if (this.rainStopTimeout) {
      clearTimeout(this.rainStopTimeout);
      this.rainStopTimeout = null;
    }

    try {
      this.initCtx();
      if (!this.ctx) return;

      // If already playing or currently fading out, just ramp volume back up smoothly
      if (this.rainSource && this.rainGain) {
        this.rainGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, this.ctx.currentTime);
        this.rainGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : volume, this.ctx.currentTime + 0.8);
        this.isRainPlaying = true;
        return;
      }

      const bufferSize = this.ctx.sampleRate * 4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }

      this.rainSource = this.ctx.createBufferSource();
      this.rainSource.buffer = buffer;
      this.rainSource.loop = true;

      this.rainFilter = this.ctx.createBiquadFilter();
      this.rainFilter.type = 'lowpass';
      this.rainFilter.frequency.setValueAtTime(800, this.ctx.currentTime);

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      this.rainGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : volume, this.ctx.currentTime + 1.2);

      this.rainSource.connect(this.rainFilter);
      this.rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.ctx.destination);

      this.rainSource.start();
      this.isRainPlaying = true;
    } catch {
      // Audio safety
    }
  }

  public stopRainSound() {
    if (!this.isRainPlaying && !this.rainSource) return;
    if (this.rainStopTimeout) {
      clearTimeout(this.rainStopTimeout);
      this.rainStopTimeout = null;
    }

    try {
      if (this.rainGain && this.ctx) {
        this.rainGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, this.ctx.currentTime);
        this.rainGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 1.0);
        this.rainStopTimeout = setTimeout(() => {
          if (this.rainSource) {
            try { this.rainSource.stop(); } catch {}
            this.rainSource.disconnect();
            this.rainSource = null;
          }
          this.isRainPlaying = false;
          this.rainStopTimeout = null;
        }, 1050);
      } else {
        this.isRainPlaying = false;
      }
    } catch {
      this.isRainPlaying = false;
    }
  }



  // Play cute typewriter dialogue blip
  public playDialogBlip(pitch: 'sal' | 'pak_rt' | 'bas' | 'npc' | 'senja' | 'raim' = 'sal') {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      let freq = 440;
      if (pitch === 'sal') freq = 420 + Math.random() * 50;
      if (pitch === 'pak_rt') freq = 210 + Math.random() * 25; // deeper voice for RT
      if (pitch === 'bas') freq = 340 + Math.random() * 40;
      if (pitch === 'senja') freq = 580 + Math.random() * 40; // sweet melodious voice for Senja
      if (pitch === 'raim') freq = 370 + Math.random() * 40; // relaxed melodic voice for Raim
      if (pitch === 'npc') freq = 500 + Math.random() * 60;

      osc.type = pitch === 'pak_rt' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch {
      // Audio safety
    }
  }

  // Play acoustic guitar chord strum (G major relaxed acoustic vibe)
  public playGuitarStrum() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const freqs = [196, 246.94, 293.66, 392, 493.88]; // G - B - D - G - B chord
      freqs.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        const startTime = this.ctx!.currentTime + idx * 0.035;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.07, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.65);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.65);
      });
    } catch {
      // Audio safety
    }
  }

  // Footstep sound
  public playFootstep(surface: 'asphalt' | 'dirt' | 'grass' = 'asphalt') {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const freq = surface === 'asphalt' ? 120 : surface === 'dirt' ? 90 : 80;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.06);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch {
      // Audio safety
    }
  }

  // Wet water step audio splash when wading in river
  public playWaterStep() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.03));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100 + Math.random() * 200, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(450, this.ctx.currentTime + 0.1);
      filter.Q.value = 2.5;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.09, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
    } catch {
      // Audio safety
    }
  }

  // Water splash when scooping trash or casting fishing line
  public playSplash() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const bufferSize = this.ctx.sampleRate * 0.2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.05));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(350, this.ctx.currentTime + 0.2);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
    } catch {
      // Audio safety
    }
  }

  // Fish bite "Strike!" alert
  public playStrike() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(587, this.ctx.currentTime);
      osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch {
      // Audio safety
    }
  }

  // Reel clicker sound during fishing minigame
  public playReelClick() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(1200 + Math.random() * 400, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.02);
    } catch {
      // Audio safety
    }
  }

  // Coin / reward pickup
  public playReward() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.07);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.07 + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + idx * 0.07);
        osc.stop(this.ctx.currentTime + idx * 0.07 + 0.18);
      });
    } catch {
      // Audio safety
    }
  }

  // Quest complete fanfare
  public playFanfare() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.1);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.1 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + idx * 0.1);
        osc.stop(this.ctx.currentTime + idx * 0.1 + 0.4);
      });
    } catch {
      // Audio safety
    }
  }

  // Spooky eerie chime for Kunti night encounter
  public playEerieSpooky() {
    if (this.isMuted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(280, this.ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 1.2);
    } catch {
      // Audio safety
    }
  }
}

export const sound = new SoundSystem();
