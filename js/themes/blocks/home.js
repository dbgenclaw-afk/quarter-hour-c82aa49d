// Home: star map, flight, landing, then the world with today's pieces.

import { bounds, sprite, stamp, rnd } from './voxel.js';
import { PIECES, scout } from './pieces.js';
import { LOOK_LINE, WORLDS, blob, planet, space, worldAt } from './worlds.js';
import { WORLD_IDS, progress } from './progress.js';
import { clockHTML, esc, footHTML, isCalm, leader, placeLabels, runClock, stage } from './stage.js';
import { fitBase, keep, makeBase } from './base.js';

const minutes = (n) => (Number(n) > 0 ? `${Math.round(n)} min` : '');
const TICK = '<svg class="bw-tick" viewBox="0 0 9 8" role="img" aria-label="Done"><path d="M0 4h2v1h1v1h1V5h1V3h1V2h1V1h1V0h1v2H8v1H7v2H6v1H5v2H3V7H2V6H0z" fill="currentColor"/></svg>';

const who = (ctx) => (ctx.name ? `${esc(ctx.name)}’s worlds` : 'Your worlds');
export const partName = (id, slot) => PIECES[id][Math.min(slot, 3)].name;
const lower = (s) => s.toLowerCase();

// Keeps '10 × 10' on one line.
const sums = (t) => t.replace(/(\d) [x×] (?=\d)/g, '$1\u00a0×\u00a0');
// What each activity is: title and minutes, then the detail.
const jobLines = (a) => {
  const m = minutes(a.minutes);
  const title = sums(esc(a.title));
  const first = m ? `${title}, <span class="bw-min">${m}</span>` : title;
  return `<span class="bw-job">${first}</span>${a.detail && a.detail !== a.title ? `<span class="bw-detail">${sums(esc(a.detail))}</span>` : ''}`;
};

function wire(s, ctx, acts) {
  s.root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act || s.busy) return;
    if (act === 'worlds') ctx.openCollection?.();
    else if (act === 'parent') ctx.openParent?.();
    else acts[act]?.();
  });
}

/* Star map */
// Middle of each planet and its size, on a 1180 x 820 screen.
const WIDE = [[398, 594, 7.4], [622, 372, 7.4], [840, 612, 7.4], [1045, 428, 7.2], [850, 186, 6], [1074, 160, 5.6]];
// In portrait: across, and down the space under the words.
const TALL = [[0.5, 0.765, 7.2], [0.8, 0.58, 7.2], [0.38, 0.47, 7.2], [0.17, 0.27, 7.2], [0.48, 0.1, 6], [0.83, 0.17, 5.8]];

