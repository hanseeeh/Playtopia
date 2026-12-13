'use client';

import Link from 'next/link';
import { useSyncExternalStore, type CSSProperties } from 'react';
import { games, type Game } from '@/games/registry';
import { sfx } from '@/lib/sound';
import { createStorage } from '@/lib/storage';
import { cx, subscribeNothing } from '@/lib/utils';

const FEATURED = ['tictactoe', 'memory', 'snake', '2048', 'lights-out'];

const FLOATING = [
  { id: 'block-breaker', className: 'left-[6%] top-[30%] -rotate-12' },
  { id: 'pong', className: 'left-[14%] top-[62%] rotate-6 scale-75 opacity-60' },
  { id: 'tetris', className: 'right-[7%] top-[26%] rotate-12' },
  { id: 'flappy', className: 'right-[15%] top-[58%] -rotate-6 scale-75 opacity-60' },
];

const gridBackground: CSSProperties = {
  backgroundImage:
    'linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)',
  backgroundSize: '56px 56px',
  maskImage: 'radial-gradient(ellipse at 50% 40%, black 30%, transparent 75%)',
};

export function Hero() {
  const ready = games.filter((game) => game.load).length;
  const featured = FEATURED.map((id) => games.find((game) => game.id === id)!);

  return (
    <section className="relative isolate flex min-h-[calc(100dvh-62px)] flex-col overflow-hidden bg-[#101217] px-4 pt-[clamp(3rem,9vh,6rem)] text-white">
      <div aria-hidden className="absolute inset-0 -z-10" style={gridBackground} />
      <div
        aria-hidden
        className="absolute bottom-[-25%] left-1/2 -z-10 h-[60%] w-[70%] -translate-x-1/2 rounded-full bg-[#2f6bff]/25 blur-[90px]"
      />

      {FLOATING.map(({ id, className }) => (
        <span
          key={id}
          aria-hidden
          className={cx(
            'absolute hidden h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/5 text-3xl backdrop-blur md:grid',
            className,
          )}
        >
          {games.find((game) => game.id === id)?.icon}
        </span>
      ))}

      <div className="mx-auto max-w-5xl pb-10 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
          <span className="font-semibold text-[#ffd84d]">⚡ {ready} game siap</span>
          <span>— gratis, tanpa akun</span>
        </p>

        <h2 className="mt-5 text-[clamp(2.4rem,6.5vw,5rem)] font-extrabold leading-[1.05] tracking-tight">
          Game Klasik,
          <br />
          Langsung di Browser
        </h2>

        <p className="mx-auto mt-5 max-w-[46ch] text-sm leading-relaxed text-white/55 sm:text-base">
          Dipilih dari yang paling santai sampai yang paling bikin penasaran. Skormu tersimpan di perangkatmu sendiri.
        </p>
      </div>

      <div className="relative mx-auto mt-auto h-[clamp(240px,30vw,380px)] w-full max-w-[1100px] shrink-0">
        {featured.map((game, index) => (
          <FanCard key={game.id} game={game} offset={index - 2} />
        ))}
      </div>
    </section>
  );
}

function FanCard({ game, offset }: { game: Game; offset: number }) {
  const best = useSyncExternalStore(subscribeNothing, () => createStorage(game.id).best(), () => null);
  const distance = Math.abs(offset);
  const color = `var(--game-${game.accent})`;

  return (
    <Link
      href={`/games/${game.id}`}
      onClick={sfx.click}
      aria-label={`${game.title}. ${game.tagline}`}
      className={cx(
        'group absolute left-1/2 top-0 flex aspect-[3/4] w-[clamp(140px,22vw,250px)] flex-col overflow-hidden rounded-[26px] border border-white/25 p-[clamp(14px,2vw,22px)] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] transition-[translate,box-shadow] duration-300 hover:-translate-y-5',
        distance === 2 && 'max-sm:hidden',
      )}
      style={{
        zIndex: 10 - distance,
        transform: `translateX(calc(-50% + ${offset} * clamp(105px, 17vw, 200px))) translateY(${distance * distance * 10 + distance * 14}px) rotate(${offset * 7}deg) scale(${distance === 0 ? 1.08 : 1})`,
        background: `linear-gradient(165deg, color-mix(in oklab, ${color} 65%, white) 0%, ${color} 50%, color-mix(in oklab, ${color} 70%, black) 100%)`,
      }}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span className="line-clamp-2 block text-[clamp(1.05rem,2.2vw,1.65rem)] font-extrabold leading-tight drop-shadow">
            {game.title}
          </span>
          <span className="block text-xs capitalize text-white/75">{game.tags[0]}</span>
        </span>
        <span
          className={cx(
            'shrink-0 rounded-full bg-black/25 px-2 py-1 font-mono text-[0.7rem] font-bold tabular-nums backdrop-blur',
            distance > 0 && 'max-sm:hidden',
          )}
        >
          {best === null ? 'Baru' : `★ ${best}`}
        </span>
      </span>

      <span
        aria-hidden
        className="mt-auto self-center text-[clamp(4.5rem,11vw,8.5rem)] leading-none drop-shadow-[0_18px_24px_rgb(0_0_0/0.35)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
      >
        {game.icon}
      </span>
    </Link>
  );
}
