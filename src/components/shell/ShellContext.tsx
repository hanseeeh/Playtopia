'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { GameMeta, OverlayState } from '@/types/game';
import { prefs } from '@/lib/storage';
import { initSound, isMuted, setMuted as applyMuted, sfx } from '@/lib/sound';

/**
 * Pengganti objek `api` dari versi vanilla.
 *
 * Di versi lama, shell menyerahkan sebuah objek berisi hud, overlay, dan
 * fungsi pembersihan ke tiap game. Di React, perannya diambil context:
 * game memanggil hook, dan pembersihan ditangani React lewat nilai balik
 * useEffect — tidak perlu lagi mencatat daftar cleanup secara manual.
 */

export type Theme = 'light' | 'dark';

export interface HudChip {
  label: string;
  value: string;
}

interface ShellValue {
  theme: Theme;
  toggleTheme: () => void;

  muted: boolean;
  toggleMuted: () => void;

  /** Game yang sedang dibuka; null berarti sedang di hub. */
  meta: GameMeta | null;
  setMeta: (meta: GameMeta | null) => void;

  hud: HudChip[];
  setHud: (label: string, value: string | number) => void;
  removeHud: (label: string) => void;
  clearHud: () => void;

  overlay: OverlayState | null;
  showOverlay: (state: OverlayState) => void;
  hideOverlay: () => void;

  /** Hanya game dengan loop berjalan yang bisa dijeda. */
  pausable: boolean;
  setPausable: (value: boolean) => void;
  paused: boolean;
  setPaused: (value: boolean) => void;
  togglePause: () => void;

  /** Naik satu tiap kali pemain menekan mulai ulang. */
  restartKey: number;
  restart: () => void;
}

const ShellContext = createContext<ShellValue | null>(null);

export function useShell(): ShellValue {
  const value = useContext(ShellContext);
  if (!value) throw new Error('useShell harus dipakai di dalam <ShellProvider>');
  return value;
}

export function ShellProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [muted, setMutedState] = useState(false);
  const [meta, setMetaState] = useState<GameMeta | null>(null);
  const [hudMap, setHudMap] = useState<Map<string, string>>(() => new Map());
  const [overlay, setOverlay] = useState<OverlayState | null>(null);
  const [pausable, setPausable] = useState(false);
  const [paused, setPaused] = useState(false);
  const [restartKey, setRestartKey] = useState(0);

  // Preferensi hanya bisa dibaca di browser, jadi setelah render pertama.
  useEffect(() => {
    // Preferensi ada di localStorage, jadi baru bisa dibaca setelah render
    // pertama — membacanya lebih awal membuat hasil server dan browser beda.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(prefs.get<Theme>('theme', 'light'));
    setMutedState(initSound());
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'light' ? 'dark' : 'light';
      prefs.set('theme', next);
      return next;
    });
  }, []);

  const toggleMuted = useCallback(() => {
    setMutedState(() => applyMuted(!isMuted()));
  }, []);

  const setMeta = useCallback((next: GameMeta | null) => {
    setMetaState(next);
    // Ganti game berarti semua sisa sesi sebelumnya direset.
    setHudMap(new Map());
    setOverlay(null);
    setPausable(false);
    setPaused(false);
  }, []);

  const setHud = useCallback((label: string, value: string | number) => {
    setHudMap((current) => {
      const text = String(value);
      if (current.get(label) === text) return current;
      const next = new Map(current);
      next.set(label, text);
      return next;
    });
  }, []);

  const removeHud = useCallback((label: string) => {
    setHudMap((current) => {
      if (!current.has(label)) return current;
      const next = new Map(current);
      next.delete(label);
      return next;
    });
  }, []);

  const clearHud = useCallback(() => setHudMap(new Map()), []);

  const showOverlay = useCallback((state: OverlayState) => setOverlay(state), []);
  const hideOverlay = useCallback(() => setOverlay(null), []);

  const togglePause = useCallback(() => setPaused((p) => !p), []);

  const restart = useCallback(() => {
    setHudMap(new Map());
    setOverlay(null);
    setPaused(false);
    setRestartKey((k) => k + 1);
  }, []);

  // Jeda otomatis saat tab ditinggalkan, supaya pemain tidak kalah diam-diam.
  const pausableRef = useRef(pausable);
  useEffect(() => {
    pausableRef.current = pausable;
  }, [pausable]);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden && pausableRef.current) setPaused(true);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  // Pintasan global.
  const inGame = meta !== null;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.code === 'KeyM') {
        setMutedState(() => applyMuted(!isMuted()));
        return;
      }
      if (!inGame) return;
      if (event.code === 'KeyP' && pausableRef.current) togglePause();
      else if (event.code === 'KeyR') restart();
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inGame, togglePause, restart]);

  const hud = useMemo(
    () => Array.from(hudMap, ([label, value]) => ({ label, value })),
    [hudMap],
  );

  const value = useMemo<ShellValue>(
    () => ({
      theme,
      toggleTheme,
      muted,
      toggleMuted,
      meta,
      setMeta,
      hud,
      setHud,
      removeHud,
      clearHud,
      overlay,
      showOverlay,
      hideOverlay,
      pausable,
      setPausable,
      paused,
      setPaused,
      togglePause,
      restartKey,
      restart,
    }),
    [
      theme, toggleTheme, muted, toggleMuted, meta, setMeta, hud, setHud,
      removeHud, clearHud, overlay, showOverlay, hideOverlay, pausable,
      paused, togglePause, restartKey, restart,
    ],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export { sfx };
