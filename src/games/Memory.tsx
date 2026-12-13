'use client';

import { useEffect, useState } from 'react';
import { HelpBar, Key, Segmented } from '@/components/ui';
import { useGame } from '@/hooks/useGame';
import { cx, formatTime, shuffle } from '@/lib/utils';

const SYMBOLS = ['🍎', '🍋', '🍇', '🍉', '🍓', '🥝', '🍒', '🥑', '🌵', '🌻', '🍄', '🌙', '⭐', '⚡', '🔥', '❄️', '🐙', '🦊', '🐸', '🦋'];

const LEVELS = [
  { value: 'easy', label: 'Mudah', cols: 4, pairs: 6 },
  { value: 'medium', label: 'Sedang', cols: 4, pairs: 8 },
  { value: 'hard', label: 'Sulit', cols: 5, pairs: 10 },
];

const buildDeck = (pairs: number) => shuffle(shuffle(SYMBOLS).slice(0, pairs).flatMap((symbol) => [symbol, symbol]));

export default function Memory() {
  const { storage, setHud, showOverlay, restart, sfx } = useGame();
  const [level] = useState(() => LEVELS.find((item) => item.value === storage.get('level', 'medium')) ?? LEVELS[1]);
  const [deck] = useState(() => buildDeck(level.pairs));
  const [matched, setMatched] = useState<number[]>([]);
  const [opened, setOpened] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);

  const started = moves > 0 || opened.length > 0;
  const won = matched.length === deck.length;
  const bestKey = `best-${level.value}`;

  useEffect(() => {
    if (!started || won) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [started, won]);

  useEffect(() => {
    setHud('Langkah', moves);
    setHud('Waktu', formatTime(seconds));
    setHud('Rekor', storage.best(bestKey) ?? '—');
  }, [moves, seconds, bestKey, setHud, storage]);

  useEffect(() => {
    if (!won) return;
    sfx.win();
    const { best, isNewRecord } = storage.submitScore(moves, { key: bestKey, lowerIsBetter: true });
    const time = formatTime(seconds);

    const timer = setTimeout(() => {
      showOverlay({
        title: 'Semua pasangan ketemu!',
        message: isNewRecord
          ? `Rekor baru: ${moves} langkah dalam ${time}.`
          : `${moves} langkah dalam ${time}. Rekormu ${best} langkah.`,
        tone: 'win',
        actions: [{ label: 'Main lagi', primary: true, onClick: restart }],
      });
    }, 380);

    return () => clearTimeout(timer);
  }, [won, moves, seconds, bestKey, restart, showOverlay, sfx, storage]);

  const flip = (index: number) => {
    if (opened.length === 2 || opened.includes(index) || matched.includes(index)) return;
    sfx.pick();

    const next = [...opened, index];
    setOpened(next);
    if (next.length < 2) return;

    setMoves(moves + 1);
    const [a, b] = next;

    if (deck[a] === deck[b]) {
      sfx.good();
      setMatched([...matched, a, b]);
      setOpened([]);
    } else {
      sfx.bad();
      setTimeout(() => setOpened([]), 760);
    }
  };

  const changeLevel = (next: string) => {
    storage.set('level', next);
    restart();
  };

  return (
    <>
      <Segmented options={LEVELS} value={level.value} onChange={changeLevel} />

      <div
        className="grid w-full max-w-[440px] gap-2"
        style={{ gridTemplateColumns: `repeat(${level.cols}, 1fr)` }}
        role="grid"
        aria-label="Papan kartu"
      >
        {deck.map((symbol, index) => {
          const done = matched.includes(index);
          const face = done || opened.includes(index);

          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              aria-label={face ? `Kartu ${index + 1}: ${symbol}` : `Kartu ${index + 1}`}
              onClick={() => flip(index)}
              className={cx(
                'grid aspect-[3/4] place-items-center rounded-xl border text-[clamp(1.4rem,7vw,2rem)] transition',
                done && 'border-line bg-surface-2 opacity-50',
                face && !done && 'border-accent/50 bg-accent/15',
                !face && 'border-line bg-surface-2 text-faint hover:border-line-strong hover:bg-surface-3',
              )}
            >
              {face ? symbol : '?'}
            </button>
          );
        })}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">
        {matched.length / 2} dari {level.pairs} pasangan ditemukan.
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
