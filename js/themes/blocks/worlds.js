// The six worlds: colours, islands, planets, skies and scenery.

import { blend, box, disc, drawVisible, move, noise, rnd, visible } from './voxel.js';
import { WORLD_IDS } from './progress.js';

/* Scenery */
const tree = (a, x, y, h, trunk, leaf, r = 2) => {
  box(a, x, x, y, y, 1, h, trunk);
  for (let i = -r; i <= r; i++) {
    for (let j = -r; j <= r; j++) {
      for (let z = 0; z <= r; z++) {
        if (Math.abs(i) + Math.abs(j) + z <= r + 1) a.push([x + i, y + j, h + z + (i || j ? 0 : 1), leaf]);
      }
    }
  }
};
const pine = (a, x, y) => {
  box(a, x, x, y, y, 1, 2, '#5B4636');
  [3, 2, 2, 1, 1, 0].forEach((r, k) => box(a, x - r, x + r, y - r, y + r, 3 + k, 3 + k, (i, j) =>
    (Math.abs(i - x) + Math.abs(j - y) <= r + (r > 1 ? 1 : 0) ? (k % 2 ? '#F4FBFF' : '#2F7F78') : 0)));
};
const cactus = (a, x, y, h = 5) => {
  box(a, x, x, y, y, 1, h, '#3E9B57');
  box(a, x + 1, x + 1, y, y, 3, 3, '#3E9B57');
  box(a, x + 2, x + 2, y, y, 3, 5, '#4DB168');
  box(a, x, x, y + 1, y + 1, 2, 2, '#3E9B57');
  box(a, x, x, y + 2, y + 2, 2, 4, '#4DB168');
};
const spike = (a, x, y, h, c) => {
  for (let z = 1; z <= h; z++) {
    const r = z < h * 0.35 ? 1 : 0;
    box(a, x - r, x + r, y - r, y + r, z, z, (i, j) => (Math.abs(i - x) + Math.abs(j - y) <= r ? c[z % c.length] : 0));
  }
};
const mushroom = (a, x, y, h, c, r = 3) => {
  box(a, x, x, y, y, 1, h, '#EADFC8');
  for (let k = 0; k < 3; k++) {
    const q = r - k;
    if (q >= 0) box(a, x - q, x + q, y - q, y + q, h + k, h + k, (i, j) => (Math.hypot(i - x, j - y) <= q + 0.4 ? (rnd(i, j, k) > 0.82 ? '#FFF6DC' : c) : 0), 1);
  }
};
const mesa = (a, x, y, r, h) => {
  for (let z = 1; z <= h; z++) {
    const q = r - (z === h ? 1 : z > h / 2 ? 0.5 : 0);
    box(a, x - r, x + r, y - r, y + r, z, z, (i, j) =>
      (Math.hypot(i - x, j - y) <= q + rnd(i, j) * 0.6 ? ['#B8562F', '#D97B42', '#E99A57', '#C4643A'][z % 4] : 0));
  }
};
const palm = (a, x, y) => {
  disc(a, x, y, 3.6, 1, 1, '#F0DDA2');
  box(a, x, x, y, y, 2, 7, '#8A6238');
  for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
    for (let k = 1; k <= 3; k++) a.push([x + d * k, y + e * k, k < 3 ? 8 : 7, k % 2 ? '#3FA653' : '#52BC62']);
  }
  a.push([x, y, 8, '#3FA653']);
};
const coral = (a, x, y, c) => {
  box(a, x, x, y, y, 1, 4, c);
  box(a, x - 1, x + 1, y, y, 3, 3, c);
  a.push([x - 1, y, 4, c], [x + 1, y, 5, c], [x + 1, y, 4, c]);
};
const volcano = (a, x, y, r, h) => {
  for (let z = 1; z <= h; z++) {
    const q = r - z * (r / (h + 3));
    disc(a, x, y, q, z, z, (i, j) => (Math.hypot(i - x, j - y) > q - 2 || z === 1 ? (z >= h - 1 ? '#6B3A30' : ['#5A4E50', '#665859'][z % 2]) : 0));
  }
  disc(a, x, y, 1.2, h - 1, h - 1, '#FF8A1F', 1);
  for (let z = h; z > 0; z--) a.push([x + Math.round(r - z * (r / (h + 3))), y, z, z % 2 ? '#FF6A1F' : '#FFB52E', 1]);
};
const flowers = (a, x, y, n) => {
  for (const [i, j, c] of [[0, 0, '#F2668B'], [1, 2, '#F7F7EE'], [-1, 1, '#FFD23F'], [2, 0, '#F2668B']]) {
    a.push([x + i, y + j, 1, '#3C9C4C'], [x + i, y + j, 2, n % 2 ? c : c === '#F2668B' ? '#6E8BF0' : c]);
  }
};

