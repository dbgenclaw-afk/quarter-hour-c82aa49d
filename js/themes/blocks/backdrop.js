// Quiet art behind a question: flat colour, a strip of ground, and the ship's helper robot.

import { blend, box, rnd, sprite, stamp } from './voxel.js';
import { WORLDS, skyFor } from './worlds.js';
import { progress } from './progress.js';
import { isCalm, stage } from './stage.js';

const helper = (() => {
  const a = [];
  box(a, -2, 1, -2, 2, 1, 1, '#2A323D');
  box(a, -2, 1, -2, 2, 2, 4, (x, y, z) => (x === 1 && y === 0 && z === 3 ? '#FFD23F' : '#F0642D'));
  box(a, -1, 0, -3, -3, 2, 4, '#8E98A5');
  box(a, -1, 0, 3, 3, 2, 4, '#8E98A5');
  box(a, -2, 2, -3, 3, 5, 9, (x, y, z) => {
    if (x === 2 && Math.abs(y) < 3 && z > 5 && z < 9) return Math.abs(y) === 1 && z === 7 ? '#7DF3FF' : '#14202E';
    return '#EFEADC';
  });
  box(a, 0, 0, 2, 2, 10, 11, '#8E98A5');
  a.push([0, 2, 12, '#FFD23F', 1]);
  for (const v of a) if (v[3] === '#7DF3FF') v[4] = 1;
  return a;
})();

const GROUND = { home: ['#57A844', '#8A5A3A'], twin: ['#EDBC6C', '#CF8145'], frost: ['#EEF8FC', '#9CCBE0'], ember: ['#6D5F5F', '#3C3337'], deep: ['#27B3B2', '#1B8792'], glow: ['#3F6B80', '#3A3F55'] };
const BACK = { home: '#17394A', twin: '#4A2540', frost: '#17385A', ember: '#321A1E', deep: '#0F3E54', glow: '#16293F' };

export function backdrop(el, ctx) {
  const p = progress(ctx);
  const s = stage(el, 'backdrop', isCalm(ctx));
  s.root.setAttribute('aria-hidden', 'true');
  s.paint(() => {
    const { g, W, H } = s;
    const inset = H - (s.bounds().y + s.bounds().h);
    const strip = Math.min(64, Math.max(36, Math.round(H * 0.08)));
    const top = H - strip - inset;
    const padJob = p.current === 0;
    const colour = padJob ? '#1A3049' : BACK[p.id];
    g.fillStyle = p.look === 'night' ? blend(colour, skyFor(p.id, 'night')[1], 0.45) : colour;
    g.fillRect(0, 0, W, H);
    if (padJob) {
      const h = Math.round(strip * 0.6);
      const y = H - h - inset;
      g.fillStyle = '#FFD23F';
      g.fillRect(0, y, W, 6);
      for (let x = -40; x < W; x += 80) {
        g.beginPath();
        g.moveTo(x, y + 6);
        g.lineTo(x + 50, y + 6);
        g.lineTo(x + 50 - h - inset, H);
        g.lineTo(x - h - inset, H);
        g.fill();
      }
    } else {
      const [a, b] = GROUND[p.id];
      const q = Math.round(strip / 3);
      for (let i = 0; i * q * 2 < W; i++) {
        const y = top + (rnd(i, 3 + p.current) > 0.5 ? 0 : q);
        g.fillStyle = a;
        g.fillRect(i * q * 2, y, q * 2, H - y);
        g.fillStyle = b;
        g.fillRect(i * q * 2, y + q + (rnd(i, 9) > 0.7 ? 6 : 0), q * 2, H - y);
      }
    }
    const w = strip / 17;
    const pic = sprite(helper, w, s.dpr);
    stamp(g, pic, Math.round(W - pic.box.w / 2 - 22 - (W - s.bounds().x - s.bounds().w)), Math.round(H - inset - 3 - pic.box.y - pic.box.h));
  });
  return { destroy: s.destroy };
}