function starMap(el, ctx, p, calm, go) {
  const s = stage(el, 'map', calm);
  const here = WORLDS[p.id].name;
  let line = `Your ship’s at ${here}. Today you’re building base ${p.base}.`;
  if (p.visits === 0) line = `Six worlds, all yours to build. First stop: ${here}.`;
  else if (p.world === 0 && p.base === 1) line = `${LOOK_LINE[p.look] || 'A new trip begins.'} First stop: ${here}.`;
  else if (p.base === 1) line = `${here} is open. Today you’re building the first base there.`;
  s.safe.innerHTML = `<div class="bw-head"><h1>${who(ctx)}</h1><p>${line}</p><button type="button" class="bw-go" data-act="fly">Fly to ${here}</button></div>
    ${WORLD_IDS.map((id, i) => `<div class="bw-spot${i === p.world ? ' now' : ''}"><b>${WORLDS[id].name}</b>${status(p, i)}</div>`).join('')}
    <div class="bw-ship-time">${clockHTML()}<span>Ship time</span></div>${footHTML(true)}`;
  const ship = document.createElement('canvas');
  ship.className = 'bw-ship';
  ship.setAttribute('aria-hidden', 'true');
  s.root.insertBefore(ship, s.safe);

  s.paint(() => {
    const b = s.bounds();
    const head = s.rects('.bw-head > *');
    const below = Math.max(...head.map((r) => r.y + r.h));
    const u = s.tall ? s.W / 820 : Math.min(s.W / 1180, s.H / 820);
    const grow = s.small ? 1.12 : 1;
    const spots = (s.tall ? TALL : WIDE).map(([x, y, w], i) => ({
      x: s.tall ? x * s.W : (x * s.W) / 1180,
      y: s.tall ? below + y * (b.y + b.h - below) : (y * s.H) / 820,
      w: Math.round(w * u * grow * (i === p.world ? 1.36 : 1) * 4) / 4,
    }));
    const pics = spots.map((o, i) => keep(`planet/${i}/${o.w}/${s.dpr}/${Math.min(5, p.built[i])}`, () =>
      sprite(planet(WORLD_IDS[i], 8, Math.min(5, p.built[i])), o.w, s.dpr)));
    const areas = pics.map((o, i) => ({ x: spots[i].x + o.box.x, y: spots[i].y + o.box.y, w: o.box.w, h: o.box.h }));

    // The ship waits beside its world.
    const sw = Math.max(2, 4.6 * u * grow);
    const pic = keep(`mapship/${sw}/${s.dpr}`, () => sprite(scout(), sw, s.dpr));
    const mine = areas[p.world];
    const fixed = [...head, ...s.rects('.bw-ship-time, .bw-foot button')];
    const lead = { x: mine.x + mine.w * 0.1, y: mine.y - pic.h * 0.35, w: mine.w * 0.25, h: mine.h * 0.3 };
    const [at] = placeLabels([{ w: pic.w, h: pic.h, target: lead, prefer: (r) => Math.max(0, r.x - lead.x) * 0.3 + Math.max(0, r.y - lead.y) * 0.3 }], {
      area: { x: b.x + 4, y: b.y + 4, w: b.w - 8, h: b.h - 8 },
      solid: [...fixed, ...areas.filter((_, i) => i !== p.world)],
    });
    ship.width = pic.canvas.width;
    ship.height = pic.canvas.height;
    ship.style.cssText = `left:${at.x}px;top:${at.y}px;width:${pic.w}px;height:${pic.h}px`;
    ship.getContext('2d').drawImage(pic.canvas, 0, 0);

    const labels = [...s.root.querySelectorAll('.bw-spot')];
    const items = labels.map((n, i) => {
      const r = s.rect(n);
      const t = areas[i];
      return { w: Math.ceil(r.w), h: Math.ceil(r.h), target: t, prefer: (q) => (q.y >= t.y + t.h - 2 ? Math.abs(q.x + q.w / 2 - t.x - t.w / 2) * 0.15 : 40) };
    });
    const put = placeLabels(items, {
      area: { x: b.x + 10, y: b.y + 8, w: b.w - 20, h: b.h - 16 },
      solid: [...fixed, at],
      art: areas,
      reach: [2, 10, 24, 48, 80],
    });
    labels.forEach((n, i) => setAt(s, n, put[i]));

    const quiet = [...head, ...put, ...s.rects('.bw-ship-time span')];
    space(s.g, s.W, s.H, quiet);
    for (let i = 0; i < 5; i++) {
      const [a, c] = [spots[i], spots[i + 1]];
      const n = Math.round(Math.hypot(c.x - a.x, c.y - a.y) / (20 * Math.max(0.6, u)));
      const reached = i < p.world;
      for (let k = 0; k <= n; k++) {
        const size = Math.round((reached ? 8 : 5) * Math.max(0.7, u));
        const x = Math.round(a.x + ((c.x - a.x) * k) / n - size / 2);
        const y = Math.round(a.y + ((c.y - a.y) * k) / n - size / 2);
        if (quiet.some((r) => x < r.x + r.w && x + size > r.x && y < r.y + r.h && y + size > r.y)) continue;
        s.g.fillStyle = reached ? '#6BE38C' : 'rgba(255,255,255,.55)';
        s.g.fillRect(x, y, size, size);
      }
    }
    pics.forEach((o, i) => stamp(s.g, o, spots[i].x, spots[i].y));
  });
  runClock(s, ctx);
  wire(s, ctx, { fly: go });
  return s;
}

function status(p, i) {
  const n = p.built[i];
  if (i === p.world) return `<span>Base ${p.base} of 5</span>`;
  if (i === p.nextWorld) return `<span>${n ? 'Next stop' : 'Opens next'}</span>`;
  if (n) return `<span>${n} ${n === 1 ? 'base' : 'bases'} built</span>`;
  return '';
}

