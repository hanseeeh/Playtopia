'use client';

import { useCallback, useEffect, useRef } from 'react';

/**
 * Canvas yang tajam di layar HiDPI.
 *
 * Ukuran yang diberikan adalah ukuran LOGIS — koordinat yang dipakai saat
 * menggambar. Jumlah piksel sebenarnya dikalikan devicePixelRatio, lalu
 * konteksnya diskalakan, sehingga kode gambar tidak perlu tahu-menahu
 * soal kepadatan layar.
 */
export function useCanvas(width: number, height: number) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }, [width, height]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    ctxRef.current = canvas.getContext('2d');
    resize();

    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [resize]);

  return { canvasRef, ctxRef };
}
