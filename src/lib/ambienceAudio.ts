// =======================================================================
// 99TH COEP BOAT CLUB REGATTA — SOOTHING RIVER & NAUTICAL HARMONIC SOUNDSCAPE
// Soft, relaxing procedural audio: gentle river water flow + soothing acoustic chimes
// Zero harsh static, zero electronic buzz; warm, organic, and peaceful
// =======================================================================

class AmbienceEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private chimeTimer: ReturnType<typeof setInterval> | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private lfo: OscillatorNode | null = null;

  async start(): Promise<boolean> {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtx();
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, now);
      // Soft, gentle master volume (0.09) with 1.2s gradual swell
      this.masterGain.gain.exponentialRampToValueAtTime(0.09, now + 1.2);
      this.masterGain.connect(this.ctx.destination);

      // 1. Soft Brown-Noise River Stream (Natural gentle water lapping, zero harsh hiss)
      this.createGentleRiverWater(now);

      // 2. Peaceful Pentatonic River Chimes (Warm, slow, contemplative acoustic tones)
      this.startGentleRiverChimes();

      this.isPlaying = true;
      return true;
    } catch (err) {
      console.warn('Audio synthesis initialization error:', err);
      this.isPlaying = false;
      return false;
    }
  }

  private createGentleRiverWater(now: number) {
    if (!this.ctx || !this.masterGain) return;

    // Generate 4 seconds of organic Brown Noise (integrated noise = warm natural stream)
    const bufferSize = this.ctx.sampleRate * 4;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 4.0; // Volume normalization
    }

    this.noiseSource = this.ctx.createBufferSource();
    this.noiseSource.buffer = noiseBuffer;
    this.noiseSource.loop = true;

    // Warm Butterworth low-pass filter (cutoff 160Hz - soft sub-aquatic water flow)
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.Q.setValueAtTime(0.7, now); // Critically damped: zero harsh resonance or whistling

    // Slow LFO for gentle water breathing rhythm (~0.14 Hz = 7-second swell)
    this.lfo = this.ctx.createOscillator();
    this.lfo.type = 'sine';
    this.lfo.frequency.setValueAtTime(0.14, now);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(45, now); // Subtle modulation ±45 Hz

    this.lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const waterGain = this.ctx.createGain();
    waterGain.gain.setValueAtTime(0.35, now);

    this.noiseSource.connect(filter);
    filter.connect(waterGain);
    waterGain.connect(this.masterGain);

    this.noiseSource.start(now);
    this.lfo.start(now);
  }

  private startGentleRiverChimes() {
    if (!this.ctx || !this.masterGain) return;

    // Calming D Major pentatonic scale notes (warm, soothing, nautical reflection)
    const scale = [293.66, 369.99, 440.0, 587.33, 659.25, 880.0]; // D4, F#4, A4, D5, E5, A5

    const playRandomChime = () => {
      if (!this.ctx || !this.masterGain || !this.isPlaying) return;

      try {
        const now = this.ctx.currentTime;
        const freq = scale[Math.floor(Math.random() * scale.length)] || 440;

        // Primary warm bell sine
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const chimeGain = this.ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);

        // Faint octave overtone for glass-harp warmth
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 2, now);

        chimeGain.gain.setValueAtTime(0.0001, now);
        chimeGain.gain.linearRampToValueAtTime(0.025, now + 0.06); // Soft touch attack
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2); // Long soothing decay

        osc1.connect(chimeGain);
        osc2.connect(chimeGain);
        chimeGain.connect(this.masterGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 3.4);
        osc2.stop(now + 3.4);
      } catch {
        // Ignore
      }
    };

    // Play initial gentle note after a brief pause
    setTimeout(playRandomChime, 800);

    // Play periodic relaxing notes every 3.8 to 5.5 seconds
    this.chimeTimer = setInterval(() => {
      playRandomChime();
    }, 4200);
  }

  stop() {
    if (this.chimeTimer) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }

    if (!this.ctx || !this.masterGain) {
      this.isPlaying = false;
      return;
    }

    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      // Gentle fade-out (0.4s)
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

      setTimeout(() => {
        if (this.noiseSource) {
          try { this.noiseSource.stop(); } catch { /* Ignore */ }
          this.noiseSource = null;
        }
        if (this.lfo) {
          try { this.lfo.stop(); } catch { /* Ignore */ }
          this.lfo = null;
        }
        if (this.ctx && this.ctx.state !== 'closed') {
          this.ctx.close();
          this.ctx = null;
        }
        this.masterGain = null;
        this.isPlaying = false;
      }, 450);
    } catch {
      this.isPlaying = false;
    }
  }

  get active(): boolean {
    return this.isPlaying;
  }
}

export const ambienceEngine = new AmbienceEngine();
