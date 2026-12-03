import type { InsectId } from '../data/insects';

class InsectSoundEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimer: number | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(isMuted: boolean): void {
    this.muted = isMuted;
    if (isMuted) {
      this.stopActiveInsectSound();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public stopActiveInsectSound(): void {
    if (this.activeTimer !== null) {
      window.clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Node may already be stopped
      }
    }
    this.activeNodes = [];
  }

  private registerNode(node: AudioNode): void {
    this.activeNodes.push(node);
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Plays the unmistakable sound of the requested insect.
   * Returns playback duration in milliseconds for UI wave animation sync.
   */
  public playInsectSound(id: InsectId, onEnded?: () => void): number {
    this.stopActiveInsectSound();

    const durations: Record<InsectId, number> = {
      honeybee: 1650,
      cricket: 1550,
      mosquito: 1650,
      grasshopper: 1450,
      cicada: 1750,
    };
    const durationMs = durations[id];

    if (this.muted) {
      this.activeTimer = window.setTimeout(() => {
        this.activeTimer = null;
        onEnded?.();
      }, 650);
      return 650;
    }

    const ctx = this.getContext();
    if (!ctx) {
      this.activeTimer = window.setTimeout(() => {
        this.activeTimer = null;
        onEnded?.();
      }, durationMs);
      return durationMs;
    }

    const now = ctx.currentTime + 0.02;

    switch (id) {
      case 'honeybee':
        this.synthHoneybee(ctx, now);
        break;
      case 'cricket':
        this.synthCricket(ctx, now);
        break;
      case 'mosquito':
        this.synthMosquito(ctx, now);
        break;
      case 'grasshopper':
        this.synthGrasshopper(ctx, now);
        break;
      case 'cicada':
        this.synthCicada(ctx, now);
        break;
    }

    this.activeTimer = window.setTimeout(() => {
      this.activeTimer = null;
      this.activeNodes = [];
      onEnded?.();
    }, durationMs);

    return durationMs;
  }

  private synthHoneybee(ctx: AudioContext, start: number): void {
    const dur = 1.6;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const master = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(182, start);
    osc1.frequency.linearRampToValueAtTime(222, start + 0.55);
    osc1.frequency.linearRampToValueAtTime(196, start + 1.05);
    osc1.frequency.linearRampToValueAtTime(175, start + dur);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(364, start);
    osc2.frequency.linearRampToValueAtTime(444, start + 0.55);
    osc2.frequency.linearRampToValueAtTime(350, start + dur);

    // Wingbeat flutter LFO
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(28, start);
    lfoGain.gain.setValueAtTime(0.08, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(640, start);
    filter.frequency.linearRampToValueAtTime(840, start + 0.6);
    filter.frequency.linearRampToValueAtTime(520, start + dur);
    filter.Q.setValueAtTime(2.2, start);

    master.gain.setValueAtTime(0.001, start);
    master.gain.linearRampToValueAtTime(0.24, start + 0.18);
    master.gain.setValueAtTime(0.26, start + 0.7);
    master.gain.exponentialRampToValueAtTime(0.001, start + dur);

    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    osc1.start(start);
    osc2.start(start);
    lfo.start(start);
    osc1.stop(start + dur + 0.03);
    osc2.stop(start + dur + 0.03);
    lfo.stop(start + dur + 0.03);

    [osc1, osc2, lfo, lfoGain, filter, master].forEach((n) => this.registerNode(n));
  }

  private synthCricket(ctx: AudioContext, start: number): void {
    // 3 cheerful evening chirps, each with 4 rapid high pulses
    const chirpOffsets = [0, 0.48, 0.96];
    const pulseOffsets = [0, 0.042, 0.084, 0.126];

    chirpOffsets.forEach((chirpOffset) => {
      pulseOffsets.forEach((pulseOffset) => {
        const t = start + chirpOffset + pulseOffset;
        const pulseDur = 0.032;

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(3850, t);
        osc1.frequency.exponentialRampToValueAtTime(4150, t + pulseDur);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(2050, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, t + pulseDur);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + pulseDur + 0.01);
        osc2.stop(t + pulseDur + 0.01);

        [osc1, osc2, gain].forEach((n) => this.registerNode(n));
      });
    });
  }

  private synthMosquito(ctx: AudioContext, start: number): void {
    const dur = 1.6;
    const osc = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const bandpass = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(670, start);
    osc.frequency.linearRampToValueAtTime(830, start + 0.45);
    osc.frequency.linearRampToValueAtTime(610, start + 0.95);
    osc.frequency.linearRampToValueAtTime(775, start + 1.3);
    osc.frequency.linearRampToValueAtTime(640, start + dur);

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(16, start);
    vibGain.gain.setValueAtTime(18, start);

    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(980, start);
    bandpass.Q.setValueAtTime(3.6, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.25);
    gain.gain.linearRampToValueAtTime(0.24, start + 0.75);
    gain.gain.linearRampToValueAtTime(0.12, start + 1.25);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    osc.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    vibrato.start(start);
    osc.stop(start + dur + 0.03);
    vibrato.stop(start + dur + 0.03);

    [osc, vibrato, vibGain, bandpass, gain].forEach((n) => this.registerNode(n));
  }

  private synthGrasshopper(ctx: AudioContext, start: number): void {
    // Crisp dry clicking hops followed by a papery wing rasp
    const clickTimes = [0, 0.18, 0.36, 0.68, 0.86];
    clickTimes.forEach((offset, idx) => {
      const t = start + offset;
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'triangle';
      const baseFreq = idx === 4 ? 1380 : 1120 + (idx % 2) * 140;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(280, t + 0.045);

      oscGain.gain.setValueAtTime(0.001, t);
      oscGain.gain.linearRampToValueAtTime(0.32, t + 0.004);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);

      // Dry papery snap burst
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 0.05);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2800, t);
      hp.Q.setValueAtTime(1.8, t);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.24, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(t);
      noise.stop(t + 0.05);

      [osc, oscGain, noise, hp, nGain].forEach((n) => this.registerNode(n));
    });

    // Final dry rasp "zzt!"
    const raspStart = start + 1.04;
    const raspDur = 0.28;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, raspDur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200, raspStart);
    bp.Q.setValueAtTime(2.4, raspStart);

    const raspMod = ctx.createOscillator();
    raspMod.type = 'square';
    raspMod.frequency.setValueAtTime(42, raspStart);
    const raspModGain = ctx.createGain();
    raspModGain.gain.setValueAtTime(0.12, raspStart);

    const raspGain = ctx.createGain();
    raspGain.gain.setValueAtTime(0.001, raspStart);
    raspGain.gain.linearRampToValueAtTime(0.22, raspStart + 0.03);
    raspGain.gain.exponentialRampToValueAtTime(0.001, raspStart + raspDur);

    raspMod.connect(raspModGain);
    raspModGain.connect(raspGain.gain);
    noise.connect(bp);
    bp.connect(raspGain);
    raspGain.connect(ctx.destination);

    noise.start(raspStart);
    raspMod.start(raspStart);
    noise.stop(raspStart + raspDur + 0.02);
    raspMod.stop(raspStart + raspDur + 0.02);

    [noise, bp, raspMod, raspModGain, raspGain].forEach((n) =>
      this.registerNode(n),
    );
  }

  private synthCicada(ctx: AudioContext, start: number): void {
    const dur = 1.68;
    // FM buzz + shimmering summer rattle
    const carrier = ctx.createOscillator();
    const modulator = ctx.createOscillator();
    const modGain = ctx.createGain();
    const swellLfo = ctx.createOscillator();
    const swellGain = ctx.createGain();
    const bp = ctx.createBiquadFilter();
    const master = ctx.createGain();

    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(2250, start);

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(118, start);
    modGain.gain.setValueAtTime(420, start);

    // 3 big sunny cicada swells
    swellLfo.type = 'sine';
    swellLfo.frequency.setValueAtTime(2.2, start);
    swellGain.gain.setValueAtTime(0.09, start);

    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, start);
    bp.Q.setValueAtTime(1.4, start);

    master.gain.setValueAtTime(0.001, start);
    master.gain.linearRampToValueAtTime(0.16, start + 0.14);
    master.gain.setValueAtTime(0.18, start + 1.25);
    master.gain.exponentialRampToValueAtTime(0.001, start + dur);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);

    swellLfo.connect(swellGain);
    swellGain.connect(master.gain);

    carrier.connect(bp);
    bp.connect(master);
    master.connect(ctx.destination);

    carrier.start(start);
    modulator.start(start);
    swellLfo.start(start);
    carrier.stop(start + dur + 0.03);
    modulator.stop(start + dur + 0.03);
    swellLfo.stop(start + dur + 0.03);

    // Subtle crisp rattle layer
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, dur);
    const noiseBp = ctx.createBiquadFilter();
    noiseBp.type = 'bandpass';
    noiseBp.frequency.setValueAtTime(4200, start);
    noiseBp.Q.setValueAtTime(2.5, start);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, start);
    noiseGain.gain.linearRampToValueAtTime(0.07, start + 0.2);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    noise.connect(noiseBp);
    noiseBp.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(start);
    noise.stop(start + dur + 0.02);

    [
      carrier,
      modulator,
      modGain,
      swellLfo,
      swellGain,
      bp,
      master,
      noise,
      noiseBp,
      noiseGain,
    ].forEach((n) => this.registerNode(n));
  }

  /**
   * UI sound effects (pop, correct chime, gentle try-again boop, victory fanfare)
   */
  public playTapSfx(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.055);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.065);
  }

  public playCorrectSfx(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playTryAgainSfx(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [340, 260];
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  public playVictoryFanfare(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const melody = [
      { freq: 523.25, delay: 0, dur: 0.18 },
      { freq: 659.25, delay: 0.11, dur: 0.18 },
      { freq: 783.99, delay: 0.22, dur: 0.18 },
      { freq: 1046.5, delay: 0.34, dur: 0.24 },
      { freq: 783.99, delay: 0.5, dur: 0.16 },
      { freq: 1046.5, delay: 0.64, dur: 0.52 },
    ];

    melody.forEach(({ freq, delay, dur }) => {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }
}

export const soundEngine = new InsectSoundEngine();
