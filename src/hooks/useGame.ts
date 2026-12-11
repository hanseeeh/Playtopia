'use client';

import { useEffect, useMemo } from 'react';
import { useShell } from '@/components/shell/ShellContext';
import { createStorage, type Storage } from '@/lib/storage';
import { sfx } from '@/lib/sound';
import type { GameMeta, OverlayState } from '@/types/game';

export interface GameSession {
  meta: GameMeta;
  /** Penyimpanan yang sudah ber-namespace sesuai id game. */
  storage: Storage;
  setHud: (label: string, value: string | number) => void;
  removeHud: (label: string) => void;
  showOverlay: (state: OverlayState) => void;
  hideOverlay: () => void;
  /** Dibaca game berloop agar ikut berhenti saat dijeda. */
  paused: boolean;
  /** Panggil sekali kalau game punya loop, supaya tombol jeda muncul. */
  setPausable: (value: boolean) => void;
  restart: () => void;
  sfx: typeof sfx;
}

/**
 * Semua yang dibutuhkan sebuah game dari shell.
 *
 * Meta-nya dipasang oleh GameHost sebelum komponen game dirender, jadi
 * di dalam game nilainya dijamin ada.
 */
export function useGame(): GameSession {
  const shell = useShell();
  const meta = shell.meta;

  const storage = useMemo(() => createStorage(meta?.id ?? 'unknown'), [meta?.id]);

  if (!meta) {
    throw new Error('useGame dipanggil di luar halaman game');
  }

  return {
    meta,
    storage,
    setHud: shell.setHud,
    removeHud: shell.removeHud,
    showOverlay: shell.showOverlay,
    hideOverlay: shell.hideOverlay,
    paused: shell.paused,
    setPausable: shell.setPausable,
    restart: shell.restart,
    sfx,
  };
}

/** Menandai game ini punya loop, sehingga tombol jeda ditampilkan. */
export function usePausable(): void {
  const { setPausable } = useShell();
  useEffect(() => {
    setPausable(true);
    return () => setPausable(false);
  }, [setPausable]);
}
