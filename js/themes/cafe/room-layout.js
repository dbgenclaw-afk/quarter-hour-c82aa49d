// Works out where everything in the cafe stands for any screen shape.
// Pure sums in real pixels, so labels can be placed from the same numbers
// the art is drawn with.
import { topOf, HAT_TOP } from './art/plush.js';
import { clamp } from './stage.js';

const FOOT = 100; // from an animal's middle to its feet

// Sizes that are known before any text is measured.
export function frameOf({ w, h, safe, phone, tall }) {
  const k = tall ? clamp(w / 820, 0.5, 1.25) : clamp(Math.min(w / 1180, h / 820), 0.45, 1.35);
  const pad = Math.max(phone ? 14 : 24, 48 * k * (tall ? 0.75 : 1)) + (tall ? 0 : safe.left);
  const x0 = tall ? 0 : (440 / 1180) * w;
  const navH = 56 + (phone ? 10 : 16) + safe.bottom;
  const gap = phone ? 10 : 14;
  // Awning scale is a little smaller on short screens to leave more room.
  const awning = 108 * k + safe.top;
  const seatSpan = tall ? w : w - x0 - safe.right;
  const seats = tall ? [w * 0.2, w * 0.8] : [x0 + seatSpan * 0.453, x0 + seatSpan * 0.757];
  const chefX = tall ? w / 2 : x0 + seatSpan * 0.176;
  const floorSpan = tall ? w : x0 - 6;
  const floor = tall ? [w * 0.27, w * 0.73] : [safe.left + 14 + (floorSpan - safe.left - 14) * 0.25, safe.left + 14 + (floorSpan - safe.left - 14) * 0.75];
  const seatLabel = tall ? (w - gap * 3) / 2 : Math.min(300, (seatSpan * 0.243 - gap) * 2, seatSpan * 0.37);
  const floorLabel = tall ? Math.min(330, (w - gap * 3) / 2) : (floorSpan - safe.left - 14) / 2 - gap;
  return { w, h, safe, phone, tall, k, pad, x0, navH, gap, awning, seats, chefX, floor, seatLabel, floorLabel };
}

// needs: {textBottom, frontH, floorH, animals:[seat, seat, floor, floor], clock}
export function arrange(f, { textBottom, frontH, floorH, animals, clock = true, night = false }) {
  const { w, h, k, tall, safe } = f;
  const wood = 38 * k;
  const tops = animals.map((a) => (a ? -topOf(a.kind) : 0));
  const seatTop = Math.max(tops[0] || 104, tops[1] || 104);
  const floorTop = Math.max(tops[2] || 104, tops[3] || 104);
  const tuck = floorH ? 24 : 0; // how much of a waiting animal its label covers
  let counterTop; let front; let s; let sf; let floorFeet; let labelTop; let dial;

  if (tall) {
    const hasFloor = animals[2] || animals[3];
    const bottom = h - f.navH - (floorH ? 4 : 14 * k);
    const room = bottom - textBottom - wood - frontH - floorH - 16 * k;
    // Chef with hat above the counter, waiting friends below it.
    const units = -HAT_TOP + FOOT + (hasFloor ? 0.9 * (floorTop + FOOT - tuck) : 0);
    s = clamp(room / units, 0.3, Math.min(1.25, w / 3 / 212));
    sf = s * 0.9;
    const spare = Math.max(0, room - s * units);
    const above = spare * 0.45;
    counterTop = textBottom + 8 * k + above + s * (-HAT_TOP + FOOT) - 6 * k;
    front = frontH + spare * 0.2;
    labelTop = bottom - floorH;
    floorFeet = labelTop + tuck * sf - (floorH ? 0 : 4 * k);
    if (hasFloor && floorH) {
      const free = labelTop - (counterTop + wood + front) - sf * (floorTop + FOOT - tuck);
      const lift = Math.max(0, free * 0.45);
      labelTop -= lift;
      floorFeet -= lift;
    }
    dial = clock ? { size: clamp(w * 0.21, 84, 190) } : null;
    if (dial) { dial.x = w - f.pad - safe.right - dial.size; dial.y = f.awning + 14 * k; }
  } else {
    front = Math.max(frontH, 130 * k);
    counterTop = h - f.navH - front - wood;
    const ceiling = f.awning + 14 * k + (night ? 40 * k : 0);
    const free = counterTop + 6 * k - ceiling;
    const wide = (w - f.x0 - safe.right) / 740;
    dial = clock ? { size: clamp(free - (seatTop + FOOT) * wide * 0.92 - 8, 96, 170 * k) } : null;
    s = clamp((free - (dial ? dial.size + 8 : 0)) / (seatTop + FOOT), 0.4, wide);
    s = Math.min(s, free / (-HAT_TOP + FOOT));
    if (dial) { dial.x = (f.seats[0] + f.seats[1]) / 2 + 97 * k - dial.size / 2; dial.y = ceiling + 4 * k; }
    labelTop = h - safe.bottom - 14 - floorH;
    floorFeet = floorH ? labelTop : h - safe.bottom - 32 * k;
    sf = clamp((floorFeet - textBottom - 12) / (floorTop + FOOT - tuck), 0.4, 0.82 * wide);
    floorFeet += tuck * sf;
  }
  const seatY = counterTop + 6 * k - FOOT * s;
  return {
    ...f, wood, front, counterTop, s, sf, labelTop, floorFeet, dial,
    frontTop: counterTop + wood,
    seatY,
    floorY: floorFeet - FOOT * sf,
    wallEnd: tall ? counterTop + wood + front : Math.min(floorFeet - 75 * k, counterTop + 84 * k + 40 * k),
    hatTop: seatY + HAT_TOP * s,
  };
}
