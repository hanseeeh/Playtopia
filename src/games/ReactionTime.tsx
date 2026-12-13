'use client';

import { useEffect, useRef, useState } from 'react';
import { HelpBar, Key } from '@/components/ui';
import { useGame } from '@/hooks/useGame';
import { cx } from '@/lib/utils';
import { ROUNDS, average, bestOf, grade, randomDelay, type Phase } from './logic/reaction';

export default function ReactionTime() {
  const { storage, setHud, showOverlay, restart, sfx } = useGame();
  const [phase, setPhase] = useState<Phase>('idle');
  const [times, setTimes] = useState<number[]>([]);
  const greenAt = useRef(0);
  const timer = useRef(0);

  const last = times.at(-1) ?? null;
  const fastest = bestOf(times);
  const mean = average(times);

  useEffect(() => {
    setHud('Percobaan', `${times.length}/${ROUNDS}`);
    setHud('Terakhir', last === null ? '—' : `${last} ms`);
    setHud('Rekor', storage.best() ?? '—');
  }, [times.length, last, setHud, storage]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const finish = (all: number[]) => {
    const top = Math.min(...all);
    const { label, note } = grade(top);
    const { best, isNewRecord } = storage.submitScore(top, { lowerIsBetter: true });
    if (isNewRecord) sfx.win();
    else sfx.good();

    showOverlay({
      title: `${label} — ${top} ms`,
      message: `${note} Rata-rata ${average(all)} ms. ${isNewRecord ? 'Ini rekor baru!' : `Rekormu ${best} ms.`}`,
      tone: 'win',
      actions: [{ label: 'Coba lagi', primary: true, onClick: restart }],
    });
  };

  const press = () => {
    if (phase === 'waiting') {
      clearTimeout(timer.current);
      setPhase('foul');
      sfx.bad();
      return;
    }

    if (phase === 'ready') {
      const all = [...times, Math.round(performance.now() - greenAt.current)];
      setTimes(all);
      setPhase('result');
      sfx.place();
      if (all.length === ROUNDS) finish(all);
      return;
    }

    setPhase('waiting');
    timer.current = window.setTimeout(() => {
      greenAt.current = performance.now();
      setPhase('ready');
      sfx.pick();
    }, randomDelay());
  };

  const screens: Record<Phase, { title: string; note: string; style: string }> = {
    idle: {
      title: 'Klik untuk mulai',
      note: `Tunggu sampai kotaknya hijau, lalu klik secepat mungkin. ${ROUNDS} percobaan.`,
      style: 'bg-surface-2 border-line text-text',
    },
    waiting: {
      title: 'Tunggu…',
      note: 'Jangan diklik dulu. Warnanya akan berubah sendiri.',
      style: 'bg-game-red/15 border-game-red/40 text-game-red',
    },
    ready: {
      title: 'KLIK!',
      note: 'Sekarang!',
      style: 'bg-game-green border-game-green text-white',
    },
    result: {
      title: `${last} ms`,
      note: `${grade(last ?? 0).label} · klik untuk percobaan ke-${times.length + 1}`,
      style: 'bg-accent/15 border-accent/40 text-text',
    },
    foul: {
      title: 'Kecepetan!',
      note: 'Kamu klik sebelum hijau. Percobaan ini tidak dihitung — klik untuk mengulang.',
      style: 'bg-game-amber/15 border-game-amber/40 text-game-amber',
    },
  };

  const screen = screens[phase];

  return (
    <>
      <button
        type="button"
        onClick={press}
        aria-live="polite"
        aria-label={`${screen.title}. ${screen.note}`}
        className={cx(
          'grid aspect-[4/3] w-full max-w-[460px] cursor-pointer select-none place-items-center rounded-2xl border-2 p-6 text-center transition-colors duration-75',
          screen.style,
        )}
      >
        <span>
          <span className="block text-[clamp(1.6rem,8vw,2.75rem)] font-extrabold leading-tight tracking-tight">
            {screen.title}
          </span>
          <span className="mt-3 block max-w-[32ch] text-sm opacity-80">{screen.note}</span>
        </span>
      </button>

      <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Hasil percobaan">
        {Array.from({ length: ROUNDS }, (_, i) => (
          <span
            key={i}
            className={cx(
              'min-w-[4.5rem] rounded-lg border px-3 py-1.5 text-center font-mono text-sm tabular-nums',
              times[i] === undefined && 'border-dashed border-line text-faint',
              times[i] !== undefined && times[i] === fastest && 'border-accent bg-accent/15 font-bold text-text',
              times[i] !== undefined && times[i] !== fastest && 'border-line bg-surface-2 text-dim',
            )}
          >
            {times[i] ?? '—'}
          </span>
        ))}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">
        {mean === null ? 'Belum ada percobaan yang tercatat.' : `Rata-rata ${mean} ms · tercepat ${fastest} ms`}
      </p>

      <HelpBar>
        <span>Klik kotaknya begitu berubah hijau</span>
        <span>
          <Key>R</Key> mulai ulang
        </span>
      </HelpBar>
    </>
  );
}
