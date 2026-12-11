/**
 * 2048
 * ----
 * Geser seluruh papan ke satu arah; angka yang kembar bergabung.
 *
 * Inti logikanya cuma satu fungsi: `slideLine`. Untuk keempat arah, papan
 * cukup dibaca sebagai empat "baris" dengan urutan indeks yang berbeda,
 * lalu diproses oleh fungsi yang sama. Ini jauh lebih sedikit kode — dan
 * jauh lebih sedikit bug — dibanding menulis empat rutin terpisah.
 *
 * Aturan penting yang sering salah: satu petak hanya boleh bergabung sekali
 * per gerakan. [2,2,4] bergeser menjadi [4,4], bukan [8].
 */

import { el, randInt } from '../../shared/utils.js';

const SIZE = 4;
const WIN_TILE = 2048;

let teardown = null;

/**
 * Menggeser satu baris ke arah indeks 0 dan menggabungkan yang kembar.
 * Diekspor agar logikanya bisa diuji terpisah dari DOM.
 * @returns {{line:number[], gained:number, moved:boolean}}
 */
export function slideLine(line) {
  const values = line.filter((v) => v !== 0);
  const out = [];
  let gained = 0;

  for (let i = 0; i < values.length; i++) {
    if (values[i] === values[i + 1]) {
      const merged = values[i] * 2;
      out.push(merged);
      gained += merged;
      i++; // lewati pasangannya: satu petak tidak boleh bergabung dua kali
    } else {
      out.push(values[i]);
    }
  }

  while (out.length < SIZE) out.push(0);
  const moved = out.some((v, i) => v !== line[i]);
  return { line: out, gained, moved };
}

export function mount(root, api) {
  api.loadStyle(new URL('./style.css', import.meta.url));

  let board = [];
  let score = 0;
  let over = false;
  let reachedWin = false;

  const grid = el('div', { class: 'tf-grid', role: 'grid', 'aria-label': 'Papan 2048' });
  const status = el('p', { class: 'tf-status' });

  root.append(
    grid,
    status,
    el(
      'div',
      { class: 'game-help' },
      el('span', { html: '<kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> atau <kbd>WASD</kbd> untuk menggeser' }),
      el('span', { html: '<kbd>R</kbd> mulai ulang' }),
      el('span', { text: 'Di HP: geser layar' }),
    ),
  );

  /* ------------------------- Pembacaan arah ----------------------------- */

  /**
   * Indeks papan untuk satu "baris" ke-i pada arah tertentu, selalu
   * terurut dari petak terdepan (tujuan geseran) ke belakang.
   */
  function lineIndices(dir, i) {
    const idx = [];
    for (let j = 0; j < SIZE; j++) {
      if (dir === 'left') idx.push(i * SIZE + j);
      else if (dir === 'right') idx.push(i * SIZE + (SIZE - 1 - j));
      else if (dir === 'up') idx.push(j * SIZE + i);
      else idx.push((SIZE - 1 - j) * SIZE + i);
    }
    return idx;
  }

  function move(dir) {
    if (over) return false;

    let moved = false;
    let gained = 0;

    for (let i = 0; i < SIZE; i++) {
      const idx = lineIndices(dir, i);
      const result = slideLine(idx.map((k) => board[k]));
      if (result.moved) moved = true;
      gained += result.gained;
      idx.forEach((k, j) => {
        board[k] = result.line[j];
      });
    }

    if (!moved) return false;

    score += gained;
    if (gained) api.sfx.place();
    else api.sfx.move();

    spawn();
    draw();

    if (!reachedWin && board.includes(WIN_TILE)) {
      reachedWin = true;
      api.sfx.win();
      api.storage.set('reached2048', true);
      api.overlay.show({
        title: 'Kamu mencapai 2048!',
        message: 'Papan masih bisa dilanjutkan kalau mau mengejar angka lebih tinggi.',
        tone: 'win',
        actions: [
          { label: 'Lanjutkan', primary: true, onClick: () => api.overlay.hide() },
          { label: 'Papan baru', onClick: reset },
        ],
      });
      return true;
    }

    if (!hasMoves()) gameOver();
    return true;
  }

  function hasMoves() {
    if (board.includes(0)) return true;
    // Masih ada langkah kalau ada dua tetangga yang nilainya sama.
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const v = board[r * SIZE + c];
        if (c + 1 < SIZE && board[r * SIZE + c + 1] === v) return true;
        if (r + 1 < SIZE && board[(r + 1) * SIZE + c] === v) return true;
      }
    }
    return false;
  }

  function spawn() {
    const empty = board.reduce((acc, v, i) => (v === 0 ? (acc.push(i), acc) : acc), []);
    if (!empty.length) return;
    const at = empty[randInt(0, empty.length - 1)];
    board[at] = Math.random() < 0.9 ? 2 : 4;
    return at;
  }

  function gameOver() {
    over = true;
    api.sfx.lose();

    const { best, isNewRecord } = api.submitScore(score);
    api.hud.set('Rekor', best ?? score);

    api.overlay.show({
      title: 'Tidak ada langkah lagi',
      message: isNewRecord
        ? `Rekor baru: ${score} poin!`
        : `Skor ${score}. Rekormu ${best}. Petak tertinggi: ${Math.max(...board)}.`,
      tone: 'lose',
      actions: [
        { label: 'Papan baru', primary: true, onClick: reset },
        { label: 'Ke menu', onClick: api.exit },
      ],
    });
  }

  /* ---------------------------- Penggambaran ---------------------------- */

  function draw() {
    grid.replaceChildren();

    for (let i = 0; i < board.length; i++) {
      const v = board[i];
      const cell = el('div', { class: 'tf-cell', role: 'gridcell' });
      if (v) {
        cell.append(
          el('div', {
            class: `tf-tile tf-v${v > 2048 ? 'max' : v}`,
            text: String(v),
            'aria-label': String(v),
          }),
        );
      }
      grid.append(cell);
    }

    api.hud.set('Skor', score);
    const top = Math.max(0, ...board);
    status.textContent = over
      ? `Selesai. Petak tertinggi ${top}.`
      : `Petak tertinggi saat ini: ${top}.`;
  }

  function reset() {
    board = Array(SIZE * SIZE).fill(0);
    score = 0;
    over = false;
    reachedWin = false;
    spawn();
    spawn();

    api.overlay.hide();
    if (api.storage.best != null) api.hud.set('Rekor', api.storage.best);
    draw();
  }

  /* ------------------------------ Kontrol ------------------------------- */

  const KEYS = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };

  api.input.onKey((code) => {
    const dir = KEYS[code];
    if (dir) move(dir);
  });

  api.input.onSwipe((dir) => move(dir));
  api.onCleanup(api.input.attachSwipe(grid));
  api.createDpad((dir) => move(dir));

  reset();

  teardown = () => {
    board = [];
  };
}

export function unmount() {
  teardown?.();
  teardown = null;
}
