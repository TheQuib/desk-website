// Stops a deploy that would put a broken site up. Run by .github/workflows/deploy.yml.
import { existsSync, readFileSync } from 'node:fs';
import { FORM_ID, HELP_DESK } from './site/config.js';

const problems = [];
if (!/^https:\/\/[^/]+$/.test(HELP_DESK)) problems.push('Set HELP_DESK in site/config.js, such as https://help.example.com.');
if (!/^f_\w+$/.test(FORM_ID)) problems.push('Set FORM_ID in site/config.js.');

const html = readFileSync('site/index.html', 'utf8');
for (const [, file] of html.matchAll(/(?:src|href|srcset)="(?!https?:|#)([^"]+)"/g)) {
  if (!existsSync(`site/${file}`)) problems.push(`site/${file} is missing.`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Ready to deploy.');
