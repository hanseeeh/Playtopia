/**
 * Memory Match
 * ------------
 * Buka dua kartu; kalau simbolnya sama, keduanya tetap terbuka.
 * Skor yang disimpan adalah jumlah langkah — makin sedikit makin baik.
 *
 * Catatan implementasi: saat dua kartu sedang dibandingkan, papan dikunci.
 * Tanpa kunci ini, klik cepat bisa membuka kartu ketiga dan merusak state.
 */

import { el, shuffle, formatTime } from '../../shared/utils.js';

const SYMBOLS = [
  '🍎', '🍋', '🍇', '🍉', '🍓', '🥝', '🍒', '🥑',
  '🌵', '🌻', '🍄', '🌙', '⭐', '⚡', '🔥', '❄️',
  '🐙', '🦊', '🐸', '🦋',
];

const LEVELS = [
  { id: 'easy', label: 'Mudah', cols: 4, pairs: 6 },
  { id: 'medium', label: 'Sedang', cols: 4, pairs: 8 },
  { id: 'hard', label: 'Sulit', cols: 5, pairs: 10 },
];

let teardown = null;

export function mount(root, api) {
  api.loadStyle(new URL('./style.css', import.meta.url));

  let levelId = api.storage.get('level', 'medium');
  let deck = [];
  let cards = [];
  let opened = [];
  let matched = 0;
  let moves = 0;
  let locked = false;
  let startedAt = 0;
  let timerId = null;

  const grid = el('div', { class: 'mem-grid', role: 'grid', 'aria-label': 'Papan kartu' });
  const status = el('p', { class: 'mem-status' });

  const levelRow = el(
    'div',
    { class: 'seg', role: 'group', 'aria-label': 'Tingkat kesulitan' },
    LEVELS.map((l) =>
      el('button', {
        class: 'seg-btn',
        type: 'button',
        text: l.label,
        'data-level': l.id,
        onClick: () => {
          levelId = l.id;
          api.storage.set('level', levelId);
          syncLevel();
          reset();
        },
      }),
    ),
  );

  root.append(
    levelRow,
    grid,
    status,
    el(
      'div',
      { class: 'game-help' },
      el('span', { text: 'Buka dua kartu dan temukan pasangannya' }),
      el('span', { html: '<kbd>R</kbd> acak ulang' }),
    ),
  );

  const level = () => LEVELS.find((l) => l.id === levelId) ?? LEVELS[1];

  function syncLevel() {
    for (const btn of levelRow.children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.level === levelId));
    }
  }

  /** Kunci penyimpanan rekor dipisah per tingkat kesulitan. */
  const bestKey = () => `best-${levelId}`;

  function startTimer() {
    stopTimer();
    startedAt = Date.now();
    timerId = api.every(1000, () => {
      api.hud.set('Waktu', formatTime((Date.now() - startedAt) / 1000));
    });
  }

  function stopTimer() {
    if (timerId != null) clearInterval(timerId);
    timerId = null;
  }

  function buildGrid() {
    const cfg = level();
    cards = [];
    grid.replaceChildren();
    grid.style.setProperty('--cols', cfg.cols);

    deck.forEach((symbol, i) => {
      const face = el('span', { class: 'mem-face', text: symbol, 'aria-hidden': 'true' });
      const card = el(
        'button',
        {
          class: 'mem-card',
          type: 'button',
          role: 'gridcell',
          'aria-label': `Kartu ${i + 1}`,
          onClick: () => flip(i),
        },
        el('span', { class: 'mem-back', 'aria-hidden': 'true', text: '?' }),
        face,
      );
      cards.push(card);
      grid.append(card);
    });
  }

  function isOpen(i) {
    return cards[i].classList.contains('open') || cards[i].classList.contains('done');
  }

  function flip(i) {
    if (locked || isOpen(i)) return;
    if (moves === 0 && opened.length === 0) startTimer();

    cards[i].classList.add('open');
    cards[i].setAttribute('aria-label', `Kartu ${i + 1}: ${deck[i]}`);
    opened.push(i);
    api.sfx.pick();

    if (opened.length < 2) return;

    moves++;
    api.hud.set('Langkah', moves);
    const [a, b] = opened;

    if (deck[a] === deck[b]) {
      opened = [];
      matched++;
      api.sfx.good();
      cards[a].classList.add('done');
      cards[b].classList.add('done');
      cards[a].classList.remove('open');
      cards[b].classList.remove('open');

      if (matched === level().pairs) return win();
      updateStatus();
      return;
    }

    // Tidak cocok: kunci papan sebentar, lalu tutup lagi.
    locked = true;
    api.sfx.bad();
    api.after(760, () => {
      for (const idx of opened) {
        cards[idx].classList.remove('open');
        cards[idx].setAttribute('aria-label', `Kartu ${idx + 1}`);
      }
      opened = [];
      locked = false;
      updateStatus();
    });
  }

  function win() {
    stopTimer();
    locked = true;
    api.sfx.win();

    const seconds = Math.round((Date.now() - startedAt) / 1000);
    const prevBest = api.storage.get(bestKey(), null);
    const isNewRecord = prevBest == null || moves < prevBest;
    if (isNewRecord) api.storage.set(bestKey(), moves);

    api.hud.set('Rekor', isNewRecord ? moves : prevBest);
    updateStatus();

    api.after(380, () => {
      api.overlay.show({
        title: 'Semua pasangan ketemu!',
        message: isNewRecord
          ? `Rekor baru: ${moves} langkah dalam ${formatTime(seconds)}.`
          : `${moves} langkah dalam ${formatTime(seconds)}. Rekormu ${prevBest} langkah.`,
        tone: 'win',
        actions: [
          { label: 'Main lagi', primary: true, onClick: reset },
          { label: 'Ke menu', onClick: api.exit },
        ],
      });
    });
  }

  function updateStatus() {
    status.textContent = `${matched} dari ${level().pairs} pasangan ditemukan.`;
  }

  function reset() {
    const cfg = level();
    stopTimer();

    deck = shuffle(shuffle(SYMBOLS).slice(0, cfg.pairs).flatMap((s) => [s, s]));
    opened = [];
    matched = 0;
    moves = 0;
    locked = false;

    buildGrid();
    api.overlay.hide();
    api.hud.set('Langkah', 0).set('Waktu', '0:00');

    const best = api.storage.get(bestKey(), null);
    if (best != null) api.hud.set('Rekor', best);
    else api.hud.remove('Rekor');

    updateStatus();
  }

  syncLevel();
  reset();

  teardown = () => {
    stopTimer();
    cards = [];
    deck = [];
  };
}

export function unmount() {
  teardown?.();
  teardown = null;
}