const LEAF = ['#3C9C4C', '#2F8A4A'];
const CORALS = ['#F0785A', '#F5A8B8', '#FFD23F', '#C77DE0'];
const CAPS = ['#F2668B', '#46D6C0', '#FFB84D'];

export const WORLDS = {
  home: {
    name: 'Greenhold',
    line: 'Grass, tall trees and heaps of room.',
    top: ['#57A844', '#4E9B3D'], spot: '#F2D25C', soil: '#8A5A3A', rock: '#6C7480', ore: '#46E0D0',
    sky: ['#12313F', '#1B4458', '#24596F', '#2F7488', '#4C9A98', '#86C2A0'],
    lights: [['#F4F7EA', '#CBD9CF', 4, 0, 0]],
    tall: (a, x, y, n) => tree(a, x, y, 4 + (n % 2), '#6E4427', LEAF[n % 2]),
    small: (a, x, y, n) => (n % 3 === 0 ? tree(a, x, y, 2, '#6E4427', LEAF[n % 2], 1) : flowers(a, x, y, n)),
  },
  twin: {
    name: 'Twinsun',
    line: 'Two suns, hardly any shade. Bring a hat.',
    top: ['#EDBC6C', '#E4AD5B'], spot: '#F8D592', soil: '#CF8145', rock: '#A2543A', ore: '#FFD23F',
    sky: ['#3B2140', '#5C2A45', '#873A47', '#B75145', '#DB7A48', '#EFA85A'],
    lights: [['#FFF0C2', '#FFD98A', 5, 0, 0], ['#FFB49A', '#F0785A', 2, 116, -46]],
    tall: (a, x, y, n) => (n % 3 === 2 ? cactus(a, x, y, 7) : mesa(a, x, y, 2 + (n % 2), 5 + (n % 3))),
    small: (a, x, y, n) => cactus(a, x, y, 4 + (n % 3)),
  },
  frost: {
    name: 'Frostbite',
    line: 'Ice as far as you can see. Watch your step.',
    top: ['#EEF8FC', '#DCEFF7'], spot: '#BFE2F0', soil: '#9CCBE0', rock: '#5E8FB0', ore: '#C9F6FF',
    sky: ['#0C2140', '#12304F', '#1C4A72', '#29618A', '#4C8DB0', '#9CCBE0'],
    lights: [['#E6F7FF', '#B5DDF0', 3, 0, 0], ['#CFF3FC', '#8ED6EE', 1, 84, 40]],
    tall: (a, x, y, n) => (n % 2 ? pine(a, x, y) : spike(a, x, y, 9 + (n % 5), ['#A6E3F5', '#CFF3FC'])),
    small: (a, x, y, n) => spike(a, x, y, 3 + (n % 3), ['#8ED6EE', '#CFF3FC']),
  },
  ember: {
    name: 'Cinder',
    line: 'Black rock and rivers of lava. Boots on.',
    top: ['#5A4E50', '#4C4244'], spot: '#6D5F5F', soil: '#3C3337', rock: '#2F292F', ore: '#FF6A1F', lava: true,
    sky: ['#1D1216', '#32161A', '#521D1C', '#7E2F22', '#B34C2A', '#E08440'],
    lights: [['#FFB47A', '#E0683A', 3, 0, 0]],
    tall: (a, x, y, n) => (n % 2 ? spike(a, x, y, 7 + (n % 3), ['#4A4042', '#665859']) : volcano(a, x, y, 4, 7)),
    small: (a, x, y, n) => {
      disc(a, x, y, 1.5, 1, 1 + (n % 2), '#665859');
      a.push([x, y, 2 + (n % 2), '#FF8A1F', 1]);
    },
  },
  deep: {
    name: 'Tidefall',
    line: 'Warm water from edge to edge.',
    top: ['#1FA3A6', '#27B3B2'], spot: '#7FE3DA', soil: '#1B8792', rock: '#E2CC90', ore: '#F0785A',
    sky: ['#0A2A40', '#0E3A52', '#125268', '#17708A', '#2F9AA6', '#86D3C8'],
    lights: [['#FFF6DC', '#F0DDA2', 4, 0, 0], ['#CFE9E6', '#7FC9C4', 1, 92, -30]],
    tall: (a, x, y, n) => (n % 3 === 1 ? coral(a, x, y, CORALS[n % 4]) : palm(a, x, y)),
    small: (a, x, y, n) => coral(a, x, y, CORALS[n % 4]),
  },
  glow: {
    name: 'Glowcap',
    line: 'Giant mushrooms that light up the dark.',
    top: ['#31566A', '#2A4B5E'], spot: '#7BE0C2', soil: '#3A3F55', rock: '#2B3046', ore: '#7BE0C2',
    sky: ['#0A1322', '#0D1B2E', '#152C46', '#1E3A55', '#2F5A74', '#4A8791'],
    lights: [['#E3D9FF', '#A99BE8', 4, 0, 0], ['#8CF2E2', '#46D6C0', 1, -92, 30]],
    tall: (a, x, y, n) => mushroom(a, x, y, 6 + (n % 4), CAPS[n % 3], 3),
    small: (a, x, y, n) => mushroom(a, x, y, 2 + (n % 3), CAPS[n % 3], 1 + (n % 2)),
  },
};

