'use client';

import { useShell, type OverlayState } from './Shell';
import { cx } from '@/lib/utils';

const TONES = {
  win: { label: 'Berhasil', color: 'text-game-green' },
  lose: { label: 'Selesai', color: 'text-game-red' },
  info: { label: 'Siap', color: 'text-accent' },
};

export function Overlay() {
  const { overlay, paused, pausable, togglePause } = useShell();

  const pauseScreen: OverlayState = {
    title: 'Dijeda',
    message: 'Tekan P atau tombol lanjut untuk meneruskan.',
    actions: [{ label: 'Lanjutkan', primary: true, onClick: togglePause }],
  };

  const state = overlay ?? (paused && pausable ? pauseScreen : null);
  if (!state) return null;

  const tone = TONES[state.tone ?? 'info'];

  return (
    <div
      className="absolute inset-0 z-10 grid animate-fade place-items-center rounded-[inherit] bg-bg/70 p-4 backdrop-blur-sm"
      aria-live="polite"
    >
      <div className="w-full max-w-[420px] animate-pop rounded-2xl border border-line-strong bg-surface-2 px-6 py-8 text-center shadow-2xl">
        <p className={cx('text-xs font-bold uppercase tracking-widest', tone.color)}>{tone.label}</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{state.title}</h2>
        {state.message && <p className="mt-3 text-dim">{state.message}</p>}

        {state.actions && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {state.actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                autoFocus={action.primary}
                className={cx(
                  'rounded-full px-6 py-3 text-sm font-semibold transition active:scale-[0.97]',
                  action.primary
                    ? 'bg-accent text-accent-text hover:opacity-90'
                    : 'border border-line bg-surface-2 hover:border-line-strong hover:bg-surface-3',
                )}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
