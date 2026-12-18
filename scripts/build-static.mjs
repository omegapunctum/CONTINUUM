import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';
import { inventoryData, previewData } from './preview-data.mjs';

const base = process.argv[2] ?? '/';
const additions = previewData(process.env);
await build({ base, define: { __REVIEW_ADDITIONS__: JSON.stringify(additions) } });
if (additions) {
  await mkdir('dist/review', { recursive:true });
  await copyFile('src/tokens.css','dist/review/tokens.css');
  for (const name of ['index.html','review.css','review.mjs'])
    await copyFile('scripts/review/' + name,'dist/review/' + name);
  await writeFile('dist/review/data.mjs','export default ' + JSON.stringify(inventoryData(additions)));
}
for (const route of ['atlas', 'atlas/demo']) {
  const directory = 'dist/' + route;
  await mkdir(directory, { recursive: true });
  await copyFile('dist/index.html', directory + '/index.html');
}
if (base !== '/') await writeFile('dist/.nojekyll', '');
