import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';
import { previewData } from './preview-data.mjs';

const base = process.argv[2] ?? '/';
await build({ base, define: { __REVIEW_ADDITION__: JSON.stringify(previewData(process.env)) } });
for (const route of ['atlas', 'atlas/demo']) {
  const directory = 'dist/' + route;
  await mkdir(directory, { recursive: true });
  await copyFile('dist/index.html', directory + '/index.html');
}
if (base !== '/') await writeFile('dist/.nojekyll', '');
