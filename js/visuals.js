// Draws every picture type listed at the top of engine/engine.js as an SVG string.
// Before checking, labels say what kind of picture it is and nothing that answers
// the question. With reveal (after checking), they say what it shows.
//
// Colours come from the theme: --ink, --accent and --panel, plus two optional
// extras, --pic (coloured parts) and --pic-2 (the second colour).

import { esc } from './text.js';

const BOX = '\u2610';
const f = (n) => String(Math.round(n * 100) / 100);
const two = (n) => String(n).padStart(2, '0');
const some = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function svg(w, h, label, body, cls = '') {
  return `<svg class="pic ${cls}" viewBox="0 0 ${f(w)} ${f(h)}" style="--ar:${f(w)}/${f(h)}" role="img" aria-label="${esc(label)}">${body}</svg>`;
}
const text = (x, y, s, size = 22, { cls = '', anchor = 'middle' } = {}) => (
  `<text class="${cls}" x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`);
const rect = (x, y, w, h, cls, r = 4) => (
  `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}"/>`);
const line = (x1, y1, x2, y2, cls = 'v-line') => `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}"/>`;

// The fonts have no box sign, so it is drawn.
const wide = (s, size) => [...s].reduce((n, c) => n + (/[ .,:'’il1]/.test(c) ? 0.36 : 0.62), 0) * size;
function sum(x, y, s, size) {
  if (!s.includes(BOX)) return text(x, y, s, size, { cls: 'v-num' });
  const [a, b] = s.split(BOX);
  const side = size * 0.95;
  const left = x - (wide(a, size) + side + wide(b, size)) / 2;
  const at = left + wide(a, size);
  return `${a.trim() ? text(at - size * 0.25, y, a.trim(), size, { cls: 'v-num', anchor: 'end' }) : ''}`
    + rect(at, y - size * 0.84, side, side, 'v-box', 3)
    + `${b.trim() ? text(at + side + size * 0.25, y, b.trim(), size, { cls: 'v-num', anchor: 'start' }) : ''}`;
}

// ---- clock ----

const polar = (deg, r) => [100 + r * Math.sin((deg * Math.PI) / 180), 100 - r * Math.cos((deg * Math.PI) / 180)];
export const handAngles = (h, m) => [(h % 12) * 30 + m / 2, m * 6];

function marks() {
  let s = '';
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    const [x1, y1] = polar(i * 6, 90);
    const [x2, y2] = polar(i * 6, big ? 81 : 86);
    s += `<path class="dial-mark" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke-width="${big ? 3.5 : 1.3}"/>`;
  }
  return s;
}
// Drawn after the hands, so the long hand never hides the number it points to.
function numerals() {
  let s = '';
  for (let i = 1; i <= 12; i++) {
    const [x, y] = polar(i * 30, 68);
    s += `<text class="dial-num" x="${f(x)}" y="${f(y + 7)}" font-size="20" text-anchor="middle">${i}</text>`;
  }
  return s;
}
const face = () => `<circle class="dial-face" cx="100" cy="100" r="95"/>${marks()}`;

export function dialBody(h, m) {
  const [ha, ma] = handAngles(h, m);
  return `${face()}<path class="dial-hour" d="M100 106V56" transform="rotate(${ha} 100 100)"/>`
    + `<path class="dial-minute" d="M100 110V20" transform="rotate(${ma} 100 100)"/>${numerals()}<circle class="dial-pin" cx="100" cy="100" r="6"/>`;
}

function clock({ h, m }, reveal) {
  const said = reveal ? `Clock showing ${h}:${two(m)}` : 'Clock with a short hand and a long hand';
  return svg(200, 200, said, dialBody(h, m), 'pic-clock');
}

function clockface() {
  let s = '';
  for (let i = 0; i < 12; i++) {
    const [x, y] = polar(i * 30, 113);
    s += `<text class="v-min" x="${f(x)}" y="${f(y + 4.5)}" font-size="13" text-anchor="middle">${i * 5}</text>`;
  }
  return `<svg class="pic pic-clock" viewBox="-24 -24 248 248" style="--ar:1/1" role="img" aria-label="Clock face with the minutes counted in fives round the edge">${face()}${numerals()}${s}</svg>`;
}

const digital = ({ text: t }) => svg(360, 150, `Digital clock: ${t}`,
  rect(30, 20, 300, 110, 'v-screen', 14) + text(180, 96, t, t.length > 6 ? 58 : 68, { cls: 'v-num v-onscreen' }), 'pic-short');

// ---- time ----

function timeline({ points, jumps }, reveal) {
  const W = 460;
  const pts = points.slice().sort((a, b) => a.at - b.at);
  const lo = pts[0].at;
  const span = pts.at(-1).at - lo || 1;
  const edge = 50;
  const room = W - edge * 2;
  let xs = pts.map((p) => (pts.length === 1 ? edge : edge + (room * (p.at - lo)) / span));
  const gap = Math.min(...xs.slice(1).map((x, i) => x - xs[i]), Infinity);
  // Labels must not touch, so very close times are spread out evenly.
  if (gap < 105) xs = pts.map((_, i) => edge + (room * i) / (pts.length - 1));
  const at = (v) => {
    const i = pts.findIndex((p) => p.at === v);
    return i >= 0 ? xs[i] : edge + (room * (v - lo)) / span;
  };
  const y = 112;
  let s = line(16, y, W - 16, y);
  for (const j of jumps) {
    const a = at(j.from);
    const b = at(j.to);
    const mid = (a + b) / 2;
    const top = y - 66;
    s += `<path class="v-jump" d="M${f(a)} ${y - 6}Q${f(mid)} ${top - 14} ${f(b)} ${y - 6}"/>`;
    const dir = b > a ? -1 : 1;
    s += `<path class="v-arrow" d="M${f(b)} ${y - 4}l${dir * 4} -15 ${dir * 10} 9z"/>`;
    s += text(mid, top - 4, j.label, 22, { cls: 'v-strong' });
  }
  pts.forEach((p, i) => { s += line(xs[i], y - 10, xs[i], y + 10) + text(xs[i], y + 38, p.label, 22, { cls: 'v-num' }); });
  const jumpText = jumps.map((j) => (j.label === '?' ? 'a jump of unknown size' : `a jump of ${j.label}`));
  const said = `Time line with ${pts.map((p) => p.label).join(', ')}${reveal && jumpText.length ? `, and ${jumpText.join(', ')}` : ''}`;
  return svg(W, 166, said, s, 'pic-short');
}

function timetable({ services, rows }) {
  const first = 128;
  const col = 84;
  const rh = 46;
  const W = first + col * services.length;
  const H = rh * (rows.length + 1);
  let s = '';
  rows.forEach((_, i) => { if (i % 2 === 0) s += rect(0, rh * (i + 1), W, rh, 'v-band', 0); });
  services.forEach((name, i) => { s += text(first + col * (i + 0.5), 30, name, name.length > 7 ? 16.5 : 19, { cls: 'v-strong' }); });
  rows.forEach((r, i) => {
    const y = rh * (i + 1) + 30;
    s += text(8, y, r.stop, r.stop.length > 10 ? 18 : 20, { cls: 'v-strong', anchor: 'start' });
    r.times.forEach((t, k) => { s += text(first + col * (k + 0.5), y, t, 21); });
  });
  s += line(0, rh, W, rh, 'v-thin');
  const said = `Timetable. ${rows.map((r) => `${r.stop}: ${r.times.map((t, k) => `${services[k]} ${t}`).join(', ')}`).join('. ')}.`;
  return svg(W, H, said, s);
}

// ---- groups and fractions ----

function array({ rows, cols, split }, reveal) {
  const gapY = split ? 16 : 0;
  const cell = Math.min(420 / cols, 330 / rows, 46);
  const pad = Math.max(1.5, cell * 0.06);
  const W = Math.max(cell * cols, 180);
  const x0 = (W - cell * cols) / 2;
  let s = '';
  for (let r = 0; r < rows; r++) {
    const below = split > 0 && r >= split;
    for (let c = 0; c < cols; c++) {
      s += rect(x0 + c * cell + pad, r * cell + pad + (below ? gapY : 0), cell - pad * 2, cell - pad * 2, below ? 'v-fill2' : 'v-fill', Math.min(5, cell * 0.12));
    }
  }
  if (split) s += line(x0, split * cell + gapY / 2, x0 + cols * cell, split * cell + gapY / 2, 'v-dash');
  const said = reveal ? `${some(rows, 'row')} of ${cols}${split ? `, split after ${some(split, 'row')}` : ''}` : 'Equal rows of squares';
  return svg(W, rows * cell + gapY, said, s, rows * cell < 150 ? 'pic-short' : '');
}

function groups({ total, groups: n, take }, reveal) {
  const each = Math.floor(total / n);
  const extra = total - each * n;
  const inCols = each <= 3 ? Math.max(1, each) : each === 4 ? 2 : each <= 6 ? 3 : each <= 8 ? 4 : 5;
  const inRows = Math.max(1, Math.ceil(each / inCols));
  const gap = 10;
  const sizeFor = (cols) => {
    const lines = Math.ceil(n / cols);
    return Math.min(56, (440 - gap * (cols - 1)) / cols / (inCols + 0.5), (330 - gap * (lines - 1)) / lines / (inRows + 0.5));
  };
  // The layout with the biggest dots, keeping rows of groups even when it can.
  const even = Array.from({ length: n }, (_, i) => i + 1).filter((c) => n % c === 0 || (n > 4 && c > 2 && n % c >= c - 2));
  const across = even.reduce((best, c) => (sizeFor(c) >= sizeFor(best) ? c : best));
  const down = Math.ceil(n / across);
  const dot = sizeFor(across);
  const bw = dot * (inCols + 0.5);
  const bh = dot * (inRows + 0.5);
  const W = Math.max(200, bw * across + gap * (across - 1));
  const H = bh * down + gap * (down - 1);
  const x0 = (W - (bw * across + gap * (across - 1))) / 2;
  let s = '';
  for (let g = 0; g < n; g++) {
    const x = x0 + (g % across) * (bw + gap);
    const y = Math.floor(g / across) * (bh + gap);
    const on = g < take;
    s += rect(x, y, bw, bh, on ? 'v-group v-on' : 'v-group', 8);
    for (let k = 0; k < each + (g < extra ? 1 : 0); k++) {
      s += `<circle class="${on || !take ? 'v-fill' : 'v-soft'}" cx="${f(x + dot * (0.75 + (k % inCols)))}" cy="${f(y + dot * (0.75 + Math.floor(k / inCols)))}" r="${f(dot * 0.38)}"/>`;
    }
  }
  const said = reveal ? `${total} dots in ${some(n, 'equal group')}${take ? `, ${take} coloured` : ''}` : `${some(n, 'equal group')} of dots`;
  return svg(W, H, said, s, H < 150 ? 'pic-short' : '');
}

function bars({ rows }, reveal) {
  const W = 440;
  const named = reveal && rows.length > 1;
  const x0 = named ? 66 : 0;
  const bw = W - x0 - 4;
  const count = rows.reduce((n, r) => n + Math.max(1, Math.ceil(r.n / r.d)), 0);
  const h = Math.min(rows.length === 1 && count === 1 ? 84 : 60, (300 - 18 * (rows.length - 1)) / count - 8);
  let y = 2;
  let s = '';
  for (const r of rows) {
    const wholes = Math.max(1, Math.ceil(r.n / r.d));
    if (named) {
      const my = y + (wholes * (h + 8) - 8) / 2;
      s += text(28, my - 6, r.n, 22, { cls: 'v-num' }) + line(12, my + 1, 44, my + 1, 'v-thin') + text(28, my + 23, r.d, 22, { cls: 'v-num' });
    }
    for (let k = 0; k < wholes; k++) {
      const cw = bw / r.d;
      for (let i = 0; i < r.d; i++) s += rect(x0 + 2 + i * cw, y, cw, h, k * r.d + i < r.n ? 'v-part v-on' : 'v-part', 0);
      s += rect(x0 + 2, y, bw, h, 'v-outline', 3);
      y += h + 8;
    }
    y += 10;
  }
  const said = reveal
    ? rows.map((r) => `Bar cut into ${r.d} equal parts, ${r.n} coloured`).join('. ')
    : `${rows.length > 1 ? `${rows.length} bars` : 'A bar'} cut into equal parts, with some coloured`;
  return svg(W, Math.max(y - 16, named ? 64 : 0), said, s, y < 170 ? 'pic-short' : '');
}

const value = (v) => (v && typeof v === 'object' ? v.n / v.d : Number(v));

function numberline({ from, to, parts, points, jumps = [] }, reveal) {
  const W = 460;
  const x = (v) => 26 + ((W - 52) * (v - from)) / (to - from);
  const y = 100;
  let s = line(12, y, W - 12, y);
  for (let i = 0; i <= (to - from) * parts; i++) {
    const big = i % parts === 0;
    const at = x(from + i / parts);
    s += line(at, y - (big ? 14 : 8), at, y + (big ? 14 : 8), big ? 'v-line' : 'v-thin');
    if (big) s += text(at, y + 42, from + i / parts, 24, { cls: 'v-num' });
  }
  for (const j of jumps) {
    const a = x(value(j.from));
    const b = x(value(j.to));
    s += `<path class="v-jump" d="M${f(a)} ${y - 10}Q${f((a + b) / 2)} ${y - 74} ${f(b)} ${y - 10}"/>${text((a + b) / 2, y - 50, j.label ?? '', 20, { cls: 'v-strong' })}`;
  }
  for (const p of points) {
    const at = x(p.n / p.d);
    s += `<path class="v-arrow" d="M${f(at)} ${y - 6}l-11 -20h7v-22h8v22h7z"/>${text(at, y - 58, p.label ?? '', 28, { cls: 'v-strong' })}`;
  }
  const said = `Number line from ${from} to ${to}, with ${parts} equal spaces between whole numbers${points.length ? ' and an arrow' : ''}${reveal && points.length ? ` at ${points.map((p) => `${p.n} over ${p.d}`).join(', ')}` : ''}`;
  return svg(W, 150, said, s, 'pic-short');
}

// ---- number work ----

function partwhole({ whole, parts }) {
  const W = 440;
  const h = 74;
  const known = parts.map((p) => (p === null ? null : Math.max(p, 0)));
  const total = whole ?? known.reduce((a, b) => a + (b ?? 0), 0);
  const sum0 = known.reduce((a, b) => a + (b ?? 0), 0);
  // Any missing part is drawn at one fixed size, so its width gives nothing away.
  const missing = known.includes(null);
  const shares = missing ? known.map(() => 1 / parts.length) : known.map((p) => Math.min(0.72, Math.max(0.28, p / (sum0 || 1))));
  const all = shares.reduce((a, b) => a + b, 0);
  const cell = (x, y, w, v) => rect(x + 2, y + 2, w - 4, h - 4, v === null ? 'v-gap' : 'v-tint', 8) + text(x + w / 2, y + h / 2 + 11, v === null ? '?' : v, 30, { cls: 'v-num' });
  let s = cell(0, 0, W, whole);
  let x = 0;
  shares.forEach((share, i) => {
    const w = (W * share) / all;
    s += cell(x, h + 6, w, parts[i]);
    x += w;
  });
  const say = (v) => (v === null ? 'a missing number' : v);
  return svg(W, h * 2 + 6, `Whole: ${say(whole)}. Parts: ${parts.map(say).join(' and ')}`, s, total ? 'pic-short' : 'pic-short');
}

function balance({ left, right }) {
  const s = `${rect(4, 22, 200, 76, 'v-tint', 10)}${rect(236, 22, 200, 76, 'v-tint', 10)}${sum(104, 70, left, 28)}${sum(336, 70, right, 28)}`
    + `${line(10, 112, 430, 112)}${line(104, 98, 104, 112)}${line(336, 98, 336, 112)}<path class="v-fill" d="M220 114l34 52h-68z"/>`;
  const say = (t) => t.replace(BOX, 'box');
  return svg(440, 170, `Balance: ${say(left)} is the same as ${say(right)}`, s, 'pic-short');
}

function steps({ lines }) {
  const longest = Math.max(...lines.map((l) => wide(l, 1)));
  const size = Math.min(40, 420 / longest);
  const gap = size * 1.55;
  return svg(440, gap * lines.length + 14, lines.map((l) => l.replace(BOX, 'box')).join('. '),
    lines.map((l, i) => sum(220, gap * (i + 0.72) + 7, l, size)).join(''), lines.length < 3 ? 'pic-short' : '');
}

function placevalue({ columns, rows }, reveal) {
  const cw = 440 / columns.length;
  const top = 58;
  const rh = 62;
  let s = '';
  columns.forEach((c, i) => {
    const words = c.split(' ');
    const size = cw < 95 ? 16.5 : 19;
    words.forEach((word, k) => { s += text(cw * (i + 0.5), top - 14 - (words.length - 1 - k) * 20, word, size, { cls: 'v-strong' }); });
  });
  rows.forEach((r, k) => r.forEach((d, i) => {
    s += rect(cw * i + 3, top + k * rh + 3, cw - 6, rh - 6, 'v-tint', 8);
    if (String(d).trim()) s += text(cw * (i + 0.5), top + k * rh + 43, d, 34, { cls: 'v-num' });
  }));
  const say = (r) => r.map((d, i) => `${String(d).trim() || 'empty'} ${columns[i]}`).join(', ');
  return svg(440, top + rows.length * rh, reveal ? `Place value chart. ${rows.map(say).join('. ')}` : `Place value chart: ${columns.join(', ')}`, s);
}

function area({ across, down }, reveal) {
  const x0 = 58;
  const y0 = 40;
  const spread = (vals, room, least) => {
    const all = vals.reduce((a, b) => a + b, 0);
    const raw = vals.map((v) => Math.max(least, (room * v) / all));
    const sumRaw = raw.reduce((a, b) => a + b, 0);
    return raw.map((r) => (r * room) / sumRaw);
  };
  const ws = spread(across, 378, 90);
  const hs = spread(down, down.length > 1 ? 210 : 110, 74);
  let s = '';
  let y = y0;
  hs.forEach((h, r) => {
    s += text(x0 - 14, y + h / 2 + 8, down[r], 24, { cls: 'v-num', anchor: 'end' });
    let x = x0;
    ws.forEach((w, c) => {
      if (!r) s += text(x + w / 2, y0 - 12, across[c], 24, { cls: 'v-num' });
      s += rect(x + 2, y + 2, w - 4, h - 4, 'v-tint', 4);
      if (reveal) s += text(x + w / 2, y + h / 2 + 9, across[c] * down[r], 26, { cls: 'v-num' });
      x += w;
    });
    y += h;
  });
  const said = `Rectangle split into parts: ${across.join(', ')} across and ${down.join(', ')} down${reveal ? `. The parts make ${down.flatMap((d) => across.map((a) => a * d)).join(', ')}` : ''}`;
  return svg(440, y + 2, said, s);
}

const DRAW = { clock, clockface, digital, timeline, timetable, array, groups, bars, numberline, partwhole, balance, steps, placevalue, area };
export const TYPES = Object.keys(DRAW);

export function drawVisual(v, reveal = false) {
  return v && Object.hasOwn(DRAW, v.type) ? DRAW[v.type](v, reveal) : '';
}
