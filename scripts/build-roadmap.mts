import { writeFile } from 'node:fs/promises';
import { DIFFICULTIES, games } from '../src/games/registry.ts';

const ready = games.filter((game) => game.load).length;

const lines = [
  '# Roadmap Playtopia',
  '',
  '> Dibuat otomatis oleh `npm run roadmap` dari `src/games/registry.ts`.',
  '',
  `**${ready} dari ${games.length} game sudah bisa dimainkan** (${Math.round((ready / games.length) * 100)}%).`,
  '',
  'Urutannya dari yang paling gampang dibuat ke yang paling susah. Kalau mau',
  'menambah game, ambil yang paling atas yang masih kosong.',
  '',
];

DIFFICULTIES.forEach((difficulty, index) => {
  const group = games.filter((game) => game.difficulty === index + 1);
  const done = group.filter((game) => game.load).length;

  lines.push(`## ${difficulty.label} — ${done}/${group.length} selesai`, '', `_${difficulty.note}_`, '');
  lines.push('| Status | Game | Keterangan |', '| :---: | --- | --- |');
  for (const game of group) lines.push(`| ${game.load ? '✅' : '⬜'} | **${game.title}** | ${game.tagline} |`);
  lines.push('');
});

await writeFile('ROADMAP.md', lines.join('\n'));
console.log(`ROADMAP.md: ${ready}/${games.length} game siap`);
