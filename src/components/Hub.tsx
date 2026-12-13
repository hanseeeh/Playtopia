'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { DIFFICULTIES, games, type Game } from '@/games/registry';
import { sfx } from '@/lib/sound';
import { createStorage } from '@/lib/storage';
import { cx, subscribeNothing } from '@/lib/utils';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'ready', label: 'Bisa dimainkan' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'puzzle', label: 'Puzzle' },
  { id: 'papan', label: 'Papan' },
  { id: 'kartu', label: 'Kartu' },
  { id: 'kata', label: 'Kata' },
];

function matches(game: Game, query: string, filter: string) {
  if (filter === 'ready' && !game.load) return false;
  if (filter !== 'all' && filter !== 'ready' && !game.tags.includes(filter)) return false;
  return `${game.title} ${game.tagline} ${game.tags.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase());
}

export function Hub() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const visible = games.filter((game) => matches(game, query, filter));
  const readyCount = games.filter((game) => game.load).length;

  return (
    <>
      <section className="py-8">
        <h2 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Main game klasik, langsung di browser</h2>
        <p className="mt-2 max-w-[56ch] text-dim">
          {readyCount} dari {games.length} game sudah bisa dimainkan. Tanpa install, tanpa akun, dan skormu disimpan di
          perangkatmu sendiri.
        </p>
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder='Cari game… (coba "puzzle" atau "snake")'
          aria-label="Cari game"
          className="min-w-[180px] flex-1 basis-60 rounded-xl border border-line bg-surface px-4 py-3 outline-none transition placeholder:text-faint focus:border-accent"
        />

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

      {visible.length === 0 && (
        <p className="px-4 py-12 text-center text-faint">Tidak ada game yang cocok dengan pencarianmu.</p>
      )}

      {DIFFICULTIES.map((difficulty, index) => {
        const group = visible.filter((game) => game.difficulty === index + 1);
        if (group.length === 0) return null;

        return (
          <section key={difficulty.label}>
            <div className="mb-4 mt-8 flex items-baseline gap-3">
              <h3 className="text-lg font-semibold tracking-tight">{difficulty.label}</h3>
              <span className="text-sm text-faint">
                {group.length} game · {difficulty.note}
              </span>
            </div>

            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,212px),1fr))] gap-4">
              {group.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

function GameCard({ game }: { game: Game }) {
  const best = useSyncExternalStore(subscribeNothing, () => createStorage(game.id).best(), () => null);
  const ready = Boolean(game.load);

  const content = (
    <>
      <span
        aria-hidden
        className={cx('grid aspect-[16/10] place-items-center text-5xl leading-none', !ready && 'opacity-50 grayscale-[0.85]')}
        style={{ background: `color-mix(in oklab, var(--game-${game.accent}) 32%, var(--surface))` }}
      >
        {game.icon}
      </span>

      <span className={cx('flex flex-col gap-1 px-4 pb-4 pt-3', !ready && 'opacity-55')}>
        <span className="font-semibold tracking-tight">{game.title}</span>
        <span className="line-clamp-2 text-sm leading-snug text-dim">{game.tagline}</span>
        <span className="mt-2 flex items-center gap-2 text-xs capitalize text-faint">
          {game.tags[0]}
          {best !== null && <span className="ml-auto font-mono normal-case tabular-nums text-accent">Rekor {best}</span>}
        </span>
      </span>
    </>
  );

  const card = 'relative flex flex-col overflow-hidden rounded-card border border-line bg-surface text-left transition';

  if (!ready) {
    return (
      <div className={cx(card, 'cursor-not-allowed')} aria-label={`${game.title}. Belum tersedia.`}>
        <span className="absolute right-3 top-3 rounded-lg bg-surface px-2 py-[3px] text-xs font-semibold text-dim">
          Segera
        </span>
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/games/${game.id}`}
      onClick={sfx.click}
      aria-label={`${game.title}. ${game.tagline}`}
      className={cx(card, 'hover:-translate-y-[3px] hover:border-line-strong hover:shadow-lg')}
    >
      {content}
    </Link>
  );
}
