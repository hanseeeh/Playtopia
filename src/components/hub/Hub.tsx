'use client';

import { useEffect, useMemo, useState } from 'react';
import { games, DIFFICULTY, DIFFICULTY_LEVELS } from '@/games/registry';
import { createStorage } from '@/lib/storage';
import { cx } from '@/lib/utils';
import { GameCard } from './GameCard';
import type { GameEntry } from '@/types/game';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'ready', label: 'Bisa dimainkan' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'puzzle', label: 'Puzzle' },
  { id: 'papan', label: 'Papan' },
  { id: 'kartu', label: 'Kartu' },
  { id: 'kata', label: 'Kata' },
] as const;

type FilterId = (typeof FILTERS)[number]['id'];

function matches(game: GameEntry, query: string, filter: FilterId): boolean {
  if (filter === 'ready' && game.status !== 'ready') return false;
  if (filter !== 'all' && filter !== 'ready' && !game.tags.includes(filter)) return false;
  if (!query) return true;

  const haystack = `${game.title} ${game.tagline} ${game.tags.join(' ')}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

export function Hub() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterId>('all');
  const [bests, setBests] = useState<Record<string, number | null>>({});

  /*
   * Rekor dibaca setelah render pertama, bukan saat render.
   * localStorage tidak ada saat halaman dibuat di tahap build, jadi
   * membacanya saat render akan membuat HTML hasil build berbeda dengan
   * hasil render di browser — React menyebutnya ketidakcocokan hidrasi.
   */
  useEffect(() => {
    const next: Record<string, number | null> = {};
    for (const game of games) {
      if (game.status === 'ready') next[game.id] = createStorage(game.id).best();
    }
    // Rekor tersimpan di localStorage, yang hanya ada di browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBests(next);
  }, []);

  const visible = useMemo(
    () => games.filter((game) => matches(game, query.trim(), filter)),
    [query, filter],
  );

  const readyCount = games.filter((game) => game.status === 'ready').length;

  return (
    <>
      <section className="py-8">
        <h2 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          Main game klasik, langsung di browser
        </h2>
        <p className="mt-2 max-w-[56ch] text-dim">
          {readyCount} dari {games.length} game sudah bisa dimainkan. Tanpa install, tanpa akun,
          dan skormu disimpan di perangkatmu sendiri.
        </p>
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="min-w-[180px] flex-1 basis-60">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={'Cari game… (coba "puzzle" atau "snake")'}
            aria-label="Cari game"
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 outline-none transition placeholder:text-faint focus:border-accent"
          />
        </div>

        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={cx(
              'rounded-xl border px-4 py-2 text-sm font-medium transition',
              filter === item.id
                ? 'border-accent bg-accent text-accent-text'
                : 'border-line bg-surface text-dim hover:border-line-strong hover:text-text',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="px-4 py-12 text-center text-faint">
          Tidak ada game yang cocok dengan pencarianmu.
        </p>
      ) : (
        DIFFICULTY_LEVELS.map((level) => {
          const group = visible.filter((game) => game.difficulty === level);
          if (group.length === 0) return null;

          return (
            <section key={level}>
              <div className="mb-4 mt-8 flex items-baseline gap-3">
                <h3 className="text-lg font-semibold tracking-tight">{DIFFICULTY[level].label}</h3>
                <span className="text-sm text-faint">
                  {group.length} game · {DIFFICULTY[level].note}
                </span>
              </div>

              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,212px),1fr))] gap-4">
                {group.map((game) => (
                  <GameCard key={game.id} game={game} best={bests[game.id] ?? null} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </>
  );
}
