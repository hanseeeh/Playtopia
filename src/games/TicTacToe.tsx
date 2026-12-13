'use client';

import { useEffect, useState } from 'react';
import { HelpBar, Key, Segmented } from '@/components/ui';
import { useGame } from '@/hooks/useGame';
import { cx } from '@/lib/utils';
import { AI, HUMAN, emptyBoard, emptyCells, minimax, winner, winningLine, type Board, type Mark } from './logic/tictactoe';

type Mode = 'hard' | 'easy' | 'duo';

const MODES: { value: Mode; label: string }[] = [
  { value: 'hard', label: 'Sulit' },
  { value: 'easy', label: 'Santai' },
  { value: 'duo', label: '2 Pemain' },
];

export default function TicTacToe() {
  const { storage, setHud, showOverlay, restart, sfx } = useGame();
  const [mode] = useState(() => storage.get<Mode>('mode', 'hard'));
  const [stats, setStats] = useState(() => storage.get('stats', { win: 0, draw: 0, loss: 0 }));
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [turn, setTurn] = useState<Mark>(HUMAN);

  const vsAi = mode !== 'duo';
  const outcome = winner(board);
  const line = winningLine(board);

  const title =
    outcome === 'draw'
      ? 'Seri'
      : !vsAi
        ? `Pemain ${outcome} menang`
        : outcome === HUMAN
          ? 'Kamu menang!'
          : 'AI menang';

  const status = outcome
    ? title
    : !vsAi
      ? `Giliran pemain ${turn}`
      : turn === HUMAN
        ? 'Giliranmu'
        : 'AI berpikir…';

  useEffect(() => {
    setHud('Menang', stats.win);
    setHud('Seri', stats.draw);
    setHud('Kalah', stats.loss);
    storage.set('stats', stats);
  }, [stats, setHud, storage]);

  useEffect(() => {
    if (!vsAi || turn !== AI || outcome) return;

    const timer = setTimeout(() => {
      setBoard((current) => {
        const options = emptyCells(current);
        const careless = mode === 'easy' && Math.random() < 0.35;
        const choice = careless ? options[Math.floor(Math.random() * options.length)] : minimax(current.slice(), AI).move;
        const next = current.slice();
        next[choice] = AI;
        return next;
      });
      setTurn(HUMAN);
      sfx.place();
    }, 260);

    return () => clearTimeout(timer);
  }, [vsAi, turn, mode, outcome, sfx]);

  useEffect(() => {
    if (!outcome) return;

    const result = outcome === 'draw' ? 'draw' : outcome === HUMAN || !vsAi ? 'win' : 'loss';
    if (vsAi) setStats((current) => ({ ...current, [result]: current[result] + 1 }));
    ({ win: sfx.win, draw: sfx.click, loss: sfx.lose })[result]();

    const timer = setTimeout(() => {
      showOverlay({
        title,
        message:
          mode === 'hard' && result === 'loss'
            ? 'Mode Sulit memakai minimax penuh — hasil terbaik yang mungkin adalah seri.'
            : undefined,
        tone: result === 'draw' ? 'info' : result === 'win' ? 'win' : 'lose',
        actions: [{ label: 'Main lagi', primary: true, onClick: restart }],
      });
    }, 420);

    return () => clearTimeout(timer);
  }, [outcome, vsAi, mode, title, restart, showOverlay, sfx]);

  const play = (index: number) => {
    if (outcome || board[index] || (vsAi && turn !== HUMAN)) return;
    sfx.pick();
    const next = board.slice();
    next[index] = turn;
    setBoard(next);
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  const changeMode = (next: Mode) => {
    storage.set('mode', next);
    restart();
  };

  return (
    <>
      <Segmented options={MODES} value={mode} onChange={changeMode} />

      <div className="grid aspect-square w-full max-w-[340px] grid-cols-3 gap-2" role="grid" aria-label="Papan Tic Tac Toe">
        {board.map((mark, index) => (
          <button
            key={index}
            type="button"
            role="gridcell"
            aria-label={`Kotak ${index + 1}${mark ? `: ${mark}` : ''}`}
            disabled={Boolean(mark || outcome)}
            onClick={() => play(index)}
            className={cx(
              'grid place-items-center rounded-xl border text-[clamp(2rem,12vw,3.25rem)] font-bold leading-none transition',
              line?.includes(index)
                ? 'border-accent bg-accent/20'
                : 'border-line bg-surface-2 enabled:hover:border-line-strong enabled:hover:bg-surface-3',
              mark === 'X' && 'text-game-cyan',
              mark === 'O' && 'text-game-pink',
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
