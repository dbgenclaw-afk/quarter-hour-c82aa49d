// Shared screen parts: the canvas stage, animation, label placing, and small HTML pieces.

import { makeCanvas } from './voxel.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const words = (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || String(n);

export const isCalm = (ctx) => Boolean(ctx.calm) || matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mounts a full-screen scene. draw(stage) runs now and again whenever the size changes.
export function stage(el, name, calm) {
  const root = document.createElement('div');
  root.className = `bw bw-${name}${calm ? ' bw-calm' : ''}`;
  const canvas = document.createElement('canvas');
  canvas.className = 'bw-art';
  canvas.setAttribute('aria-hidden', 'true');
  const safe = document.createElement('div');
  safe.className = 'bw-safe';
  root.append(canvas, safe);
  const oldPosition = el.style.position;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.append(root);
  if (el.clientHeight < 200) root.classList.add('bw-fixed');

  let frame = 0;
  let running = null;
  let dead = false;
  let painter = null;
  let settle = 0;
  const timers = new Set();
  const g = canvas.getContext('2d');

  const s = {
    root, safe, canvas, g, calm, W: 0, H: 0, dpr: 1,
    get tall() { return s.H > s.W; },
    get small() { return Math.min(s.W, s.H) < 560; },
    get dead() { return dead; },
    get busy() { return Boolean(running); },
    // Area inside the notch and home bar.
    bounds() {
      return s.rect(safe);
    },
    rect(node) {
      const a = node.getBoundingClientRect();
      const b = root.getBoundingClientRect();
      return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
    },
    rects(selector) {
      return [...root.querySelectorAll(selector)].filter((n) => n.offsetParent !== null).map(s.rect).filter((r) => r.w && r.h);
    },
    size() {
      const r = root.getBoundingClientRect();
      s.W = Math.round(r.width);
      s.H = Math.round(r.height);
      s.dpr = Math.min(2, window.devicePixelRatio || 1);
      root.classList.toggle('bw-tall', s.tall);
      root.classList.toggle('bw-small', s.small);
      const cw = Math.ceil(s.W * s.dpr);
      const ch = Math.ceil(s.H * s.dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    },
    layer(f) {
      const [c, lg] = makeCanvas(s.W, s.H, s.dpr);
      f(lg);
      return c;
    },
    show(c, target = g) {
      target.drawImage(c, 0, 0, c.width / s.dpr, c.height / s.dpr);
    },
    paint(f) {
      painter = f;
      s.size();
      if (s.W && s.H) f();
    },
    later(f, ms) {
      const t = setTimeout(() => {
        timers.delete(t);
        if (!dead) f();
      }, ms);
      timers.add(t);
      return () => {
        clearTimeout(t);
        timers.delete(t);
      };
    },
    // Runs draw(0..1). A tap anywhere jumps to the end. Calm mode shows the end with a fade.
    run(ms, draw, end) {
      if (running) running.finish();
      if (calm) {
        draw(1);
        s.fade();
        end?.();
        return;
      }
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'bw-skip';
      skip.setAttribute('aria-label', 'Skip');
      root.append(skip);
      root.classList.add('bw-busy');
      const start = performance.now();
      const me = {
        draw,
        t: 0,
        finish() {
          if (running !== me) return;
          cancelAnimationFrame(frame);
          running = null;
          skip.remove();
          root.classList.remove('bw-busy');
          if (dead) return;
          draw(1);
          end?.();
        },
      };
      running = me;
      const step = (now) => {
        if (running !== me) return;
        me.t = Math.min(1, Math.max(0, (now - start) / ms));
        if (me.t >= 1) me.finish();
        else {
          draw(me.t);
          frame = requestAnimationFrame(step);
        }
      };
      draw(0);
      frame = requestAnimationFrame(step);
      skip.addEventListener('click', me.finish);
    },
    fade() {
      root.classList.remove('bw-fade');
      void root.offsetWidth;
      root.classList.add('bw-fade');
    },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(frame);
      running = null;
      for (const t of timers) clearTimeout(t);
      timers.clear();
      clearTimeout(settle);
      watcher.disconnect();
      canvas.width = 0;
      canvas.height = 0;
      root.remove();
      el.style.position = oldPosition;
    },
  };

  const repaint = () => {
    if (dead || !painter) return;
    s.size();
    if (!s.W || !s.H) return;
    painter();
    if (running) running.draw(running.t);
  };
  const watcher = new ResizeObserver(() => {
    const r = root.getBoundingClientRect();
    if (Math.round(r.width) === s.W && Math.round(r.height) === s.H) return;
    clearTimeout(settle);
    settle = setTimeout(repaint, 80);
  });
  watcher.observe(root);
  // Words change size when the fonts arrive, so place the labels again.
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(repaint);
  s.size();
  return s;
}

