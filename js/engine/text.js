// Small wording and number helpers shared by the generators.

export const BOX = '\u2610';

// Australian style: 4582, then a space from five digits on: 34 582.
export function num(n) {
  const s = String(n);
  return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, '\u00a0');
}

export const plural = (n, one, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;
export const mins = (n) => plural(n, 'minute');
export const pad = (n) => String(n).padStart(2, '0');
export const time = (h, m) => `${h}:${pad(m)}`;
export const nextHour = (h) => (h % 12) + 1;

// Minutes since midnight to 12-hour and 24-hour text.
export const t12 = (t) => time(Math.floor(t / 60) % 12 || 12, t % 60);
export const ampm = (t) => (t % 1440 < 720 ? 'am' : 'pm');
export const t12ap = (t) => `${t12(t)} ${ampm(t)}`;
export const t24 = (t) => `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`;

export function hm(total) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return mins(m);
  return m ? `${plural(h, 'hour')} ${mins(m)}` : plural(h, 'hour');
}

const PARTS = {
  2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'],
  5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'],
  9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'],
  15: ['fifteenth', 'fifteenths'], 16: ['sixteenth', 'sixteenths'],
  20: ['twentieth', 'twentieths'],
};
export const parts = (d, n = 2) => PARTS[d][n === 1 ? 0 : 1];
export const frac = (n, d) => `${n}/${d}`;

export const money = (cents) => `$${Math.floor(cents / 100)}.${pad(cents % 100)}`;
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
