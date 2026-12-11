/**
 * Perbaikan pasca-build untuk static export.
 *
 * MASALAHNYA
 * Untuk rute dinamis seperti /games/[id], Next.js 16.5.1 menulis payload
 * navigasinya ke folder bertingkat:
 *
 *     out/games/tictactoe/__next.games/$d$id/__PAGE__.txt
 *
 * Tetapi saat berpindah halaman, browser memintanya sebagai satu nama
 * berkas dengan titik:
 *
 *     /games/tictactoe/__next.games.$d$id.__PAGE__.txt
 *
 * Di hosting yang punya server, perbedaan ini bisa ditambal aturan rewrite.
 * Static export tidak punya itu, jadi permintaannya berakhir 404 dan
 * halaman game tampil kosong saat diklik dari hub. Memuat URL-nya langsung
 * tetap berhasil, karena yang dipakai index.html, bukan payload ini.
 *
 * SOLUSINYA
 * Menyalin tiap berkas bertingkat itu ke nama datar yang diminta browser.
 * Aturannya sederhana: mulai dari bagian "__next.", ganti setiap garis
 * miring menjadi titik.
 *
 * Skrip ini bisa dihapus begitu Next.js memperbaiki penamaannya — jalankan
 * `npm run build`, klik sebuah game dari hub, dan kalau halamannya terbuka
 * tanpa 404 di console, berarti sudah tidak diperlukan.
 */

import { readdir, copyFile, stat } from 'node:fs/promises';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'out');

/** Menelusuri isi satu folder "__next.*" dan mencatat berkas di dalamnya. */
async function walk(base, dir, found) {
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(base, full, found);
    else found.push({ base, file: full });
  }
}

/** Mencari semua folder yang namanya diawali "__next." di seluruh hasil build. */
async function collect(dir, found = []) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return found;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);

    if (entry.name.startsWith('__next.')) await walk(full, full, found);
    else await collect(full, found);
  }

  return found;
}

const files = await collect(outDir);
let copied = 0;

for (const { base, file } of files) {
  // "__next.games/$d$id/__PAGE__.txt"  ->  "__next.games.$d$id.__PAGE__.txt"
  const flatName = relative(dirname(base), file).split(/[\\/]/).join('.');
  const target = join(dirname(base), flatName);

  try {
    await stat(target);
    continue; // sudah ada
  } catch {
    /* belum ada, lanjut salin */
  }

  await copyFile(file, target);
  copied++;
}

console.log(
  copied > 0
    ? `postbuild: ${copied} payload navigasi disalin ke nama datar.`
    : 'postbuild: tidak ada yang perlu disalin (Next.js mungkin sudah memperbaikinya).',
);
