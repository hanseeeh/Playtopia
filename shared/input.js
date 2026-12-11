/**
 * Input terpadu: keyboard, pointer, dan swipe — satu API untuk semua game,
 * sehingga game otomatis bisa dimainkan di HP tanpa kode tambahan.
 *
 * Wajib dipanggil destroy() saat game di-unmount, kalau tidak listener-nya
 * akan bocor dan mengganggu game berikutnya.
 */

const DIR_KEYS = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
};

/** Tombol yang scroll/aksi bawaannya kita blokir selama bermain. */
const SWALLOW = new Set([...Object.keys(DIR_KEYS), 'Space']);

export function createInput({ swallowKeys = true } = {}) {
  const held = new Set();
  const queued = new Set();
  const keyHandlers = new Set();
  const swipeHandlers = new Set();
  let destroyed = false;

  function onKeyDown(e) {
    if (destroyed) return;
    if (swallowKeys && SWALLOW.has(e.code)) e.preventDefault();
    if (e.repeat) {
      for (const h of keyHandlers) h(e.code, e);
      return;
    }
    held.add(e.code);
    queued.add(e.code);
    for (const h of keyHandlers) h(e.code, e);
  }

  function onKeyUp(e) {
    if (destroyed) return;
    held.delete(e.code);
  }

  // Kalau window kehilangan fokus, tombol yang "nyangkut" harus dilepas.
  function onBlur() {
    held.clear();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const api = {
    /** Tombol sedang ditahan. */
    isDown(code) {
      return held.has(code);
    },

    /**
     * true sekali saja per penekanan — cocok dipanggil di dalam update loop
     * untuk aksi seperti lompat atau rotasi.
     */
    pressed(code) {
      if (queued.has(code)) {
        queued.delete(code);
        return true;
      }
      return false;
    },

    /** Arah gabungan dari panah/WASD sebagai { x, y }. */
    axis() {
      let x = 0;
      let y = 0;
      for (const [code, [dx, dy]] of Object.entries(DIR_KEYS)) {
        if (held.has(code)) {
          x += dx;
          y += dy;
        }
      }
      return { x: Math.sign(x), y: Math.sign(y) };
    },

    /** Dipanggil setiap keydown: cb(code, event). */
    onKey(cb) {
      keyHandlers.add(cb);
      return () => keyHandlers.delete(cb);
    },

    /** Dipanggil saat swipe terdeteksi: cb('up'|'down'|'left'|'right'). */
    onSwipe(cb) {
      swipeHandlers.add(cb);
      return () => swipeHandlers.delete(cb);
    },

    /**
     * Pasang deteksi swipe + tap pada sebuah elemen.
     * Mengembalikan fungsi untuk melepasnya.
     */
    attachSwipe(element, { threshold = 28 } = {}) {
      let sx = 0;
      let sy = 0;
      let active = false;

      const start = (e) => {
        const t = e.touches ? e.touches[0] : e;
        sx = t.clientX;
        sy = t.clientY;
        active = true;
      };

      const end = (e) => {
        if (!active) return;
        active = false;
        const t = e.changedTouches ? e.changedTouches[0] : e;
        const dx = t.clientX - sx;
        const dy = t.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return;
        const dir =
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? 'right'
              : 'left'
            : dy > 0
              ? 'down'
              : 'up';
        for (const h of swipeHandlers) h(dir);
      };

      element.addEventListener('touchstart', start, { passive: true });
      element.addEventListener('touchend', end, { passive: true });
      element.addEventListener('pointerdown', start);
      element.addEventListener('pointerup', end);

      return () => {
        element.removeEventListener('touchstart', start);
        element.removeEventListener('touchend', end);
        element.removeEventListener('pointerdown', start);
        element.removeEventListener('pointerup', end);
      };
    },

    /**
     * Koordinat pointer relatif terhadap canvas, sudah dikoreksi terhadap
     * skala CSS — jadi klik tetap akurat walau canvas diperkecil.
     */
    pointerPos(event, canvas) {
      const r = canvas.getBoundingClientRect();
      const src = event.touches?.[0] ?? event.changedTouches?.[0] ?? event;
      return {
        x: ((src.clientX - r.left) / r.width) * canvas.clientWidth,
        y: ((src.clientY - r.top) / r.height) * canvas.clientHeight,
      };
    },

    clear() {
      held.clear();
      queued.clear();
    },

    destroy() {
      destroyed = true;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      held.clear();
      queued.clear();
      keyHandlers.clear();
      swipeHandlers.clear();
    },
  };

  return api;
}
