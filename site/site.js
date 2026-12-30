import { brandFor } from './pebble/theme.js';
import { FORM_ID, HELP_DESK } from './config.js';

const $ = (id) => document.getElementById(id);

// --- the header --------------------------------------------------------------

const float = () => $('header').classList.toggle('floating', scrollY > 8);
addEventListener('scroll', float, { passive: true });
float();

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

// --- features to pick from ----------------------------------------------------

// Beside the list there is room for one sample, so exactly one stays open. On a
// phone they are cards to swipe, so all are open and their names aren't buttons.
const features = [...$('picker').children];
const phone = matchMedia('(max-width: 860px)');

function arrange() {
  const open = features.find((d) => d.open) ?? features[0];
  for (const d of features) {
    const name = d.querySelector('summary');
    if (phone.matches) {
      d.removeAttribute('name');
      d.open = true;
      name.tabIndex = -1;
      name.setAttribute('role', 'presentation');
    } else {
      d.open = d === open;
      d.name = 'techs';
      name.removeAttribute('tabindex');
      name.removeAttribute('role');
    }
  }
}
arrange();
phone.addEventListener('change', arrange);
$('picker').addEventListener('click', (e) => {
  const d = e.target.closest('summary')?.parentElement;
  if (!d) return;
  if (d.open) e.preventDefault();
  if (!phone.matches) $('picker').classList.remove('playing');
});

// A dot for each card.
const dots = features.map((d, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', d.querySelector('h3').textContent);
  b.addEventListener('click', () => $('picker').scrollTo({
    left: d.offsetLeft - features[0].offsetLeft,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  }));
  return b;
});
const row = document.createElement('div');
row.className = 'dots';
row.append(...dots);
$('picker').after(row);

function mark() {
  const { scrollLeft, scrollWidth, clientWidth } = $('picker');
  const step = features[1].offsetLeft - features[0].offsetLeft;
  // The last card stops at the right edge, before it reaches the left one.
  const end = scrollLeft > 0 && scrollLeft >= scrollWidth - clientWidth - 2;
  const at = end ? dots.length - 1 : step > 0 ? Math.round(scrollLeft / step) : 0;
  dots.forEach((b, i) => (i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
}
$('picker').addEventListener('scroll', mark, { passive: true });
mark();

// The line's animation in site.css is the timer. A click stops it for good.
$('picker').classList.add('playing', 'away');
$('picker').addEventListener('animationend', (e) => {
  if (e.animationName !== 'picker-fill') return;
  const next = features[(features.indexOf(e.target) + 1) % features.length];
  e.target.open = false;
  next.open = true;
});
new IntersectionObserver(([seen]) => {
  $('picker').classList.toggle('away', !seen.isIntersecting);
}, { threshold: 0.6 }).observe($('picker'));

// --- the contact form --------------------------------------------------------

// The form is one of Desk's own, so a message opens a ticket.
const form = document.createElement('div');
form.dataset.deskForm = FORM_ID;
form.dataset.heading = 'none';
form.dataset.theme = 'auto';
form.dataset.accent = COLORS[0][1];
const script = document.createElement('script');
script.src = `${HELP_DESK}/embed.js`;
script.async = true;
script.onerror = () => {
  form.innerHTML = `The form didn't load here. <a href="${HELP_DESK}/f/${FORM_ID}">Open it on its own page</a>.`;
};
$('form').append(form, script);