export const worldAt = (i) => WORLDS[WORLD_IDS[i]];

const SPACE_NAME = { day: '', night: ' by night', dawn: ' at dawn' };
export const worldName = (id, look = 'day') => WORLDS[id].name + SPACE_NAME[look];
export const LOOK_LINE = {
  night: 'Night has come to your six worlds.',
  dawn: 'The sun is coming up over your six worlds.',
};

/* Light for each look */
const LAMPS = [[2, -2], [24, -5], [3, 10], [-23, 4], [-4, 25], [23, 5], [5, -22], [-24, -11]];

export function toneFor(look) {
  if (look === 'night') {
    return (c, x, y) => {
      let glow = 0;
      for (const [i, j] of LAMPS) glow = Math.max(glow, 1 - Math.hypot(x - i, y - j) / 11);
      return [c[0] * (0.36 + glow * 0.72), c[1] * (0.44 + glow * 0.5), c[2] * (0.7 + glow * 0.02)];
    };
  }
  if (look === 'dawn') return (c) => [c[0] * 0.88 + 34, c[1] * 0.84 + 14, c[2] * 0.86 + 34];
  return null;
}

export function skyFor(id, look) {
  const day = WORLDS[id].sky;
  if (look === 'night') {
    return ['#060A16', '#0A1022', '#0F1830', '#162340', '#1F3052', '#2B4068'].map((c, i) => blend(c, day[i], 0.14));
  }
  if (look === 'dawn') {
    return ['#2B2350', '#49305F', '#74406E', '#AB566F', '#DE8573', '#F6C08A'].map((c, i) => blend(c, day[i], 0.12));
  }
  return day;
}

