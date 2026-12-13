'use client';

import { useEffect, useRef } from 'react';
import { useShell } from '@/components/Shell';

export function useLoop(frame: (dt: number) => void) {
  const { paused, setPausable } = useShell();
  const frameRef = useRef(frame);
  const pausedRef = useRef(paused);

  useEffect(() => {
    frameRef.current = frame;
    pausedRef.current = paused;
  });

  useEffect(() => {
    setPausable(true);
    let last = performance.now();
    let id = requestAnimationFrame(tick);

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      frameRef.current(pausedRef.current ? 0 : dt);
      id = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(id);
      setPausable(false);
    };
  }, [setPausable]);
}
