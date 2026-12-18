import type { ElementType, Rarity } from '../data/roster';

interface NoiseOptions {
  duration: number;
  gainPeak?: number;
  filterType?: BiquadFilterType;
  freqStart?: number;
  freqEnd?: number;
  q?: number;
  delay?: number;
  distort?: number;
}

class SfxEngine {
  private ctx: AudioContext | null = null;
  private master: DynamicsCompressorNode | null = null;
  private muted = false;

  public setMuted(m: boolean): void {
    this.muted = m;
  }

  private getBus(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      if (!this.master) {
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
        comp.knee.setValueAtTime(12, this.ctx.currentTime);
        comp.ratio.setValueAtTime(6, this.ctx.currentTime);
        comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
        comp.release.setValueAtTime(0.15, this.ctx.currentTime);
        comp.connect(this.ctx.destination);
        this.master = comp;
      }
      return { ctx: this.ctx, out: this.master };
    } catch {
      return null;
    }
  }

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0,
    distort = 0
  ): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.014, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (distort > 0) {
      const shaper = ctx.createWaveShaper();
      shaper.curve = this.makeDistortionCurve(distort);
      shaper.oversample = '2x';
      osc.connect(shaper);
      shaper.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private filteredTone(
    freqStart: number,
    freqEnd: number,
    filterStart: number,
    filterEnd: number,
    duration: number,
    type: OscillatorType = 'sawtooth',
    gainPeak = 0.15,
    delay = 0,
    distort = 18
  ): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(40, filterStart), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterEnd), now + duration);
    filter.Q.setValueAtTime(3.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (distort > 0) {
      const shaper = ctx.createWaveShaper();
      shaper.curve = this.makeDistortionCurve(distort);
      osc.connect(shaper);
      shaper.connect(filter);
    } else {
      osc.connect(filter);
    }

    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private filteredNoise(opts: NoiseOptions): void {
    const bus = this.getBus();
    if (!bus) return;
    const { ctx, out } = bus;

    const {
      duration,
      gainPeak = 0.14,
      filterType = 'bandpass',
      freqStart = 1800,
      freqEnd = freqStart,
      q = 1.2,
      delay = 0,
      distort = 0,
    } = opts;

    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.max(40, freqStart), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.01, duration * 0.15));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (distort > 0) {
      const shaper = ctx.createWaveShaper();
      shaper.curve = this.makeDistortionCurve(distort);
      src.connect(filter);
      filter.connect(shaper);
      shaper.connect(gain);
    } else {
      src.connect(filter);
      filter.connect(gain);
    }

    gain.connect(out);
    src.start(now);
    src.stop(now + duration + 0.03);
  }

  private subDrop(
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainPeak = 0.28,
    delay = 0
  ): void {
    this.tone(freqStart, freqEnd, duration, 'sine', gainPeak, delay, 6);
  }

  // UI & Gacha Sounds
  public playTap(): void {
    this.tone(720, 960, 0.055, 'triangle', 0.07);
  }

  public playGemClaim(): void {
    this.tone(880, 1174, 0.08, 'sine', 0.1, 0);
    this.tone(1174, 1568, 0.11, 'sine', 0.11, 0.06);
    this.tone(1568, 2093, 0.16, 'triangle', 0.09, 0.12);
  }

  public playSummonStart(): void {
    this.filteredTone(160, 640, 400, 2600, 0.36, 'sawtooth', 0.14, 0, 10);
    this.tone(360, 1080, 0.35, 'sine', 0.09, 0.08);
    this.filteredNoise({
      duration: 0.25,
      gainPeak: 0.08,
      filterType: 'bandpass',
      freqStart: 1600,
      freqEnd: 3400,
      delay: 0.05,
    });
  }

  public playReveal(r: Rarity): void {
    if (r === 'SSR') {
      this.tone(523.25, 523.25, 0.12, 'triangle', 0.12, 0);
      this.tone(659.25, 659.25, 0.12, 'triangle', 0.12, 0.08);
      this.tone(783.99, 783.99, 0.14, 'triangle', 0.12, 0.16);
      this.tone(1046.5, 1318.5, 0.38, 'sine', 0.15, 0.24);
    } else if (r === 'SR') {
      this.tone(587.33, 880, 0.14, 'triangle', 0.11, 0);
      this.tone(880, 1174.66, 0.22, 'sine', 0.11, 0.09);
    } else {
      this.tone(440, 587.33, 0.12, 'sine', 0.08, 0);
    }
  }

  public playHeart(): void {
    this.tone(660, 880, 0.09, 'sine', 0.09, 0);
    this.tone(880, 1100, 0.14, 'sine', 0.08, 0.07);
  }

  // Cinematic Combat Sounds
  public playAttack(e: ElementType): void {
    // Crisp air-slash + punchy kinetic sub-thud
    this.filteredNoise({
      duration: 0.09,
      gainPeak: 0.18,
      filterType: 'bandpass',
      freqStart: 3800,
      freqEnd: 1100,
      q: 1.4,
      distort: 12,
    });
    this.subDrop(185, 54, 0.11, 0.24);

    if (e === 'cryo') {
      this.filteredNoise({
        duration: 0.11,
        gainPeak: 0.12,
        filterType: 'highpass',
        freqStart: 3600,
        freqEnd: 5400,
        delay: 0.02,
      });
      this.tone(1840, 1320, 0.09, 'triangle', 0.09, 0.01);
      this.tone(2480, 1960, 0.08, 'sine', 0.07, 0.03);
    } else if (e === 'flame') {
      this.filteredNoise({
        duration: 0.16,
        gainPeak: 0.22,
        filterType: 'lowpass',
        freqStart: 1600,
        freqEnd: 240,
        distort: 22,
      });
      this.filteredTone(190, 75, 900, 260, 0.14, 'sawtooth', 0.14, 0, 16);
    } else if (e === 'volt') {
      this.filteredNoise({
        duration: 0.08,
        gainPeak: 0.16,
        filterType: 'bandpass',
        freqStart: 4600,
        freqEnd: 1900,
        q: 2.2,
        distort: 26,
      });
      this.filteredTone(980, 210, 3200, 900, 0.1, 'sawtooth', 0.13, 0.01, 24);
    } else {
      this.filteredTone(560, 1180, 2400, 4200, 0.11, 'sawtooth', 0.11, 0, 10);
      this.tone(1620, 2240, 0.11, 'sine', 0.08, 0.02);
    }
  }

  public playSkill(e: ElementType): void {
    // 0.06s energy surge -> heavy elemental blast + sub-boom
    this.filteredTone(220, 740, 600, 3200, 0.08, 'sawtooth', 0.14, 0, 14);
    this.subDrop(175, 40, 0.25, 0.3, 0.05);
    this.filteredNoise({
      duration: 0.26,
      gainPeak: 0.24,
      filterType: 'bandpass',
      freqStart: 2800,
      freqEnd: 520,
      q: 1.1,
      delay: 0.05,
      distort: 24,
    });

    if (e === 'cryo') {
      this.filteredNoise({
        duration: 0.22,
        gainPeak: 0.16,
        filterType: 'highpass',
        freqStart: 3200,
        freqEnd: 6200,
        delay: 0.06,
      });
      this.tone(2100, 1420, 0.18, 'triangle', 0.12, 0.06);
    } else if (e === 'flame') {
      this.filteredNoise({
        duration: 0.3,
        gainPeak: 0.26,
        filterType: 'lowpass',
        freqStart: 2200,
        freqEnd: 180,
        delay: 0.05,
        distort: 28,
      });
      this.filteredTone(240, 68, 1200, 220, 0.24, 'sawtooth', 0.18, 0.05, 22);
    } else if (e === 'volt') {
      this.filteredTone(1340, 260, 4200, 800, 0.2, 'sawtooth', 0.16, 0.05, 28);
      this.tone(1760, 3120, 0.12, 'square', 0.08, 0.08, 18);
    } else {
      this.filteredTone(440, 1320, 1400, 4600, 0.22, 'sawtooth', 0.16, 0.05, 16);
      this.tone(1320, 2640, 0.2, 'triangle', 0.11, 0.07);
    }
  }

  public playCrit(): void {
    // Heavy steel/energy rupture + metallic harmonic ring
    this.subDrop(215, 44, 0.18, 0.3, 0);
    this.filteredNoise({
      duration: 0.13,
      gainPeak: 0.24,
      filterType: 'bandpass',
      freqStart: 4200,
      freqEnd: 1400,
      q: 1.5,
      distort: 26,
    });
    this.tone(1320, 1980, 0.14, 'triangle', 0.12, 0.01);
    this.tone(1980, 2860, 0.18, 'sine', 0.1, 0.03);
  }

  public playDodge(isPerfect = false): void {
    if (isPerfect) {
      // Matrix time-dilation vacuum bass drop + phase-lock shimmer
      this.subDrop(230, 36, 0.36, 0.34, 0);
      this.filteredNoise({
        duration: 0.24,
        gainPeak: 0.2,
        filterType: 'bandpass',
        freqStart: 3200,
        freqEnd: 480,
        q: 2.0,
        distort: 10,
      });
      this.tone(1480, 2240, 0.16, 'sine', 0.12, 0.05);
    } else {
      // Sleek directional air-dash whoosh
      this.filteredNoise({
        duration: 0.14,
        gainPeak: 0.15,
        filterType: 'bandpass',
        freqStart: 750,
        freqEnd: 3200,
        q: 1.6,
      });
      this.subDrop(140, 58, 0.09, 0.14, 0);
    }
  }

  public playUltimateCutIn(): void {
    // Anime time-stop sub-bass drop + rising plasma turbine charge
    this.subDrop(195, 34, 0.46, 0.36, 0);
    this.filteredTone(140, 620, 260, 2600, 0.68, 'sawtooth', 0.16, 0.06, 16);
    this.filteredNoise({
      duration: 0.45,
      gainPeak: 0.14,
      filterType: 'bandpass',
      freqStart: 900,
      freqEnd: 3800,
      q: 1.8,
      delay: 0.12,
    });
    this.tone(1560, 2340, 0.18, 'triangle', 0.12, 0.32);
  }

  public playUltimateFinisher(e: ElementType): void {
    // 0.0s: Plasma Beam Roar
    const beamBase = e === 'flame' ? 140 : e === 'volt' ? 210 : e === 'cryo' ? 260 : 230;
    this.filteredTone(beamBase, beamBase * 2.1, 900, 3600, 0.48, 'sawtooth', 0.2, 0, 26);
    this.filteredTone(beamBase * 1.49, beamBase * 1.52, 1200, 3800, 0.48, 'sawtooth', 0.15, 0.02, 22);
    this.filteredNoise({
      duration: 0.5,
      gainPeak: 0.24,
      filterType: 'bandpass',
      freqStart: 1000,
      freqEnd: 3400,
      q: 1.1,
      distort: 24,
    });

    // 0.36s: Massive Detonation Explosion
    this.subDrop(135, 26, 0.68, 0.42, 0.36);
    this.filteredNoise({
      duration: 0.72,
      gainPeak: 0.34,
      filterType: 'lowpass',
      freqStart: 3200,
      freqEnd: 130,
      q: 0.9,
      delay: 0.36,
      distort: 30,
    });
    this.filteredNoise({
      duration: 0.2,
      gainPeak: 0.22,
      filterType: 'highpass',
      freqStart: 2800,
      freqEnd: 1200,
      delay: 0.36,
      distort: 18,
    });
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.01, 0.22, 'triangle', 0.11, i * 0.09);
    });
  }

  public playBossWarning(): void {
    // Tactical sub-pulse lock-on
    this.filteredTone(145, 92, 520, 240, 0.16, 'sawtooth', 0.15, 0, 12);
    this.tone(1480, 1480, 0.1, 'sine', 0.09, 0.02);
    this.filteredTone(145, 92, 520, 240, 0.16, 'sawtooth', 0.15, 0.22, 12);
    this.tone(1660, 1660, 0.12, 'sine', 0.1, 0.24);
  }

  public playPlayerHit(): void {
    // Heavy kinetic shield thud + impact crunch
    this.subDrop(155, 36, 0.24, 0.34, 0);
    this.filteredNoise({
      duration: 0.2,
      gainPeak: 0.26,
      filterType: 'lowpass',
      freqStart: 1100,
      freqEnd: 160,
      distort: 24,
    });
  }

  public playKnockout(): void {
    // Slow-mo glass shatter + cinematic fading sub-boom
    this.filteredNoise({
      duration: 0.28,
      gainPeak: 0.2,
      filterType: 'highpass',
      freqStart: 3200,
      freqEnd: 5600,
      distort: 14,
    });
    this.subDrop(115, 28, 0.75, 0.34, 0.04);
    this.tone(420, 140, 0.35, 'triangle', 0.11, 0.08);
  }
}

const instance = new SfxEngine();

export const sfx = {
  setMuted: (m: boolean): void => instance.setMuted(m),
  playTap: (): void => instance.playTap(),
  playGemClaim: (): void => instance.playGemClaim(),
  playSummonStart: (): void => instance.playSummonStart(),
  playReveal: (r: Rarity): void => instance.playReveal(r),
  playHeart: (): void => instance.playHeart(),
  playAttack: (e: ElementType): void => instance.playAttack(e),
  playSkill: (e: ElementType): void => instance.playSkill(e),
  playCrit: (): void => instance.playCrit(),
  playUltimateCutIn: (): void => instance.playUltimateCutIn(),
  playUltimateFinisher: (e: ElementType): void => instance.playUltimateFinisher(e),
  playVictory: (): void => instance.playVictory(),
  playBossWarning: (): void => instance.playBossWarning(),
  playDodge: (isPerfect?: boolean): void => instance.playDodge(isPerfect),
  playPlayerHit: (): void => instance.playPlayerHit(),
  playKnockout: (): void => instance.playKnockout(),
};
