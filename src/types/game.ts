import type { ComponentType } from 'react';

/** 1 = sangat mudah dibuat, 5 = sulit. Dipakai hub untuk mengelompokkan. */
export type Difficulty = 1 | 2 | 3 | 4 | 5;

/**
 * Nama warna khas game. Sengaja berupa union, bukan string bebas, supaya
 * salah ketik ketahuan compiler dan bukan jadi kartu tanpa warna.
 */
export type AccentToken =
  | 'cyan'
  | 'pink'
  | 'amber'
  | 'green'
  | 'violet'
  | 'orange'
  | 'lime'
  | 'red'
  | 'blue'
  | 'teal';

export type OverlayTone = 'win' | 'lose' | 'info';

export interface GameMeta {
  /** Unik; dipakai sebagai URL (/games/<id>) dan namespace penyimpanan. */
  id: string;
  title: string;
  tagline: string;
  /** Emoji untuk thumbnail kartu. */
  icon: string;
  accent: AccentToken;
  difficulty: Difficulty;
  tags: string[];
}

/** Game yang sudah direncanakan tapi belum dibuat. */
export interface PlannedGame extends GameMeta {
  status: 'soon';
}

/** Game yang sudah bisa dimainkan. */
export interface ReadyGame extends GameMeta {
  status: 'ready';
  /**
   * Dynamic import ke komponen gamenya. Karena lewat fungsi, kode game
   * baru diunduh saat game itu dibuka — halaman depan tetap ringan
   * berapa pun jumlah gamenya.
   */
  load: () => Promise<{ default: ComponentType }>;
}

export type GameEntry = PlannedGame | ReadyGame;

/**
 * Type guard. Setelah pengecekan ini TypeScript tahu `load` pasti ada,
 * jadi tidak perlu tanda seru di mana-mana.
 */
export function isReady(game: GameEntry): game is ReadyGame {
  return game.status === 'ready';
}

export interface OverlayAction {
  label: string;
  onClick: () => void;
  primary?: boolean;
}

export interface OverlayState {
  title: string;
  message?: string;
  tone?: OverlayTone;
  actions?: OverlayAction[];
}
