// The cafe itself: wallpaper, floor, counter, awning, lamp, clock and lights.
// Everything takes real pixels plus k, where k = 1 matches the 1180 by 820 design.
const n = (v) => +v.toFixed(1);
const each = (count, fn) => Array.from({ length: Math.max(0, count) }, (_, i) => fn(i)).join('');

export function wall(w, h, floorY, k) {
  const stripe = 80 * k;
  const tile = 60 * k;
  const rows = Math.ceil((h - floorY) / tile);
  const cols = Math.ceil(w / tile);
  return `<rect width="${w}" height="${h}" fill="#FFE3E1"/>${each(Math.ceil(w / stripe), (i) => `<rect x="${n(i * stripe)}" width="${n(stripe / 2)}" height="${n(floorY)}" fill="#FFECE9"/>`)}<rect y="${n(floorY)}" width="${w}" height="${n(h - floorY)}" fill="#FFFDFB"/>${each(rows, (j) => each(cols, (i) => ((i + j) % 2 ? `<rect x="${n(i * tile)}" y="${n(floorY + j * tile)}" width="${n(tile)}" height="${n(tile)}" fill="#F9C6CA"/>` : '')))}`;
}

// inset: the safe area above the awning, on devices with a status bar.
export function awning(w, k, inset = 0) {
  const count = Math.ceil(w / (80 * k));
  const tab = (i) => `M${i * 80} ${-inset / k - 20}H${i * 80 + 80}V74A40 34 0 0 1 ${i * 80} 74Z`;
  return `<g transform="translate(0 ${n(inset)}) scale(${n(k * 1000) / 1000})"><g opacity=".12" transform="translate(0 12)">${each(count, (i) => `<path d="${tab(i)}" fill="#4A2530"/>`)}</g>${each(count, (i) => `<path d="${tab(i)}" fill="${i % 2 ? '#FFF9F3' : '#E8606A'}"/><path d="M${i * 80 + 73} 70A33 27 0 0 1 ${i * 80 + 7} 70" fill="none" stroke="${i % 2 ? '#E8A0A5' : '#FFD9D9'}" stroke-width="3" stroke-dasharray="6 6"/>`)}</g>`;
}
export const awningHeight = (k, inset = 0) => 108 * k + inset;

// A hanging lamp. top is where the cord starts, bottom is the bulb.
export function lamp(x, top, bottom, k) {
  return `<path d="M${n(x)} ${n(top)}V${n(bottom - 50 * k)}" stroke="#8A5A66" stroke-width="${n(5 * k)}"/><g transform="translate(${n(x)} ${n(bottom)}) scale(${n(k * 100) / 100})"><path d="M-50-11C-48-49-20-61 0-61S48-49 50-11Z" fill="#7FC7B0"/><path d="M-40-19C-36-41-18-51 0-51" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/><ellipse cy="-10" rx="20" ry="10" fill="#FFE9A8"/></g>`;
}

// The counter runs from x0 off the right edge. top is the wooden bench top.
export function counter(x0, w, top, frontH, k) {
  const wood = 38 * k;
  const open = x0 <= 0;
  const left = open ? 0 : x0 + 14 * k;
  return `<rect x="${n(left)}" y="${n(top + 26 * k)}" width="${n(w - left)}" height="${n(frontH + wood - 26 * k)}" fill="#FFF4DF"/>${each(Math.ceil((w - x0) / (62 * k)), (i) => `<path d="M${n(x0 + (74 + i * 62) * k)} ${n(top + 44 * k)}V${n(top + wood + frontH)}" stroke="#F0DCC0" stroke-width="${n(5 * k)}"/>`)}<rect x="${n(open ? -30 : x0)}" y="${n(top)}" width="${n(w - x0 + 60)}" height="${n(wood)}" rx="${n(16 * k)}" fill="#C98B5E"/><path d="M${n(Math.max(0, x0) + 16 * k)} ${n(top + 11 * k)}H${w}" stroke="#E3B08A" stroke-width="${n(6 * k)}" stroke-linecap="round"/>`;
}

export function shelf(x, y, width, k) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(14 * k)}" rx="${n(7 * k)}" fill="#C98B5E"/><path d="M${n(x + 10 * k)} ${n(y + 4 * k)}H${n(x + width - 10 * k)}" stroke="#E3B08A" stroke-width="${n(3 * k)}" stroke-linecap="round"/>`;
}

export function fairyLights(w, k, y) {
  const span = 300 * k;
  const drop = (x) => { const p = x / span; return Math.sin((p % 1) * Math.PI) * (Math.floor(p) % 2 ? -14 : 28) * k; };
  let d = `M0 ${n(y)}`;
  for (let x = 0; x <= w + 12; x += 12) d += `L${n(x)} ${n(y + drop(x))}`;
  return `<path d="${d}" fill="none" stroke="#7A5560" stroke-width="${n(4 * k)}"/>${each(Math.ceil(w / (59 * k)), (i) => { const x = (30 + i * 59) * k; const cy = y + drop(x) + 6 * k; return `<circle cx="${n(x)}" cy="${n(cy)}" r="${n(16 * k)}" fill="#FFD97A" opacity=".35"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(7 * k)}" fill="#FFF0B8"/>`; })}`;
}

const polar = (a, r) => [100 + r * Math.sin((a * Math.PI) / 180), 100 - r * Math.cos((a * Math.PI) / 180)].map((v) => v.toFixed(1)).join(' ');
export const hourTurn = (date) => (date.getHours() % 12) * 30 + date.getMinutes() / 2;
export const minuteTurn = (date) => date.getMinutes() * 6;

export function wallClock(date) {
  const ink = '#4A2530';
  const marks = each(60, (i) => `<path d="M${polar(i * 6, 90)}L${polar(i * 6, i % 5 ? 86 : 81)}" stroke="${ink}" stroke-width="${i % 5 ? 1.3 : 3.5}" stroke-linecap="round"/>`);
  const numbers = each(12, (i) => { const [x, y] = polar((i + 1) * 30, 68).split(' '); return `<text x="${x}" y="${+y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="${ink}">${i + 1}</text>`; });
  return `<circle cx="100" cy="100" r="95" fill="#FFFDF6" stroke="#8A5A66" stroke-width="8"/>${marks}${numbers}<path class="hand-hour" d="M100 106V56" transform="rotate(${hourTurn(date)} 100 100)" stroke="#B4232C" stroke-width="9" stroke-linecap="round"/><path class="hand-minute" d="M100 110V26" transform="rotate(${minuteTurn(date)} 100 100)" stroke="#1259B8" stroke-width="5.5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="${ink}"/>`;
}
