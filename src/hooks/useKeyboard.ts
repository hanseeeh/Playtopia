'use client';

import { useEffect, useRef } from 'react';

/**
 * Memasang penangan keydown global selama komponen hidup.
 *
 * Penangannya disimpan di ref, jadi listener tidak perlu dipasang ulang
 * tiap render — inilah yang di versi vanilla harus diurus manual lewat
 * daftar cleanup.
 */
export function useKeyboard(
  handler: (code: string, event: KeyboardEvent) => void,
  { preventDefaultFor = [] as readonly string[] } = {},
): void {
  // Diperbarui lewat efek, bukan saat render: menulis ke ref saat render
  // adalah efek samping yang dilarang React.
  const ref = useRef(handler);
  const swallow = useRef(preventDefaultFor);

  useEffect(() => {
    ref.current = handler;
    swallow.current = preventDefaultFor;
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (swallow.current.includes(event.code)) event.preventDefault();
      ref.current(event.code, event);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

/** Tombol arah yang scroll bawaannya perlu diblokir selama bermain. */
export const ARROW_KEYS = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
] as const;

export type Direction = 'up' | 'down' | 'left' | 'right';

/** Pemetaan tombol panah dan WASD ke arah. */
export const KEY_TO_DIRECTION: Readonly<Record<string, Direction>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};
