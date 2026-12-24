// All six worlds, and a closer look at any base that has been built.

import { sprite, stamp } from './voxel.js';
import { PIECES } from './pieces.js';
import { WORLDS, bands, blob, showIsland, stars, worldName } from './worlds.js';
import { WORLD_IDS, newest, progress } from './progress.js';
import { isCalm, leader, stage } from './stage.js';
import { fitBase, keep, makeBase } from './base.js';
import { labelBase } from './home.js';

const count = (n) => (n === 0 ? 'No bases yet' : n === 1 ? '1 base built' : `${n} bases built`);

function grid(el, ctx, p, calm, open) {
  const s = stage(el, 'worlds', calm);
  const state = (i) => {
    if (p.built[i]) return count(p.built[i]);
    if (i === p.world) return 'Your ship is here';
    return i === p.nextWorld ? 'Opens next' : 'Further on';
  };
  s.safe.innerHTML = `<div class="bw-bar"><button type="button" class="bw-minor" data-back>Back</button><h1>My worlds</h1><p>${count(p.days)}</p></div>
    <div class="bw-tiles">${WORLD_IDS.map((id, i) => {
      const tag = p.built[i] ? 'button type="button"' : 'div';
      return `<${tag} class="bw-tile" data-i="${i}"><b>${WORLDS[id].name}</b><span>${state(i)}</span></${tag.split(' ')[0]}>`;
    }).join('')}</div>`;
  s.paint(() => {
    const { g } = s;
    g.fillStyle = '#0B1424';
    g.fillRect(0, 0, s.W, s.H);
    s.root.querySelectorAll('.bw-tile').forEach((node, i) => {
      const id = WORLD_IDS[i];
      const r = s.rect(node);
      const words = [...node.children].map(s.rect);
      const low = Math.max(...words.map((q) => q.y + q.h));
      const free = r.y + r.h - low;
      const w = Math.max(2, Math.floor(Math.min(r.w / 46, free / 40) * 4) / 4);
      g.save();
      g.beginPath();
      g.rect(r.x, r.y, r.w, r.h);
      g.clip();
      bands(g, WORLDS[id].sky.slice(0, 5), Math.ceil(r.w), Math.ceil(r.h), Math.floor(r.x), Math.floor(r.y));
      g.translate(Math.round(r.x), Math.round(r.y));
      stars(g, 18, r.w, r.h * 0.5, words.map((q) => ({ ...q, x: q.x - r.x, y: q.y - r.y })));
      const size = Math.max(4, Math.round(r.w / 33));
      WORLDS[id].lights.forEach(([c, shade], k) => blob(g, Math.round(r.w - size * (k ? 2.5 : 7)), Math.round(size * (k ? 3 : 5)), k ? 1 : 2, c, shade, size));
      const pic = keep(`show/${id}/${w}/${s.dpr}`, () => sprite(showIsland(id), w, s.dpr));
      stamp(g, pic, Math.round(r.w / 2), Math.round(low - r.y + free / 2 - (pic.box.y + pic.box.h / 2)));
      if (!p.built[i] && i !== p.world) {
        g.fillStyle = 'rgba(8,14,26,.5)';
        g.fillRect(0, 0, r.w, r.h);
      }
      g.restore();
    });
  });
  s.root.addEventListener('click', (e) => {
    if (e.target.closest('[data-back]')) ctx.home?.();
    const tile = e.target.closest('button.bw-tile');
    if (tile) open(Number(tile.dataset.i));
  });
  return s;
}

function closer(el, p, calm, world, first, back, pick) {
  const s = stage(el, 'closer', calm);
  const id = WORLD_IDS[world];
  const where = newest(world, first, p.days);
  s.safe.innerHTML = `<div class="bw-head"><h1>${WORLDS[id].name}</h1><p>Base ${first}${where.look === 'day' ? '' : `, ${worldName(id, where.look).slice(WORLDS[id].name.length + 1)}`}</p>
    <div class="bw-picks" role="group" aria-label="Choose a base">${[1, 2, 3, 4, 5].map((b) =>
      `<button type="button" class="bw-pick" data-base="${b}" aria-label="Base ${b}" aria-pressed="${b === first}"${newest(world, b, p.days) ? '' : ' disabled'}>${b}</button>`).join('')}</div>
    <button type="button" class="bw-minor" data-back>All worlds</button></div>
    <ol class="bw-labels">${PIECES[id].map((x) => `<li class="bw-label"><b>${x.name}</b></li>`).join('')}</ol>`;
  s.paint(() => {
    const head = s.rects('.bw-head > *');
    const base = makeBase(s, where, fitBase(s, { top: Math.max(...head.map((r) => r.y + r.h)), bottom: 16 }), head);
    base.all(s.g, 4, { ship: false });
    const { put, boxes } = labelBase(s, base, head);
    put.forEach((r, i) => leader(s.g, r, boxes[i]));
  });
  s.root.addEventListener('click', (e) => {
    if (e.target.closest('[data-back]')) back();
    const b = e.target.closest('.bw-pick');
    if (b && !b.disabled) pick(Number(b.dataset.base));
  });
  return s;
}

export function collection(el, ctx) {
  const p = progress(ctx);
  const calm = isCalm(ctx);
  let now = null;
  const swap = (make) => {
    const old = now;
    now = make();
    old?.destroy();
    now.fade();
  };
  const all = () => swap(() => grid(el, ctx, p, calm, (i) => look(i, 0)));
  const look = (i, base) => {
    const last = [5, 4, 3, 2, 1].find((b) => newest(i, b, p.days));
    swap(() => closer(el, p, calm, i, base || last, all, (b) => look(i, b)));
  };
  all();
  return { destroy: () => now.destroy() };
}
