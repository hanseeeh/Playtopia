'use client';

import { useEffect, useRef } from 'react';
import { Loop } from '@/lib/loop';
import { usePausable } from './useGame';
import { useShell } from '@/components/shell/ShellContext';

export interface GameLoopHandlers {
  update?: (dt: number) => void;
  render?: (alpha: number) => void;
  fps?: number;
}

/**
 * Menjalankan game loop selama komponen hidup, dan mengikuti status jeda
 * dari shell.
 *
 * Penangan disimpan di ref supaya loop tidak dibuat ulang setiap render —
 * membuat ulang Loop tiap render akan menghasilkan beberapa loop berjalan
 * bersamaan, dan game jadi berlari berkali-kali lipat lebih cepat.
 */
export function useGameLoop({ update, render, fps = 60 }: GameLoopHandlers): void {
  usePausable();
  const { paused } = useShell();

  const updateRef = useRef(update);
  const renderRef = useRef(render);

  // Efek ini dideklarasikan sebelum efek yang menjalankan loop, jadi saat
  // mount urutannya benar: ref terisi dulu, baru loop mulai.
  useEffect(() => {
    updateRef.current = update;
    renderRef.current = render;
  });

  const loopRef = useRef<Loop | null>(null);

  useEffect(() => {
    const loop = new Loop({
      update: (dt) => updateRef.current?.(dt),
      render: (alpha) => renderRef.current?.(alpha),
      fps,
    });
    loopRef.current = loop;
    loop.start();

    return () => {
      loop.stop();
      loopRef.current = null;
    };
  }, [fps]);

  useEffect(() => {
    loopRef.current?.setPaused(paused);
  }, [paused]);
}
