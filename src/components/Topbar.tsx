'use client';

import Link from 'next/link';
import { useShell } from './Shell';
import { sfx } from '@/lib/sound';
import { cx } from '@/lib/utils';

const iconButton =
  'grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface-2 text-sm transition hover:border-line-strong hover:bg-surface-3 active:scale-95';

export function Topbar() {
  const { game, hud, muted, toggleMuted, theme, toggleTheme, pausable, paused, togglePause, restart } = useShell();

  return (
    <header className="sticky top-0 z-20 flex h-[62px] items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        {game && (
          <Link href="/" className={iconButton} title="Kembali ke menu" onClick={sfx.click}>
            <span aria-hidden>&larr;</span>
            <span className="sr-only">Kembali ke menu</span>
          </Link>
        )}

        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span aria-hidden className="h-6 w-6 rounded-[7px] bg-accent" />
          <span className="hidden sm:inline">Playtopia</span>
        </Link>

        {game && (
          <h1 className="ml-1 hidden truncate border-l border-line pl-3 font-semibold text-dim md:block">{game.title}</h1>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]" aria-label="Status permainan">
        {Object.entries(hud).map(([label, value]) => (
          <div
            key={label}
            className="flex items-baseline gap-2 whitespace-nowrap rounded-full border border-line bg-surface-2 px-3 py-1"
          >
            <span className="hidden text-xs uppercase tracking-wider text-faint sm:inline">{label}</span>
            <span className="font-mono text-sm font-bold tabular-nums">{value}</span>
          </div>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2">
        {game && (
          <button type="button" className={iconButton} title="Mulai ulang (R)" onClick={restart}>
            <span aria-hidden>&#8635;</span>
            <span className="sr-only">Mulai ulang</span>
          </button>
        )}

        {game && pausable && (
          <button
            type="button"
            className={cx(iconButton, paused && 'border-accent text-accent')}
            title={paused ? 'Lanjutkan (P)' : 'Jeda (P)'}
            aria-pressed={paused}
            onClick={togglePause}
          >
            <span aria-hidden>{paused ? '▶' : '❙❙'}</span>
            <span className="sr-only">Jeda</span>
          </button>
        )}

        <button
          type="button"
          className={cx(iconButton, muted && 'text-faint')}
          title={muted ? 'Suara mati (M)' : 'Suara nyala (M)'}
          aria-pressed={!muted}
          onClick={toggleMuted}
        >
          <span aria-hidden>&#9834;</span>
          <span className="sr-only">Nyala atau matikan suara</span>
        </button>

        <button
          type="button"
          className={iconButton}
          title="Tema terang atau gelap"
          aria-pressed={theme === 'dark'}
          onClick={toggleTheme}
        >
          <span aria-hidden>&#9680;</span>
          <span className="sr-only">Ganti tema</span>
        </button>
      </div>
    </header>
  );
}
