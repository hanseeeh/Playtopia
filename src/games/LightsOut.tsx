'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { HelpBar, Key } from '@/components/game/HelpBar';
import { cx } from '@/lib/utils';
import { SIZES, isSolved, press, scramble, type Board } from './logic/lightsOut';

export default function LightsOut() {
  const { storage, setHud, showOverlay, hideOverlay, sfx } = useGame();

  const [size, setSize] = useState<number>(() => storage.get<number>('size', 5));
  const [board, setBoard] = useState<Board>(() => {
    const config = SIZES.find((item) => item.size === storage.get<number>('size', 5)) ?? SIZES[1];
    return scramble(config.size, config.scramble);
  });
  const [moves, setMoves] = useState(0);

  const solved = isSolved(board);
  const bestKey = `best-${size}`;

  const newBoard = useCallback(
    (nextSize: number) => {
      const config = SIZES.find((item) => item.size === nextSize) ?? SIZES[1];
      setBoard(scramble(config.size, config.scramble));
      setMoves(0);
      hideOverlay();
    },
    [hideOverlay],
  );

  /* --------------------------------- HUD -------------------------------- */

  useEffect(() => {
    setHud('Langkah', moves);
    setHud('Nyala', board.filter(Boolean).length);

    const best = storage.get<number | null>(bestKey, null);
    if (best !== null) setHud('Rekor', best);
    else setHud('Rekor', '—');
  }, [moves, board, bestKey, setHud, storage]);

  /* ------------------------------ Permainan ----------------------------- */

  const announced = useRef(false);

  useEffect(() => {
    if (!solved || announced.current || moves === 0) return;
    announced.current = true;
    sfx.win();

    const previous = storage.get<number | null>(bestKey, null);
    const isNewRecord = previous === null || moves < previous;
    if (isNewRecord) storage.set(bestKey, moves);

    const timer = window.setTimeout(() => {
      showOverlay({
        title: 'Semua lampu mati!',
        message: isNewRecord
          ? `Rekor baru: ${moves} langkah untuk papan ${size}×${size}.`
          : `Selesai dalam ${moves} langkah. Rekormu ${previous}.`,
        tone: 'win',
        actions: [
          {
            label: 'Papan baru',
            primary: true,
            onClick: () => {
              announced.current = false;
              newBoard(size);
            },
          },
        ],
      });
    }, 320);

    return () => window.clearTimeout(timer);
  }, [solved, moves, size, bestKey, newBoard, showOverlay, sfx, storage]);

  const click = (row: number, col: number) => {
    if (solved) return;
    sfx.move();
    setBoard((current) => press(current, size, row, col));
    setMoves((current) => current + 1);
  };

  const changeSize = (nextSize: number) => {
    setSize(nextSize);
    storage.set('size', nextSize);
    announced.current = false;
    newBoard(nextSize);
  };

  const litCount = board.filter(Boolean).length;

  /* ------------------------------ Tampilan ------------------------------ */

  return (
    <>
      <div className="flex gap-0.5 rounded-full border border-line bg-surface-2 p-[3px]" role="group">
        {SIZES.map((item) => (
          <button
            key={item.size}
            type="button"
            aria-pressed={size === item.size}
            onClick={() => changeSize(item.size)}
            className={cx(
              'rounded-full px-4 py-2 text-sm font-semibold transition',
              size === item.size ? 'bg-accent text-accent-text' : 'text-dim hover:text-text',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        className="grid aspect-square w-full max-w-[380px] gap-2"
        style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
        role="group"
        aria-label="Papan lampu"
      >
        {board.map((lit, index) => {
          const row = Math.floor(index / size);
          const col = index % size;

          return (
            <button
              key={index}
              type="button"
              aria-pressed={lit}
              aria-label={`Lampu baris ${row + 1} kolom ${col + 1}`}
              disabled={solved}
              onClick={() => click(row, col)}
              className={cx(
                'rounded-lg border transition enabled:hover:scale-[1.04] enabled:active:scale-95',
                lit
                  ? 'border-accent bg-accent shadow-[0_0_18px_-2px_var(--accent)]'
                  : 'border-line bg-surface-3 enabled:hover:border-line-strong',
              )}
            />
          );
        })}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">
        {solved ? 'Semua lampu mati. Selesai!' : `Masih ada ${litCount} lampu menyala.`}
      </p>

      <HelpBar>
        <span>Klik lampu untuk membalik dirinya dan 4 tetangganya</span>
        <span>
          <Key>R</Key> acak ulang
        </span>
      </HelpBar>
    </>
  );
}
