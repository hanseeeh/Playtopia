export function createStorage(namespace: string) {
  const prefix = `playtopia.${namespace}.`;

  const get = <T>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(prefix + key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  };

  const set = (key: string, value: unknown) => {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
    } catch {}
  };

  const best = (key = 'best') => get<number | null>(key, null);

  const submitScore = (score: number, { key = 'best', lowerIsBetter = false } = {}) => {
    const current = best(key);
    const better = current === null || (lowerIsBetter ? score < current : score > current);
    if (better) set(key, score);

    return {
      best: better ? score : current,
      isNewRecord: better && (current !== null || lowerIsBetter || score > 0),
    };
  };

  return { get, set, best, submitScore };
}

export type Storage = ReturnType<typeof createStorage>;

export const prefs = createStorage('prefs');
