// Draws the whole cafe from an arrangement: room, animals, counter and food.
import { wall, awning, lamp, counter, shelf } from './art/room.js';
import { plush, CHEF_HAT, topOf } from './art/plush.js';
import { food } from './art/food.js';
import { CHEF } from './animals.js';

// guests: [{kind, fed, order} or null] for seat, seat, floor, floor
export function drawRoom(a, { guests, dishes = [], over = '' }) {
  const { w, h, k, s, sf } = a;
  const seated = guests.slice(0, 2).map((g, i) => (g ? plush(g.kind, a.seats[i], a.seatY, s) : ''));
  const waiting = guests.slice(2, 4).map((g, i) => (g ? plush(g.kind, a.floor[i], a.floorY, sf) : ''));
  const chef = plush(CHEF.kind, a.chefX, a.seatY, s, { hat: CHEF_HAT, id: 'chef' });
  // Food stands beside each tummy, so it never hides a face.
  const plate = 0.62 * s;
  const seatFood = guests.slice(0, 2).map((g, i) => (g?.fed ? food(g.order, a.seats[i] + 66 * s, a.counterTop + 16 * k - 50 * plate, plate) : ''));
  // Food for friends on the floor sits beside them, clear of their faces.
  const floorFood = guests.slice(2, 4).map((g, i) => (g?.fed ? food(g.order, a.floor[i] + 92 * sf, a.floorFeet - 24 * sf - 50 * 0.55 * sf, 0.55 * sf) : ''));

  let hanging = '';
  if (!a.tall) {
    const bottom = Math.min(210 * k + a.safe.top, a.hatTop - 8);
    if (bottom > a.awning + 60 * k) hanging = lamp(a.chefX, a.awning - 18 * k, bottom, k);
  }
  // The newest things on the menu, on a shelf between the lamp and the clock.
  let onShelf = '';
  if (!a.tall && a.dial && dishes.length) {
    const left = a.chefX + 78 * k;
    const right = a.dial.x - 18 * k;
    const y = a.awning + 14 * k + a.dial.size * 0.68;
    const clear = a.seatY + topOf(guests[0]?.kind || 'bear') * s;
    const fits = Math.min(3, Math.floor((right - left) / (66 * k)));
    if (fits > 0 && y + 16 * k < clear) {
      const step = (right - left) / fits;
      onShelf = shelf(left, y, right - left, k) + dishes.slice(-fits).map((d, i) => food(d, left + step * (i + 0.5), y - 31 * k, 0.62 * k)).join('');
    }
  }
  return `${wall(w, h, a.wallEnd, k)}${seated.join('')}${chef}${counter(a.x0 || -20, w, a.counterTop, a.front, k)}${a.tall ? '' : skirt(a)}${hanging}${onShelf}${seatFood.join('')}${waiting.join('')}${floorFood.join('')}${awning(w, k, a.safe.top)}${over}`;
}

// Floor tiles in front of the counter on wide screens.
function skirt(a) {
  const top = a.frontTop + a.front;
  const t = 60 * a.k;
  let out = `<rect x="${a.x0}" y="${top}" width="${a.w - a.x0}" height="${a.h - top}" fill="#FFFDFB"/>`;
  const first = Math.floor(a.x0 / t);
  for (let j = 0; top + j * t < a.h; j++) {
    for (let i = first; i * t < a.w; i++) {
      const x = Math.max(a.x0, i * t);
      if ((i + j) % 2) out += `<rect x="${x.toFixed(1)}" y="${(top + j * t).toFixed(1)}" width="${((i + 1) * t - x).toFixed(1)}" height="${t.toFixed(1)}" fill="#F9C6CA"/>`;
    }
  }
  return out;
}
