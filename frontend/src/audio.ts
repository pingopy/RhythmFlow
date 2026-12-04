export class AudioClock {
  private ctx: AudioContext | null = null;
  private startAt = 0;

  async start(noteTimesMs: number[]): Promise<void> {
    this.ctx = new AudioContext();
    await this.ctx.resume();
    this.startAt = this.ctx.currentTime + 0.2;
    for (const time of noteTimesMs) {
      this.click(this.startAt + time / 1000);
    }
  }

  nowMs(): number {
    if (!this.ctx) return 0;
    return (this.ctx.currentTime - this.startAt) * 1000;
  }

  stop(): void {
    void this.ctx?.close();
    this.ctx = null;
  }

  private click(when: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.3, when + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + 0.15);
  }
}
