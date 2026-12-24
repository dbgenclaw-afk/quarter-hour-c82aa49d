// The scout ship, and four base pieces for each world.
// Slot 0 is the pad at the back, 1 is on the right, 2 on the left, 3 at the front.

import { box, disc, rnd } from './voxel.js';

const WHITE = '#EFEADC';
const DARK = '#39424F';
const BLACK = '#2A323D';
const ORANGE = '#F0642D';
const CYAN = '#7DF3FF';
const STEEL = '#8E98A5';
const GOLD = '#FFD23F';
const LAMP = '#FFE27A';

const build = (f) => {
  const a = [];
  f(a);
  return a;
};
const ring = (x, y) => (Math.floor(Math.atan2(y, x) * 6 + 40) % 2 === 0);

export const scout = (wing = '#2C67C9') => build((a) => {
  box(a, -7, 6, -1, 1, 1, 3, (x, y, z) => {
    if (z === 3 && y && x < -5) return 0;
    if (z === 2 && y) return ORANGE;
    return rnd(x, y, z) > 0.88 ? '#B9BDC2' : WHITE;
  });
  box(a, -10, -8, 0, 0, 1, 2, WHITE);
  box(a, -8, -8, -1, 1, 1, 1, WHITE);
  box(a, -5, -1, -1, 1, 3, 3, '#2FB6D6');
  box(a, -4, -1, 0, 0, 4, 4, '#5AD3EC');
  for (const s of [-1, 1]) {
    for (let k = 2; k <= 8; k++) {
      for (let x = -2 + Math.floor((k - 2) * 0.8); x <= 5; x++) {
        a.push([x, k * s, 1, k === 5 || k === 6 ? wing : x === 5 ? DARK : WHITE]);
      }
    }
    for (let x = 0; x <= 7; x++) a.push([x - 1, 9 * s, 1, x < 2 ? ORANGE : DARK]);
    for (let x = 5; x <= 9; x++) {
      for (const y of [2, 3]) {
        for (let z = 1; z <= 3; z++) a.push([x, y * s, z, x === 9 ? (z === 2 ? CYAN : DARK) : STEEL, x === 9 && z === 2]);
      }
    }
    for (let x = 5; x <= 8; x++) for (let z = 4; z <= x - 2; z++) a.push([x, 3 * s, z, z > 4 ? ORANGE : WHITE]);
  }
});

const pad = (floor, edgeA, edgeB, glow) => build((a) => {
  box(a, -11, 11, -11, 11, 1, 1, (x, y) => {
    const d = Math.hypot(x, y);
    if (d >= 11.3) return 0;
    return d > 9.6 ? (ring(x, y) ? edgeA : edgeB) : floor(x, y, d);
  });
  if (glow) for (const v of a) if (v[3] === edgeA) v[4] = 1;
});

const wheels = (a, xs, y) => {
  for (const x of xs) for (const s of [-y, y]) box(a, x, x + 1, s, s, 1, 2, BLACK);
};
const dome = (a, r, colour) => box(a, -r, r, -r, r, 1, r + 1, (x, y, z) => {
  const d = Math.hypot(x, y, z - 1);
  return d > r + 0.3 || d < r - 1 ? 0 : colour(x, y, z);
});

