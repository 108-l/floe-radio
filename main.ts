import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = dirname(fileURLToPath(import.meta.url));
const dest = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (existsSync(dest) && readdirSync(dest).length) throw new Error('Choose an empty output directory.');
mkdirSync(dest, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(source, folder), join(dest, folder), { recursive: true });
}
const dossier = buildDossier(dest, {
  game_max_files: 993, game_path_max_bytes: 1000, game_max_bytes: 48 * 1024 ** 2,
  text_max_bytes: 160 * 1024, screenshots: { max: 4, max_bytes: 256 * 1024 }
});
if (dossier.length > 1536 * 1024) throw new Error('Dossier is larger than the curling limit.');
writeFileSync(join(dest, 'dossier.json'), dossier);
