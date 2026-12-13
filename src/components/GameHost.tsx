'use client';

import { lazy, Suspense, useEffect, type ComponentType, type CSSProperties, type LazyExoticComponent } from 'react';
import { useShell } from './Shell';
import { Overlay } from './Overlay';
import { Notice } from './ui';
import { findGame, games } from '@/games/registry';

const components: Record<string, LazyExoticComponent<ComponentType>> = {};
for (const game of games) {
  if (game.load) components[game.id] = lazy(game.load);
}

export function GameHost({ id }: { id: string }) {
  const { game, setGame, restartKey } = useShell();
  const entry = findGame(id)!;
  const Game = components[id];
  const loading = <p className="text-faint">Memuat…</p>;

  useEffect(() => {
    setGame(entry);
    return () => setGame(null);
  }, [entry, setGame]);

  return (
    <div className="page">
      <div
        className="relative grid min-h-[min(70vh,640px)] place-items-center gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6"
        style={{ '--accent': `var(--game-${entry.accent})` } as CSSProperties}
      >
        {!Game ? (
          <Notice
            title={`${entry.title} belum tersedia`}
            message="Game ini masih dalam daftar rencana. Pilih game lain dulu, ya."
            link="Lihat game lain"
          />
        ) : game?.id !== id ? (
          loading
        ) : (
          <Suspense fallback={loading}>
            <Game key={restartKey} />
          </Suspense>
        )}
        <Overlay />
      </div>
    </div>
  );
}
