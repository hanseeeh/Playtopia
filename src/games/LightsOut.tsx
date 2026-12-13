'use client';

import { useEffect, useState } from 'react';
import { HelpBar, Key, Segmented } from '@/components/ui';
import { useGame } from '@/hooks/useGame';
import { cx } from '@/lib/utils';
import { SIZES, isSolved, press, scramble } from './logic/lightsOut';

const OPTIONS = SIZES.map(({ size, label }) => ({ value: size, label }));

export default function LightsOut() {
  const { storage, setHud, showOverlay, restart, sfx } = useGame();
  const [config] = useState(() => SIZES.find((item) => item.size === storage.get('size', 5)) ?? SIZES[1]);
  const [board, setBoard] = useState(() => scramble(config.size, config.scramble));
  const [moves, setMoves] = useState(0);

  const { size } = config;
  const solved = isSolved(board);
  const lit = board.filter(Boolean).length;
  const bestKey = `best-${size}`;

  useEffect(() => {
    setHud('Langkah', moves);
    setHud('Nyala', lit);
    setHud('Rekor', storage.best(bestKey) ?? '—');
  }, [moves, lit, bestKey, setHud, storage]);

  useEffect(() => {
    if (!solved) return;
    sfx.win();
    const { best, isNewRecord } = storage.submitScore(moves, { key: bestKey, lowerIsBetter: true });

    const timer = setTimeout(() => {
      showOverlay({
        title: 'Semua lampu mati!',
        message: isNewRecord
          ? `Rekor baru: ${moves} langkah untuk papan ${size}×${size}.`
          : `Selesai dalam ${moves} langkah. Rekormu ${best}.`,
        tone: 'win',
        actions: [{ label: 'Papan baru', primary: true, onClick: restart }],
      });
    }, 320);

    return () => clearTimeout(timer);
  }, [solved, moves, size, bestKey, restart, showOverlay, sfx, storage]);

  const click = (index: number) => {
    sfx.move();
    setBoard(press(board, size, Math.floor(index / size), index % size));
    setMoves(moves + 1);
  };

  const changeSize = (next: number) => {
    storage.set('size', next);
    restart();
  };

  return (
    <>
      <Segmented options={OPTIONS} value={size} onChange={changeSize} />

      <div
        className="grid aspect-square w-full max-w-[380px] gap-2"
        style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
        role="group"
        aria-label="Papan lampu"
      >
        {board.map((on, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={on}
            aria-label={`Lampu baris ${Math.floor(index / size) + 1} kolom ${(index % size) + 1}`}
            disabled={solved}
            onClick={() => click(index)}
            className={cx(
              'rounded-lg border transition enabled:hover:scale-[1.04] enabled:active:scale-95',
              on
                ? 'border-accent bg-accent shadow-[0_0_18px_-2px_var(--accent)]'
                : 'border-line bg-surface-3 enabled:hover:border-line-strong',
            )}
          />
        ))}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">
        {solved ? 'Semua lampu mati. Selesai!' : `Masih ada ${lit} lampu menyala.`}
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
