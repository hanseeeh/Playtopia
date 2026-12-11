import type { ReactNode } from 'react';

/** Baris petunjuk kecil di bawah panggung. */
export function HelpBar({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-faint">
      {children}
    </div>
  );
}

export function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-b-2 border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.7rem]">
      {children}
    </kbd>
  );
}
