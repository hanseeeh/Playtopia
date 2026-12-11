'use client';

import Link from 'next/link';
import type { GameEntry } from '@/types/game';
import { thumbTint } from '@/lib/accent';
import { sfx } from '@/lib/sound';
import { cx } from '@/lib/utils';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Kartu bergaya "visual dulu": blok thumbnail besar, lalu keterangan ringkas.
 * Warna khas game hanya muncul sebagai tint di thumbnail.
 */
export function GameCard({ game, best }: { game: GameEntry; best: number | null }) {
  const ready = game.status === 'ready';

  const thumb = (
    <span
      aria-hidden
      className={cx(
        'grid aspect-[16/10] place-items-center text-5xl leading-none transition',
        !ready && 'opacity-50 grayscale-[0.85]',
      )}
      style={{ background: thumbTint(game.accent) }}
    >
      {game.icon}
    </span>
  );

  const body = (
    <span className={cx('flex flex-col gap-1 px-4 pb-4 pt-3', !ready && 'opacity-55')}>
      <span className="font-semibold tracking-tight">{game.title}</span>
      <span className="line-clamp-2 text-sm leading-snug text-dim">{game.tagline}</span>
      <span className="mt-2 flex items-center gap-2 text-xs text-faint">
        <span>{capitalize(game.tags[0])}</span>
        {best !== null && (
          <span className="ml-auto font-mono tabular-nums text-accent">Rekor {best}</span>
        )}
      </span>
    </span>
  );

  const shell =
    'relative flex flex-col overflow-hidden rounded-card border border-line bg-surface text-left transition';

  if (!ready) {
    return (
      <div className={cx(shell, 'cursor-not-allowed')} aria-label={`${game.title}. Belum tersedia.`}>
        <span className="absolute right-3 top-3 rounded-lg bg-surface px-2 py-[3px] text-xs font-semibold text-dim">
          Segera
        </span>
        {thumb}
        {body}
      </div>
    );
  }

  return (
    <Link
      href={`/games/${game.id}`}
      onClick={() => sfx.click()}
      aria-label={`${game.title}. ${game.tagline}`}
      className={cx(shell, 'hover:-translate-y-[3px] hover:border-line-strong hover:shadow-lg')}
    >
      {thumb}
      {body}
    </Link>
  );
}
