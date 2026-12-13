import { copyFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const files = await readdir('out', { recursive: true, withFileTypes: true });
let copied = 0;

for (const file of files) {
  if (!file.isFile()) continue;

  const path = join(file.parentPath, file.name);
  const parts = path.split(sep);
  const start = parts.findIndex((part) => part.startsWith('__next.'));
  if (start === -1 || start === parts.length - 1) continue;

  const folder = parts.slice(0, start).join(sep);
  await copyFile(path, join(folder, relative(folder, path).split(sep).join('.')));
  copied++;
}

console.log(`postbuild: ${copied} file disalin`);
