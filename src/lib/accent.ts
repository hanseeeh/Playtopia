import type { AccentToken } from '@/types/game';

/**
 * Mengubah nama warna game menjadi referensi CSS variable.
 *
 * Warna ini hanya dipasang pada panggung permainan dan thumbnail kartu,
 * supaya topbar dan hub tidak ikut berganti warna tiap kali pemain
 * membuka game yang berbeda.
 */
export const accentVar = (token: AccentToken): string => `var(--game-${token})`;

/** Tint lembut untuk thumbnail kartu di hub. */
export const thumbTint = (token: AccentToken): string =>
  `color-mix(in oklab, var(--game-${token}) 32%, var(--surface))`;
