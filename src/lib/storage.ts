/**
 * Penyimpanan ber-namespace di localStorage: playtopia.<gameId>.<key>
 * Dua game tidak mungkin saling menimpa data.
 *
 * Semua akses dibungkus try/catch karena localStorage bisa diblokir
 * (mode privat, pengaturan browser), dan karena saat prerender di server
 * objeknya memang tidak ada sama sekali.
 */

const PREFIX = 'playtopia';

function readRaw(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export interface ScoreResult {
  best: number | null;
  isNewRecord: boolean;
}

export interface Storage {
  get<T>(key: string, fallback: T): T;
  set(key: string, value: unknown): boolean;
  remove(key: string): void;
  best(): number | null;
  submitScore(score: number, options?: { lowerIsBetter?: boolean }): ScoreResult;
}

export function createStorage(namespace: string): Storage {
  const base = `${PREFIX}.${namespace}`;

  const api: Storage = {
    get<T>(key: string, fallback: T): T {
      const raw = readRaw(`${base}.${key}`);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    },

    set(key, value) {
      return writeRaw(`${base}.${key}`, JSON.stringify(value));
    },

    remove(key) {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.removeItem(`${base}.${key}`);
      } catch {
        /* diabaikan */
      }
    },

    best() {
      return api.get<number | null>('best', null);
    },

    submitScore(score, { lowerIsBetter = false } = {}) {
      const current = api.best();
      const isFirst = current === null;
      const better = isFirst || (lowerIsBetter ? score < current : score > current);
      if (better) api.set('best', score);

      // Skor nol pada permainan pertama tetap disimpan, tetapi tidak layak
      // dirayakan sebagai rekor baru.
      const trivial = isFirst && !lowerIsBetter && score <= 0;

      return { best: better ? score : current, isNewRecord: better && !trivial };
    },
  };

  return api;
}

/** Preferensi situs (tema, suara) — bukan milik game tertentu. */
export const prefs = createStorage('prefs');
