/**
 * Membuat ROADMAP.md dari registry game.
 *
 * Daftar game hanya ditulis sekali, yaitu di src/games/registry.ts. Roadmap
 * diturunkan dari sana supaya tidak pernah berbeda dengan isi situsnya.
 *
 * Jalankan: npm run roadmap
 */

import { writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { games, DIFFICULTY, DIFFICULTY_LEVELS } from '../src/games/registry.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const siap = games.filter((g) => g.status === 'ready');
const persen = Math.round((siap.length / games.length) * 100);

const baris: string[] = [
  '# Roadmap Playtopia',
  '',
  '> Berkas ini dibuat otomatis oleh `npm run roadmap`.',
  '> Jangan diedit manual — ubah `src/games/registry.ts`, lalu jalankan ulang.',
  '',
  `**${siap.length} dari ${games.length} game sudah bisa dimainkan** (${persen}%).`,
  '',
  'Urutannya dari yang paling gampang dibuat ke yang paling susah. Kalau mau',
  'menambah game, ambil yang paling atas yang masih kosong — tiap tingkat',
  'membangun keterampilan yang dipakai tingkat berikutnya.',
  '',
];

for (const level of DIFFICULTY_LEVELS) {
  const isi = games.filter((g) => g.difficulty === level);
  if (isi.length === 0) continue;

  const info = DIFFICULTY[level];
  const selesai = isi.filter((g) => g.status === 'ready').length;

  baris.push(`## ${info.label} — ${selesai}/${isi.length} selesai`, '', `_${info.note}_`, '');
  baris.push('| Status | Game | Keterangan |', '| :---: | --- | --- |');

  for (const game of isi) {
    const tanda = game.status === 'ready' ? '✅' : '⬜';
    baris.push(`| ${tanda} | **${game.title}** | ${game.tagline} |`);
  }

  baris.push('');
}

baris.push(
  '---',
  '',
  'Cara menambah game: lihat [docs/ADDING-A-GAME.md](docs/ADDING-A-GAME.md).',
  '',
);

await writeFile(join(root, 'ROADMAP.md'), baris.join('\n'), 'utf8');
console.log(`ROADMAP.md diperbarui — ${siap.length}/${games.length} game siap.`);
