import { TurretType } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastShotTimes: Record<string, number> = {};

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playShot(turretType: TurretType): void {
    const now = performance.now();
    const minInterval = turretType === 'autocannon' ? 95 : 140;
    if (now - (this.lastShotTimes[turretType] ?? 0) < minInterval) return;
    this.lastShotTimes[turretType] = now;

    switch (turretType) {
      case 'autocannon':
        this.playTone(420, 140, 0.06, 'triangle', 0.055);
        break;
      case 'arc_coil':
        this.playTone(760, 280, 0.11, 'sawtooth', 0.04);
        break;
      case 'mortar':
        this.playTone(170, 55, 0.16, 'sine', 0.09);
        break;
      case 'cryo_spire':
        this.playTone(610, 440, 0.1, 'sine', 0.04);
        break;
    }
  }

  playExplosion(): void {
    const now = performance.now();
    if (now - (this.lastShotTimes.explosion ?? 0) < 90) return;
    this.lastShotTimes.explosion = now;
    this.playTone(135, 42, 0.19, 'sawtooth', 0.07);
  }

  playBuild(): void {
    this.playTone(280, 520, 0.09, 'triangle', 0.08);
  }

  playUpgrade(): void {
    this.playTone(440, 660, 0.1, 'triangle', 0.08);
    setTimeout(() => this.playTone(660, 880, 0.14, 'triangle', 0.07), 70);
  }

  playSell(): void {
    this.playTone(460, 240, 0.12, 'triangle', 0.06);
  }

  playStrike(): void {
    this.playTone(580, 65, 0.34, 'sawtooth', 0.11);
  }

  playStasis(): void {
    this.playTone(320, 540, 0.28, 'sine', 0.075);
  }

  playRepair(): void {
    this.playTone(360, 540, 0.16, 'sine', 0.07);
    setTimeout(() => this.playTone(540, 720, 0.2, 'sine', 0.065), 110);
  }

  playWaveStart(): void {
    this.playTone(220, 330, 0.18, 'triangle', 0.08);
    setTimeout(() => this.playTone(330, 440, 0.22, 'triangle', 0.07), 120);
  }

  playDamageHull(): void {
    this.playTone(150, 70, 0.22, 'square', 0.09);
  }

  playVictory(): void {
    const notes = [440, 554, 659, 880];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, freq * 1.02, 0.22, 'triangle', 0.08), i * 110);
    });
  }

  playDefeat(): void {
    const notes = [330, 294, 247, 196];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, freq * 0.96, 0.26, 'sawtooth', 0.06), i * 140);
    });
  }
}

export const soundEngine = new SoundEngine();
