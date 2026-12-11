/**
 * Game loop dengan fixed timestep.
 *
 * Kalau fisika dihitung langsung dari delta mentah, game berperilaku beda
 * di monitor 60Hz dan 144Hz, dan bisa "tembus" tabrakan saat frame drop.
 * Di sini update() selalu menerima dt yang sama; render() sekali per frame.
 */

export interface LoopOptions {
  update?: (dt: number) => void;
  render?: (alpha: number) => void;
  fps?: number;
  maxCatchUp?: number;
}

export class Loop {
  private raf = 0;
  private last = 0;
  private acc = 0;
  private isRunning = false;
  private isPaused = false;

  private readonly step: number;
  private readonly maxCatchUp: number;
  private readonly update: (dt: number) => void;
  private readonly render: (alpha: number) => void;

  time = 0;

  constructor({ update, render, fps = 60, maxCatchUp = 5 }: LoopOptions = {}) {
    this.update = update ?? (() => {});
    this.render = render ?? (() => {});
    this.step = 1 / fps;
    this.maxCatchUp = maxCatchUp;
  }

  private readonly tick = (now: number): void => {
    if (!this.isRunning) return;
    this.raf = requestAnimationFrame(this.tick);

    let elapsed = (now - this.last) / 1000;
    this.last = now;

    // Tab yang tadinya di background menghasilkan delta raksasa.
    if (elapsed > 0.25) elapsed = this.step;

    if (!this.isPaused) {
      this.acc += elapsed;
      let guard = 0;
      while (this.acc >= this.step && guard < this.maxCatchUp) {
        this.update(this.step);
        this.time += this.step;
        this.acc -= this.step;
        guard++;
      }
      if (guard >= this.maxCatchUp) this.acc = 0;
    }

    this.render(this.acc / this.step);
  };

  get running(): boolean {
    return this.isRunning;
  }

  get paused(): boolean {
    return this.isPaused;
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    this.last = performance.now();
    this.acc = 0;
    this.raf = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.isRunning = false;
    cancelAnimationFrame(this.raf);
  }

  pause(): void {
    this.isPaused = true;
  }

  resume(): void {
    if (!this.isRunning || !this.isPaused) return;
    this.isPaused = false;
    this.last = performance.now();
    this.acc = 0;
  }

  setPaused(value: boolean): void {
    if (value) this.pause();
    else this.resume();
  }
}

/**
 * Timer berbasis langkah, untuk game grid seperti Snake atau Tetris yang
 * bergerak satu petak tiap N milidetik, bukan tiap frame.
 */
export class StepTimer {
  private interval: number;
  private elapsed = 0;

  constructor(intervalMs: number) {
    this.interval = intervalMs / 1000;
  }

  setIntervalMs(ms: number): void {
    this.interval = ms / 1000;
  }

  /** true kalau satu langkah sudah jatuh tempo. */
  ready(dt: number): boolean {
    this.elapsed += dt;
    if (this.elapsed >= this.interval) {
      this.elapsed -= this.interval;
      return true;
    }
    return false;
  }

  reset(): void {
    this.elapsed = 0;
  }
}