/* Greenhold */
const deck = pad((x) => (x % 3 === 0 ? '#9A6B3F' : rnd(x, 4) > 0.5 ? '#C08A52' : '#B27D48'), '#F4F1E6', '#3E7F3A');
const windmill = build((a) => {
  disc(a, 0, 0, 3.8, 1, 1, '#8C949E');
  for (let z = 2; z <= 12; z++) disc(a, 0, 0, z < 6 ? 2.9 : z < 10 ? 2.3 : 1.6, z, z, WHITE);
  box(a, -1, 0, 2, 2, 2, 4, '#6E4427');
  disc(a, 0, 0, 2.3, 13, 13, '#C9503B');
  disc(a, 0, 0, 1.5, 14, 14, '#C9503B');
  a.push([0, 0, 15, '#C9503B']);
  // Four sails, two blocks wide, turning in front of the tower.
  for (let k = 1; k <= 8; k++) {
    for (const [y, z, p, q] of [[k, 0, 0, -1], [-k, 0, 0, 1], [0, k, 1, 0], [0, -k, -1, 0]]) {
      const c = k === 8 ? '#FFFFFF' : '#3F86F0';
      a.push([5, y, 11 + z, c]);
      if (k > 2) a.push([5, y + p, 11 + z + q, c]);
    }
  }
  box(a, 1, 5, 0, 0, 11, 11, GOLD);
  a.push([6, 0, 11, GOLD]);
});
const treehouse = build((a) => {
  box(a, -1, 1, -1, 1, 1, 5, (x, y, z) => (rnd(x, y, z) > 0.5 ? '#6E4427' : '#7C5030'));
  box(a, -5, 5, -5, 5, 6, 6, (x, y) => (Math.abs(x) + Math.abs(y) < 9 ? '#B27D48' : 0));
  box(a, -3, 3, -3, 3, 7, 9, (x, y, z) => {
    if (z === 8 && ((x === 3 && Math.abs(y) === 1) || (y === 3 && Math.abs(x) === 1))) return LAMP;
    return z === 9 ? '#A9743F' : '#C79A62';
  });
  for (const v of a) if (v[3] === LAMP) v[4] = 1;
  for (let k = 0; k < 4; k++) {
    box(a, -4 + k, 4 - k, -4 + k, 4 - k, 10 + k, 10 + k, (x, y) => (rnd(x, y, k) > 0.45 ? '#3C9C4C' : '#2F8A4A'));
  }
  for (const [x, y] of [[-5, -3], [-4, 4], [4, -5]]) {
    box(a, x - 1, x + 1, y - 1, y + 1, 7, 9, (i, j, z) => (Math.abs(i - x) + Math.abs(j - y) + Math.abs(z - 8) < 3 ? '#3C9C4C' : 0));
  }
  for (let z = 1; z <= 6; z++) box(a, 5, 5, z % 2 ? 0 : -1, z % 2 ? 0 : 1, z, z, z % 2 ? '#6E4427' : '#E0B878');
});
const pitch = build((a) => {
  box(a, -8, 8, -5, 5, 1, 1, (x, y) => {
    const edge = Math.abs(x) === 8 || Math.abs(y) === 5;
    const mid = x === 0 || Math.round(Math.hypot(x, y)) === 2;
    const area = Math.abs(x) >= 6 && Math.abs(y) <= 2 && (Math.abs(x) === 6 || Math.abs(y) === 2);
    return edge || mid || area ? '#F7F7EE' : (x + 20) % 4 < 2 ? '#2F8F45' : '#3FA653';
  });
  for (const x of [-8, 8]) {
    for (const y of [-2, 2]) box(a, x, x, y, y, 2, 4, WHITE);
    box(a, x, x, -2, 2, 4, 4, WHITE);
  }
  a.push([3, 1, 2, '#FFFFFF']);
  for (const [x, y, c] of [[-4, -3, '#F0642D'], [4, 3, '#2C67C9']]) {
    box(a, x, x, y, y, 2, 3, c);
    a.push([x, y, 4, '#8D5B3C']);
  }
});

