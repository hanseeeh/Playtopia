'use client';

import { useEffect, useRef, type RefObject } from 'react';
import type { Direction } from './useKeyboard';

/**
 * Deteksi geseran jari pada sebuah elemen, supaya game grid langsung bisa
 * dimainkan di HP tanpa kode tambahan di tiap game.
 */
export function useSwipe(
  target: RefObject<HTMLElement | null>,
  onSwipe: (direction: Direction) => void,
  { threshold = 28 } = {},
): void {
  // Penangan disimpan di ref dan diperbarui lewat efek, bukan saat render.
  // Menulis ke ref saat render adalah efek samping yang dilarang React.
  const handler = useRef(onSwipe);
  useEffect(() => {
    handler.current = onSwipe;
  });

  useEffect(() => {
    const element = target.current;
    if (!element) return;

    let startX = 0;
    let startY = 0;
    let active = false;

    const start = (event: PointerEvent) => {
      startX = event.clientX;
      startY = event.clientY;
      active = true;
    };

    const end = (event: PointerEvent) => {
      if (!active) return;
      active = false;

      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return;

      const direction: Direction =
        Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';

      handler.current(direction);
    };

    element.addEventListener('pointerdown', start);
    element.addEventListener('pointerup', end);
    element.addEventListener('pointercancel', () => {
      active = false;
    });

    return () => {
      element.removeEventListener('pointerdown', start);
      element.removeEventListener('pointerup', end);
    };
  }, [target, threshold]);
}
