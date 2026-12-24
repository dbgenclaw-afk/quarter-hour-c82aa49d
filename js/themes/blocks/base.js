// One base on its island: where it sits on the screen, and its cached pictures.

import { move, rnd, sprite, stamp } from './voxel.js';
import { PIECES, SLOTS, scout, shipHeight } from './pieces.js';
import { WORLDS, bands, baseIsland, blob, skyFor, stars, toneFor } from './worlds.js';

// Pictures are kept between scenes so a new screen opens quickly.
const kept = new Map();
export function keep(key, make, limit = 28) {
  let v = kept.get(key);
  if (v) kept.delete(key);
  else v = make();
  kept.set(key, v);
  while (kept.size > limit) {
    const [old, item] = kept.entries().next().value;
    kept.delete(old);
    // Give the memory back at once. Safari is slow to do it by itself.
    if (item.canvas) item.canvas.width = 0;
  }
  return v;
}

export const pieceBlocks = (id, slot) => move(PIECES[id][slot].vox, SLOTS[slot][0], SLOTS[slot][1]);

export function drawSky(g, id, look, w, h, quiet) {
  bands(g, skyFor(id, look), w, h);
  if (look === 'night') stars(g, Math.round((w * h) / 9000), w, h * 0.6, quiet);
}

const boxHits = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function drawLights(g, id, w, u, quiet, spots) {
  const list = WORLDS[id].lights;
  const s = Math.max(5, Math.round(12 * u));
  const big = list[0][2] * s + s;
  for (const [x, y] of spots) {
    const all = list.map(([, , r, dx, dy]) => ({ x: x + dx * u - r * s, y: y + dy * u - r * s, w: (2 * r + 1) * s, h: (2 * r + 1) * s }));
    if (x - big < 0 || all.some((b) => b.x < 0 || b.x + b.w > w || quiet.some((q) => boxHits(b, q)))) continue;
    list.forEach(([c, shade, r, dx, dy]) => blob(g, Math.round(x + dx * u), Math.round(y + dy * u), r, c, shade, s));
    return all;
  }
  return [];
}

// where: {id, base, round, look}. fit: {X, Y, w} in screen pixels.
export function makeBase(s, where, fit, quiet = []) {
  const { id, base, round, look } = where;
  const { X, Y, w } = fit;
  const tone = toneFor(look);
  const tag = `${id}/${base}/${round}/${w}/${s.dpr}`;
  const island = () => keep(`island/${tag}`, () => sprite(baseIsland(id, base, round, look), w, s.dpr, { tone }));
  const piece = (slot, ghost) => keep(`piece/${id}/${look}/${w}/${s.dpr}/${slot}/${ghost ? 1 : 0}`, () =>
    sprite(pieceBlocks(id, slot), w, s.dpr, { ghost, tone: ghost ? null : tone }));
  const shipSprite = () => keep(`ship/${id}/${look}/${w}/${s.dpr}`, () => sprite(move(scout(), SLOTS[0][0], SLOTS[0][1], shipHeight(id)), w, s.dpr, { tone }));
  const put = (g, sp) => stamp(g, sp, X, Y);
  const screenBox = (sp) => ({ x: X + sp.box.x, y: Y + sp.box.y, w: sp.box.w, h: sp.box.h });
  const u = w / 9;

  return {
    X, Y, w, u, tone, where, lights: [],
    sky(g) {
      drawSky(g, id, look, s.W, s.H, quiet);
      this.lights = drawLights(g, id, s.W, s.tall ? Math.max(0.55, u) : u, quiet, s.tall
        ? [[s.W * 0.78, s.H * 0.07], [s.W * 0.8, s.H * 0.12], [s.W * 0.78, s.H * 0.17], [s.W * 0.72, s.H * 0.22]]
        : [[X - 16 * w, Y - 30 * w], [X - 10 * w, Y - 31 * w], [X + 8 * w, Y - 34 * w], [X + 26 * w, Y - 34 * w]]);
    },
    ground: (g) => put(g, island()),
    ship: (g) => put(g, shipSprite()),
    piece: (g, slot, ghost) => put(g, piece(slot, ghost)),
    // built: how many pieces stand. The rest show as outlines when ghosts is true.
    all(g, built, { ghosts = true, ship = true, sky = true } = {}) {
      if (sky) this.sky(g);
      this.ground(g);
      for (let i = 0; i < 4; i++) {
        if (i < built) this.piece(g, i);
        else if (ghosts) this.piece(g, i, true);
        if (i === 0 && ship) this.ship(g);
      }
    },
    boxes: () => [0, 1, 2, 3].map((i) => screenBox(piece(i, true))),
    shipBox: () => screenBox(shipSprite()),
  };
}

