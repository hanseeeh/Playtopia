/**
 * Router berbasis hash.
 *
 * Kenapa hash dan bukan History API: dengan hash, URL seperti
 * /#/game/snake bisa dibuka langsung, di-bookmark, dan tombol back browser
 * tetap bekerja — tanpa perlu satu pun aturan rewrite di sisi hosting.
 * Jadi deploy ke GitHub Pages atau Netlify cukup unggah folder, selesai.
 *
 * Rute yang dikenali:
 *   #/            -> { name: 'hub' }
 *   #/game/<id>   -> { name: 'game', id }
 */

export function parseHash(hash = location.hash) {
  const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!path) return { name: 'hub' };

  const [section, id] = path.split('/');
  if (section === 'game' && id) return { name: 'game', id: decodeURIComponent(id) };

  return { name: 'hub' };
}

export function createRouter(onChange) {
  const handler = () => onChange(parseHash());
  window.addEventListener('hashchange', handler);

  return {
    /** Jalankan rute yang sedang aktif sekarang. */
    start() {
      handler();
    },

    go(hash) {
      if (location.hash === hash) handler();
      else location.hash = hash;
    },

    toHub() {
      this.go('#/');
    },

    toGame(id) {
      this.go(`#/game/${encodeURIComponent(id)}`);
    },

    destroy() {
      window.removeEventListener('hashchange', handler);
    },
  };
}
