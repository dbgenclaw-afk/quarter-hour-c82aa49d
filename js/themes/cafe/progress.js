// Who has been met and who is in today, worked out only from the number of
// completed days. Nothing is stored, and a missed day changes nothing.
import { CHEF, CUSTOMERS } from './animals.js';
import { KINDS, FLAVOURS, TOPPINGS } from './art/food.js';

export const FIRST_DAY = 4; // customers on day one
export const EVERY = 3; // someone new on every third visit
export const SEATS = 4; // customers a day

const whole = (v) => Math.max(0, Math.floor(Number(v) || 0));
const arrivals = (visits) => Math.floor(whole(visits) / EVERY);
const newToday = (visits) => whole(visits) > 0 && whole(visits) % EVERY === 0;

export const metCount = (visits) => Math.min(CUSTOMERS.length, FIRST_DAY + arrivals(visits));
export const met = (visits) => [CHEF, ...CUSTOMERS.slice(0, metCount(visits))];

// Once everyone has been met, the menu grows by one on every third visit.
export const MENU_SIZE = KINDS.length * FLAVOURS.length * TOPPINGS.length;
export const menuCount = (visits) => Math.min(MENU_SIZE, Math.max(0, FIRST_DAY + arrivals(visits) - CUSTOMERS.length));
export function menuItem(i) {
  // Kind, flavour and topping all change each time. The lists repeat together
  // after 360, so the second half moves the topping along by one.
  const n = i % MENU_SIZE;
  return {
    kind: KINDS[(n * 2 + 1) % KINDS.length].id,
    flavour: FLAVOURS[(n * 3) % FLAVOURS.length].id,
    topping: TOPPINGS[(n * 3 + Math.floor((n * 2) / MENU_SIZE)) % TOPPINGS.length].id,
  };
}
export const menu = (visits) => Array.from({ length: menuCount(visits) }, (_, i) => menuItem(i));

// The visit when the last regular arrives.
const ALL_MET = (CUSTOMERS.length - FIRST_DAY) * EVERY;

// Who sits where, as positions in CUSTOMERS. While there are still regulars to
// meet, the new arrival comes first, then whoever has waited longest. After
// that everyone simply takes turns.
function seating(visits) {
  const last = CUSTOMERS.map(() => -1);
  let picks = [];
  for (let day = 0; day <= Math.min(visits, ALL_MET); day++) {
    const pool = metCount(day);
    const fresh = newToday(day) ? pool - 1 : -1;
    const wait = (i) => (i - (day % pool) + pool) % pool;
    picks = Array.from({ length: pool }, (_, i) => i)
      .sort((x, y) => (y === fresh) - (x === fresh) || last[x] - last[y] || wait(x) - wait(y))
      .slice(0, SEATS);
    picks.forEach((i) => { last[i] = day; });
  }
  if (visits <= ALL_MET) return picks;
  const queue = CUSTOMERS.map((_, i) => i).sort((x, y) => last[x] - last[y] || x - y);
  const from = ((visits - ALL_MET - 1) * SEATS) % queue.length;
  return Array.from({ length: SEATS }, (_, j) => queue[(from + j) % queue.length]);
}

export function today(visits) {
  const v = whole(visits);
  const picks = seating(v);
  const arrived = newToday(v) && metCount(v) > metCount(v - 1);
  const count = menuCount(v);
  const dish = newToday(v) && count > menuCount(v - 1) ? menuItem(count - 1) : null;
  const customers = picks.map((i, seat) => ({ ...CUSTOMERS[i], isNew: arrived && seat === 0, order: dish && seat === 0 ? dish : CUSTOMERS[i].order }));
  return { customers, newcomer: arrived ? customers[0] : null, dish };
}
