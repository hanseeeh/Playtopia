'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Dpad, HelpBar, Key } from '@/components/ui';
import { useDirection, type Direction } from '@/hooks/useDirection';
import { useGame } from '@/hooks/useGame';
import { useLoop } from '@/hooks/useLoop';
import { COLS, ROWS, VECTOR, createState, scoreOf, step, turn, type SnakeState } from './logic/snake';

const CELL = 22;
const WIDTH = COLS * CELL;
const HEIGHT = ROWS * CELL;
const START_MS = 150;
const MIN_MS = 70;

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function draw(ctx: CanvasRenderingContext2D, state: SnakeState, pulse: number) {
  const background = cssVar('--surface-2');
  const green = cssVar('--game-green');
  const red = cssVar('--game-red');

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = cssVar('--line-strong');
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  for (let i = 1; i < COLS; i++) {
    ctx.moveTo(i * CELL + 0.5, 0);
    ctx.lineTo(i * CELL + 0.5, HEIGHT);
    ctx.moveTo(0, i * CELL + 0.5);
    ctx.lineTo(WIDTH, i * CELL + 0.5);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  const size = CELL * 0.62 * (1 + Math.sin(pulse) * 0.08);
  ctx.fillStyle = red;
  ctx.shadowColor = red;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.roundRect(state.food.x * CELL + (CELL - size) / 2, state.food.y * CELL + (CELL - size) / 2, size, size, size / 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = green;
  state.snake.forEach((part, index) => {
    ctx.globalAlpha = index === 0 ? 1 : Math.max(0.42, 1 - index / (state.snake.length + 6));
    ctx.beginPath();
    ctx.roundRect(part.x * CELL + 2, part.y * CELL + 2, CELL - 4, CELL - 4, index === 0 ? 7 : 5);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  const head = state.snake[0];
  const look = VECTOR[state.dir];
  const x = head.x * CELL + CELL / 2;
  const y = head.y * CELL + CELL / 2;
  const offset = CELL * 0.17;
  const eyes =
    look.x !== 0
      ? [
          [x + look.x * offset, y - offset],
          [x + look.x * offset, y + offset],
        ]
      : [
          [x - offset, y + look.y * offset],
          [x + offset, y + look.y * offset],
        ];

  ctx.fillStyle = background;
  for (const [ex, ey] of eyes) {
    ctx.beginPath();
    ctx.arc(ex, ey, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function Snake() {
  const { storage, setHud, showOverlay, hideOverlay, restart, sfx } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const game = useRef(createState());
  const started = useRef(false);
  const elapsed = useRef(0);
  const pulse = useRef(0);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setHud('Skor', score);
    setHud('Rekor', storage.best() ?? '—');
  }, [score, setHud, storage]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = WIDTH * ratio;
    canvas.height = HEIGHT * ratio;
    canvas.getContext('2d')!.setTransform(ratio, 0, 0, ratio, 0, 0);
  }, []);

  const begin = useCallback(() => {
    started.current = true;
    hideOverlay();
  }, [hideOverlay]);

  useEffect(() => {
    showOverlay({
      title: 'Snake',
      message: 'Tekan tombol arah, geser layar, atau klik Mulai.',
      tone: 'info',
      actions: [{ label: 'Mulai', primary: true, onClick: begin }],
    });
  }, [showOverlay, begin]);

  const onDirection = (direction: Direction) => {
    if (!game.current.alive) return;
    begin();
    turn(game.current, direction);
  };

  useDirection(wrapRef, onDirection);

  const finish = (full: boolean) => {
    const final = scoreOf(game.current);
    const { best, isNewRecord } = storage.submitScore(final);
    if (full) sfx.win();
    else sfx.lose();

    showOverlay({
      title: full ? 'Papan penuh!' : 'Tamat',
      message: full
        ? 'Ularmu memenuhi seluruh papan. Ini permainan sempurna.'
        : isNewRecord
          ? `Rekor baru: ${final} apel!`
          : `Skor ${final}. Rekormu ${best}.`,
      tone: full ? 'win' : 'lose',
      actions: [{ label: 'Main lagi', primary: true, onClick: restart }],
    });
  };

  useLoop((dt) => {
    const state = game.current;
    pulse.current += dt * 5;

    if (started.current && state.alive) {
      elapsed.current += dt * 1000;
      const interval = Math.max(MIN_MS, START_MS - scoreOf(state) * 3.5);

      if (elapsed.current >= interval) {
        elapsed.current -= interval;
        const result = step(state);
        if (result === 'grew') {
          setScore(scoreOf(state));
          sfx.pick();
        }
        if (result === 'dead' || result === 'full') finish(result === 'full');
      }
    }

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) draw(ctx, state, pulse.current);
  });

  return (
    <>
      <div ref={wrapRef} className="touch-none">
        <canvas
          ref={canvasRef}
          className="h-auto max-w-full rounded-xl border border-line bg-surface-2"
          style={{ width: WIDTH }}
          aria-label={`Papan Snake, skor ${score}`}
        />
      </div>

      <Dpad onPress={onDirection} />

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
