'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Game } from '@/games/registry';
import { loadMuted, setMuted } from '@/lib/sound';
import { prefs } from '@/lib/storage';

type Theme = 'light' | 'dark';

export interface OverlayState {
  title: string;
  message?: string;
  tone?: 'win' | 'lose' | 'info';
  actions?: { label: string; onClick: () => void; primary?: boolean }[];
}

function useShellState() {
  const [game, setGameState] = useState<Game | null>(null);
  const [theme, setTheme] = useState<Theme>('light');
  const [muted, setMutedState] = useState(false);
  const [hud, setHudState] = useState<Record<string, string>>({});
  const [overlay, setOverlay] = useState<OverlayState | null>(null);
  const [pausable, setPausable] = useState(false);
  const [paused, setPaused] = useState(false);
  const [restartKey, setRestartKey] = useState(0);

  useEffect(() => {
    setTheme(prefs.get<Theme>('theme', 'light'));
    setMutedState(loadMuted());
  }, []);

  const setGame = useCallback((next: Game | null) => {
    setGameState(next);
    setHudState({});
    setOverlay(null);
    setPausable(false);
    setPaused(false);
  }, []);

  const setHud = useCallback((label: string, value: string | number) => {
    setHudState((current) => (current[label] === String(value) ? current : { ...current, [label]: String(value) }));
  }, []);

  const hideOverlay = useCallback(() => setOverlay(null), []);

  const restart = useCallback(() => {
    setHudState({});
    setOverlay(null);
    setPaused(false);
    setRestartKey((key) => key + 1);
  }, []);

  const togglePause = () => setPaused((value) => !value);

  const toggleMuted = () => setMutedState((value) => setMuted(!value));

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    prefs.set('theme', next);
    document.documentElement.dataset.theme = next;
  };

  useEffect(() => {
    if (!pausable) return;
    const onHide = () => document.hidden && setPaused(true);
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [pausable]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code === 'KeyM') setMutedState((value) => setMuted(!value));
      if (!game) return;
      if (event.code === 'KeyP' && pausable) setPaused((value) => !value);
      if (event.code === 'KeyR') restart();
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, pausable, restart]);

  return {
    game,
    setGame,
    theme,
    toggleTheme,
    muted,
    toggleMuted,
    hud,
    setHud,
    overlay,
    showOverlay: setOverlay,
    hideOverlay,
    pausable,
    setPausable,
    paused,
    togglePause,
    restartKey,
    restart,
  };
}

const ShellContext = createContext<ReturnType<typeof useShellState> | null>(null);

export function ShellProvider({ children }: { children: ReactNode }) {
  return <ShellContext.Provider value={useShellState()}>{children}</ShellContext.Provider>;
}

export function useShell() {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error('useShell must be used inside ShellProvider');
  return shell;
}
