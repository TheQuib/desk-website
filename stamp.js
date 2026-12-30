// Adds the version to every stylesheet, script and icon address, so a browser that saved the last
// version's files can't mix them with the new page. Run by .github/workflows/deploy.yml.
import { readFileSync, writeFileSync } from 'node:fs';

const version = process.argv[2];
if (!/^\w+$/.test(version ?? '')) {
  console.error('Give a version, such as: node stamp.js abc123');
  process.exit(1);
}

const files = {
  'site/index.html': /((?:href|src)="(?!https?:)[^"?]+\.(?:css|js|svg|ico|png))(?=")/g,
  'site/site.js': /(from '\.[^'?]+\.js)(?=')/g,
  'site/pebble/pebble.css': /(@import "[^"?]+\.css)(?=")/g,
};
for (const [file, address] of Object.entries(files)) {
  const before = readFileSync(file, 'utf8');
  const after = before.replace(address, `$1?v=${version}`);
  if (after === before) {
    console.error(`Nothing to stamp in ${file}.`);
    process.exit(1);
  }
  writeFileSync(file, after);
}