/* The floating island for one base. Each base has its scenery in new spots. */
const BACK = [[3, -26], [-26, 2], [-25, -13], [-13, -25], [13, -24]];
const FRONT = [[1, 22], [22, 2], [4, 2], [-4, 5], [27, -1], [-3, 27], [-26, 10]];
const pick = (list, n, seed) => list
  .map((v, i) => [rnd(i, seed, 11), v])
  .sort((a, b) => a[0] - b[0])
  .slice(0, n)
  .map((v) => v[1]);

function ground(world, R, depth) {
  const a = [];
  for (let x = -R; x <= R; x++) {
    for (let y = -R; y <= R; y++) {
      const d = Math.hypot(x, y) / R + rnd(x >> 1, y >> 1, R) * 0.12;
      if (d > 1) continue;
      const lava = world.lava && noise(x / 4 + 9, y / 4 + 3, 2) > 0.62 && d < 0.95;
      const top = lava ? (rnd(x, y) > 0.5 ? '#FF6A1F' : '#FF8A1F') : rnd(x, y) > 0.93 ? world.spot : world.top[Number(rnd(x >> 1, y >> 1, 7) > 0.5)];
      a.push([x, y, 0, top, lava]);
      const deep = Math.floor((1 - d) * R * depth + rnd(x >> 1, y >> 1, 3) * 4);
      for (let z = -1; z >= -deep; z--) {
        const q = rnd(x, y, z);
        const ore = q > 0.955 && z <= -3;
        a.push([x, y, z, z > -3 ? world.soil : ore ? world.ore : world.rock, ore]);
      }
    }
  }
  return a;
}

export function baseIsland(id, base, round, look) {
  const world = WORLDS[id];
  const seed = base * 7 + round * 53 + WORLD_IDS.indexOf(id) * 17;
  const a = ground(world, 30, 0.62);
  const solid = new Set(a.filter((v) => v[2] === 0).map((v) => `${v[0]},${v[1]}`));
  // The edge is ragged, so move scenery in until it stands on firm ground.
  const firm = ([x, y]) => {
    let at = [x, y];
    for (let k = 1; k > 0.6; k -= 0.03) {
      at = [Math.round(x * k), Math.round(y * k)];
      if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => solid.has(`${at[0] + i},${at[1] + j}`))) break;
    }
    return at;
  };
  const props = [];
  const clear = ([x, y]) => look !== 'night' || LAMPS.every(([i, j]) => Math.hypot(x - i, y - j) > 4);
  pick(BACK, 4, seed).filter(clear).slice(0, 3).map(firm).forEach(([x, y], i) => world.tall(props, x, y, seed + i));
  pick(FRONT, 6, seed + 3).filter(clear).slice(0, 4).map(firm).forEach(([x, y], i) => world.small(props, x, y, seed + i));
  if (look === 'night') {
    for (const [x, y] of LAMPS.map(firm)) {
      box(props, x, x, y, y, 1, 4, '#39424F');
      props.push([x, y, 5, '#FFE27A', 1]);
    }
  }
  // Nothing hangs over the edge of the island.
  a.push(...props.filter((v) => v[2] > 2 || solid.has(`${v[0]},${v[1]}`)));
  return a;
}

