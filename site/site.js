import { brandFor } from './pebble/theme.js';
import { FORM_ID, HELP_DESK } from './config.js';

const $ = (id) => document.getElementById(id);

// --- the header --------------------------------------------------------------

const float = () => $('header').classList.toggle('floating', scrollY > 8);
addEventListener('scroll', float, { passive: true });
float();

// --- links down the page -----------------------------------------------------

// The browser's own smooth scroll takes about as long for any distance, so a
// far jump flies by. This one takes longer the farther it goes.
let gliding = 0;
const stopGlide = () => { cancelAnimationFrame(gliding); gliding = 0; };
for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
  addEventListener(type, stopGlide, { passive: true });
}

function glide(hash) {
  stopGlide();
  const root = document.documentElement;
  const target = $(hash.slice(1));
  const gap = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  // Asked again on every frame, because the page can grow on the way.
  const goal = () => {
    const top = target ? target.getBoundingClientRect().top + scrollY - gap : 0;
    return Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
  };
  const from = scrollY;
  const time = Math.min(1600, 500 + Math.abs(goal() - from) / 4);
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, now - start) / time);
    const eased = (1 - Math.cos(Math.PI * t)) / 2;
    scrollTo({ top: from + (goal() - from) * eased, behavior: 'instant' });
    if (t < 1) { gliding = requestAnimationFrame(step); return; }
    gliding = 0;
    // The address and the keyboard's place on the page follow, as with any link.
    location.hash = hash;
  };
  gliding = requestAnimationFrame(step);
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  glide(link.hash);
});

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
const features = [...$('techs').children];
const phone = matchMedia('not all and (min-width: 768px)');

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

// As tall as the longest one makes it, or the tallest sample.
function measure() {
  if (phone.matches) return;
  const list = $('techs');
  const open = features.find((d) => d.open);
  list.classList.add('measuring');
  for (const d of features) { d.removeAttribute('name'); d.open = true; }
  const opened = features.map((d) => d.offsetHeight);
  const samples = features.map((d) => {
    const panel = d.querySelector('.vtabs-panel');
    const { paddingTop, paddingBottom } = getComputedStyle(panel);
    return panel.firstElementChild.offsetHeight + parseFloat(paddingTop) + parseFloat(paddingBottom);
  });
  for (const d of features) d.open = false;
  const closed = features.map((d) => d.offsetHeight);
  const words = Math.max(...opened.map((h, i) => h - closed[i]));
  list.style.setProperty('--tall', `${Math.ceil(Math.max(closed.reduce((a, b) => a + b) + words, ...samples))}px`);
  open.open = true;
  for (const d of features) d.name = 'techs';
  list.getBoundingClientRect(); // The browser has to see it without the animations first.
  list.classList.remove('measuring');
}
let width = 0;
new ResizeObserver(([entry]) => {
  if (entry.contentRect.width === width) return;
  width = entry.contentRect.width;
  measure();
}).observe($('techs'));
document.fonts.ready.then(measure);
$('techs').addEventListener('click', (e) => {
  const d = e.target.closest('summary')?.parentElement;
  if (!d) return;
  if (d.open) e.preventDefault();
  if (!phone.matches) $('techs').classList.remove('playing');
});

// A dot for each card.
const dots = features.map((d, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', d.querySelector('h3').textContent);
  b.addEventListener('click', () => $('techs').scrollTo({
    left: d.offsetLeft - features[0].offsetLeft,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  }));
  return b;
});
const row = document.createElement('div');
row.className = 'carousel-dots';
row.append(...dots);
$('techs').after(row);

function mark() {
  const { scrollLeft, scrollWidth, clientWidth } = $('techs');
  const step = features[1].offsetLeft - features[0].offsetLeft;
  // The last card stops at the right edge, before it reaches the left one.
  const end = scrollLeft > 0 && scrollLeft >= scrollWidth - clientWidth - 2;
  const at = end ? dots.length - 1 : step > 0 ? Math.round(scrollLeft / step) : 0;
  dots.forEach((b, i) => (i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
}
$('techs').addEventListener('scroll', mark, { passive: true });
mark();

// The line's animation in pebble.css is the timer. A click stops it for good.
$('techs').classList.add('playing', 'away');
$('techs').addEventListener('animationend', (e) => {
  if (e.animationName !== 'vtabs-fill') return;
  const next = features[(features.indexOf(e.target) + 1) % features.length];
  e.target.open = false;
  next.open = true;
});
new IntersectionObserver(([seen]) => {
  $('techs').classList.toggle('away', !seen.isIntersecting);
}, { threshold: 0.6 }).observe($('techs'));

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
