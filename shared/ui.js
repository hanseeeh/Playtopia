/**
 * Komponen UI yang seragam untuk semua game: HUD, overlay, tombol kontrol,
 * dan d-pad virtual. Inilah yang membuat 20 game terasa seperti satu produk
 * dan bukan 20 halaman terpisah.
 */

import { el } from './utils.js';

/**
 * HUD berbasis "chip": hud.set('Skor', 120) akan membuat chip kalau belum ada,
 * dan memperbarui nilainya kalau sudah ada. Urutan chip mengikuti urutan
 * pemanggilan pertama.
 */
export class Hud {
  constructor(container) {
    this.container = container;
    this.chips = new Map();
  }

  set(label, value) {
    let chip = this.chips.get(label);
    if (!chip) {
      const valueNode = el('span', { class: 'chip-value' });
      chip = el('div', { class: 'chip' }, el('span', { class: 'chip-label', text: label }), valueNode);
      chip._value = valueNode;
      this.chips.set(label, chip);
      this.container.append(chip);
    }
    const text = String(value);
    if (chip._value.textContent !== text) {
      chip._value.textContent = text;
      // Denyut singkat supaya perubahan angka kelihatan.
      chip.classList.remove('chip-bump');
      void chip.offsetWidth;
      chip.classList.add('chip-bump');
    }
    return this;
  }

  remove(label) {
    this.chips.get(label)?.remove();
    this.chips.delete(label);
  }

  clear() {
    this.container.replaceChildren();
    this.chips.clear();
  }
}

/**
 * Overlay di atas area permainan: untuk layar mulai, pause, menang, kalah.
 */
export class Overlay {
  constructor(parent) {
    this.node = el('div', { class: 'overlay', hidden: true, 'aria-live': 'polite' });
    this.card = el('div', { class: 'overlay-card' });
    this.node.append(this.card);
    parent.append(this.node);
  }

  get visible() {
    return !this.node.hidden;
  }

  /**
   * @param {object} o
   * @param {string} o.title
   * @param {string} [o.message]
   * @param {string} [o.tone] 'win' | 'lose' | 'info'
   * @param {Array<{label:string,onClick:Function,primary?:boolean}>} [o.actions]
   */
  show({ title, message = '', tone = 'info', actions = [] }) {
    this.card.replaceChildren(
      el('p', { class: `overlay-tone tone-${tone}` , text: tone === 'win' ? 'Berhasil' : tone === 'lose' ? 'Selesai' : 'Siap' }),
      el('h2', { class: 'overlay-title', text: title }),
      message ? el('p', { class: 'overlay-message', text: message }) : null,
      actions.length
        ? el(
            'div',
            { class: 'overlay-actions' },
            actions.map((a) =>
              el('button', {
                class: `btn ${a.primary ? 'btn-primary' : ''}`,
                type: 'button',
                text: a.label,
                onClick: a.onClick,
              }),
            ),
          )
        : null,
    );
    this.node.hidden = false;
    // Fokus ke tombol utama supaya Enter/Space langsung bekerja.
    this.card.querySelector('.btn-primary, .btn')?.focus();
    return this;
  }

  hide() {
    this.node.hidden = true;
    return this;
  }

  destroy() {
    this.node.remove();
  }
}

/**
 * D-pad virtual untuk layar sentuh. Hanya ditampilkan kalau perangkatnya
 * memang mendukung sentuh, supaya tidak mengganggu pemain desktop.
 */
export function createDpad(parent, onDir, { force = false } = {}) {
  const touchable = force || window.matchMedia('(hover: none)').matches || 'ontouchstart' in window;
  if (!touchable) return { destroy() {} };

  const mk = (dir, label) =>
    el('button', {
      class: `dpad-btn dpad-${dir}`,
      type: 'button',
      'aria-label': dir,
      text: label,
      onPointerdown: (e) => {
        e.preventDefault();
        onDir(dir);
      },
    });

  const pad = el(
    'div',
    { class: 'dpad' },
    mk('up', '▲'),
    mk('left', '◀'),
    mk('down', '▼'),
    mk('right', '▶'),
  );
  parent.append(pad);
  return { node: pad, destroy: () => pad.remove() };
}

/** Pesan singkat yang muncul lalu hilang sendiri. */
export function toast(message, ms = 1600) {
  const node = el('div', { class: 'toast', text: message });
  document.body.append(node);
  requestAnimationFrame(() => node.classList.add('toast-in'));
  setTimeout(() => {
    node.classList.remove('toast-in');
    setTimeout(() => node.remove(), 250);
  }, ms);
}
