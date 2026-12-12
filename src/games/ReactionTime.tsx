'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { HelpBar, Key } from '@/components/game/HelpBar';
import { cx } from '@/lib/utils';
import {
  ROUNDS,
  average,
  bestOf,
  grade,
  randomDelay,
  type Phase,
} from './logic/reaction';

export default function ReactionTime() {
  const { storage, setHud, showOverlay, hideOverlay, sfx } = useGame();

  const [phase, setPhase] = useState<Phase>('idle');
  const [last, setLast] = useState<number | null>(null);
  const [times, setTimes] = useState<number[]>([]);

  // Kapan warnanya berubah hijau. Disimpan di ref, bukan state, karena
  // nilainya dibaca sekali saat diklik dan tidak perlu memicu render.
  const greenAt = useRef(0);
  const timer = useRef(0);

  const sesiBest = bestOf(times);
  const rata = average(times);

  /* --------------------------------- HUD -------------------------------- */

  useEffect(() => {
    setHud('Percobaan', `${times.length}/${ROUNDS}`);
    setHud('Terakhir', last === null ? '—' : `${last} ms`);
    setHud('Rekor', storage.get<number | null>('best', null) ?? '—');
  }, [times.length, last, setHud, storage]);

  // Timer harus dimatikan kalau pemain meninggalkan halaman di tengah
  // hitungan mundur, supaya tidak ada setState pada komponen yang sudah mati.
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /* ------------------------------ Permainan ----------------------------- */

  const mulaiRonde = useCallback(() => {
    setPhase('waiting');
    window.clearTimeout(timer.current);

    timer.current = window.setTimeout(() => {
      greenAt.current = performance.now();
      setPhase('ready');
      sfx.pick();
    }, randomDelay());
  }, [sfx]);

  const selesaiSesi = useCallback(
    (semua: number[]) => {
      const terbaik = bestOf(semua) as number;
      const rataSesi = average(semua) as number;
      const nilai = grade(terbaik);
      const { best, isNewRecord } = storage.submitScore(terbaik, { lowerIsBetter: true });

      if (isNewRecord) sfx.win();
      else sfx.good();

      showOverlay({
        title: `${nilai.label} — ${terbaik} ms`,
        message: isNewRecord
          ? `${nilai.note} Rata-rata ${rataSesi} ms. Ini rekor baru!`
          : `${nilai.note} Rata-rata ${rataSesi} ms. Rekormu ${best} ms.`,
        tone: 'win',
        actions: [
          {
            label: 'Coba lagi',
            primary: true,
            onClick: () => {
              setTimes([]);
              setLast(null);
              setPhase('idle');
              hideOverlay();
            },
          },
        ],
      });
    },
    [hideOverlay, sfx, showOverlay, storage],
  );

  const tekan = useCallback(() => {
    if (phase === 'idle' || phase === 'result' || phase === 'foul') {
      mulaiRonde();
      return;
    }

    // Diklik sebelum hijau: batalkan ronde ini, jangan dicatat.
    if (phase === 'waiting') {
      window.clearTimeout(timer.current);
      setPhase('foul');
      sfx.bad();
      return;
    }

    // phase === 'ready' — inilah pengukurannya.
    const ms = Math.round(performance.now() - greenAt.current);
    const semua = [...times, ms];

    setLast(ms);
    setTimes(semua);
    setPhase('result');
    sfx.place();

    if (semua.length >= ROUNDS) selesaiSesi(semua);
  }, [phase, times, mulaiRonde, selesaiSesi, sfx]);

  /* ------------------------------ Tampilan ------------------------------ */

  const tampilan: Record<Phase, { judul: string; catatan: string; kelas: string }> = {
    idle: {
      judul: 'Klik untuk mulai',
      catatan: `Tunggu sampai kotaknya hijau, lalu klik secepat mungkin. ${ROUNDS} percobaan.`,
      kelas: 'bg-surface-2 border-line text-text',
    },
    waiting: {
      judul: 'Tunggu…',
      catatan: 'Jangan diklik dulu. Warnanya akan berubah sendiri.',
      kelas: 'bg-game-red/15 border-game-red/40 text-game-red',
    },
    ready: {
      judul: 'KLIK!',
      catatan: 'Sekarang!',
      kelas: 'bg-game-green border-game-green text-white',
    },
    result: {
      judul: last === null ? '' : `${last} ms`,
      catatan:
        times.length >= ROUNDS
          ? 'Sesi selesai.'
          : `${grade(last ?? 0).label} · klik untuk percobaan ke-${times.length + 1}`,
      kelas: 'bg-accent/15 border-accent/40 text-text',
    },
    foul: {
      judul: 'Kecepetan!',
      catatan: 'Kamu klik sebelum hijau. Percobaan ini tidak dihitung — klik untuk mengulang.',
      kelas: 'bg-game-amber/15 border-game-amber/40 text-game-amber',
    },
  };

  const kini = tampilan[phase];

  return (
    <>
      <button
        type="button"
        onClick={tekan}
        aria-live="polite"
        aria-label={`${kini.judul}. ${kini.catatan}`}
        className={cx(
          'grid aspect-[4/3] w-full max-w-[460px] cursor-pointer select-none place-items-center rounded-2xl border-2 p-6 text-center transition-colors duration-75',
          kini.kelas,
        )}
      >
        <span>
          <span className="block text-[clamp(1.6rem,8vw,2.75rem)] font-extrabold leading-tight tracking-tight">
            {kini.judul}
          </span>
          <span className="mt-3 block max-w-[32ch] text-sm opacity-80">{kini.catatan}</span>
        </span>
      </button>

      <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Hasil percobaan">
        {Array.from({ length: ROUNDS }, (_, i) => {
          const ms = times[i];
          return (
            <span
              key={i}
              className={cx(
                'min-w-[4.5rem] rounded-lg border px-3 py-1.5 text-center font-mono text-sm tabular-nums',
                ms === undefined
                  ? 'border-line border-dashed text-faint'
                  : ms === sesiBest
                    ? 'border-accent bg-accent/15 font-bold text-text'
                    : 'border-line bg-surface-2 text-dim',
              )}
            >
              {ms === undefined ? '—' : ms}
            </span>
          );
        })}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">
        {rata === null
          ? 'Belum ada percobaan yang tercatat.'
          : `Rata-rata ${rata} ms · tercepat ${sesiBest} ms`}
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
