import type { NextConfig } from 'next';

/**
 * GitHub Pages menyajikan repo project di sub-path, misalnya
 * https://hanseeeh.github.io/Playtopia/ — bukan di akar domain.
 *
 * Karena itu basePath hanya dinyalakan saat build untuk Pages (lewat
 * variabel lingkungan di GitHub Actions). Saat `npm run dev` di komputer
 * sendiri, situs tetap berjalan di akar http://localhost:3000.
 */
const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const repository = '/Playtopia';

const nextConfig: NextConfig = {
  // Menghasilkan folder `out/` berisi HTML/CSS/JS statis — tanpa server.
  output: 'export',

  // Static export tidak punya server untuk mengoptimalkan gambar saat diminta.
  images: { unoptimized: true },

  basePath: isGitHubPages ? repository : '',
  assetPrefix: isGitHubPages ? repository : undefined,

  // Menghasilkan /games/snake/index.html, bukan /games/snake.html.
  // Hosting statis menyajikan ini dengan benar tanpa aturan rewrite apa pun.
  trailingSlash: true,

  /*
   * cacheComponents dan partialPrefetching sengaja TIDAK diaktifkan.
   * Keduanya belum didukung bersama `output: 'export'`, karena static
   * export tidak punya server saat permintaan datang.
   */

  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