// The piece going up, one layer at a time. Returns draw(g, 0..1).
export function builder(s, base, slot) {
  const { id } = base.where;
  const { X, Y, w, tone } = base;
  const vox = pieceBlocks(id, slot);
  if (slot === 0) {
    // A pad spreads out from the middle.
    let last = -1;
    let now = null;
    return (g, t) => {
      const r = Math.floor(t * 13);
      if (r !== last) {
        const part = vox.filter((v) => Math.hypot(v[0] - SLOTS[0][0], v[1] - SLOTS[0][1]) <= r);
        now = sprite(part, w, s.dpr, { tone });
        last = r;
      }
      stamp(g, now, X, Y);
      base.ship(g);
    };
  }
  const levels = [...new Set(vox.map((v) => v[2]))].sort((a, b) => a - b);
  const parts = levels.map((z) => sprite(vox.filter((v) => v[2] === z), w, s.dpr, { tone }));
  return (g, t) => {
    const at = t * (parts.length + 1);
    parts.forEach((p, i) => {
      const k = Math.min(1, (at - i) / 1.6);
      if (k <= 0) return;
      const drop = (1 - k) ** 2 * 9 * w;
      g.globalAlpha = Math.min(1, k * 2.5);
      stamp(g, p, X, Y - drop);
    });
    g.globalAlpha = 1;
  };
}

// Square sparks that pop out of a finished piece.
export function sparks(g, b, t, u) {
  if (t <= 0 || t >= 1) return;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  for (let i = 0; i < 44; i++) {
    const a = rnd(i, 3) * 6.283;
    const v = (0.5 + rnd(i, 4)) * (b.w * 0.55 + 60 * u);
    const k = 1 - (1 - t) ** 2;
    const size = Math.max(3, Math.round((5 + rnd(i, 5) * 7) * u));
    g.globalAlpha = 1 - t * t;
    g.fillStyle = ['#FFD23F', '#FFFFFF', '#7DF3FF', '#6BE38C'][i % 4];
    g.fillRect(Math.round(cx + Math.cos(a) * v * k), Math.round(cy + Math.sin(a) * v * 0.6 * k - 60 * u * k + 130 * u * t * t), size, size);
  }
  g.globalAlpha = 1;
}

// Finds the size and place for the island. top and bottom are the free edges.
export function fitBase(s, { top = 0, bottom = 0, labels = true }) {
  const b = s.bounds();
  const step = (v) => Math.max(2, Math.floor(v * 4) / 4);
  if (!s.tall) {
    const w = step(Math.min((s.W * 0.66) / 86, (s.H * 9) / 820));
    return { X: Math.round(s.W * 0.632), Y: Math.round(s.H * 0.475), w };
  }
  const free = s.H - top - bottom;
  const room = labels ? (s.small ? 210 : 250) : 30;
  const w = step(Math.min((b.w - 8) / 86, Math.max(120, free - room) / 58));
  const spare = Math.max(0, free - room - 58 * w);
  return { X: Math.round(b.x + b.w / 2), Y: Math.round(top + room / 2 + 31 * w + spare * 0.42), w };
}
