/**
 * Tic Tac Toe
 * -----------
 * Contoh game berbasis DOM (bukan canvas). AI-nya memakai minimax penuh —
 * papan 3x3 hanya punya 255.168 kemungkinan permainan, jadi mencari langkah
 * terbaik secara menyeluruh masih instan di browser.
 *
 * Mode "Santai" sengaja membuat AI salah langkah 35% waktu, supaya tetap
 * mungkin dimenangkan.
 */

import { el } from '../../shared/utils.js';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // baris
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // kolom
  [0, 4, 8], [2, 4, 6],            // diagonal
];

const HUMAN = 'X';
const AI = 'O';

/** Mengembalikan 'X' | 'O' | 'draw' | null. Diekspor agar bisa diuji. */
export function winner(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'draw' : null;
}

function winningLine(board) {
  return LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) || null;
}

/**
 * Minimax dengan alpha-beta pruning.
 * `depth` dipakai supaya AI memilih kemenangan tercepat dan kekalahan terlambat.
 */
export function minimax(board, player, depth = 0, alpha = -Infinity, beta = Infinity) {
  const result = winner(board);
  if (result === AI) return { score: 10 - depth };
  if (result === HUMAN) return { score: depth - 10 };
  if (result === 'draw') return { score: 0 };

  let best = { score: player === AI ? -Infinity : Infinity, move: -1 };

  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = player;
    const { score } = minimax(board, player === AI ? HUMAN : AI, depth + 1, alpha, beta);
    board[i] = '';

    if (player === AI) {
      if (score > best.score) best = { score, move: i };
      alpha = Math.max(alpha, score);
    } else {
      if (score < best.score) best = { score, move: i };
      beta = Math.min(beta, score);
    }
    if (beta <= alpha) break;
  }

  return best;
}

function emptyCells(board) {
  return board.reduce((acc, v, i) => (v ? acc : (acc.push(i), acc)), []);
}

let teardown = null;

export function mount(root, api) {
  api.loadStyle(new URL('./style.css', import.meta.url));

  const stats = api.storage.get('stats', { win: 0, draw: 0, loss: 0 });
  let mode = api.storage.get('mode', 'hard'); // 'hard' | 'easy' | 'duo'
  let board = Array(9).fill('');
  let turn = HUMAN;
  let locked = false;

  /* ----------------------------- Tampilan ------------------------------- */

  const cells = [];
  const grid = el('div', { class: 'ttt-grid', role: 'grid', 'aria-label': 'Papan Tic Tac Toe' });

  for (let i = 0; i < 9; i++) {
    const cell = el('button', {
      class: 'ttt-cell',
      type: 'button',
      role: 'gridcell',
      'aria-label': `Kotak ${i + 1}`,
      onClick: () => play(i),
    });
    cells.push(cell);
    grid.append(cell);
  }

  const modeRow = el(
    'div',
    { class: 'seg', role: 'group', 'aria-label': 'Mode permainan' },
    [
      ['hard', 'Sulit'],
      ['easy', 'Santai'],
      ['duo', '2 Pemain'],
    ].map(([id, label]) =>
      el('button', {
        class: 'seg-btn',
        type: 'button',
        text: label,
        'data-mode': id,
        onClick: () => {
          mode = id;
          api.storage.set('mode', id);
          syncMode();
          reset();
        },
      }),
    ),
  );

  const status = el('p', { class: 'ttt-status' });

  root.append(
    modeRow,
    grid,
    status,
    el(
      'div',
      { class: 'game-help' },
      el('span', { html: 'Klik kotak untuk menaruh tanda' }),
      el('span', { html: '<kbd>R</kbd> mulai ulang' }),
      el('span', { html: '<kbd>Esc</kbd> ke menu' }),
    ),
  );

  function syncMode() {
    for (const btn of modeRow.children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode));
    }
  }

  function syncHud() {
    api.hud.set('Menang', stats.win).set('Seri', stats.draw).set('Kalah', stats.loss);
  }

  function draw() {
    const line = winningLine(board);
    cells.forEach((cell, i) => {
      cell.textContent = board[i];
      cell.disabled = Boolean(board[i]) || locked;
      cell.dataset.mark = board[i] || '';
      cell.classList.toggle('ttt-win', Boolean(line?.includes(i)));
    });

    const result = winner(board);
    if (result) {
      status.textContent =
        result === 'draw'
          ? 'Seri.'
          : mode === 'duo'
            ? `Pemain ${result} menang.`
            : result === HUMAN
              ? 'Kamu menang!'
              : 'AI menang.';
    } else {
      status.textContent = mode === 'duo' ? `Giliran pemain ${turn}.` : turn === HUMAN ? 'Giliranmu.' : 'AI berpikir…';
    }
  }

  /* ------------------------------ Logika -------------------------------- */

  function finish(result) {
    locked = true;

    if (mode === 'duo') {
      api.sfx.good();
    } else if (result === 'draw') {
      stats.draw++;
      api.sfx.click();
    } else if (result === HUMAN) {
      stats.win++;
      api.sfx.win();
    } else {
      stats.loss++;
      api.sfx.lose();
    }

    api.storage.set('stats', stats);
    syncHud();
    draw();

    api.after(450, () => {
      api.overlay.show({
        title:
          result === 'draw'
            ? 'Seri'
            : mode === 'duo'
              ? `Pemain ${result} menang`
              : result === HUMAN
                ? 'Kamu menang!'
                : 'AI menang',
        message:
          mode === 'hard' && result !== HUMAN
            ? 'Mode Sulit memakai minimax penuh — hasil terbaik yang mungkin adalah seri.'
            : '',
        tone: result === 'draw' ? 'info' : result === HUMAN || mode === 'duo' ? 'win' : 'lose',
        actions: [
          { label: 'Main lagi', primary: true, onClick: reset },
          { label: 'Ke menu', onClick: api.exit },
        ],
      });
    });
  }

  function aiMove() {
    const options = emptyCells(board);
    if (!options.length) return;

    // Mode santai: kadang pilih acak supaya pemain punya peluang.
    const careless = mode === 'easy' && Math.random() < 0.35;
    const move = careless
      ? options[Math.floor(Math.random() * options.length)]
      : minimax(board.slice(), AI).move;

    board[move] = AI;
    api.sfx.place();

    const result = winner(board);
    if (result) return finish(result);

    turn = HUMAN;
    locked = false;
    draw();
  }

  function play(index) {
    if (locked || board[index]) return;

    board[index] = turn;
    api.sfx.pick();

    const result = winner(board);
    if (result) return finish(result);

    if (mode === 'duo') {
      turn = turn === 'X' ? 'O' : 'X';
      draw();
      return;
    }

    turn = AI;
    locked = true;
    draw();
    api.after(260, aiMove);
  }

  function reset() {
    board = Array(9).fill('');
    turn = HUMAN;
    locked = false;
    api.overlay.hide();
    draw();
  }

  /* ------------------------------ Mulai --------------------------------- */

  syncMode();
  syncHud();
  reset();

  teardown = () => {
    board = null;
  };
}

export function unmount() {
  teardown?.();
  teardown = null;
}
