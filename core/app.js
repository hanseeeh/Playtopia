/**
 * ===========================================================================
 *  Shell Playtopia
 * ===========================================================================
 *  Tugasnya hanya tiga:
 *    1. Menyediakan kerangka yang sama untuk semua game (topbar, HUD, overlay)
 *    2. Memasang dan — yang lebih penting — MEMBONGKAR game dengan bersih
 *    3. Menangani rute, tema, dan suara
 *
 *  Game tidak tahu-menahu soal semua ini. Ia hanya menerima sebuah <div>
 *  kosong dan objek `api`. Itulah yang membuat menambah game tidak pernah
 *  menyentuh kode game lain.
 * ===========================================================================
 */

import { createRouter } from './router.js';
import { renderHub } from './hub.js';
import { findGame } from '../games/registry.js';
import { createGameApi } from '../shared/api.js';
import { prefs } from '../shared/storage.js';
import { isMuted, toggleMuted, sfx } from '../shared/sound.js';
import { el } from '../shared/utils.js';

const dom = {
  screen: document.getElementById('screen'),
  hud: document.getElementById('hud'),
  title: document.getElementById('game-title'),
  back: document.getElementById('btn-back'),
  restart: document.getElementById('btn-restart'),
  pause: document.getElementById('btn-pause'),
  sound: document.getElementById('btn-sound'),
  theme: document.getElementById('btn-theme'),
};

/** Game yang sedang aktif: { entry, module, api } atau null. */
let current = null;

/* -------------------------------------------------------------------------- */
/*  Tema & suara                                                              */
/* -------------------------------------------------------------------------- */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  prefs.set('theme', theme);
  dom.theme.setAttribute('aria-pressed', String(theme === 'light'));
}

function applySoundButton() {
  const muted = isMuted();
  dom.sound.classList.toggle('is-off', muted);
  dom.sound.setAttribute('aria-pressed', String(!muted));
  dom.sound.title = muted ? 'Suara mati — klik untuk menyalakan' : 'Suara nyala — klik untuk mematikan';
}

/* -------------------------------------------------------------------------- */
/*  Siklus hidup game                                                         */
/* -------------------------------------------------------------------------- */

function unmountCurrent() {
  if (!current) return;

  try {
    current.module.unmount?.();
  } catch (err) {
    console.error(`[playtopia] unmount "${current.entry.id}" gagal:`, err);
  }

  // Dijalankan apa pun yang terjadi di atas, supaya listener dan loop milik
  // game lama tidak pernah bocor ke game berikutnya.
  current.api._destroy();
  current = null;

  dom.hud.replaceChildren();
}

function setChrome({ inGame, title = '', pausable = false }) {
  dom.back.hidden = !inGame;
  dom.restart.hidden = !inGame;
  dom.pause.hidden = !(inGame && pausable);
  dom.title.hidden = !inGame;
  dom.title.textContent = title;
  document.title = inGame ? `${title} — Playtopia` : 'Playtopia — Koleksi Game Klasik';
}

function showMessage(title, message, actionLabel, onAction) {
  dom.screen.replaceChildren(
    el(
      'div',
      { class: 'stage' },
      el(
        'div',
        { class: 'overlay-card' },
        el('h2', { class: 'overlay-title', text: title }),
        el('p', { class: 'overlay-message', text: message }),
        el(
          'div',
          { class: 'overlay-actions' },
          el('button', { class: 'btn btn-primary', type: 'button', text: actionLabel, onClick: onAction }),
        ),
      ),
    ),
  );
}