/* Twinsun */
const landing = pad(() => '#5C6875', GOLD, BLACK);
const solar = build((a) => {
  box(a, -2, 2, -2, 2, 1, 1, STEEL);
  box(a, 0, 0, 0, 0, 2, 9, DARK);
  box(a, -5, 5, -4, 3, 10, 10, (x, y) => (x === 0 ? '#C9D2DA' : x % 3 === 0 || y % 3 === 0 ? '#4D8DF0' : '#1F56B8'));
  box(a, -1, 1, -1, 1, 4, 4, GOLD);
});
const greenhouse = build((a) => dome(a, 6, (x, y, z) => {
  if (x === 0 || y === 0 || z === 1) return '#F4F1E6';
  return z < 4 && rnd(x, y, z) > 0.45 ? '#4DB168' : '#9FE3E8';
}));
const rover = build((a) => {
  box(a, -5, 4, -2, 2, 2, 3, (x, y, z) => (x === 4 && z === 3 && y ? LAMP : ORANGE));
  box(a, -4, 0, -2, 2, 4, 5, '#2FB6D6');
  box(a, -4, 0, -2, 2, 6, 6, WHITE);
  box(a, 2, 2, 1, 1, 4, 7, DARK);
  box(a, 2, 2, 1, 1, 8, 8, '#FF4B3A', 1);
  wheels(a, [-4, -1, 3], 3);
});

/* Frostbite */
const heated = pad((x, y, d) => (Math.round(d) === 5 ? '#FF9A4A' : '#54687C'), '#FF9A4A', '#2F4257', true);
for (const v of heated) if (v[3] === '#FF9A4A') v[4] = 1;
const radar = build((a) => {
  box(a, -3, 3, -3, 3, 1, 2, (x, y, z) => (z === 2 && Math.max(Math.abs(x), Math.abs(y)) === 3 ? 0 : '#6E8296'));
  box(a, 0, 0, 0, 0, 3, 7, DARK);
  box(a, -1, 1, -1, 1, 4, 4, ORANGE);
  // A dish that opens towards the front.
  for (let y = -5; y <= 5; y++) {
    for (let z = -5; z <= 5; z++) {
      const d = Math.hypot(y, z);
      if (d <= 5.3) box(a, -2, d > 4.4 ? 1 : d > 3 ? 0 : -1, y, y, 12 + z, 12 + z, d > 4.4 ? '#F0642D' : d > 3 ? '#DCE8F0' : '#FFFFFF');
    }
  }
  box(a, 0, 2, 0, 0, 12, 12, DARK);
  a.push([3, 0, 12, '#7DF3FF', 1]);
});
const igloo = build((a) => {
  dome(a, 6, (x, y, z) => {
    if (x >= 5 && Math.abs(y) <= 1 && z <= 3) return '#24405C';
    if (z === 3 && (Math.abs(x) === 3 || Math.abs(y) === 3) && x + y > 2) return '#8FE9FF';
    return (z + (x + y + 40) % 4) % 4 === 0 ? '#BFE2F0' : '#F2FAFD';
  });
  box(a, 6, 9, -2, 2, 1, 4, (x, y, z) => {
    if (Math.abs(y) <= 1 && z <= 3) return x === 6 ? LAMP : 0;
    return Math.abs(y) === 2 && z === 4 ? 0 : z % 2 ? '#DCEFF7' : '#F2FAFD';
  });
  box(a, 0, 0, 0, 0, 8, 10, DARK);
  a.push([0, 0, 11, '#7DF3FF', 1]);
  for (const v of a) if (v[3] === LAMP || v[3] === '#8FE9FF') v[4] = 1;
});
const crawler = build((a) => {
  for (const s of [-3, 3]) box(a, -5, 4, s, s, 1, 3, (x, y, z) => (z === 2 && x > -5 && x < 4 && x % 2 ? '#6E7C8B' : (z === 3 || z === 1) && (x === -5 || x === 4) ? 0 : BLACK));
  box(a, -5, 4, -2, 2, 2, 4, '#D9543C');
  box(a, -2, 3, -2, 2, 5, 6, (x) => (x === 3 || x === 1 ? '#7FD6EE' : '#F4F1E6'));
  box(a, -2, 3, -2, 2, 7, 7, '#D9543C');
  box(a, 6, 6, -4, 4, 1, 3, GOLD);
  box(a, 5, 5, -1, 1, 2, 2, STEEL);
  box(a, -4, -4, -1, 1, 5, 5, '#8A5A3A');
  a.push([3, -2, 8, LAMP, 1], [3, 2, 8, LAMP, 1]);
});

