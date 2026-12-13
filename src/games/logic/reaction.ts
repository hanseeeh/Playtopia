export type Phase = 'idle' | 'waiting' | 'ready' | 'result' | 'foul';

export const MIN_DELAY = 1500;
export const MAX_DELAY = 4500;
export const ROUNDS = 5;

export const randomDelay = (random = Math.random) => Math.round(MIN_DELAY + random() * (MAX_DELAY - MIN_DELAY));

export const average = (times: readonly number[]) =>
  times.length === 0 ? null : Math.round(times.reduce((total, ms) => total + ms, 0) / times.length);

export const bestOf = (times: readonly number[]) => (times.length === 0 ? null : Math.min(...times));

export function grade(ms: number) {
  if (ms < 180) return { label: 'Luar biasa', note: 'Secepat pemain game kompetitif.' };
  if (ms < 230) return { label: 'Cepat', note: 'Di atas rata-rata orang kebanyakan.' };
  if (ms < 280) return { label: 'Bagus', note: 'Sekitar rata-rata manusia.' };
  if (ms < 350) return { label: 'Lumayan', note: 'Masih wajar, tinggal dibiasakan.' };
  return { label: 'Santai', note: 'Coba lagi sambil lebih fokus ke layar.' };
}
