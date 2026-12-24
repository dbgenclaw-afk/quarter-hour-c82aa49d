// Today's date and time. On localhost only, ?now=2027-02-01T09:00 starts the
// clock there and advance() moves it, so tests can change the day.

const isLocal = typeof location !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
export const TESTING = isLocal && new URLSearchParams(location.search).has('now');

let shift = 0;
if (TESTING) {
  const start = new Date(new URLSearchParams(location.search).get('now')).getTime();
  if (!Number.isNaN(start)) shift = start - Date.now();
}

export const now = () => new Date(Date.now() + shift);
export const advance = (ms) => { if (TESTING) shift += ms; };

export function localDate(d = now()) {
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
