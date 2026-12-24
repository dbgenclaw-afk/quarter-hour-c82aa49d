// Block drawing: small coloured cubes drawn back to front on a 2D canvas.
// A block is [x, y, z, colour, glows].

export const RISE = 1.12;

export const rnd = (x, y = 0, z = 0) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

const parsed = new Map();
export const rgb = (hex) => {
  let v = parsed.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [n >> 16, (n >> 8) & 255, n & 255];
    parsed.set(hex, v);
  }
  return v;
};
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
export const css = (c, k = 1) => `rgb(${clamp(c[0] * k)},${clamp(c[1] * k)},${clamp(c[2] * k)})`;
export const blend = (a, b, t) => {
  const x = rgb(a);
  const y = rgb(b);
  return `#${x.map((v, i) => clamp(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

export const noise = (x, y, z) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const k = Math.floor(z);
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(x - i);
  const v = s(y - j);
  const w = s(z - k);
  const l = (a, b, t) => a + (b - a) * t;
  const r = (a, b, c) => rnd(i + a, j + b, k + c);
  return l(
    l(l(r(0, 0, 0), r(1, 0, 0), u), l(r(0, 1, 0), r(1, 1, 0), u), v),
    l(l(r(0, 0, 1), r(1, 0, 1), u), l(r(0, 1, 1), r(1, 1, 1), u), v),
    w,
  );
};

const id = (x, y, z) => ((x + 128) << 16) | ((y + 128) << 8) | (z + 128);

export const project = (x, y, z, w) => [(x - y) * w, ((x + y) * w) / 2 - z * w * RISE];

// Later blocks replace earlier ones in the same spot, and hidden blocks are dropped.
export function visible(vox) {
  const at = new Map();
  for (const v of vox) at.set(id(v[0], v[1], v[2]), v);
  const out = [];
  for (const v of at.values()) {
    const [x, y, z] = v;
    const top = !at.has(id(x, y, z + 1));
    const left = !at.has(id(x, y + 1, z));
    const right = !at.has(id(x + 1, y, z));
    if (top || left || right) out.push([x, y, z, v[3], v[4], top, left, right]);
  }
  return out.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
}

// tone(rgb, x, y, z) can relight a block. Glowing blocks keep their own colour.
export function drawVisible(g, list, ox, oy, w, { ghost = false, tone = null } = {}) {
  const h = w * RISE;
  g.lineJoin = 'round';
  for (const [x, y, z, c, glow, top, left, right] of list) {
    const px = ox + (x - y) * w;
    const py = oy + ((x + y) * w) / 2 - z * h;
    const k = glow ? 1 : 0.93 + rnd(x, y, z) * 0.14;
    const col = tone && !glow ? tone(rgb(c), x, y, z) : rgb(c);
    const face = (light, line, a, b, d, e) => {
      g.beginPath();
      g.moveTo(px + a[0], py + a[1]);
      g.lineTo(px + b[0], py + b[1]);
      g.lineTo(px + d[0], py + d[1]);
      g.lineTo(px + e[0], py + e[1]);
      g.closePath();
      if (ghost) {
        g.strokeStyle = line;
        g.lineWidth = 1;
        g.stroke();
      } else {
        g.fillStyle = css(col, light * k);
        g.strokeStyle = g.fillStyle;
        g.lineWidth = 0.6;
        g.fill();
        g.stroke();
      }
    };
    if (top) face(glow ? 1.1 : 1.08, 'rgba(190,235,255,.6)', [0, -h], [w, w / 2 - h], [0, w - h], [-w, w / 2 - h]);
    if (left) face(glow ? 1 : 0.78, 'rgba(190,235,255,.42)', [-w, w / 2], [0, w], [0, w - h], [-w, w / 2 - h]);
    if (right) face(glow ? 0.95 : 0.58, 'rgba(190,235,255,.42)', [w, w / 2], [0, w], [0, w - h], [w, w / 2 - h]);
    if (ghost && top) {
      g.fillStyle = 'rgba(120,200,240,.18)';
      g.beginPath();
      g.moveTo(px, py - h);
      g.lineTo(px + w, py + w / 2 - h);
      g.lineTo(px, py + w - h);
      g.lineTo(px - w, py + w / 2 - h);
      g.fill();
    }
  }
}

export function bounds(vox, w) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y, z] of vox) {
    const [px, py] = project(x, y, z, w);
    x0 = Math.min(x0, px - w);
    x1 = Math.max(x1, px + w);
    y0 = Math.min(y0, py - w * RISE);
    y1 = Math.max(y1, py + w);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function makeCanvas(w, h, dpr) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * dpr));
  c.height = Math.max(1, Math.ceil(h * dpr));
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  return [c, g];
}

// A cropped picture of some blocks, placed relative to the grid origin.
export function sprite(vox, w, dpr, options = {}) {
  const b = bounds(vox, w);
  const x = Math.floor(b.x) - 2;
  const y = Math.floor(b.y) - 2;
  const width = Math.ceil(b.w) + 5;
  const height = Math.ceil(b.h) + 5;
  const [canvas, g] = makeCanvas(width, height, dpr);
  drawVisible(g, visible(vox), -x, -y, w, options);
  return { canvas, x, y, w: canvas.width / dpr, h: canvas.height / dpr, box: b };
}

export const stamp = (g, s, ox, oy) => g.drawImage(s.canvas, ox + s.x, oy + s.y, s.w, s.h);

/* Building helpers */

export const box = (a, x0, x1, y0, y1, z0, z1, c, glow) => {
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        const k = typeof c === 'function' ? c(x, y, z) : c;
        if (k) a.push([x, y, z, k, glow]);
      }
    }
  }
  return a;
};
export const disc = (a, x, y, r, z0, z1, c, glow) =>
  box(a, Math.floor(x - r), Math.ceil(x + r), Math.floor(y - r), Math.ceil(y + r), z0, z1, (i, j, k) => {
    if (Math.hypot(i - x, j - y) > r) return 0;
    return typeof c === 'function' ? c(i, j, k) : c;
  }, glow);
export const move = (a, X, Y, Z = 0) => a.map(([x, y, z, c, e]) => [x + X, y + Y, z + Z, c, e]);