/* Cinder */
const heatDeck = pad((x, y) => (x % 4 === 0 || y % 4 === 0 ? '#5B6470' : '#8D96A0'), CYAN, '#3B444F', true);
const drill = build((a) => {
  box(a, -4, 4, -4, 4, 1, 1, '#717C88');
  for (let z = 2; z <= 13; z++) {
    const r = z < 6 ? 4 : z < 10 ? 3 : 2;
    for (const x of [-r, r]) for (const y of [-r, r]) a.push([x, y, z, z % 3 === 0 ? BLACK : GOLD]);
    if (z === 5 || z === 9 || z === 13) box(a, -r, r, -r, r, z, z, (x, y) => (Math.max(Math.abs(x), Math.abs(y)) === r ? GOLD : 0));
  }
  box(a, 0, 0, 0, 0, 2, 14, '#C9D2DA');
  box(a, -1, 1, -1, 1, 6, 7, ORANGE);
  box(a, -1, 1, -1, 1, 2, 2, '#FF8A1F', 1);
  a.push([0, 0, 15, '#FF4B3A', 1]);
});
const forge = build((a) => {
  box(a, -5, 4, -4, 4, 1, 6, (x, y, z) => {
    if (x === 4 && Math.abs(y) <= 2 && z <= 4 - (Math.abs(y) === 2 ? 1 : 0)) return z < 3 ? '#FFB52E' : '#FF7A1F';
    if (y === 4 && (x === -3 || x === 0) && z === 4) return '#FFB52E';
    return z === 6 ? '#4C5663' : (x + y + z + 40) % 5 === 0 ? '#8A929C' : '#78818C';
  });
  box(a, -4, 3, -3, 3, 7, 7, '#C9503B');
  box(a, -4, -2, -3, -1, 7, 12, (x, y, z) => (z === 11 ? '#C9503B' : '#69727D'));
  box(a, -3, -3, -2, -2, 13, 13, '#FF7A1F');
  box(a, 5, 7, -1, 1, 1, 1, '#FFB52E');
  for (const v of a) if (v[3] === '#FFB52E' || v[3] === '#FF7A1F') v[4] = 1;
});
const digger = build((a) => {
  wheels(a, [-5, -2, 1], 3);
  box(a, -6, 2, -2, 2, 2, 4, (x, y, z) => (z === 2 ? BLACK : GOLD));
  box(a, -4, 0, -2, 2, 5, 6, (x) => (x === 0 ? '#8FE9FF' : '#2FB6D6'));
  box(a, -4, 0, -2, 2, 7, 7, WHITE);
  for (let k = 0; k <= 4; k++) {
    const r = 2.4 - k * 0.55;
    for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) if (Math.hypot(y, z) <= r) a.push([3 + k, y, 3 + z, (y + z + k + 20) % 3 ? '#C9D2DA' : '#6E7C8B']);
  }
  for (let i = a.length - 1; i >= 0; i--) if (a[i][2] < 1) a.splice(i, 1);
  a.push([-6, -1, 5, '#FF4B3A', 1], [-6, 1, 5, '#FF4B3A', 1]);
});