async function mountGame(id) {
  const entry = findGame(id);

  if (!entry) {
    setChrome({ inGame: false });
    showMessage('Game tidak ditemukan', `Tidak ada game dengan id "${id}".`, 'Kembali ke menu', () =>
      router.toHub(),
    );
    return;
  }

  if (entry.status !== 'ready' || typeof entry.load !== 'function') {
    setChrome({ inGame: false });
    showMessage(
      `${entry.title} belum tersedia`,
      'Game ini masih dalam daftar rencana. Pilih game lain dulu, ya.',
      'Lihat game lain',
      () => router.toHub(),
    );
    return;
  }

  setChrome({ inGame: true, title: entry.title });
  dom.screen.replaceChildren(el('div', { class: 'stage' }, el('p', { class: 'empty-note', text: 'Memuat…' })));

  let module;
  try {
    module = await entry.load();
  } catch (err) {
    console.error(`[playtopia] gagal memuat game "${id}":`, err);
    setChrome({ inGame: false });
    showMessage(
      'Gagal memuat game',
      'Modul game tidak bisa diunduh. Periksa koneksi, lalu coba lagi.',
      'Kembali ke menu',
      () => router.toHub(),
    );
    return;
  }

  // Rute bisa berubah selama await di atas — kalau begitu, batalkan.
  if (location.hash !== `#/game/${encodeURIComponent(id)}`) return;

  if (typeof module.mount !== 'function') {
    console.error(`[playtopia] game "${id}" tidak mengekspor mount()`);
    showMessage('Game ini belum lengkap', 'Modulnya tidak mengekspor fungsi mount().', 'Kembali ke menu', () =>
      router.toHub(),
    );
    return;
  }

  // Warna khas game hanya berlaku DI DALAM panggung. Topbar dan hub tetap
  // memakai satu warna aksen milik situs, supaya antarmuka tidak ikut
  // berganti warna tiap kali pemain membuka game yang berbeda.
  const stage = el('div', { class: 'stage' });
  stage.style.setProperty('--accent', `var(${entry.accent})`);
  dom.screen.replaceChildren(stage);

  const api = createGameApi({
    meta: entry,
    root: stage,
    hudContainer: dom.hud,
    onExit: () => router.toHub(),
  });

  current = { entry, module, api };

  try {
    module.mount(stage, api);
  } catch (err) {
    console.error(`[playtopia] mount "${id}" gagal:`, err);
    unmountCurrent();
    showMessage('Game gagal dijalankan', String(err?.message || err), 'Kembali ke menu', () => router.toHub());
    return;
  }

  // Tombol jeda hanya berguna untuk game yang punya loop berjalan.
  const pausable = api._loops.length > 0;
  setChrome({ inGame: true, title: entry.title, pausable });
  syncPauseButton();
}

function mountHub() {
  setChrome({ inGame: false });
  renderHub(dom.screen, { onPlay: (id) => router.toGame(id) });
  dom.screen.focus({ preventScroll: true });
}

/* -------------------------------------------------------------------------- */
/*  Kontrol shell                                                             */
/* -------------------------------------------------------------------------- */

function syncPauseButton() {
  if (!current || current.api._loops.length === 0) return;
  const paused = current.api._loops.some((l) => l.paused);
  dom.pause.setAttribute('aria-pressed', String(paused));
  dom.pause.title = paused ? 'Lanjutkan (P)' : 'Jeda (P)';
  dom.pause.firstElementChild.textContent = paused ? '▶' : '❙❙';
}

function togglePause() {
  if (!current) return;
  const loops = current.api._loops.filter((l) => l.running);
  if (!loops.length) return;

  const shouldPause = !loops.some((l) => l.paused);
  for (const loop of loops) (shouldPause ? loop.pause() : loop.resume());

  if (shouldPause) current.api.overlay.show({ title: 'Dijeda', message: 'Tekan P atau tombol ▶ untuk lanjut.' });
  else current.api.overlay.hide();

  syncPauseButton();
}

function restartGame() {
  if (!current) return;
  const { id } = current.entry;
  unmountCurrent();
  mountGame(id);
}

/* -------------------------------------------------------------------------- */
/*  Bootstrap                                                                 */
/* -------------------------------------------------------------------------- */

const router = createRouter((route) => {
  unmountCurrent();
  window.scrollTo({ top: 0 });
  if (route.name === 'game') mountGame(route.id);
  else mountHub();
});

dom.back.addEventListener('click', () => {
  sfx.click();
  router.toHub();
});

dom.restart.addEventListener('click', () => {
  sfx.click();
  restartGame();
});

dom.pause.addEventListener('click', togglePause);

dom.sound.addEventListener('click', () => {
  toggleMuted();
  applySoundButton();
  if (!isMuted()) sfx.click();
});

dom.theme.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  sfx.click();
});

// Pintasan global. Diabaikan saat pengguna sedang mengetik di input.
window.addEventListener('keydown', (e) => {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (e.code === 'KeyP' && current) togglePause();
  else if (e.code === 'KeyR' && current) restartGame();
  else if (e.code === 'Escape' && current) router.toHub();
  else if (e.code === 'KeyM') {
    toggleMuted();
    applySoundButton();
  }
});

// Jeda otomatis saat tab ditinggalkan, supaya pemain tidak kalah diam-diam.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !current) return;
  const loops = current.api._loops.filter((l) => l.running && !l.paused);
  if (loops.length) togglePause();
});

/**
 * Handle untuk pengembangan dan pengujian manual dari console browser:
 *   __playtopia.current.api        -> api game yang sedang jalan
 *   __playtopia.current.api._loops -> loop-nya, bisa di-step manual
 *   __playtopia.router.toGame('snake')
 * Tidak dipakai oleh kode produksi mana pun.
 */
window.__playtopia = {
  get current() {
    return current;
  },
  router,
  restartGame,
  togglePause,
};

applyTheme(prefs.get('theme', 'light'));
applySoundButton();
router.start();
