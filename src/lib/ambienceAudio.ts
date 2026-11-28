// =======================================================================
// 99TH COEP BOAT CLUB REGATTA — MULA RIVER & TWILIGHT AUDIO AMBIENCE
// Procedural Web Audio API sound generator for river waves & nautical chords
// Zero external file dependency; guaranteed browser gesture compatibility
// =======================================================================

class AmbienceEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;

  async start(): Promise<boolean> {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtx();
      }

      // Crucial: Unlock suspended audio state from user gesture
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, now);
      // Smooth fade-in to audible, soothing volume (0.25)
      this.masterGain.gain.exponentialRampToValueAtTime(0.25, now + 0.8);
      this.masterGain.connect(this.ctx.destination);

      // 1. Organic River Wave Swell: Modulated resonant bandpass filter on pink/white noise
      this.createRiverWaves(now);

      // 2. Cinematic Twilight Harmonics: Gentle golden chord (A2 + E3 + C#4)
      this.createAtmosphericHarmonics(now);

      this.isPlaying = true;
      return true;
    } catch (err) {
      console.warn('Audio synthesis initialization error:', err);
      this.isPlaying = false;
      return false;
    }
  }

  private createRiverWaves(now: number) {
    if (!this.ctx || !this.masterGain) return;

    // Generate 3 seconds of looped white noise buffer
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Resonant lowpass filter simulating water lapping against riverbanks
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, now);
    filter.Q.setValueAtTime(2.5, now);

    // LFO to oscillate water waves (~0.2 Hz swell period)
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.22, now);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(220, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const waveGain = this.ctx.createGain();
    waveGain.gain.setValueAtTime(0.4, now);

    whiteNoise.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(this.masterGain);

    whiteNoise.start(now);
    lfo.start(now);
  }

  private createAtmosphericHarmonics(now: number) {
    if (!this.ctx || !this.masterGain) return;

    // Golden twilight chord: 110Hz (A2), 220Hz (A3), 329.63Hz (E4)
    const notes = [
      { freq: 110, type: 'triangle' as OscillatorType, vol: 0.18, detune: 0 },
      { freq: 220, type: 'sine' as OscillatorType, vol: 0.12, detune: 4 },
      { freq: 329.63, type: 'sine' as OscillatorType, vol: 0.08, detune: -4 },
    ];

    notes.forEach((note) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, now);
      osc.detune.setValueAtTime(note.detune, now);
      gain.gain.setValueAtTime(note.vol, now);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
    });
  }

  stop() {
    if (!this.ctx || !this.masterGain) {
      this.isPlaying = false;
      return;
    }

    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      setTimeout(() => {
        if (this.ctx && this.ctx.state !== 'closed') {
          this.ctx.close();
          this.ctx = null;
        }
        this.masterGain = null;
        this.isPlaying = false;
      }, 400);
    } catch {
      this.isPlaying = false;
    }
  }

  get active(): boolean {
    return this.isPlaying;
  }
}

export const ambienceEngine = new AmbienceEngine();
