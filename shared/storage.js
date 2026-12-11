/**
 * Penyimpanan ber-namespace di localStorage.
 * Tiap game dapat ruangnya sendiri: playtopia.<gameId>.<key>
 * Jadi dua game tidak mungkin saling menimpa data.
 */

const PREFIX = 'playtopia';

function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // localStorage bisa diblokir (mode privat, iframe tertentu)
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function createStorage(namespace) {
  const base = `${PREFIX}.${namespace}`;

  return {
    get(key, fallback = null) {
      const raw = safeGet(`${base}.${key}`);
      if (raw == null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },

    set(key, value) {
      return safeSet(`${base}.${key}`, JSON.stringify(value));
    },

    remove(key) {
      try {
        localStorage.removeItem(`${base}.${key}`);
      } catch {
        /* diabaikan */
      }
    },

    /**
     * Simpan skor kalau lebih baik dari rekor sebelumnya.
     * Mengembalikan { best, isNewRecord }.
     */
    submitScore(score, { lowerIsBetter = false } = {}) {
      const current = this.get('best', null);
      const isFirst = current == null;
      const better = isFirst || (lowerIsBetter ? score < current : score > current);
      if (better) this.set('best', score);

      // Skor nol pada permainan pertama tetap disimpan, tetapi tidak layak
      // dirayakan sebagai "rekor baru".
      const trivial = isFirst && !lowerIsBetter && score <= 0;

      return { best: better ? score : current, isNewRecord: better && !trivial };
    },

    get best() {
      return this.get('best', null);
    },
  };
}

/** Preferensi global website (tema, mute), bukan milik game tertentu. */
export const prefs = createStorage('prefs');
