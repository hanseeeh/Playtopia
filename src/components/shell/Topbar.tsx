'use client';

import Link from 'next/link';
import { useShell } from './ShellContext';
import { sfx } from '@/lib/sound';
import { cx } from '@/lib/utils';

const iconButton =
  'grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface-2 text-sm ' +
  'transition hover:border-line-strong hover:bg-surface-3 active:scale-95';

export function Topbar() {
  const { meta, hud, muted, toggleMuted, theme, toggleTheme, pausable, paused, togglePause, restart } =
    useShell();

  const inGame = meta !== null;

  return (
    <header className="sticky top-0 z-20 flex h-[62px] items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        {inGame && (
          <Link
            href="/"
            className={iconButton}
            title="Kembali ke menu (Esc)"
            onClick={() => sfx.click()}
          >
            <span aria-hidden>&larr;</span>
            <span className="sr-only">Kembali ke menu</span>
          </Link>
        )}

        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span aria-hidden className="h-6 w-6 rounded-[7px] bg-accent" />
          <span className="hidden sm:inline">Playtopia</span>
        </Link>

        {inGame && (
          <h1 className="ml-1 hidden truncate border-l border-line pl-3 font-semibold text-dim md:block">
            {meta.title}
          </h1>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]" aria-label="Status permainan">
        {hud.map((chip) => (
          <div
            key={chip.label}
            className="flex items-baseline gap-2 whitespace-nowrap rounded-full border border-line bg-surface-2 px-3 py-1"
          >
            <span className="hidden text-xs uppercase tracking-wider text-faint sm:inline">
              {chip.label}
            </span>
            <span className="font-mono text-sm font-bold tabular-nums">{chip.value}</span>
          </div>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2">
        {inGame && (
          <button type="button" className={iconButton} title="Mulai ulang (R)" onClick={restart}>
            <span aria-hidden>&#8635;</span>
            <span className="sr-only">Mulai ulang</span>
          </button>
        )}

        {inGame && pausable && (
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
          title={muted ? 'Suara mati' : 'Suara nyala'}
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
