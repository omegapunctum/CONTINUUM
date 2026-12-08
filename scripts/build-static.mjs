import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';

const base = process.argv[2] ?? '/';
await build({ base });
for (const route of ['atlas', 'atlas/demo']) {
  const directory = 'dist/' + route;
  await mkdir(directory, { recursive: true });
  await copyFile('dist/index.html', directory + '/index.html');
}
if (base !== '/') await writeFile('dist/.nojekyll', '');
