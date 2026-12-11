/**
 * Game loop dengan fixed timestep.
 *
 * Kenapa fixed timestep: kalau fisika dihitung langsung pakai delta mentah,
 * game jadi berperilaku beda di monitor 60Hz vs 144Hz, dan bisa "tembus"
 * tabrakan saat frame drop. Di sini update() selalu dipanggil dengan dt yang
 * sama, dan render() dipanggil sekali per frame.
 *
 *   const loop = new Loop({ update: (dt) => {}, render: () => {} });
 *   loop.start();
 */
export class Loop {
  #raf = 0;
  #last = 0;
  #acc = 0;
  #running = false;
  #paused = false;
  #boundTick = (now) => this.#tick(now);

  constructor({ update, render, fps = 60, maxCatchUp = 5 } = {}) {
    this.update = update || (() => {});
    this.render = render || (() => {});
    this.step = 1 / fps;
    this.maxCatchUp = maxCatchUp;
    this.time = 0;
  }

  get running() {
    return this.#running;
  }

  get paused() {
    return this.#paused;
  }

  start() {
    if (this.#running) return;
    this.#running = true;
    this.#paused = false;
    this.#last = performance.now();
    this.#acc = 0;
    this.#raf = requestAnimationFrame(this.#boundTick);
  }

  stop() {
    this.#running = false;
    cancelAnimationFrame(this.#raf);
  }

  pause() {
    this.#paused = true;
  }

  resume() {
    if (!this.#running || !this.#paused) return;
    this.#paused = false;
    this.#last = performance.now();
    this.#acc = 0;
  }

  /** Mengembalikan status paused yang baru. */
  toggle() {
    if (this.#paused) this.resume();
    else this.pause();
    return this.#paused;
  }

  #tick(now) {
    if (!this.#running) return;
    this.#raf = requestAnimationFrame(this.#boundTick);

    let elapsed = (now - this.#last) / 1000;
    this.#last = now;

    // Tab yang tadinya di background bisa menghasilkan delta raksasa.
    if (elapsed > 0.25) elapsed = this.step;

    if (!this.#paused) {
      this.#acc += elapsed;
      let guard = 0;
      while (this.#acc >= this.step && guard < this.maxCatchUp) {
        this.update(this.step);
        this.time += this.step;
        this.#acc -= this.step;
        guard++;
      }
      if (guard >= this.maxCatchUp) this.#acc = 0;
    }

    this.render(this.#acc / this.step);
  }
}

/**
 * Timer berbasis langkah, untuk game grid seperti Snake atau Tetris yang
 * bergerak tiap N milidetik, bukan tiap frame.
 */
export class StepTimer {
  constructor(intervalMs) {
    this.interval = intervalMs / 1000;
    this.elapsed = 0;
  }

  setIntervalMs(ms) {
    this.interval = ms / 1000;
  }

  /** true kalau satu langkah sudah jatuh tempo. */
  ready(dt) {
    this.elapsed += dt;
    if (this.elapsed >= this.interval) {
      this.elapsed -= this.interval;
      return true;
    }
    return false;
  }

  reset() {
    this.elapsed = 0;
  }
}
