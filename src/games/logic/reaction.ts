/**
 * Logika murni Reaction Time.
 *
 * Pengukuran waktunya sendiri milik browser, tapi semua aturan di
 * sekitarnya — lama jeda acak, rata-rata, dan penilaian — ditaruh di sini
 * supaya bisa diuji tanpa menjalankan game.
 */

export type Phase = 'idle' | 'waiting' | 'ready' | 'result' | 'foul';

/** Jeda sebelum warnanya berubah. Acak, supaya tidak bisa dihafal. */
export const MIN_DELAY = 1500;
export const MAX_DELAY = 4500;

/** Banyak percobaan dalam satu sesi. */
export const ROUNDS = 5;

export type Random = () => number;

export function randomDelay(random: Random = Math.random): number {
  return Math.round(MIN_DELAY + random() * (MAX_DELAY - MIN_DELAY));
}

export function average(times: readonly number[]): number | null {
  if (times.length === 0) return null;
  return Math.round(times.reduce((total, ms) => total + ms, 0) / times.length);
}

export function bestOf(times: readonly number[]): number | null {
  return times.length === 0 ? null : Math.min(...times);
}

export interface Grade {
  label: string;
  note: string;
}

/**
 * Penilaian kasar. Rata-rata manusia ada di kisaran 250 ms, jadi angka di
 * bawah itu memang pantas disebut cepat.
 */
export function grade(ms: number): Grade {
  if (ms < 180) return { label: 'Luar biasa', note: 'Secepat pemain game kompetitif.' };
  if (ms < 230) return { label: 'Cepat', note: 'Di atas rata-rata orang kebanyakan.' };
  if (ms < 280) return { label: 'Bagus', note: 'Sekitar rata-rata manusia.' };
  if (ms < 350) return { label: 'Lumayan', note: 'Masih wajar, tinggal dibiasakan.' };
  return { label: 'Santai', note: 'Coba lagi sambil lebih fokus ke layar.' };
}