export function setAt(s, node, r) {
  const o = s.rect(s.safe);
  node.style.left = `${r.x - o.x}px`;
  node.style.top = `${r.y - o.y}px`;
}

/* Flight */
function hull(W, H, top, frame, u) {
  // Side posts lean in towards the dash, as wide as the screen allows.
  const a = 70 * u;
  const lean = 100 * u;
  const post = 18 * Math.max(0.6, u);
  const bolts = [];
  for (let k = 0; k < 5; k++) {
    const y = frame + ((top - frame) * (k + 0.55)) / 5.4;
    bolts.push(`<circle cx="${8 * u + 2}" cy="${y}" r="${5 * u}"/><circle cx="${W - 8 * u - 2}" cy="${y}" r="${5 * u}"/>`);
  }
  for (let x = 140 * u; x < W - 100 * u; x += 160 * u) bolts.push(`<circle cx="${x}" cy="${frame * 0.34}" r="${6 * u}"/>`);
  const s0 = top * 0.11;
  const s1 = top * 0.86;
  return `<svg class="bw-hull" viewBox="0 0 ${W} ${H}" aria-hidden="true">
<path d="M0 0H${W}V${frame * 0.74}H0Z" fill="#CFC8B4"/><path d="M0 0H${a}L${a + lean} ${top}H0Z" fill="#CFC8B4"/>
<path d="M${a} 0H${a + post}L${a + lean + post} ${top}H${a + lean}Z" fill="#6F6A5B"/>
<path d="M${W} 0H${W - a}L${W - a - lean} ${top}H${W}Z" fill="#B9B29E"/>
<path d="M${W - a} 0H${W - a - post}L${W - a - lean - post} ${top}H${W - a - lean}Z" fill="#6F6A5B"/>
<path d="M0 ${frame * 0.74}H${W}V${frame}H0Z" fill="#6F6A5B"/>
<path d="M${18 * u} ${s0}H${54 * u}L${122 * u} ${s1}H${86 * u}Z" fill="#FF7A1F"/>
<path d="M${W - 18 * u} ${s0}H${W - 54 * u}L${W - 122 * u} ${s1}H${W - 86 * u}Z" fill="#A8430A"/>
<g fill="#6F6A5B">${bolts.join('')}</g>
<path d="M0 ${top}H${W}V${H}H0Z" fill="#CFC8B4"/><path d="M0 ${top}H${W}V${top + 16}H0Z" fill="#F0EAD8"/><path d="M0 ${top + 16}H${W}V${top + 22}H0Z" fill="#6F6A5B"/>
<g stroke="#B3AC97" stroke-width="3"><path d="M20 ${H - 16} 60 ${H - 22}M${W - 80} ${top + 36} ${W - 30} ${top + 44}M${W * 0.4} ${H - 10} ${W * 0.4 + 40} ${H - 14}"/></g></svg>`;
}

function warp(s, end, cx, cy, h, k) {
  const { g, W } = s;
  g.fillStyle = k < 0.8 ? 'rgba(11,20,36,.45)' : '#0B1424';
  g.fillRect(0, 0, W, h);
  if (k < 0.8) {
    const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, h - cy)) * 1.25;
    const n = Math.round(3 + k * 7);
    const colours = ['#fff', '#BFD9FF', '#FFD23F'];
    for (let j = 1; j < n; j++) {
      g.globalAlpha = j / n;
      for (let c = 0; c < 3; c++) {
        g.fillStyle = colours[c];
        for (let i = c; i < 260; i += 3) {
          const a = rnd(i, 1) * 6.283;
          const q = ((rnd(i, 2) + k * 1.8) % 1) ** 2 * far + 14 + j * (5 + (((rnd(i, 2) + k * 1.8) % 1) ** 2 * far + 14) * 0.03);
          const size = 2 + q / 110;
          g.fillRect(cx + Math.cos(a) * q, cy + Math.sin(a) * q, size, size);
        }
      }
    }
    g.globalAlpha = 1;
    return;
  }
  const e = 0.75 + 0.25 * (1 - (1 - (k - 0.8) / 0.2) ** 3);
  g.save();
  g.translate(cx, cy);
  g.scale(e, e);
  g.translate(-cx, -cy);
  s.show(end);
  g.restore();
}

