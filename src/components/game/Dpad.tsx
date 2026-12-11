'use client';

import { useEffect, useState } from 'react';
import type { Direction } from '@/hooks/useKeyboard';

/** Arah, lambang, label untuk pembaca layar, dan posisinya di grid. */
const BUTTONS: ReadonlyArray<[Direction, string, string, string]> = [
  ['up', '▲', 'Atas', '[grid-area:up]'],
  ['left', '◀', 'Kiri', '[grid-area:left]'],
  ['down', '▼', 'Bawah', '[grid-area:down]'],
  ['right', '▶', 'Kanan', '[grid-area:right]'],
];

/**
 * D-pad virtual untuk layar sentuh.
 *
 * Pengecekan perangkat dilakukan di dalam useEffect, bukan saat render.
 * Kalau dicek saat render, hasil di server dan di browser bisa berbeda
 * dan React akan melaporkan ketidakcocokan hidrasi.
 */
export function Dpad({ onPress }: { onPress: (direction: Direction) => void }) {
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    // Jenis perangkat hanya diketahui di browser; membacanya saat render
    // membuat hasil server dan browser berbeda (ketidakcocokan hidrasi).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTouch(window.matchMedia('(hover: none)').matches || 'ontouchstart' in window);
  }, []);

  if (!touch) return null;

  return (
    <div
      className="mt-2 grid gap-2 [grid-template-areas:'._up_.''left_down_right']"
      role="group"
      aria-label="Tombol arah"
    >
      {BUTTONS.map(([direction, glyph, label, area]) => (
        <button
          key={direction}
          type="button"
          aria-label={label}
          className={`${area} h-14 w-14 touch-manipulation select-none rounded-xl border border-line bg-surface-2 text-dim active:bg-accent active:text-accent-text`}
          onPointerDown={(event) => {
            event.preventDefault();
            onPress(direction);
          }}
        >
          {glyph}
        </button>
      ))}
    </div>
  );
}
