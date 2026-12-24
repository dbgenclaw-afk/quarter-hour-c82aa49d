// The piece going up after an activity, and the end of the day.

import { rnd } from './voxel.js';
import { PIECES } from './pieces.js';
import { WORLDS } from './worlds.js';
import { progress } from './progress.js';
import { esc, footHTML, isCalm, stage, words } from './stage.js';
import { builder, fitBase, makeBase, sparks } from './base.js';

const edge = (s, selector) => Math.max(...s.rects(selector).map((r) => r.y + r.h));

// ctx.current is the activity that was just finished.
export function reward(el, ctx) {
  const p = progress(ctx);
  const calm = isCalm(ctx);
  const s = stage(el, 'reward', calm);
  const slot = Math.min(p.current, 3);
  const part = PIECES[p.id][slot];
  s.safe.innerHTML = `<div class="bw-head" role="status"><h1>${part.name}</h1><p>${part.done}</p></div>`;
  let base;
  let before;
  let after;
  let grow;
  let area;
  s.paint(() => {
    const head = s.rects('.bw-head > *');
    base = makeBase(s, p, fitBase(s, { top: edge(s, '.bw-head > *') + 10, bottom: 20 }), head);
    after = s.layer((g) => base.all(g, slot + 1));
    if (!calm) {
      before = s.layer((g) => base.all(g, slot));
      grow = builder(s, base, slot);
      area = base.boxes()[slot];
    }
    s.show(after);
  });
  let finish;
  const done = new Promise((resolve) => { finish = resolve; });
  if (calm) {
    s.fade();
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'bw-skip';
    skip.setAttribute('aria-label', 'Carry on');
    skip.addEventListener('click', finish);
    s.root.append(skip);
    s.later(finish, 2600);
  } else {
    const built = 0.56;
    s.run(2900, (t) => {
      if (t < built) {
        s.show(before);
        grow(s.g, t / built);
      } else {
        s.show(after);
        sparks(s.g, area, (t - built) / (1 - built), base.u);
      }
    }, finish);
  }
  return { done, destroy() { s.destroy(); finish(); } };
}

export function finish(el, ctx) {
  const p = progress(ctx);
  const calm = isCalm(ctx);
  const s = stage(el, 'finish', calm);
  const next = WORLDS[p.next.id].name;
  const count = Math.min(4, p.activities.length) || 4;
  s.safe.innerHTML = `<div class="bw-head bw-hud" aria-live="polite"><h1>Base ${p.base} is running</h1><p>${words(count)} pieces built. That’s it for today.</p><button type="button" class="bw-go" data-act="launch">Launch</button></div>
    <div class="bw-panel bw-hud"><h2>Done today</h2><ul>${p.activities.slice(0, 4).map((a) => `<li>${esc(a.title)}</li>`).join('')}</ul></div>${footHTML(false).replace('bw-foot', 'bw-foot bw-hud')}`;
  let base;
  let still;
  let gone;
  let away = false;
  s.paint(() => {
    const head = s.rects('.bw-head > *');
    const foot = Math.min(...s.rects('.bw-panel, .bw-foot button').map((r) => r.y));
    base = makeBase(s, p, fitBase(s, { top: edge(s, '.bw-head > *') + 10, bottom: s.H - foot + 8, labels: false }), head);
    still = null;
    gone = null;
    base.all(s.g, 4, { ship: !away });
  });
  let resolve;
  const done = new Promise((r) => { resolve = r; });
  const { g } = s;
  const fly = (t) => {
    if (!gone) {
      gone = s.layer((l) => base.all(l, 4, { ship: false }));
      still = s.layer((l) => [1, 2, 3].forEach((i) => base.piece(l, i)));
    }
    s.show(gone);
    if (t >= 1) return;
    // Lift, hover, then away to the left and up.
    const { X, Y, w, u } = base;
    const far = (s.W + s.H) / 2000;
    const up = t < 0.35 ? t * 150 * u : 52 * u + (t - 0.35) ** 2 * 260 * far;
    const f = t < 0.35 ? 0 : (t - 0.35) ** 2 * 1900 * Math.max(far, 0.6);
    const k = 1 - Math.max(0, t - 0.4) * 0.7;
    const cx = X;
    const cy = Y - 11 * w;
    if (t > 0) {
      for (let i = 0; i < 40; i++) {
        const a = rnd(i, Math.floor(t * 30));
        const size = (8 + a * 14) * k * u;
        const side = i % 2;
        const x = cx + ((side ? -3 : 3) + 7.5) * w * k - f + i * 2.6 * k * u;
        const y = cy + 30 * u - up - f * 0.5 + (side ? 14 : 40) * k * u + i * 1.4 * k * u;
        g.fillStyle = i < 14 ? '#D8FCFF' : i < 26 ? '#7DF3FF' : '#FFD23F';
        g.globalAlpha = 1 - i / 44;
        g.fillRect(x - size / 2, y - size / 2, size, size);
      }
      g.globalAlpha = 1;
    }
    g.save();
    g.translate(cx - f, cy - up - f * 0.5);
    g.scale(k, k);
    g.translate(-cx, -cy);
    base.ship(g);
    g.restore();
    if (t < 0.3) s.show(still);
  };
  s.root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (s.busy || !act) return;
    if (act === 'worlds') ctx.openCollection?.();
    if (act === 'launch' && !away) {
      away = true;
      s.run(3200, fly, () => {
        s.root.querySelector('.bw-head').innerHTML = `<h1>That’s it for today</h1><p>${p.next.world === p.world
          ? `Your ship is off exploring. Next build: base ${p.next.base} on ${next}.`
          : `${WORLDS[p.id].name} has all five bases. Next stop: ${next}.`}</p>`;
        s.paint(() => {
          const head = s.rects('.bw-head > *');
          base = makeBase(s, p, { X: base.X, Y: base.Y, w: base.w }, head);
          base.all(g, 4, { ship: false });
        });
        resolve();
      });
    }
  });
  if (calm) s.fade();
  return { done, destroy() { s.destroy(); resolve(); } };
}