function flight(el, ctx, p, calm, go) {
  const s = stage(el, 'flight', calm);
  const world = WORLDS[p.id];
  const jobs = p.activities.slice(0, 4);
  s.safe.innerHTML = `<div class="bw-head bw-hud"><h1>${world.name}</h1><p>${world.line}</p></div>
    <div class="bw-dash"><div class="bw-dial">${clockHTML()}</div>
    <ol class="bw-mods">${jobs.map((a, i) => `<li class="bw-mod${i === p.current ? ' now' : ''}"><b>${partName(p.id, i)}</b>${jobLines(a)}</li>`).join('')}</ol>
    <div class="bw-land"><button type="button" class="bw-go" data-act="land">Land</button>${p.minutes ? `<p>About ${Math.round(p.minutes)} minutes today</p>` : ''}</div></div>`;
  const shell = document.createElement('div');
  shell.className = 'bw-shell';
  s.root.insertBefore(shell, s.safe);
  let end = null;
  let view = null;
  s.paint(() => {
    const dash = s.rect(s.root.querySelector('.bw-dash'));
    const top = Math.round(dash.y);
    const u = s.tall ? Math.max(0.42, s.W / 1180 - 0.08) : Math.min(s.W / 1180, s.H / 820);
    const frame = Math.round(Math.max(54 * u, s.bounds().y + 20));
    shell.innerHTML = hull(s.W, s.H, top, frame, u);
    const h = top + 24;
    const head = s.rects('.bw-head > *');
    const textEnd = Math.max(...head.map((r) => r.y + r.h));
    end = s.layer((g) => {
      space(g, s.W, h, head);
      const small = s.tall ? s.W / 820 : u;
      const big = s.tall
        ? { x: s.W * 0.6, y: textEnd + (top - textEnd) * 0.62, w: Math.min((s.W * 0.33) / 19.5, ((top - textEnd) * 0.62) / 19.5) }
        : { x: s.W * 0.75, y: top * 0.6, w: 15 * u };
      const far = s.tall ? { x: s.W * 0.27, y: Math.min(top - 50 * small, textEnd + (top - textEnd) * 0.9), w: 4 * small } : { x: s.W * 0.28, y: top - 100 * u, w: 6 * u };
      world.lights.forEach(([c, shade, , dx, dy], i) => {
        const size = Math.max(5, Math.round((s.tall ? 11 : 12) * small));
        const r = i ? 1 : 3;
        const x = Math.round((s.tall ? s.W * 0.27 : s.W * 0.475) + (i ? dx * 0.6 * small : 0));
        const y = Math.round((s.tall ? textEnd + (top - textEnd) * 0.24 : top * 0.24) + (i ? dy * 0.8 * small : 0));
        const reach = (r + 1) * size + 6;
        // Never behind the words.
        if (head.some((q) => x + reach > q.x && x - reach < q.x + q.w && y + reach > q.y && y - reach < q.y + q.h)) return;
        blob(g, x, y, r, c, shade, size);
      });
      const blocks = planet(p.id, 13, Math.min(5, p.built[p.world]));
      // Rings and tall spikes stay clear of the words: slide away first, then shrink.
      const meets = () => {
        const o = bounds(blocks, big.w);
        const x = big.x + o.x;
        const y = big.y + o.y;
        return head.some((q) => x - 12 < q.x + q.w && x + o.w + 12 > q.x && y - 12 < q.y + q.h && y + o.h + 12 > q.y);
      };
      for (let i = 0; i < 30 && meets(); i++) {
        if (i < 8) big[s.tall ? 'y' : 'x'] += (s.tall ? top - textEnd : s.W) * 0.015;
        else big.w *= 0.96;
      }
      const pic = sprite(blocks, big.w, s.dpr);
      stamp(g, pic, big.x, big.y);
      stamp(g, sprite(planet(WORLD_IDS[p.nextWorld], 6, 0), far.w, s.dpr), far.x, far.y);
    });
    view = { cx: s.W / 2, cy: (top + frame) / 2, h };
    s.show(end);
  });
  runClock(s, ctx);
  wire(s, ctx, { land: go });
  s.run(2600, (k) => (k >= 1 ? s.show(end) : warp(s, end, view.cx, view.cy, view.h, k)), () => focusOn(s));
  return s;
}

