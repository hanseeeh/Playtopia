/** Helper kecil tanpa dependensi, dipakai lintas game. */

export const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value;

/** Bilangan bulat acak pada rentang [min, max] (inklusif). */
export const randInt = (min: number, max: number): number =>
  min + Math.floor(Math.random() * (max - min + 1));

/** Fisher-Yates. Mengembalikan array baru, tidak mengubah masukan. */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Format detik menjadi m:ss. */
export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Gabung className secara aman; nilai palsu diabaikan. */
export const cx = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter(Boolean).join(' ');

/** Membaca nilai CSS custom property dari elemen (atau dari :root). */
export function readCssVar(name: string, fallback: string, element?: HTMLElement): string {
  if (typeof window === 'undefined') return fallback;
  const target = element ?? document.documentElement;
  return getComputedStyle(target).getPropertyValue(name).trim() || fallback;
}