/* Placing labels beside artwork.
   items: [{w, h, target:{x,y,w,h}, prefer?}], solid: areas to keep clear, area: the screen. */
const over = (a, b, gap = 0) => {
  const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap;
  const y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap;
  return x > 0 && y > 0 ? x * y : 0;
};
const gapTo = (a, b) => Math.hypot(Math.max(0, b.x - a.x - a.w, a.x - b.x - b.w), Math.max(0, b.y - a.y - a.h, a.y - b.y - b.h));

export function placeLabels(items, { area, solid = [], art = [], ground = null, soft = [], reach = [6, 24, 48, 80, 120, 170, 230] }) {
  const options = items.map((it, me) => {
    const t = it.target;
    const list = [];
    for (const d of reach) {
      const xs = [t.x + t.w + d, t.x - it.w - d];
      const ys = [t.y + t.h + d, t.y - it.h - d];
      for (const x of xs) for (const f of [0, 0.5, 1, -0.4, 1.4]) list.push([x, t.y + (t.h - it.h) * f]);
      for (const y of ys) for (const f of [0.5, 0, 1, -0.4, 1.4]) list.push([t.x + (t.w - it.w) * f, y]);
    }
    return list.map(([x, y], n) => {
      const r = {
        x: Math.round(Math.min(area.x + area.w - it.w, Math.max(area.x, x))),
        y: Math.round(Math.min(area.y + area.h - it.h, Math.max(area.y, y))),
        w: it.w,
        h: it.h,
      };
      let cost = n * 0.01 + gapTo(r, t) * 1.2;
      for (const b of solid) cost += over(r, b, 8) * 4;
      cost += over(r, t) * 0.5;
      for (const b of soft) cost += over(r, b) * 0.02;
      art.forEach((b, i) => {
        if (i === me) return;
        cost += over(r, b) * 0.6;
        if (gapTo(r, b) < gapTo(r, t)) cost += 60;
      });
      // Labels sit off the island where they can.
      if (ground) {
        let on = 0;
        for (const a of [0.05, 0.35, 0.65, 0.95]) {
          for (const b of [0.1, 0.5, 0.9]) on += Math.hypot((r.x + r.w * a - ground.x) / ground.rx, (r.y + r.h * b - ground.y) / ground.ry) < 1 ? 1 : 0;
        }
        cost += on * 11;
      }
      if (it.prefer) cost += it.prefer(r);
      return { r, cost };
    }).sort((a, b) => a.cost - b.cost);
  });
  const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
  // Does the way from a label to its piece run under another label?
  const crosses = (from, to, b) => {
    const [x0, y0] = mid(from);
    const [x1, y1] = mid(to);
    for (let k = 0.1; k < 1; k += 0.1) {
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return 1;
    }
    return 0;
  };
  const clash = (i, a, j, b) => over(a, b, 10) * 4 + (crosses(a, items[i].target, b) + crosses(b, items[j].target, a)) * 420;
  let best = null;
  const orders = items.length > 4 ? [items.map((_, i) => i)] : permutations(items.map((_, i) => i));
  for (const order of orders) {
    const at = [];
    for (const i of order) at[i] = choose(i, at);
    for (let pass = 0; pass < 3; pass++) for (const i of order) at[i] = choose(i, at);
    let total = 0;
    at.forEach((o, i) => {
      total += o.cost;
      for (let j = 0; j < i; j++) total += clash(i, o.r, j, at[j].r);
    });
    if (!best || total < best.total) best = { total, at };
  }
  return best.at.map((o) => o.r);

  function choose(i, at) {
    let win = null;
    let low = Infinity;
    for (const o of options[i]) {
      if (o.cost >= low) break;
      let c = o.cost;
      at.forEach((b, j) => {
        if (b && j !== i) c += clash(i, o.r, j, b.r);
      });
      if (c < low) [low, win] = [c, o];
    }
    return win;
  }
}
function permutations(list) {
  if (list.length < 2) return [list];
  return list.flatMap((v, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((r) => [v, ...r]));
}

// A dotted block line from a label to its piece, for when they cannot touch.
export function leader(g, from, to, colour = '#FFFFFF') {
  const cx = to.x + to.w / 2;
  const cy = to.y + to.h / 2;
  const x0 = Math.min(from.x + from.w - 14, Math.max(from.x + 14, cx));
  const y0 = cy < from.y ? from.y : cy > from.y + from.h ? from.y + from.h : Math.min(from.y + from.h - 10, Math.max(from.y + 10, cy));
  const x1 = Math.min(to.x + to.w * 0.75, Math.max(to.x + to.w * 0.25, x0));
  const y1 = Math.min(to.y + to.h * 0.8, Math.max(to.y + to.h * 0.2, y0));
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 11));
  if (gapTo(from, to) < 14) return;
  for (let i = 1; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n);
    const y = Math.round(y0 + ((y1 - y0) * i) / n);
    g.fillStyle = '#101D30';
    g.fillRect(x - 4, y - 4, 8, 8);
    g.fillStyle = colour;
    g.fillRect(x - 2, y - 2, 5, 5);
  }
}

