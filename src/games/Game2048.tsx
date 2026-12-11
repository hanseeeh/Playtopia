'use client';

import { useEffect, useRef, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { useKeyboard, ARROW_KEYS, KEY_TO_DIRECTION, type Direction } from '@/hooks/useKeyboard';
import { useSwipe } from '@/hooks/useSwipe';
import { Dpad } from '@/components/game/Dpad';
import { HelpBar, Key } from '@/components/game/HelpBar';
import { hasMoves, move, newBoard, spawn, WIN_TILE, type Board } from './logic/n2048';

/** Warna khas 2048. Sengaja dipertahankan karena sudah jadi identitas gamenya. */
const TILE_STYLE: Record<number, { background: string; color: string }> = {
  2: { background: '#eee4da', color: '#141922' },
  4: { background: '#ede0c8', color: '#141922' },
  8: { background: '#f2b179', color: '#141922' },
  16: { background: '#f59563', color: '#141922' },
  32: { background: '#f67c5f', color: '#141922' },
  64: { background: '#f65e3b', color: '#ffffff' },
  128: { background: '#edcf72', color: '#141922' },
  256: { background: '#edcc61', color: '#141922' },
  512: { background: '#edc850', color: '#141922' },
  1024: { background: '#edc53f', color: '#141922' },
  2048: { background: '#edc22e', color: '#141922' },
};

const MAX_STYLE = { background: '#3c3a32', color: '#f9f6f2' };

export default function Game2048() {
  const { storage, setHud, showOverlay, hideOverlay, sfx } = useGame();

  const [board, setBoard] = useState<Board>(newBoard);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const reachedWin = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHud('Skor', score);
    const best = storage.get<number | null>('best', null);
    setHud('Rekor', best ?? '—');
  }, [score, setHud, storage]);

  const slide = (direction: Direction) => {
    if (over) return;

    const result = move(board, direction);
    if (!result.moved) return;

    if (result.gained > 0) sfx.place();
    else sfx.move();

    const next = spawn(result.board);
    const nextScore = score + result.gained;

    setBoard(next);
    setScore(nextScore);

    if (!reachedWin.current && next.includes(WIN_TILE)) {
      reachedWin.current = true;
      sfx.win();
      showOverlay({
        title: 'Kamu mencapai 2048!',
        message: 'Papan masih bisa dilanjutkan kalau mau mengejar angka lebih tinggi.',
        tone: 'win',
        actions: [{ label: 'Lanjutkan', primary: true, onClick: hideOverlay }],
      });
      return;
    }

    if (!hasMoves(next)) {
      setOver(true);
      sfx.lose();

      const { best, isNewRecord } = storage.submitScore(nextScore);
      setHud('Rekor', best ?? nextScore);

      showOverlay({
        title: 'Tidak ada langkah lagi',
        message: isNewRecord
          ? `Rekor baru: ${nextScore} poin!`
          : `Skor ${nextScore}. Rekormu ${best}. Petak tertinggi: ${Math.max(...next)}.`,
        tone: 'lose',
        actions: [],
      });
    }
  };

  useKeyboard((code) => {
    const direction = KEY_TO_DIRECTION[code];
    if (direction) slide(direction);
  }, { preventDefaultFor: ARROW_KEYS });

  useSwipe(gridRef, slide);

  const highest = Math.max(0, ...board);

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
                style={TILE_STYLE[value] ?? MAX_STYLE}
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
