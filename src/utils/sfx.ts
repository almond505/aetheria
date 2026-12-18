import type { ElementType, Rarity } from '../data/roster';

class SfxEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(m: boolean): void {
    this.muted = m;
  }

  private getContext(): AudioContext | null {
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
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, gainPeak = 0.08, filterFreq = 1800, delay = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;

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
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playTap(): void {
    this.tone(720, 960, 0.055, 'triangle', 0.07);
  }

  public playGemClaim(): void {
    this.tone(880, 1174, 0.08, 'sine', 0.1, 0);
    this.tone(1174, 1568, 0.11, 'sine', 0.11, 0.06);
    this.tone(1568, 2093, 0.16, 'triangle', 0.09, 0.12);
  }

  public playSummonStart(): void {
    this.tone(180, 620, 0.35, 'sawtooth', 0.08, 0);
    this.tone(360, 1080, 0.35, 'sine', 0.09, 0.08);
    this.noise(0.25, 0.05, 2400, 0.05);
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

  public playAttack(e: ElementType): void {
    if (e === 'cryo') {
      this.tone(1200, 420, 0.11, 'triangle', 0.09);
      this.noise(0.08, 0.06, 3200);
    } else if (e === 'flame') {
      this.tone(340, 110, 0.14, 'sawtooth', 0.09);
      this.noise(0.11, 0.08, 1100);
    } else if (e === 'volt') {
      this.tone(1520, 320, 0.09, 'sawtooth', 0.08, 0);
      this.tone(940, 1880, 0.08, 'square', 0.05, 0.03);
      this.noise(0.08, 0.07, 4200);
    } else {
      this.tone(680, 1320, 0.12, 'sine', 0.09);
      this.tone(920, 460, 0.1, 'triangle', 0.06, 0.03);
    }
  }

  public playCrit(): void {
    this.tone(980, 1760, 0.1, 'sawtooth', 0.1, 0);
    this.tone(1320, 2200, 0.16, 'triangle', 0.11, 0.04);
    this.noise(0.09, 0.07, 3600, 0);
  }

  public playUltimateCutIn(): void {
    this.tone(110, 440, 0.3, 'sawtooth', 0.11, 0);
    this.tone(523.25, 1046.5, 0.35, 'triangle', 0.13, 0.12);
    this.tone(1046.5, 1567.98, 0.42, 'sine', 0.14, 0.25);
    this.noise(0.28, 0.06, 2600, 0.1);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.01, 0.22, 'triangle', 0.11, i * 0.09);
    });
  }

  public playBossWarning(): void {
    this.tone(240, 180, 0.18, 'sawtooth', 0.11, 0);
    this.tone(240, 180, 0.18, 'sawtooth', 0.11, 0.22);
  }

  public playDodge(): void {
    this.tone(500, 1150, 0.09, 'sine', 0.08);
    this.noise(0.07, 0.04, 2800);
  }

  public playPlayerHit(): void {
    this.tone(190, 65, 0.18, 'sawtooth', 0.13);
    this.noise(0.14, 0.1, 700);
  }

  public playKnockout(): void {
    this.tone(420, 140, 0.28, 'triangle', 0.12, 0);
    this.tone(280, 85, 0.42, 'sine', 0.12, 0.15);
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
  playCrit: (): void => instance.playCrit(),
  playUltimateCutIn: (): void => instance.playUltimateCutIn(),
  playVictory: (): void => instance.playVictory(),
  playBossWarning: (): void => instance.playBossWarning(),
  playDodge: (): void => instance.playDodge(),
  playPlayerHit: (): void => instance.playPlayerHit(),
  playKnockout: (): void => instance.playKnockout(),
};