/* The ship's clock */
const polar = (a, r) => [100 + r * Math.sin((a * Math.PI) / 180), 100 - r * Math.cos((a * Math.PI) / 180)].map((v) => v.toFixed(1));
const line = (a, r0, r1) => `M${polar(a, r0).join(' ')}L${polar(a, r1).join(' ')}`;
export const clockHTML = () => `<svg class="bw-clock" viewBox="0 0 200 200" role="img" aria-label="Ship clock showing the real time">
<circle cx="100" cy="100" r="95" fill="#12161D" stroke="#CFC8B4" stroke-width="9"/>
${Array.from({ length: 60 }, (_, i) => `<path d="${line(i * 6, 87, i % 5 ? 83 : 78)}" stroke="#F3EFE2" stroke-width="${i % 5 ? 1.5 : 5}"/>`).join('')}
${Array.from({ length: 12 }, (_, i) => {
    const [x, y] = polar((i + 1) * 30, 63);
    return `<text x="${x}" y="${Number(y) + 9}" text-anchor="middle" font-size="29" fill="#F3EFE2">${i + 1}</text>`;
  }).join('')}
<path class="bw-hour" d="M100 106V58" stroke="#FFD23F" stroke-width="10"/><path class="bw-minute" d="M100 110V28" stroke="#fff" stroke-width="5"/>
<rect x="93" y="93" width="14" height="14" fill="#fff"/></svg>`;

export function runClock(s, ctx) {
  const node = s.root.querySelector('.bw-clock');
  if (!node) return;
  const tick = () => {
    const d = ctx.now();
    const m = d.getMinutes() + d.getSeconds() / 60;
    node.querySelector('.bw-hour').setAttribute('transform', `rotate(${(d.getHours() % 12) * 30 + m / 2} 100 100)`);
    node.querySelector('.bw-minute').setAttribute('transform', `rotate(${Math.floor(m) * 6} 100 100)`);
    if (node.isConnected) s.later(tick, 1000);
  };
  tick();
}

export const footHTML = (home) => `<div class="bw-foot">${home
  ? '<button type="button" class="bw-minor" data-act="worlds">My worlds</button><button type="button" class="bw-minor" data-act="parent">Grown-ups</button>'
  : '<button type="button" class="bw-minor" data-act="worlds">My worlds</button>'}</div>`;
