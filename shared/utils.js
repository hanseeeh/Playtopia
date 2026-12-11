/**
 * Helper kecil yang kepakai di banyak game.
 * Sengaja dibuat tanpa dependensi apa pun.
 */

export const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

export const lerp = (a, b, t) => a + (b - a) * t;

/** Bilangan bulat acak pada rentang [min, max] (inklusif). */
export const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

export const randItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Array [0, 1, 2, ... n-1]. */
export const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Fisher-Yates. Mengembalikan array baru, tidak mengubah input. */
export function shuffle(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Tabrakan antar dua kotak AABB. */
export const hitRect = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/** Jarak kuadrat — pakai ini kalau cuma mau membandingkan jarak (lebih cepat). */
export const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;

/**
 * Menerapkan objek gaya ke sebuah elemen.
 *
 * Object.assign(node.style, ...) TIDAK bisa dipakai untuk CSS custom property
 * (--nama): penugasannya diabaikan tanpa error sama sekali. Properti semacam
 * itu wajib lewat setProperty().
 */
function setStyle(node, styles) {
  for (const [key, value] of Object.entries(styles)) {
    if (key.startsWith('--')) node.style.setProperty(key, value);
    else node.style[key] = value;
  }
}

/** Bikin elemen DOM dengan ringkas: el('div', { class: 'x' }, child, child) */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') setStyle(node, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Format detik jadi m:ss. */
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Canvas yang tajam di layar HiDPI dan mengikuti ukuran container.
 * Mengembalikan { canvas, ctx, resize, destroy } — ukuran logis selalu w x h.
 */
export function createCanvas(container, w, h) {
  const canvas = el('canvas', { class: 'pt-canvas' });
  const ctx = canvas.getContext('2d');
  container.append(canvas);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  resize();

  const onResize = () => resize();
  window.addEventListener('resize', onResize);

  return {
    canvas,
    ctx,
    width: w,
    height: h,
    resize,
    destroy() {
      window.removeEventListener('resize', onResize);
      canvas.remove();
    },
  };
}
