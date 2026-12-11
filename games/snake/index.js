/**
 * Snake
 * -----
 * Game canvas pertama di Playtopia, sekaligus contoh pemakaian Loop +
 * StepTimer: loop berjalan 60fps untuk menggambar, tetapi ular hanya
 * bergerak satu petak setiap interval tertentu.
 *
 * Dua detail yang sering jadi bug di implementasi Snake:
 *
 * 1. Arah disimpan dalam antrean (`queue`), bukan langsung ditimpa. Kalau
 *    ditimpa, menekan Atas lalu Kanan dengan sangat cepat dalam satu langkah
 *    akan membuat belokan kedua hilang.
 * 2. Arah baru dibandingkan dengan arah langkah TERAKHIR yang benar-benar
 *    dijalankan, supaya ular tidak bisa berbalik 180° dan menabrak lehernya.
 */

import { createCanvas, randInt, el } from '../../shared/utils.js';

const COLS = 21;
const ROWS = 21;
const CELL = 22;
const START_MS = 150;
const MIN_MS = 70;

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const KEY_DIRS = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};

const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

let teardown = null;

export function mount(root, api) {
  const { canvas, ctx, destroy } = createCanvas(root, COLS * CELL, ROWS * CELL);

  let snake = [];
  let dir = 'right';
  let lastDir = 'right';
  let queue = [];
  let food = { x: 0, y: 0 };
  let score = 0;
  let alive = false;
  let started = false;
  let foodPulse = 0;

  const timer = new api.StepTimer(START_MS);

  const style = getComputedStyle(document.documentElement);
  const color = (name, fallback) => (style.getPropertyValue(name) || fallback).trim();

  root.append(
    el(
      'div',
      { class: 'game-help' },
      el('span', { html: '<kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> atau <kbd>WASD</kbd> untuk bergerak' }),
      el('span', { html: '<kbd>P</kbd> jeda · <kbd>R</kbd> ulang' }),
      el('span', { text: 'Di HP: geser layar atau pakai tombol arah' }),
    ),
  );

  /* ------------------------------ Kontrol ------------------------------- */

  function turn(direction) {
    if (!alive) return;
    // Bandingkan dengan arah terakhir di antrean, bukan arah saat ini.
    const reference = queue.length ? queue[queue.length - 1] : lastDir;
    if (direction === reference || direction === OPPOSITE[reference]) return;
    if (queue.length < 3) queue.push(direction);
  }

  api.input.onKey((code) => {
    const d = KEY_DIRS[code];
    if (d) {
      if (!started) begin();
      turn(d);
    } else if (code === 'Space' && !started) {
      begin();
    }
  });

  api.input.onSwipe((d) => {
    if (!started) begin();
    turn(d);
  });

  api.onCleanup(api.input.attachSwipe(canvas));

  api.createDpad((d) => {
    if (!started) begin();
    turn(d);
  });

  /* ------------------------------- Logika ------------------------------- */

  function placeFood() {
    const taken = new Set(snake.map((s) => `${s.x},${s.y}`));
    const free = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!taken.has(`${x},${y}`)) free.push({ x, y });
      }
    }
    if (!free.length) return false; // papan penuh: menang sempurna
    food = free[randInt(0, free.length - 1)];
    return true;
  }

  function step() {
    if (queue.length) dir = queue.shift();
    lastDir = dir;

    const delta = DIRS[dir];
    const head = { x: snake[0].x + delta.x, y: snake[0].y + delta.y };

    // Tabrak dinding
    if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) return die();

    // Tabrak badan sendiri. Petak ekor boleh ditempati karena ekor akan
    // bergeser pada langkah yang sama — TAPI hanya kalau ular tidak sedang
    // tumbuh. Kalau langkah ini memakan apel, ekor tetap di tempat dan
    // petaknya tetap mematikan.
    const willGrow = head.x === food.x && head.y === food.y;
    const body = willGrow ? snake : snake.slice(0, -1);
    if (body.some((s) => s.x === head.x && s.y === head.y)) return die();

    snake.unshift(head);

    if (willGrow) {
      score++;
      api.hud.set('Skor', score);
      api.sfx.pick();
      // Makin panjang, makin cepat — dengan batas bawah supaya tetap manusiawi.
      timer.setIntervalMs(Math.max(MIN_MS, START_MS - score * 3.5));
      if (!placeFood()) return triumph();
    } else {
      snake.pop();
    }
  }

  function die() {
    alive = false;
    started = false;
    api.sfx.lose();

    const { best, isNewRecord } = api.submitScore(score);
    api.hud.set('Rekor', best ?? score);

    api.overlay.show({
      title: 'Tamat',
      message: isNewRecord ? `Rekor baru: ${score} apel!` : `Skor ${score}. Rekormu ${best}.`,
      tone: 'lose',
      actions: [
        { label: 'Main lagi', primary: true, onClick: reset },
        { label: 'Ke menu', onClick: api.exit },
      ],
    });
  }

  function triumph() {
    alive = false;
    started = false;
    api.sfx.win();
    api.submitScore(score);
    api.overlay.show({
      title: 'Papan penuh!',
      message: 'Ularmu memenuhi seluruh papan. Ini permainan sempurna.',
      tone: 'win',
      actions: [{ label: 'Main lagi', primary: true, onClick: reset }],
    });
  }

  function begin() {
    if (started) return;
    started = true;
    alive = true;
    api.overlay.hide();
  }

  function reset() {
    const midY = Math.floor(ROWS / 2);
    snake = [
      { x: 5, y: midY },
      { x: 4, y: midY },
      { x: 3, y: midY },
    ];
    dir = 'right';
    lastDir = 'right';
    queue = [];
    score = 0;
    alive = true;
    started = false;
    timer.setIntervalMs(START_MS);
    timer.reset();
    placeFood();

    api.hud.set('Skor', 0);
    if (api.storage.best != null) api.hud.set('Rekor', api.storage.best);

    api.overlay.show({
      title: 'Snake',
      message: 'Tekan tombol arah, geser layar, atau klik Mulai.',
      tone: 'info',
      actions: [{ label: 'Mulai', primary: true, onClick: begin }],
    });
  }

  /* ----------------------------- Penggambaran --------------------------- */

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function render() {
    const W = COLS * CELL;
    const H = ROWS * CELL;

    ctx.fillStyle = color('--surface-2', '#f3f4f7');
    ctx.fillRect(0, 0, W, H);

    // Kisi tipis sebagai latar
    ctx.strokeStyle = color('--border-strong', '#d2d6df');
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < COLS; x++) {
      ctx.moveTo(x * CELL + 0.5, 0);
      ctx.lineTo(x * CELL + 0.5, H);
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.moveTo(0, y * CELL + 0.5);
      ctx.lineTo(W, y * CELL + 0.5);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Makanan, berdenyut halus
    foodPulse += 0.08;
    const pulse = 1 + Math.sin(foodPulse) * 0.08;
    const fs = CELL * 0.62 * pulse;
    ctx.fillStyle = color('--c-red', '#ff6b6b');
    ctx.shadowColor = color('--c-red', '#ff6b6b');
    ctx.shadowBlur = 14;
    roundRect(
      food.x * CELL + (CELL - fs) / 2,
      food.y * CELL + (CELL - fs) / 2,
      fs,
      fs,
      fs / 2,
    );
    ctx.shadowBlur = 0;

    // Ular: kepala paling terang, badan meredup ke arah ekor
    const head = color('--c-green', '#7ee787');
    const pad = 2;
    snake.forEach((seg, i) => {
      ctx.globalAlpha = i === 0 ? 1 : Math.max(0.42, 1 - i / (snake.length + 6));
      ctx.fillStyle = head;
      roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 7 : 5);
    });
    ctx.globalAlpha = 1;

    // Mata di kepala, mengikuti arah gerak
    const h = snake[0];
    const d = DIRS[lastDir];
    ctx.fillStyle = color('--surface-2', '#f3f4f7');
    const cx = h.x * CELL + CELL / 2;
    const cy = h.y * CELL + CELL / 2;
    const off = CELL * 0.17;
    const eyes = d.x !== 0
      ? [[cx + d.x * off, cy - off], [cx + d.x * off, cy + off]]
      : [[cx - off, cy + d.y * off], [cx + off, cy + d.y * off]];
    for (const [ex, ey] of eyes) {
      ctx.beginPath();
      ctx.arc(ex, ey, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ------------------------------- Jalan -------------------------------- */

  const loop = api.createLoop({
    update(dt) {
      if (!started || !alive) return;
      if (timer.ready(dt)) step();
    },
    render,
  });

  reset();
  loop.start();

  teardown = () => {
    loop.stop();
    destroy();
    snake = [];
  };
}

export function unmount() {
  teardown?.();
  teardown = null;
}
