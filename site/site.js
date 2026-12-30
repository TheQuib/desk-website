import { brandFor } from './pebble/theme.js';
import { FORM_ID, HELP_DESK } from './config.js';

const $ = (id) => document.getElementById(id);

// --- your name and color, on every sample ----------------------------------------------------

const COLORS = [
  ['Blue', '#2f4a86'],
  ['Teal', '#0f766e'],
  ['Green', '#3f6b2a'],
  ['Red', '#a3262a'],
  ['Purple', '#6b3fa0'],
  ['Yellow', '#f2c230'],
];

const TICKETS = [
  ["Printer won't print", 'Maria', 'info', 'In progress'],
  ['New volunteer needs a login', 'Devon', 'plain', 'Open'],
  ['Projector in the big room', 'Priya', 'plain', 'Open'],
  ["Can't get to the shared drive", 'Sam', 'info', 'In progress'],
  ['Laptop for the front desk', 'Elena', '', 'On hold'],
  ['Wi-Fi drops in the back office', 'Jordan', 'plain', 'Open'],
  ['Update the staff page', 'Chris', 'ok', 'Resolved'],
  ['Reset a password', 'Alex', 'ok', 'Resolved'],
];

$('list').innerHTML = TICKETS.map(([title, who, tone, status]) =>
  `<div class="row"><b>${title}</b><span class="who">${who}</span>` +
  `<span${tone === 'plain' ? '' : ` class="status ${tone}"`}>${status}</span></div>`).join('');

let color = COLORS[0][1];

function paint() {
  const root = document.documentElement;
  const dark = getComputedStyle(root).colorScheme.includes('dark');
  const { brand, ink, brandLine, brandInk } = brandFor(dark ? 'dark' : 'light', color);
  root.style.setProperty('--brand', brand);
  root.style.setProperty('--on-brand', ink);
  root.style.setProperty('--brand-line', brandLine);
  root.style.setProperty('--brand-ink', brandInk);
  for (const b of $('swatches').children) b.setAttribute('aria-pressed', String(b.dataset.color === color));
}

for (const [name, value] of COLORS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.color = value;
  b.setAttribute('aria-label', name);
  b.style.setProperty('--c', value);
  b.addEventListener('click', () => { color = value; paint(); });
  $('swatches').append(b);
}
paint();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);

function fill(what, text) {
  for (const el of document.querySelectorAll(`[data-${what}]`)) el.textContent = text;
}

function rename() {
  const name = $('org').value.trim() || 'Your organization';
  const host = name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '') || 'yourorganization';
  fill('org', name);
  fill('initial', [...name][0].toUpperCase());
  fill('address', `help.${host}.org`);
}
$('org').addEventListener('input', rename);
$('try').addEventListener('submit', (e) => e.preventDefault());
rename();

// --- the contact form --------------------------------------------------------

// The form is one of Desk's own, so a message opens a ticket.
if (HELP_DESK && FORM_ID) {
  const form = document.createElement('div');
  form.dataset.deskForm = FORM_ID;
  form.dataset.heading = 'none';
  form.dataset.theme = 'auto';
  const script = document.createElement('script');
  script.src = `${HELP_DESK}/embed.js`;
  script.async = true;
  script.onerror = () => {
    form.textContent = "The form didn't load. Reload the page and try again.";
  };
  $('form').append(form, script);
} else {
  // Shown until config.js is filled in. The deploy check stops this going live.
  $('form').innerHTML = `
    <p class="alert info">This is a sample. The form isn't connected yet.</p>
    <div class="field"><label for="c-name">Name</label><input type="text" id="c-name" disabled></div>
    <div class="field"><label for="c-email">Email</label><input type="email" id="c-email" disabled></div>
    <div class="field"><label for="c-org">Organization</label><input type="text" id="c-org" disabled></div>
    <div class="field"><label for="c-message">Message</label><textarea id="c-message" disabled></textarea></div>
    <button type="button" class="primary" disabled>Send message</button>`;
}
