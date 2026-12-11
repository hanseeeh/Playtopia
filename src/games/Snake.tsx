'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useCanvas } from '@/hooks/useCanvas';
import { useKeyboard, ARROW_KEYS, KEY_TO_DIRECTION } from '@/hooks/useKeyboard';
import { useSwipe } from '@/hooks/useSwipe';
import { Dpad } from '@/components/game/Dpad';
import { HelpBar, Key } from '@/components/game/HelpBar';
import { StepTimer } from '@/lib/loop';
import { readCssVar } from '@/lib/utils';
import {
  COLS,
  ROWS,
  VECTOR,
  createState,
  scoreOf,
  step,
  turn,
  type Direction,
} from './logic/snake';

const CELL = 22;
const START_MS = 150;
const MIN_MS = 70;

export default function Snake() {
  const { storage, setHud, showOverlay, hideOverlay, restart, sfx } = useGame();
  const { canvasRef, ctxRef } = useCanvas(COLS * CELL, ROWS * CELL);

  /*
   * Posisi ular disimpan di ref, bukan di state React. Kalau pakai state,
   * tiap langkah memicu render ulang puluhan kali per detik tanpa guna,
   * karena yang berubah hanya isi canvas. Yang masuk state hanya skor.
   */
  const game = useRef(createState());
  const timer = useRef(new StepTimer(START_MS));
  const startedRef = useRef(false);

  const [score, setScore] = useState(0);

  useEffect(() => {
    setHud('Skor', score);
    setHud('Rekor', storage.get<number | null>('best', null) ?? '—');
  }, [score, setHud, storage]);

  /* ------------------------------ Kontrol ------------------------------- */

  const begin = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    hideOverlay();
  }, [hideOverlay]);

  const handleDirection = useCallback(
    (direction: Direction) => {
      begin();
      turn(game.current, direction);
    },
    [begin],
  );

  useKeyboard(
    (code) => {
      const direction = KEY_TO_DIRECTION[code];
      if (direction) handleDirection(direction);
      else if (code === 'Space') begin();
    },
    { preventDefaultFor: ARROW_KEYS },
  );

  const wrapRef = useRef<HTMLDivElement>(null);
  useSwipe(wrapRef, handleDirection);

  useEffect(() => {
    showOverlay({
      title: 'Snake',
      message: 'Tekan tombol arah, geser layar, atau klik Mulai.',
      tone: 'info',
      actions: [{ label: 'Mulai', primary: true, onClick: begin }],
    });
  }, [showOverlay, begin]);

  /* ------------------------------- Langkah ------------------------------ */

  const finish = useCallback(
    (menang: boolean) => {
      startedRef.current = false;
      const final = scoreOf(game.current);
      const { best, isNewRecord } = storage.submitScore(final);

      if (menang) sfx.win();
      else sfx.lose();

      showOverlay({
        title: menang ? 'Papan penuh!' : 'Tamat',
        message: menang
          ? 'Ularmu memenuhi seluruh papan. Ini permainan sempurna.'
          : isNewRecord
            ? `Rekor baru: ${final} apel!`
            : `Skor ${final}. Rekormu ${best}.`,
        tone: menang ? 'win' : 'lose',
        actions: [{ label: 'Main lagi', primary: true, onClick: restart }],
      });
    },
    [restart, sfx, showOverlay, storage],
  );

  const advance = useCallback(() => {
    const result = step(game.current);

    if (result === 'grew') {
      const next = scoreOf(game.current);
      setScore(next);
      sfx.pick();
      timer.current.setIntervalMs(Math.max(MIN_MS, START_MS - next * 3.5));
      return;
    }

    if (result === 'dead') finish(false);
    else if (result === 'full') finish(true);
  }, [finish, sfx]);

  /* ----------------------------- Penggambaran --------------------------- */

  const render = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    const state = game.current;
    const width = COLS * CELL;
    const height = ROWS * CELL;

    ctx.fillStyle = readCssVar('--surface-2', '#f3f4f7');
    ctx.fillRect(0, 0, width, height);

    // Kisi tipis sebagai latar
    ctx.strokeStyle = readCssVar('--line-strong', '#d2d6df');
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < COLS; x++) {
      ctx.moveTo(x * CELL + 0.5, 0);
      ctx.lineTo(x * CELL + 0.5, height);
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.moveTo(0, y * CELL + 0.5);
      ctx.lineTo(width, y * CELL + 0.5);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Makanan, berdenyut halus
    state.pulse += 0.08;
    const food = readCssVar('--game-red', '#e05656');
    const size = CELL * 0.62 * (1 + Math.sin(state.pulse) * 0.08);
    ctx.fillStyle = food;
    ctx.shadowColor = food;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(
      state.food.x * CELL + (CELL - size) / 2,
      state.food.y * CELL + (CELL - size) / 2,
      size,
      size,
      size / 2,
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Ular: kepala paling pekat, badan meredup ke arah ekor
    const green = readCssVar('--game-green', '#37b26c');
    const pad = 2;
    state.snake.forEach((part, index) => {
      ctx.globalAlpha = index === 0 ? 1 : Math.max(0.42, 1 - index / (state.snake.length + 6));
      ctx.fillStyle = green;
      ctx.beginPath();
      ctx.roundRect(
        part.x * CELL + pad,
        part.y * CELL + pad,
        CELL - pad * 2,
        CELL - pad * 2,
        index === 0 ? 7 : 5,
      );
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Mata, mengikuti arah gerak
    const head = state.snake[0];
    const look = VECTOR[state.lastDir];
    ctx.fillStyle = readCssVar('--surface-2', '#f3f4f7');
    const cx = head.x * CELL + CELL / 2;
    const cy = head.y * CELL + CELL / 2;
    const offset = CELL * 0.17;
    const eyes: Array<[number, number]> =
      look.x !== 0
        ? [
            [cx + look.x * offset, cy - offset],
            [cx + look.x * offset, cy + offset],
          ]
        : [
            [cx - offset, cy + look.y * offset],
            [cx + offset, cy + look.y * offset],
          ];

    for (const [ex, ey] of eyes) {
      ctx.beginPath();
      ctx.arc(ex, ey, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [ctxRef]);

  useGameLoop({
    update: (dt) => {
      if (!startedRef.current || !game.current.alive) return;
      if (timer.current.ready(dt)) advance();
    },
    render,
  });

  return (
    <>
      <div ref={wrapRef} className="touch-none">
        <canvas
          ref={canvasRef}
          className="h-auto max-w-full rounded-xl border border-line bg-surface-2"
          style={{ width: COLS * CELL, maxWidth: '100%' }}
          aria-label={`Papan Snake, skor ${score}`}
        />
      </div>

      <Dpad onPress={handleDirection} />

      <HelpBar>
        <span>
          <Key>↑</Key> <Key>↓</Key> <Key>←</Key> <Key>→</Key> atau <Key>WASD</Key> untuk bergerak
        </span>
        <span>
          <Key>P</Key> jeda · <Key>R</Key> ulang
        </span>
        <span>Di HP: geser layar atau pakai tombol arah</span>
      </HelpBar>
    </>
  );
}
