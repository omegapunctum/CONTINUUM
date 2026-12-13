import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import packet from '../src/atlas/architecture-pilot.json' with { type: 'json' };
import { release } from './architecture-release.mjs';

const output = process.argv[2];
if (!output) throw new Error('Supply an output directory');
const files = release(packet);
mkdirSync(output, { recursive: true });
for (const [file, data] of Object.entries(files)) writeFileSync(join(output, file), data);
