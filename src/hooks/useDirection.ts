'use client';

import { useEffect, useRef, type RefObject } from 'react';

export type Direction = 'up' | 'down' | 'left' | 'right';

const KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};

const SWIPE_DISTANCE = 28;

export function useDirection(target: RefObject<HTMLElement | null>, onDirection: (direction: Direction) => void) {
  const handler = useRef(onDirection);

  useEffect(() => {
    handler.current = onDirection;
  });

  useEffect(() => {
    const element = target.current;
    let start: { x: number; y: number } | null = null;

    const onKey = (event: KeyboardEvent) => {
      const direction = KEYS[event.code];
      if (!direction) return;
      event.preventDefault();
      handler.current(direction);
    };

    const onDown = (event: PointerEvent) => {
      start = { x: event.clientX, y: event.clientY };
    };

    const onUp = (event: PointerEvent) => {
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_DISTANCE) return;
      if (Math.abs(dx) > Math.abs(dy)) handler.current(dx > 0 ? 'right' : 'left');
      else handler.current(dy > 0 ? 'down' : 'up');
    };

    window.addEventListener('keydown', onKey);
    element?.addEventListener('pointerdown', onDown);
    element?.addEventListener('pointerup', onUp);

    return () => {
      window.removeEventListener('keydown', onKey);
      element?.removeEventListener('pointerdown', onDown);
      element?.removeEventListener('pointerup', onUp);
    };
  }, [target]);
}
