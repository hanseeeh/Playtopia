'use client';

import type { ReactNode } from 'react';
import type { AccentToken } from '@/types/game';
import { accentVar } from '@/lib/accent';
import { Overlay } from './Overlay';

/**
 * Panggung permainan.
 *
 * Warna khas game dipasang di sini sebagai --accent, sehingga hanya
 * berlaku untuk isi panggung. Topbar dan hub di luar elemen ini tetap
 * memakai satu warna aksen milik situs.
 */
export function GameStage({ accent, children }: { accent: AccentToken; children: ReactNode }) {
  return (
    <div
      className="relative grid min-h-[min(70vh,640px)] place-items-center gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6"
      style={{ '--accent': accentVar(accent) } as React.CSSProperties}
    >
      {children}
      <Overlay />
    </div>
  );
}
