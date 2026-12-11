/**
 * Membangun objek `api` yang diterima setiap game di mount(root, api),
 * sekaligus menjamin pembersihan: apa pun yang didaftarkan lewat
 * api.onCleanup() pasti dijalankan saat game ditinggalkan.
 *
 * Game tidak perlu tahu soal shell, router, atau tombol di topbar.
 */

import { createInput } from './input.js';
import { createStorage } from './storage.js';
import { sfx, tone, melody, isMuted, toggleMuted } from './sound.js';
import { Hud, Overlay, createDpad, toast } from './ui.js';
import { Loop, StepTimer } from './loop.js';

export function createGameApi({ meta, root, hudContainer, onExit }) {
  const storage = createStorage(meta.id);
  const input = createInput();
  const hud = new Hud(hudContainer);
  const overlay = new Overlay(root);
  const cleanups = [];
  const loops = [];
  let destroyed = false;

  const api = {
    meta,
    root,
    storage,
    input,
    hud,
    overlay,
    sfx,
    tone,
    melody,
    toast,
    Loop,
    StepTimer,

    /** Loop yang dibuat lewat ini otomatis di-stop saat unmount. */
    createLoop(options) {
      const loop = new Loop(options);
      loops.push(loop);
      return loop;
    },

    createDpad(onDir, options) {
      const pad = createDpad(root, onDir, options);
      cleanups.push(() => pad.destroy());
      return pad;
    },

    /**
     * Muat stylesheet milik game ini. Dipanggil seperti:
     *   api.loadStyle(new URL('./style.css', import.meta.url));
     * Link-nya otomatis dilepas saat game ditinggalkan, jadi gaya satu game
     * tidak pernah bocor ke game lain.
     */
    loadStyle(href) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = String(href);
      link.dataset.game = meta.id;
      document.head.append(link);
      cleanups.push(() => link.remove());
      return link;
    },

    /** Daftarkan pembersihan: listener, timer, observer, apa pun. */
    onCleanup(fn) {
      if (typeof fn === 'function') cleanups.push(fn);
      return fn;
    },

    /** setTimeout yang otomatis dibatalkan saat unmount. */
    after(ms, fn) {
      const id = setTimeout(fn, ms);
      cleanups.push(() => clearTimeout(id));
      return id;
    },

    /** setInterval yang otomatis dibersihkan saat unmount. */
    every(ms, fn) {
      const id = setInterval(fn, ms);
      cleanups.push(() => clearInterval(id));
      return id;
    },

    /** addEventListener yang otomatis dilepas saat unmount. */
    listen(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    },

    /**
     * Catat skor akhir. Mengembalikan { best, isNewRecord } supaya game bisa
     * menampilkan "Rekor baru!".
     */
    submitScore(score, options) {
      return storage.submitScore(score, options);
    },

    isMuted,
    toggleMuted,

    /** Kembali ke menu utama. */
    exit: onExit,

    /** Dipakai shell; game tidak perlu memanggilnya. */
    _destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const loop of loops) loop.stop();
      for (const fn of cleanups.reverse()) {
        try {
          fn();
        } catch (err) {
          console.error('[playtopia] cleanup gagal:', err);
        }
      }
      cleanups.length = 0;
      input.destroy();
      overlay.destroy();
      hud.clear();
    },

    get _loops() {
      return loops;
    },
  };

  return api;
}
