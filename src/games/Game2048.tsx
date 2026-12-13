'use client';

import { useEffect, useRef, useState } from 'react';
import { Dpad, HelpBar, Key } from '@/components/ui';
import { useDirection, type Direction } from '@/hooks/useDirection';
import { useGame } from '@/hooks/useGame';
import { WIN_TILE, hasMoves, move, newBoard, spawn } from './logic/n2048';

const TILE_COLORS: Record<number, string> = {
  2: '#eee4da',
  4: '#ede0c8',
  8: '#f2b179',
  16: '#f59563',
  32: '#f67c5f',
  64: '#f65e3b',
  128: '#edcf72',
  256: '#edcc61',
  512: '#edc850',
  1024: '#edc53f',
  2048: '#edc22e',
};

const tileStyle = (value: number) => ({
  background: TILE_COLORS[value] ?? '#3c3a32',
  color: value === 64 || value > 2048 ? '#f9f6f2' : '#141922',
});

export default function Game2048() {
  const { storage, setHud, showOverlay, hideOverlay, restart, sfx } = useGame();
  const [board, setBoard] = useState(newBoard);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const reachedWin = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const highest = Math.max(...board);

  useEffect(() => {
    setHud('Skor', score);
    setHud('Rekor', storage.best() ?? '—');
  }, [score, over, setHud, storage]);

  const slide = (direction: Direction) => {
    if (over) return;

    const result = move(board, direction);
    if (!result.moved) return;

    const next = spawn(result.board);
    const nextScore = score + result.gained;
    setBoard(next);
    setScore(nextScore);
    if (result.gained > 0) sfx.place();
    else sfx.move();

    if (!reachedWin.current && next.includes(WIN_TILE)) {
      reachedWin.current = true;
      sfx.win();
      showOverlay({
        title: 'Kamu mencapai 2048!',
        message: 'Papan masih bisa dilanjutkan kalau mau mengejar angka lebih tinggi.',
        tone: 'win',
        actions: [{ label: 'Lanjutkan', primary: true, onClick: hideOverlay }],
      });
    } else if (!hasMoves(next)) {
      setOver(true);
      sfx.lose();
      const { best, isNewRecord } = storage.submitScore(nextScore);
      showOverlay({
        title: 'Tidak ada langkah lagi',
        message: isNewRecord
          ? `Rekor baru: ${nextScore} poin!`
          : `Skor ${nextScore}. Rekormu ${best}. Petak tertinggi: ${Math.max(...next)}.`,
        tone: 'lose',
        actions: [{ label: 'Main lagi', primary: true, onClick: restart }],
      });
    }
  };

  useDirection(gridRef, slide);

  return (
    <>
      <div
        ref={gridRef}
        className="grid aspect-square w-full max-w-[400px] touch-none grid-cols-4 gap-2 rounded-xl bg-surface-3 p-2"
        role="grid"
        aria-label="Papan 2048"
      >
        {board.map((value, index) => (
          <div key={index} role="gridcell" className="grid place-items-center rounded-lg bg-surface/55">
            {value > 0 && (
              <div
                className="grid h-full w-full animate-pop place-items-center rounded-lg font-mono text-[clamp(0.9rem,5vw,1.75rem)] font-bold tabular-nums"
                style={tileStyle(value)}
              >
                {value}
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">
        {over ? `Selesai. Petak tertinggi ${highest}.` : `Petak tertinggi saat ini: ${highest}.`}
      </p>

      <Dpad onPress={slide} />

      <HelpBar>
        <span>
          <Key>↑</Key> <Key>↓</Key> <Key>←</Key> <Key>→</Key> atau <Key>WASD</Key> untuk menggeser
        </span>
        <span>
          <Key>R</Key> mulai ulang
        </span>
        <span>Di HP: geser layar</span>
      </HelpBar>
    </>
  );
}
