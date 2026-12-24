// Builds one soft plush animal as SVG markup.
import { SPECIES } from './species.js';
import { lighter, darker } from './colour.js';

const EGG = 'M0-104C58-104 92-56 98 8 104 74 62 100 0 100-62 100-104 74-98 8-92-56-58-104 0-104Z';
const STITCH = 'M0 -99C54-99 86-54 92 8 98 70 58 94 0 94-58 94-98 70-92 8-86-54-54-99 0-99Z';
const INK = '#2B1C22';
let uid = 0;

export const CHEF_HAT = '<path d="M-50-92C-90-100-84-146-48-140-42-170 42-170 48-140 84-146 90-100 50-92Z" fill="#fff"/><path d="M-20-104V-128M4-102V-134M26-104V-124" stroke="#E6DCDC" stroke-width="5" stroke-linecap="round"/><path d="M-52-96Q0-108 52-96V-78Q0-90-52-78Z" fill="#F29AA3"/><path d="M-46-86Q0-98 46-86" stroke="#fff" stroke-width="3" stroke-dasharray="5 5" fill="none"/>';
export const HAT_TOP = -166;
export const topOf = (kind) => SPECIES[kind].top;

// Three pairs of eyes, swapped by class: open, closed (asleep) and happy.
function eyes({ x = 40, y = -14, light = false, ring = false } = {}) {
  const lid = light ? '#fff' : INK;
  const arc = (cx, dy, h) => `<path d="M${cx - 11} ${y + dy}q11 ${h} 22 0" stroke="${ring && cx > 0 ? '#fff' : lid}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
  const each = (fn) => fn(-x) + fn(x);
  const open = light
    ? each((cx) => `<ellipse cx="${cx}" cy="${y}" rx="9.5" ry="11" fill="#fff"/><circle cx="${cx}" cy="${y + 1}" r="5.5" fill="${INK}"/>`)
    : each((cx) => `${ring && cx > 0 ? `<ellipse cx="${cx}" cy="${y}" rx="13.5" ry="15" fill="#fff"/>` : ''}<ellipse cx="${cx}" cy="${y}" rx="9.5" ry="11" fill="${INK}"/><circle cx="${cx + 3}" cy="${y - 4}" r="3.4" fill="#fff"/>`);
  return `<g class="eye-open">${open}</g><g class="eye-shut">${each((cx) => arc(cx, 0, 11))}</g><g class="eye-happy">${each((cx) => arc(cx, 5, -14))}</g>`;
}

// options: hat (markup), shadow (a colour: draw only the outline shape), id
export function plush(kind, x, y, scale, { hat = '', shadow = '', id = kind } = {}) {
  const s = SPECIES[kind];
  const egg = s.egg || EGG;
  const defs = [];
  const shade = (colour) => {
    const gid = `cafe-g${uid++}`;
    defs.push(`<radialGradient id="${gid}" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${lighter(colour, 0.32)}"/><stop offset=".5" stop-color="${colour}"/><stop offset="1" stop-color="${darker(colour, 0.78)}"/></radialGradient>`);
    return `url(#${gid})`;
  };
  let clipId = '';
  const k = {
    c: s.c, b: s.b, d: s.d, f: shade(s.c), g: shade,
    get clip() {
      if (!clipId) {
        clipId = `cafe-c${uid++}`;
        defs.push(`<clipPath id="${clipId}"><path d="${egg}"/></clipPath>`);
      }
      return `url(#${clipId})`;
    },
  };
  const part = (name) => (s[name] ? s[name](k) : '');
  const [dx, dy, small] = s.fit || [0, 0, 1];
  const fit = (inner) => (s.fit ? `<g transform="translate(${dx} ${dy}) scale(${small})">${inner}</g>` : inner);
  const at = `translate(${x} ${y}) scale(${scale})`;

  if (shadow) {
    const flat = `${part('under')}${s.shell && kind === 'snail' ? part('shell') : ''}${fit(`${part('stalks')}<path d="${egg}" fill="${shadow}"/>${part('over')}`)}`
      .replace(/fill="(?!none)[^"]*"/g, `fill="${shadow}"`)
      .replace(/stroke="[^"]*"/g, `stroke="${shadow}"`);
    return `<g transform="${at}">${flat}</g>`;
  }

  const belly = s.belly === false ? '' : `<path d="M0 34C40 34 58 56 56 78 40 98 20 99 0 99-20 99-40 98-56 78-58 56-40 34 0 34Z" fill="${s.b}"/>`;
  const stitch = `<path d="${s.egg || STITCH}"${s.egg ? ' transform="translate(0 -1) scale(.94)"' : ''} fill="none" stroke="${darker(s.c, 0.7)}" stroke-width="2.5" stroke-dasharray="7 7" opacity=".55"/>`;
  const blush = s.cheeks === undefined ? 0.45 : s.cheeks;
  const cheeks = blush ? [-1, 1].map((q) => `<ellipse cx="${q * (s.cheekX || 66)}" cy="${s.cheekY || 12}" rx="13" ry="8" fill="#F27D92" opacity="${blush}"/>`).join('') : '';
  const body = part('under') + part('shell') + fit(
    `${part('stalks')}<path d="${egg}" fill="${k.f}"/>${belly}${part('face')}${stitch}${cheeks}${part('over')}${part('detail')}${part('nose')}${eyes(s.eyes)}`,
  ) + hat;
  return `<g class="plush" data-animal="${id}" transform="${at}"><g class="plush-body"><defs>${defs.join('')}</defs>${body}</g></g>`;
}
