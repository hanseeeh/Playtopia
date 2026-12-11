/**
 * Hub: halaman depan yang menampilkan seluruh koleksi game.
 *
 * Game yang belum dibuat tetap ditampilkan dengan badge "Segera", jadi
 * halaman ini sekaligus berfungsi sebagai roadmap yang hidup — begitu
 * sebuah game selesai, cukup ubah status di registry dan kartunya aktif.
 */

import { games, DIFFICULTY, readyGames } from '../games/registry.js';
import { createStorage } from '../shared/storage.js';
import { el } from '../shared/utils.js';
import { sfx } from '../shared/sound.js';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'ready', label: 'Bisa dimainkan' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'puzzle', label: 'Puzzle' },
  { id: 'papan', label: 'Papan' },
  { id: 'kartu', label: 'Kartu' },
  { id: 'kata', label: 'Kata' },
];

const capitalize = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * Kartu bergaya "visual dulu": blok gambar besar, lalu keterangan ringkas.
 * Warna khas game hanya dipakai sebagai tint lembut di blok gambar —
 * tombol dan teks tetap memakai warna aksen tunggal milik situs.
 */
function gameCard(game, onPlay) {
  const isReady = game.status === 'ready';
  const best = isReady ? createStorage(game.id).best : null;

  return el(
    'button',
    {
      class: 'game-card',
      type: 'button',
      disabled: !isReady,
      'aria-label': `${game.title}. ${game.tagline}${isReady ? '' : ' Belum tersedia.'}`,
      onClick: () => {
        if (!isReady) return;
        sfx.click();
        onPlay(game.id);
      },
    },
    el('span', {
      class: 'card-thumb',
      'aria-hidden': 'true',
      text: game.icon,
      style: { '--thumb': `color-mix(in oklab, var(${game.accent}) 32%, var(--surface))` },
    }),
    !isReady ? el('span', { class: 'badge-soon', text: 'Segera' }) : null,
    el(
      'span',
      { class: 'card-body' },
      el('span', { class: 'card-title', text: game.title }),
      el('span', { class: 'card-tagline', text: game.tagline }),
      el(
        'span',
        { class: 'card-meta' },
        el('span', { text: capitalize(game.tags[0]) }),
        best != null ? el('span', { class: 'card-best', text: `Rekor ${best}` }) : null,
      ),
    ),
  );
}

function matches(game, { query, filter }) {
  if (filter === 'ready' && game.status !== 'ready') return false;
  if (filter !== 'all' && filter !== 'ready' && !game.tags.includes(filter)) return false;

  if (!query) return true;
  const haystack = `${game.title} ${game.tagline} ${game.tags.join(' ')}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

export function renderHub(container, { onPlay }) {
  const state = { query: '', filter: 'all' };

  const results = el('div', { class: 'hub-results' });

  const search = el('input', {
    class: 'search-input',
    type: 'search',
    placeholder: 'Cari game… (coba "puzzle" atau "snake")',
    'aria-label': 'Cari game',
    onInput: (e) => {
      state.query = e.target.value.trim();
      draw();
    },
  });

  const filterButtons = FILTERS.map((f) =>
    el('button', {
      class: 'filter-btn',
      type: 'button',
      text: f.label,
      onClick: () => {
        state.filter = f.id;
        syncFilters();
        draw();
      },
    }),
  );

  function syncFilters() {
    filterButtons.forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(FILTERS[i].id === state.filter));
    });
  }

  function draw() {
    const visible = games.filter((g) => matches(g, state));
    results.replaceChildren();

    if (!visible.length) {
      results.append(
        el('p', { class: 'empty-note', text: 'Tidak ada game yang cocok dengan pencarianmu.' }),
      );
      return;
    }

    for (const level of [1, 2, 3, 4, 5]) {
      const group = visible.filter((g) => g.difficulty === level);
      if (!group.length) continue;

      results.append(
        el(
          'div',
          { class: 'section-head' },
          el('h3', { text: DIFFICULTY[level].label }),
          el('span', { text: `${group.length} game · ${DIFFICULTY[level].note}` }),
        ),
        el('div', { class: 'game-grid' }, group.map((g) => gameCard(g, onPlay))),
      );
    }
  }

  const readyCount = readyGames().length;

  container.replaceChildren(
    el(
      'section',
      { class: 'hero' },
      el('h2', { text: 'Main game klasik, langsung di browser' }),
      el('p', {
        text:
          `${readyCount} dari ${games.length} game sudah bisa dimainkan. ` +
          'Tanpa install, tanpa akun, dan skormu disimpan di perangkatmu sendiri.',
      }),
    ),
    el('div', { class: 'hub-toolbar' }, el('div', { class: 'search-wrap' }, search), filterButtons),
    results,
  );

  syncFilters();
  draw();

  return {
    destroy() {
      container.replaceChildren();
    },
  };
}
