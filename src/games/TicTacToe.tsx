'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { HelpBar, Key } from '@/components/game/HelpBar';
import { cx } from '@/lib/utils';
import {
  AI,
  HUMAN,
  emptyBoard,
  emptyCells,
  minimax,
  winner,
  winningLine,
  type Board,
  type Mark,
  type Outcome,
} from './logic/tictactoe';

type Mode = 'hard' | 'easy' | 'duo';

interface Stats {
  win: number;
  draw: number;
  loss: number;
}

const MODES: ReadonlyArray<[Mode, string]> = [
  ['hard', 'Sulit'],
  ['easy', 'Santai'],
  ['duo', '2 Pemain'],
];

export default function TicTacToe() {
  const { storage, setHud, showOverlay, hideOverlay, sfx } = useGame();

  const [mode, setMode] = useState<Mode>(() => storage.get<Mode>('mode', 'hard'));
  const [stats, setStats] = useState<Stats>(() => storage.get<Stats>('stats', { win: 0, draw: 0, loss: 0 }));
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [turn, setTurn] = useState<Mark>(HUMAN);

  const outcome: Outcome = winner(board);
  const line = winningLine(board);
  const settled = outcome !== null;

  /* --------------------------------- HUD -------------------------------- */

  useEffect(() => {
    setHud('Menang', stats.win);
    setHud('Seri', stats.draw);
    setHud('Kalah', stats.loss);
  }, [stats, setHud]);

  /* ------------------------------ Permainan ----------------------------- */

  const reset = useCallback(() => {
    setBoard(emptyBoard());
    setTurn(HUMAN);
    hideOverlay();
  }, [hideOverlay]);

  const play = (index: number) => {
    if (settled || board[index]) return;
    if (mode !== 'duo' && turn !== HUMAN) return;

    sfx.pick();
    setBoard((current) => {
      const next = current.slice();
      next[index] = turn;
      return next;
    });
    setTurn((current) => (current === 'X' ? 'O' : 'X'));
  };

  // Giliran AI. Jeda singkat supaya langkahnya terasa, bukan muncul
  // bersamaan dengan langkah pemain.
  useEffect(() => {
    if (mode === 'duo' || turn !== AI || settled) return;

    const timer = window.setTimeout(() => {
      setBoard((current) => {
        const options = emptyCells(current);
        if (options.length === 0) return current;

        // Mode santai sesekali asal pilih, supaya pemain punya peluang menang.
        const careless = mode === 'easy' && Math.random() < 0.35;
        const choice = careless
          ? options[Math.floor(Math.random() * options.length)]
          : minimax(current.slice(), AI).move;

        const next = current.slice();
        next[choice] = AI;
        return next;
      });
      sfx.place();
      setTurn(HUMAN);
    }, 260);

    return () => window.clearTimeout(timer);
  }, [turn, mode, settled, sfx]);

  // Satu permainan selesai: catat statistik dan tampilkan hasilnya.
  const announced = useRef<Outcome>(null);

  useEffect(() => {
    if (!outcome || announced.current === outcome) return;
    announced.current = outcome;

    const nextStats = { ...stats };
    if (mode === 'duo') {
      sfx.good();
    } else if (outcome === 'draw') {
      nextStats.draw++;
      sfx.click();
    } else if (outcome === HUMAN) {
      nextStats.win++;
      sfx.win();
    } else {
      nextStats.loss++;
      sfx.lose();
    }

    setStats(nextStats);
    storage.set('stats', nextStats);

    const timer = window.setTimeout(() => {
      showOverlay({
        title:
          outcome === 'draw'
            ? 'Seri'
            : mode === 'duo'
              ? `Pemain ${outcome} menang`
              : outcome === HUMAN
                ? 'Kamu menang!'
                : 'AI menang',
        message:
          mode === 'hard' && outcome !== HUMAN
            ? 'Mode Sulit memakai minimax penuh — hasil terbaik yang mungkin adalah seri.'
            : undefined,
        tone: outcome === 'draw' ? 'info' : outcome === HUMAN || mode === 'duo' ? 'win' : 'lose',
        actions: [
          {
            label: 'Main lagi',
            primary: true,
            onClick: () => {
              announced.current = null;
              reset();
            },
          },
        ],
      });
    }, 420);

    return () => window.clearTimeout(timer);
    // `stats` sengaja tidak masuk daftar: efek ini hanya boleh jalan saat
    // hasil permainan berubah, bukan tiap kali statistiknya diperbarui.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome, mode, reset, showOverlay, sfx, storage]);

  const changeMode = (next: Mode) => {
    setMode(next);
    storage.set('mode', next);
    announced.current = null;
    reset();
  };

  const status = settled
    ? outcome === 'draw'
      ? 'Seri.'
      : mode === 'duo'
        ? `Pemain ${outcome} menang.`
        : outcome === HUMAN
          ? 'Kamu menang!'
          : 'AI menang.'
    : mode === 'duo'
      ? `Giliran pemain ${turn}.`
      : turn === HUMAN
        ? 'Giliranmu.'
        : 'AI berpikir…';

  /* ------------------------------ Tampilan ------------------------------ */

  return (
    <>
      <div className="flex gap-0.5 rounded-full border border-line bg-surface-2 p-[3px]" role="group">
        {MODES.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => changeMode(id)}
            className={cx(
              'rounded-full px-4 py-2 text-sm font-semibold transition',
              mode === id ? 'bg-accent text-accent-text' : 'text-dim hover:text-text',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="grid aspect-square w-full max-w-[340px] grid-cols-3 gap-2"
        role="grid"
        aria-label="Papan Tic Tac Toe"
      >
        {board.map((mark, index) => (
          <button
            key={index}
            type="button"
            role="gridcell"
            aria-label={`Kotak ${index + 1}${mark ? `: ${mark}` : ''}`}
            disabled={Boolean(mark) || settled}
            onClick={() => play(index)}
            className={cx(
              'grid place-items-center rounded-xl border text-[clamp(2rem,12vw,3.25rem)] font-bold leading-none transition',
              line?.includes(index)
                ? 'border-accent bg-accent/20'
                : 'border-line bg-surface-2 enabled:hover:border-line-strong enabled:hover:bg-surface-3',
              mark === 'X' && 'text-game-cyan',
              mark === 'O' && 'text-game-pink',
              !mark && 'text-dim',
            )}
          >
            {mark}
          </button>
        ))}
      </div>

      <p className="min-h-[1.5em] text-sm text-dim">{status}</p>

      <HelpBar>
        <span>Klik kotak untuk menaruh tanda</span>
        <span>
          <Key>R</Key> mulai ulang
        </span>
      </HelpBar>
    </>
  );
}
