// Copies Pebble and its typeface from the installed packages into site/pebble, which isn't in git.
// Run by `npm run dev` and the workflows in .github/workflows.
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const pebble = 'node_modules/pebble';
const font = 'node_modules/@fontsource-variable/instrument-sans';
const files = {
  'tokens.css': `${pebble}/tokens.css`,
  'pebble.css': `${pebble}/pebble.css`,
  'theme.js': `${pebble}/theme.js`,
  'LICENSE': `${pebble}/LICENSE`,
  'instrument-sans.woff2': `${font}/files/instrument-sans-latin-wght-normal.woff2`,
  'instrument-sans-LICENSE': `${font}/LICENSE`,
};

const missing = Object.values(files).filter((file) => !existsSync(file));
if (missing.length) {
  console.error(`Run npm install. If these are still missing, Pebble has moved them:\n${missing.join('\n')}`);
  process.exit(1);
}

rmSync('site/pebble', { recursive: true, force: true });
mkdirSync('site/pebble');
for (const [name, file] of Object.entries(files)) copyFileSync(file, `site/pebble/${name}`);