const focusOn = (s) => s.root.querySelector('.bw-go')?.focus({ preventScroll: true });

/* On the world */
export function labelBase(s, base, solid) {
  const labels = [...s.root.querySelectorAll('.bw-label')];
  const b = s.bounds();
  const boxes = base.boxes();
  const put = placeLabels(labels.map((n, i) => {
    const r = s.rect(n);
    return { w: Math.ceil(r.w), h: Math.ceil(r.h), target: boxes[i] };
  }), { area: { x: b.x + 12, y: b.y + 12, w: b.w - 24, h: b.h - 24 }, solid, art: [...boxes, base.shipBox()], soft: base.lights, ground: { x: base.X, y: base.Y, rx: 41 * base.w, ry: 22 * base.w } });
  labels.forEach((n, i) => setAt(s, n, put[i]));
  return { put, boxes };
}

function onWorld(el, ctx, p, calm, landing) {
  const s = stage(el, 'world', calm);
  const { id } = p;
  const slot = Math.min(p.current, 3);
  const next = PIECES[id][slot];
  let line = p.base === 1 && p.round === 0
    ? `New world, clear ground. First up: the ${lower(next.name)}.`
    : `Clear ground. First up: the ${lower(next.name)}.`;
  if (p.done > 0) line = `The ${lower(partName(id, p.done - 1))} is done. Next up: the ${lower(next.name)}.`;
  s.safe.innerHTML = `<div class="bw-head bw-hud"><h1>${WORLDS[id].name}, base ${p.base}</h1><p>${line}</p><button type="button" class="bw-go" data-act="start">${next.make}</button></div>
    <ol class="bw-labels bw-hud">${p.activities.slice(0, 4).map((a, i) => `<li class="bw-label${a.done ? ' done' : i === p.current ? ' now' : ''}"><b>${partName(id, i)}${a.done ? TICK : ''}</b>${jobLines(a)}</li>`).join('')}</ol>${footHTML(true).replace('bw-foot', 'bw-foot bw-hud')}`;
  let base = null;
  let sky = null;
  let flat = null;
  const full = () => {
    const head = s.rects('.bw-head > *');
    const foot = s.rects('.bw-foot button');
    const solid = [...head, ...foot];
    base.all(s.g, p.done);
    const { put, boxes } = labelBase(s, base, solid);
    put.forEach((r, i) => leader(s.g, r, boxes[i], i === p.current ? '#FFD23F' : '#FFFFFF'));
  };
  s.paint(() => {
    const head = s.rects('.bw-head > *');
    const foot = s.rects('.bw-foot button');
    base = makeBase(s, p, fitBase(s, {
      top: Math.max(...head.map((r) => r.y + r.h)) + 10,
      bottom: s.H - Math.min(...foot.map((r) => r.y)) + 8,
    }), head);
    if (landing && !calm) {
      sky = s.layer((g) => base.sky(g));
      flat = s.layer((g) => base.all(g, 0, { ghosts: false, sky: false }));
    }
    full();
  });
  wire(s, ctx, { start: () => ctx.start?.() });
  if (landing) {
    s.run(1500, (t) => {
      if (t >= 1) return full();
      const q = 0.2 + 0.8 * (1 - (1 - t) ** 3);
      s.show(sky);
      s.g.save();
      s.g.translate(base.X, base.Y);
      s.g.scale(q, q);
      s.g.translate(-base.X, -base.Y);
      s.show(flat);
      s.g.restore();
      return undefined;
    }, () => {
      sky = flat = null;
      landing = false;
      focusOn(s);
    });
  }
  return s;
}

export function home(el, ctx) {
  const p = progress(ctx);
  const calm = isCalm(ctx);
  let now = null;
  const swap = (make) => {
    const old = now;
    now = make();
    old?.destroy();
    if (calm) now.fade();
  };
  const world = (landing) => swap(() => onWorld(el, ctx, p, calm, landing));
  if (p.done > 0) world(false);
  else swap(() => starMap(el, ctx, p, calm, () => swap(() => flight(el, ctx, p, calm, () => world(true)))));
  return { destroy: () => now.destroy() };
}
