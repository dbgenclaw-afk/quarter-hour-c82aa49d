// Turns plain question text into safe HTML, with stacked fractions and a drawn box.

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => MAP[c]);

const BOX = '\u2610';
const part = (s) => (s === BOX ? '<i class="box"></i>' : s);
const spoken = (s) => (s === BOX ? 'box' : s === '?' ? 'question mark' : s);

export function fmt(text) {
  return esc(text)
    .replace(/(^|[^\d/])(\d+|\?|\u2610)\/(\d+|\?|\u2610)(?![\d/])/g, (_, before, n, d) => (
      `${before}<span class="fr" role="img" aria-label="${spoken(n)} over ${spoken(d)}"><i>${part(n)}</i><i>${part(d)}</i></span>`))
    .replace(/\u2610/g, '<span class="box" role="img" aria-label="box"></span>');
}

// "Clocks, Fractions and Tables"
export const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
