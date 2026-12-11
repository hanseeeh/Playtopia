/**
 * Membuat ulang ROADMAP.md dari games/registry.js.
 *
 * Tujuannya supaya daftar game di dokumen tidak pernah melenceng dari
 * kenyataan. Setiap kali sebuah game selesai dan statusnya diubah menjadi
 * 'ready' di registry, cukup jalankan:
 *
 *   npm run roadmap
 */

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { games, DIFFICULTY } from '../games/registry.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const ready = games.filter((g) => g.status === 'ready');
const lines = [];

lines.push('# Roadmap Playtopia');
lines.push('');
lines.push(
  '> Dibuat otomatis dari `games/registry.js` lewat `npm run roadmap`. ' +
    'Jangan diedit langsung — ubah registry-nya, lalu jalankan ulang perintah itu.',
);
lines.push('');
lines.push(`**${ready.length} dari ${games.length} game sudah bisa dimainkan.**`);
lines.push('');
lines.push(
  'Daftar ini urut dari yang paling mudah dibuat sampai yang paling sulit. ' +
    'Urutan itu bukan sekadar label: mengerjakannya dari atas ke bawah membuat ' +
    'kode di `shared/` tumbuh secara alami, sehingga game-game sulit di bawah ' +
    'jadi jauh lebih cepat dikerjakan.',
);
lines.push('');

for (const level of [1, 2, 3, 4, 5]) {
  const group = games.filter((g) => g.difficulty === level);
  if (!group.length) continue;

  const info = DIFFICULTY[level];
  lines.push(`## Tingkat ${level} — ${info.label}`);
  lines.push('');
  lines.push(`_${info.note}._`);
  lines.push('');
  lines.push('| | Game | Deskripsi | Kategori |');
  lines.push('| :-: | --- | --- | --- |');

  for (const g of group) {
    const mark = g.status === 'ready' ? '✅' : '☐';
    const name = g.status === 'ready' ? `**${g.title}**` : g.title;
    lines.push(`| ${mark} | ${name} | ${g.tagline} | ${g.tags.join(', ')} |`);
  }
  lines.push('');
}

lines.push('## Menambah game ke daftar ini');
lines.push('');
lines.push('Tambahkan entri baru di `games/registry.js`, lalu jalankan `npm run roadmap`.');
lines.push('Panduan lengkap membuat gamenya: [docs/ADDING-A-GAME.md](docs/ADDING-A-GAME.md).');
lines.push('');

writeFileSync(join(root, 'ROADMAP.md'), lines.join('\n'), 'utf8');
console.log(`ROADMAP.md dibuat: ${games.length} game, ${ready.length} siap dimainkan.`);