/* The small island that stands for a whole world in the collection. */
const SHOW = {
  home(a) {
    tree(a, -8, -3, 5, '#6E4427', '#3C9C4C');
    tree(a, 2, -10, 4, '#6E4427', '#2F8A4A');
    tree(a, 9, 4, 4, '#6E4427', '#3C9C4C');
    box(a, -5, 1, 3, 8, 1, 4, (x, y, z) => {
      if (x === 1 && y === 5 && z < 3) return '#5B3A22';
      return ((x === 1 && y === 7) || (y === 8 && x === -2)) && z === 3 ? '#FFE27A' : '#C79A62';
    });
    for (let k = 0; k < 4; k++) box(a, -6 + k, 2 - k, 2, 9, 5 + k, 5 + k, '#A63D2C');
  },
  twin(a) {
    mesa(a, -6, -6, 4, 9);
    mesa(a, 4, -9, 2, 5);
    cactus(a, 8, 3);
    cactus(a, -4, 9, 6);
    cactus(a, 2, 4, 4);
  },
  frost(a) {
    spike(a, -7, -5, 13, ['#A6E3F5', '#CFF3FC']);
    spike(a, -3, -8, 9, ['#8ED6EE', '#CFF3FC']);
    spike(a, -9, 0, 7, ['#A6E3F5', '#CFF3FC']);
    pine(a, 5, -4);
    pine(a, -1, 6);
    pine(a, 9, 4);
  },
  ember(a) {
    for (let z = 1; z <= 9; z++) {
      const r = 8 - z * 0.62;
      box(a, -13, 5, -13, 5, z, z, (x, y) => {
        const d = Math.hypot(x + 4, y + 4);
        return d <= r && d > r - 2.4 ? (z > 7 ? '#6B3A30' : ['#4A4042', '#554848'][z % 2]) : 0;
      });
    }
    box(a, -6, -2, -6, -2, 8, 8, '#FF8A1F', 1);
    for (let k = 0; k < 7; k++) box(a, -1 + k, -1 + k, -4, -3, Math.max(1, 9 - k), Math.max(1, 9 - k), k % 2 ? '#FF6A1F' : '#FFB52E', 1);
  },
  deep(a) {
    disc(a, 0, 0, 5.6, 1, 1, '#F0DDA2');
    box(a, 0, 0, 0, 0, 2, 8, '#8A6238');
    for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
      for (let k = 1; k <= 4; k++) a.push([d * k, e * k, k < 3 ? 9 : 8, k % 2 ? '#3FA653' : '#52BC62']);
    }
    a.push([0, 0, 9, '#3FA653']);
    [[-9, 3], [8, -5], [4, 9], [-6, -9]].forEach(([x, y], i) => coral(a, x, y, CORALS[i % 3]));
  },
  glow(a) {
    mushroom(a, -6, -4, 10, '#F2668B', 4);
    mushroom(a, 4, -7, 6, '#46D6C0', 3);
    mushroom(a, 7, 5, 8, '#FFB84D', 3);
    mushroom(a, -2, 7, 4, '#46D6C0', 2);
    mushroom(a, -10, 4, 3, '#F2668B', 1);
  },
};
export const showIsland = (id) => {
  const a = ground(WORLDS[id], 15, 0.95);
  SHOW[id](a);
  return a;
};

/* Planets for the star map and the cockpit window. Each finished base shows as a lit block. */
const BASE_SPOTS = [[0.55, 0.75, 0.35], [0.8, 0.3, 0.5], [0.35, 0.45, 0.82], [0.9, 0.42, -0.05], [0.4, 0.92, -0.05]];
export function planet(id, R = 8, bases = 0) {
  const world = WORLDS[id];
  const a = [];
  const offset = id.length * 3;
  for (let x = -R; x <= R; x++) {
    for (let y = -R; y <= R; y++) {
      for (let z = -R; z <= R; z++) {
        const d = Math.hypot(x, y, z);
        if (d > R + 0.2 || d < R - 1.7) continue;
        const n = noise(x / 3.6 + 7, y / 3.6 + 3, z / 3.6 + offset);
        let c = world.top[Number(rnd(x, y, z) > 0.5)];
        let glow = 0;
        if (id === 'home' && n < 0.5) c = '#2F86C4';
        if (id === 'twin') c = ['#B8562F', '#E99A57', '#F3C77E', '#D97B42', '#EDBC6C'][(z + 20 + Math.floor(n * 3)) % 5];
        if (id === 'frost' && n > 0.6) c = '#8ED6EE';
        if (id === 'ember') {
          c = ['#4A4042', '#3E3638'][Number(rnd(x, y, z) > 0.5)];
          if (n > 0.58) [c, glow] = [n > 0.66 ? '#FFB52E' : '#FF6A1F', 1];
        }
        if (id === 'deep') c = n > 0.68 ? '#F0DDA2' : n < 0.35 ? '#167A8C' : c;
        if (id === 'glow' && n > 0.64) [c, glow] = [x % 2 ? '#F2668B' : '#46D6C0', 1];
        a.push([x, y, z, c, glow]);
      }
    }
  }
  const height = (x, y) => Math.floor(Math.sqrt(R * R - x * x - y * y));
  const k = R / 8;
  if (id === 'home') {
    for (const [i, j] of [[1, -1], [-3, 2], [3, 3]]) {
      const x = Math.round(i * k);
      const y = Math.round(j * k);
      const t = [];
      tree(t, x, y, 2, '#6E4427', '#3C9C4C', 1);
      a.push(...move(t, 0, 0, height(x, y)));
    }
  }
  if (id === 'frost') {
    for (const [i, j, h] of [[0, 0, 5], [3, -2, 3], [-3, 2, 3]]) {
      const x = Math.round(i * k);
      const y = Math.round(j * k);
      box(a, x, x, y, y, height(x, y), height(x, y) + Math.round(h * k), '#CFF3FC');
    }
  }
  if (id === 'deep') {
    const r = Math.round(13 * k);
    box(a, -r, r, -r, r, 0, 0, (x, y) => {
      const d = Math.hypot(x, y) / k;
      return d > 10 && d < 13 ? (d > 11.5 ? '#CFE9E6' : '#7FC9C4') : 0;
    });
  }
  if (id === 'glow') mushroom(a, 0, 0, R + 3, '#F2668B', Math.round(3 * k));
  BASE_SPOTS.slice(0, bases).forEach(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    const at = (r) => [x, y, z].map((v) => Math.round((v / len) * r));
    a.push([...at(R), '#EFEADC', 0], [...at(R + 1), '#FFD23F', 1]);
  });
  return a;
}

