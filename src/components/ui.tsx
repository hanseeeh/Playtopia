'use client';

import Link from 'next/link';
import { useSyncExternalStore, type ReactNode } from 'react';
import type { Direction } from '@/hooks/useDirection';
import { cx, subscribeNothing } from '@/lib/utils';

export function Notice({ title, message, link }: { title: string; message: string; link: string }) {
  return (
    <div className="max-w-md text-center">
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-3 text-dim">{message}</p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-text transition hover:opacity-90"
      >
        {link}
      </Link>
    </div>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-0.5 rounded-full border border-line bg-surface-2 p-[3px]" role="group">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cx(
            'rounded-full px-4 py-2 text-sm font-semibold transition',
            value === option.value ? 'bg-accent text-accent-text' : 'text-dim hover:text-text',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function HelpBar({ children }: { children: ReactNode }) {
  return <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-faint">{children}</div>;
}

export function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-b-2 border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.7rem]">
      {children}
    </kbd>
  );
}

const PAD: [Direction, string, string][] = [
  ['up', '▲', 'Atas'],
  ['left', '◀', 'Kiri'],
  ['down', '▼', 'Bawah'],
  ['right', '▶', 'Kanan'],
];

const isTouch = () => matchMedia('(hover: none)').matches;

export function Dpad({ onPress }: { onPress: (direction: Direction) => void }) {
  const touch = useSyncExternalStore(subscribeNothing, isTouch, () => false);
  if (!touch) return null;

  return (
    <div className="mt-2 grid gap-2 [grid-template-areas:'._up_.''left_down_right']" role="group" aria-label="Tombol arah">
      {PAD.map(([direction, glyph, label]) => (
        <button
          key={direction}
          type="button"
          aria-label={label}
          style={{ gridArea: direction }}
          className="h-14 w-14 touch-manipulation select-none rounded-xl border border-line bg-surface-2 text-dim active:bg-accent active:text-accent-text"
          onPointerDown={(event) => {
            event.preventDefault();
            onPress(direction);
          }}
        >
          {glyph}
        </button>
      ))}
    </div>
  );
}