/* Tidefall */
const dock = pad((x, y) => ((y + 30) % 3 === 0 ? '#A97848' : rnd(y, 2) > 0.5 ? '#D3A468' : '#C89658'), '#F0642D', '#F4F1E6');
const lighthouse = build((a) => {
  disc(a, 0, 0, 5.2, 1, 1, '#F0DDA2');
  disc(a, 0, 0, 3.4, 2, 2, '#8C949E');
  for (let z = 3; z <= 11; z++) disc(a, 0, 0, z < 7 ? 2.3 : 1.7, z, z, Math.floor(z / 2) % 2 ? '#D9543C' : '#F7F4EA');
  disc(a, 0, 0, 2.5, 12, 12, DARK);
  disc(a, 0, 0, 1.2, 13, 14, '#FFE27A', 1);
  disc(a, 0, 0, 1.7, 15, 15, '#C9503B');
  a.push([0, 0, 16, '#C9503B']);
});
const reef = build((a) => {
  disc(a, 0, 0, 6.6, 1, 1, '#F0DDA2');
  dome(a, 6, (x, y, z) => {
    if (x === 0 || y === 0) return '#F4F1E6';
    const n = rnd(x, y, z);
    if (z > 1 && z < 5 && n > 0.5) return n > 0.8 ? '#F0785A' : n > 0.65 ? '#F5A8B8' : '#FFC44D';
    return '#8FE3F2';
  }).forEach((v) => { if (v[2] === 1) v[3] = '#F4F1E6'; });
});
const sub = build((a) => {
  const body = (x, y, z) => ((x / 6.4) ** 2 + (y / 2.6) ** 2 + ((z - 3) / 2.5) ** 2 <= 1);
  box(a, -6, 6, -2, 2, 1, 5, (x, y, z) => {
    if (!body(x, y, z)) return 0;
    if (x >= 5) return '#8FE9FF';
    return z === 3 ? '#F4F1E6' : '#F28A2E';
  });
  for (const x of [-2, 1]) a.push([x, 2, 3, '#8FE9FF', 1]);
  box(a, -2, 1, -1, 1, 6, 7, '#F28A2E');
  box(a, -1, -1, 0, 0, 8, 10, DARK);
  box(a, 0, 0, 0, 0, 10, 10, '#8FE9FF');
  box(a, -8, -8, -2, 2, 2, 4, (x, y, z) => (y === 0 || z === 3 ? '#C9D2DA' : 0));
  box(a, -7, -7, 0, 0, 3, 3, DARK);
});

/* Glowcap */
const capPad = build((a) => {
  disc(a, 0, 0, 9.4, 1, 1, '#EADFC8');
  box(a, -11, 11, -11, 11, 2, 2, (x, y) => {
    const d = Math.hypot(x, y);
    if (d >= 11.3) return 0;
    if (d > 9.8) return '#C94A70';
    return rnd(x >> 1, y >> 1, 5) > 0.84 ? '#FFF6DC' : Math.round(d) === 6 ? '#FFB84D' : '#E05F86';
  });
  for (const v of a) if (v[3] === '#FFB84D') v[4] = 1;
});
const crystal = build((a) => {
  box(a, -3, 3, -3, 3, 1, 2, (x, y, z) => (Math.abs(x) + Math.abs(y) + z < 7 ? '#5A6480' : 0));
  for (const [x, y, h, c, d] of [[0, 0, 14, '#8C7BFF', '#B9AEFF'], [-2, 1, 8, '#46D6C0', '#8CF2E2'], [2, -1, 9, '#46D6C0', '#8CF2E2'], [1, 2, 5, '#F2668B', '#FF9DB6']]) {
    for (let z = 2; z <= h; z++) {
      const r = z < h - 3 && z > 3 && h > 8 ? 1 : 0;
      box(a, x - r, x + r, y - r, y + r, z, z, (i, j) => (Math.abs(i - x) + Math.abs(j - y) <= r ? ((i + j + z) % 3 ? c : d) : 0), 1);
    }
  }
});
const cabin = build((a) => {
  for (let z = 1; z <= 6; z++) {
    disc(a, 0, 0, 4.4, z, z, (x, y) => {
      if (x >= 4 && y === 0 && z <= 3) return '#6E4427';
      if (z === 4 && ((x >= 3 && Math.abs(y) === 2) || (y >= 3 && Math.abs(x) === 2))) return LAMP;
      return rnd(x, y, z) > 0.8 ? '#D8CBB0' : '#EADFC8';
    });
  }
  for (let k = 0; k < 4; k++) disc(a, 0, 0, 7.2 - k * 1.5 - (k === 3 ? 0.6 : 0), 7 + k, 7 + k, (x, y) => (rnd(x >> 1, y >> 1, k) > 0.8 ? '#FFF6DC' : '#2FB9A6'));
  for (const v of a) if (v[3] === LAMP) v[4] = 1;
});
const hover = build((a) => {
  box(a, -5, 5, -1, 1, 3, 4, (x, y, z) => (z === 4 && Math.abs(x) > 3 ? 0 : x > 3 ? '#F4F1E6' : '#7A5CD6'));
  box(a, -3, -1, -1, 1, 5, 5, BLACK);
  box(a, 1, 1, -1, 1, 5, 6, '#8FE9FF');
  box(a, 6, 7, 0, 0, 3, 3, '#F4F1E6');
  for (const s of [-3, 3]) {
    box(a, -5, 3, s, s, 2, 3, (x, y, z) => (z === 2 ? '#5AE8D0' : x === 3 ? GOLD : '#4B3A93'));
    a.push([-1, s - Math.sign(s), 3, STEEL], [1, s - Math.sign(s), 3, STEEL]);
  }
  for (const v of a) if (v[3] === '#5AE8D0') v[4] = 1;
  box(a, -6, -6, -1, 1, 3, 3, '#FFB84D', 1);
});

