'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { HelpBar, Key } from '@/components/game/HelpBar';
import { cx, formatTime, shuffle } from '@/lib/utils';

const SYMBOLS = [
  '🍎', '🍋', '🍇', '🍉', '🍓', '🥝', '🍒', '🥑',
  '🌵', '🌻', '🍄', '🌙', '⭐', '⚡', '🔥', '❄️',
  '🐙', '🦊', '🐸', '🦋',
] as const;

interface Level {
  id: string;
  label: string;
  cols: number;
  pairs: number;
}

const LEVELS: readonly Level[] = [
  { id: 'easy', label: 'Mudah', cols: 4, pairs: 6 },
  { id: 'medium', label: 'Sedang', cols: 4, pairs: 8 },
  { id: 'hard', label: 'Sulit', cols: 5, pairs: 10 },
];

const buildDeck = (pairs: number): string[] =>
  shuffle(shuffle(SYMBOLS).slice(0, pairs).flatMap((symbol) => [symbol, symbol]));

export default function Memory() {
  const { storage, setHud, showOverlay, hideOverlay, sfx } = useGame();

  const [levelId, setLevelId] = useState<string>(() => storage.get<string>('level', 'medium'));
  const level = LEVELS.find((item) => item.id === levelId) ?? LEVELS[1];

  const [deck, setDeck] = useState<string[]>(() => buildDeck(level.pairs));
  const [done, setDone] = useState<Set<number>>(() => new Set());
  const [opened, setOpened] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  const matchedPairs = done.size / 2;
  const won = deck.length > 0 && done.size === deck.length;
  const bestKey = `best-${levelId}`;

  /* ------------------------------- Waktu -------------------------------- */

  useEffect(() => {
    if (!running || won) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running, won]);

  /* --------------------------------- HUD -------------------------------- */

  useEffect(() => {
    setHud('Langkah', moves);
    setHud('Waktu', formatTime(seconds));

    const best = storage.get<number | null>(bestKey, null);
    setHud('Rekor', best ?? '—');
  }, [moves, seconds, bestKey, setHud, storage]);

  /* ---------------------------- Membuka kartu --------------------------- */

  const flip = (index: number) => {
    if (locked || done.has(index) || opened.includes(index)) return;
    if (!running) setRunning(true);

    sfx.pick();
    const next = [...opened, index];
    setOpened(next);

    if (next.length < 2) return;

    setMoves((value) => value + 1);
    const [a, b] = next;

    if (deck[a] === deck[b]) {
      sfx.good();
      setDone((current) => new Set(current).add(a).add(b));
      setOpened([]);
      return;
    }

    // Tidak cocok: papan dikunci sebentar supaya kartu ketiga tidak bisa
    // dibuka sebelum pasangan yang salah tertutup kembali.
    setLocked(true);
    sfx.bad();
    window.setTimeout(() => {
      setOpened([]);
      setLocked(false);
    }, 760);
  };

  /* ------------------------------- Menang ------------------------------- */

  const announced = useRef(false);

  const restartBoard = useCallback(
    (nextLevel: Level) => {
      announced.current = false;
      setDeck(buildDeck(nextLevel.pairs));
      setDone(new Set());
      setOpened([]);
      setMoves(0);
      setLocked(false);
      setSeconds(0);
      setRunning(false);
      hideOverlay();
    },
    [hideOverlay],
  );

  useEffect(() => {
    if (!won || announced.current) return;
    announced.current = true;
    setRunning(false);
    sfx.win();

    const previous = storage.get<number | null>(bestKey, null);
    const isNewRecord = previous === null || moves < previous;
    if (isNewRecord) storage.set(bestKey, moves);

    const timer = window.setTimeout(() => {
      showOverlay({
        title: 'Semua pasangan ketemu!',
        message: isNewRecord
          ? `Rekor baru: ${moves} langkah dalam ${formatTime(seconds)}.`
          : `${moves} langkah dalam ${formatTime(seconds)}. Rekormu ${previous} langkah.`,
        tone: 'win',
        actions: [{ label: 'Main lagi', primary: true, onClick: () => restartBoard(level) }],
      });
    }, 380);

    return () => window.clearTimeout(timer);
  }, [won, moves, seconds, bestKey, level, restartBoard, showOverlay, sfx, storage]);

  const changeLevel = (next: Level) => {
    setLevelId(next.id);
    storage.set('level', next.id);
    restartBoard(next);
  };

  /* ------------------------------ Tampilan ------------------------------ */

  return (
    <>
      <div className="flex gap-0.5 rounded-full border border-line bg-surface-2 p-[3px]" role="group">
        {LEVELS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={levelId === item.id}
            onClick={() => changeLevel(item)}
            className={cx(
              'rounded-full px-4 py-2 text-sm font-semibold transition',
              levelId === item.id ? 'bg-accent text-accent-text' : 'text-dim hover:text-text',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        className="grid w-full max-w-[440px] gap-2"
        style={{ gridTemplateColumns: `repeat(${level.cols}, 1fr)` }}
        role="grid"
        aria-label="Papan kartu"
      >
        {deck.map((symbol, index) => {
          const face = done.has(index) || opened.includes(index);

          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              aria-label={face ? `Kartu ${index + 1}: ${symbol}` : `Kartu ${index + 1}`}
              onClick={() => flip(index)}
              className={cx(
                'grid aspect-[3/4] place-items-center rounded-xl border text-[clamp(1.4rem,7vw,2rem)] transition',
                face
                  ? done.has(index)
                    ? 'border-line bg-surface-2 opacity-50'
                    : 'border-accent/50 bg-accent/15'
                  : 'border-line bg-surface-2 text-faint hover:border-line-strong hover:bg-surface-3',
              )}
            >
              {face ? symbol : '?'}
            </button>
          );
        })}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">
        {matchedPairs} dari {level.pairs} pasangan ditemukan.
      </p>

      <HelpBar>
        <span>Buka dua kartu dan temukan pasangannya</span>
        <span>
          <Key>R</Key> acak ulang
        </span>
      </HelpBar>
    </>
  );
}