/* Skies */
export const blob = (g, x, y, r, c, shade, s = 12) => {
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      if (i * i + j * j > r * r + 1) continue;
      g.fillStyle = i + j > r * 0.55 ? shade : c;
      g.fillRect(x + i * s, y + j * s, s, s);
    }
  }
};
export const bands = (g, colours, w, h, x0 = 0, y0 = 0, step = 30) => {
  const q = h / colours.length;
  colours.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(x0, Math.floor(y0 + i * q), w, Math.ceil(q) + 1);
    if (i) for (let x = 0; x < w; x += step) if (rnd(x / step, i, 2) > 0.5) g.fillRect(x0 + x, Math.floor(y0 + i * q) - step / 2, Math.min(step, w - x), step / 2 + 1);
  });
};
const hits = (r, x, y, s) => x < r.x + r.w + 6 && x + s > r.x - 6 && y < r.y + r.h + 4 && y + s > r.y - 4;
// quiet: areas under words, kept free of stars.
export const stars = (g, n, w, h, quiet = []) => {
  for (let i = 0; i < n; i++) {
    const s = rnd(i, 9) > 0.85 ? 6 : rnd(i, 8) > 0.5 ? 4 : 2;
    const x = Math.floor((rnd(i, 1) * w) / 4) * 4;
    const y = Math.floor((rnd(i, 2) * h) / 4) * 4;
    if (quiet.some((r) => hits(r, x, y, s))) continue;
    g.fillStyle = ['#fff', '#BFD9FF', '#FFE3B0'][i % 3];
    g.fillRect(x, y, s, s);
  }
};
export const space = (g, w, h, quiet = []) => {
  g.fillStyle = '#0B1424';
  g.fillRect(0, 0, w, h);
  const cols = Math.ceil(w / 40);
  const n = Math.round((w * h) / 6400);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd(i, 40) * cols) * 40;
    const y = Math.floor((x * 0.25 + h * 0.15 + rnd(i, 41) * h * 0.4) / 40) * 40;
    g.fillStyle = i % 3 ? 'rgba(38,74,112,.17)' : 'rgba(120,58,64,.13)';
    g.fillRect(x, y, 80, 40);
  }
  stars(g, Math.round((w * h) / 3700), w, h, quiet);
};

export const drawBlocks = (g, vox, x, y, w, options) => drawVisible(g, visible(vox), x, y, w, options);