const piece = (name, make, build, vox) => ({ name, make, done: build, vox });

// name on the label, words for the button, and what we say when it is up.
export const PIECES = {
  home: [
    piece('Landing deck', 'Build the landing deck', 'Solid timber. The ship has a home.', deck),
    piece('Windmill', 'Build the windmill', 'The blades are up. You have power.', windmill),
    piece('Treehouse', 'Build the treehouse', 'Best view on Greenhold.', treehouse),
    piece('Soccer pitch', 'Build the soccer pitch', 'Lines painted. Goals up. Game on.', pitch),
  ],
  twin: [
    piece('Landing pad', 'Build the landing pad', 'Flat, bright and easy to spot.', landing),
    piece('Solar tower', 'Build the solar tower', 'Two suns means plenty of power.', solar),
    piece('Greenhouse', 'Build the greenhouse', 'Shade at last. The plants like it too.', greenhouse),
    piece('Rover', 'Build the rover', 'Six wheels, ready for the dunes.', rover),
  ],
  frost: [
    piece('Heated pad', 'Build the heated pad', 'No more ice on the landing gear.', heated),
    piece('Radar dish', 'Build the radar dish', 'It can hear ships far away.', radar),
    piece('Igloo lab', 'Build the igloo lab', 'Warm inside. The lights are on.', igloo),
    piece('Snow crawler', 'Build the snow crawler', 'Tracks on. Snow is no problem now.', crawler),
  ],
  ember: [
    piece('Heat deck', 'Build the heat deck', 'Cool enough to stand on.', heatDeck),
    piece('Lava drill', 'Build the lava drill', 'It pulls heat up from below.', drill),
    piece('Forge', 'Build the forge', 'The fire is lit. Time to make metal.', forge),
    piece('Rock digger', 'Build the rock digger', 'It chews through solid rock.', digger),
  ],
  deep: [
    piece('Floating dock', 'Build the floating dock', 'It bobs, but it holds.', dock),
    piece('Lighthouse', 'Build the lighthouse', 'Ships can find you in the dark.', lighthouse),
    piece('Reef dome', 'Build the reef dome', 'Dry inside, with coral all around.', reef),
    piece('Mini sub', 'Build the mini sub', 'Ready to dive.', sub),
  ],
  glow: [
    piece('Mushroom pad', 'Build the mushroom pad', 'Soft landing every time.', capPad),
    piece('Crystal tower', 'Build the crystal tower', 'It lights the whole valley.', crystal),
    piece('Mushroom hut', 'Build the mushroom hut', 'Lamps on. Boots off.', cabin),
    piece('Hover bike', 'Build the hover bike', 'No wheels needed.', hover),
  ],
};

export const SLOTS = [[-11, -11], [14, -13], [-13, 14], [14, 14]];
// The ship stands on top of the pad, and the mushroom pad is one block taller.
export const shipHeight = (id) => (id === 'glow' ? 2 : 1);
