/**
 * Lights Out
 * ----------
 * Menekan satu lampu akan membalik lampu itu beserta tetangga atas, bawah,
 * kiri, dan kanannya. Tujuannya mematikan semuanya.
 *
 * Papan diacak dengan cara menekan tombol secara acak dari posisi "semua
 * mati" — bukan dengan menyalakan lampu secara acak. Bedanya penting:
 * cara ini menjamin papan selalu punya solusi, karena setiap klik bisa
 * dibatalkan dengan klik yang sama (operasinya adalah involusi).
 */

import { el, randInt } from '../../shared/utils.js';

const SIZES = [
  { id: 3, label: '3×3', scramble: 6 },
  { id: 5, label: '5×5', scramble: 14 },
  { id: 7, label: '7×7', scramble: 28 },
];

let teardown = null;

export function mount(root, api) {
  api.loadStyle(new URL('./style.css', import.meta.url));

  let size = api.storage.get('size', 5);
  let board = [];
  let moves = 0;
  let solved = false;
  let cells = [];

  const grid = el('div', { class: 'lo-grid', role: 'grid', 'aria-label': 'Papan lampu' });
  const status = el('p', { class: 'lo-status' });

  const sizeRow = el(
    'div',
    { class: 'seg', role: 'group', 'aria-label': 'Ukuran papan' },
    SIZES.map((s) =>
      el('button', {
        class: 'seg-btn',
        type: 'button',
        text: s.label,
        'data-size': s.id,
        onClick: () => {
          size = s.id;
          api.storage.set('size', size);
          syncSize();
          reset();
        },
      }),
    ),
  );

  root.append(
    sizeRow,
    grid,
    status,
    el(
      'div',
      { class: 'game-help' },
      el('span', { text: 'Klik lampu untuk membalik dirinya dan 4 tetangganya' }),
      el('span', { html: '<kbd>R</kbd> acak ulang' }),
    ),
  );

  function syncSize() {
    for (const btn of sizeRow.children) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.size) === size));
    }
  }

  const index = (r, c) => r * size + c;

  function toggle(r, c) {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    board[index(r, c)] = !board[index(r, c)];
  }

  /** Satu "tekanan" penuh: lampu itu sendiri + 4 tetangga. */
  function press(r, c) {
    toggle(r, c);
    toggle(r - 1, c);
    toggle(r + 1, c);
    toggle(r, c - 1);
    toggle(r, c + 1);
  }

  function buildGrid() {
    cells = [];
    grid.replaceChildren();
    grid.style.setProperty('--size', size);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = el('button', {
          class: 'lo-cell',
          type: 'button',
          role: 'gridcell',
          'aria-label': `Lampu baris ${r + 1} kolom ${c + 1}`,
          onClick: () => click(r, c),
        });
        cells.push(cell);
        grid.append(cell);
      }
    }
  }

  function draw() {
    const on = board.filter(Boolean).length;
    cells.forEach((cell, i) => {
      cell.classList.toggle('on', board[i]);
      cell.setAttribute('aria-pressed', String(board[i]));
      cell.disabled = solved;
    });
    api.hud.set('Langkah', moves).set('Nyala', on);
    status.textContent = solved ? 'Semua lampu mati. Selesai!' : `Masih ada ${on} lampu menyala.`;
  }

  function click(r, c) {
    if (solved) return;

    press(r, c);
    moves++;
    api.sfx.move();

    if (board.every((v) => !v)) {
      solved = true;
      api.sfx.win();
      const { best, isNewRecord } = api.submitScore(moves, { lowerIsBetter: true });
      draw();

      api.after(300, () => {
        api.overlay.show({
          title: 'Semua lampu mati!',
          message: isNewRecord
            ? `Rekor baru: ${moves} langkah untuk papan ${size}×${size}.`
            : `Selesai dalam ${moves} langkah. Rekormu ${best}.`,
          tone: 'win',
          actions: [
            { label: 'Papan baru', primary: true, onClick: reset },
            { label: 'Ke menu', onClick: api.exit },
          ],
        });
      });
      return;
    }

    draw();
  }

  function reset() {
    const config = SIZES.find((s) => s.id === size) ?? SIZES[1];
    board = Array(size * size).fill(false);
    moves = 0;
    solved = false;

    buildGrid();

    // Acak dengan menekan tombol acak — menjamin papan bisa diselesaikan.
    // Diulang kalau kebetulan hasilnya sudah "semua mati".
    do {
      board = Array(size * size).fill(false);
      for (let i = 0; i < config.scramble; i++) {
        press(randInt(0, size - 1), randInt(0, size - 1));
      }
    } while (board.every((v) => !v));

    api.overlay.hide();
    if (api.storage.best != null) api.hud.set('Rekor', api.storage.best);
    draw();
  }

  syncSize();
  reset();

  teardown = () => {
    cells = [];
    board = [];
  };
}

export function unmount() {
  teardown?.();
  teardown = null;
}
