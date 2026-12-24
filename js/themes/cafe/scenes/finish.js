import { createStage, blinking, escapeHtml, place } from '../stage.js';
import { frameOf, arrange } from '../room-layout.js';
import { drawRoom } from '../draw-room.js';
import { fairyLights } from '../art/room.js';
import { today, menu, SEATS } from '../progress.js';

const COUNT = ['Nobody', 'One customer', 'Two customers', 'Three customers', 'Four customers'];

export default function finish(el, ctx) {
  const activities = ctx.activities.slice(0, SEATS);
  const { customers } = today(ctx.visits);
  const guests = [0, 1, 2, 3].map((i) => (activities[i] ? { ...customers[i], fed: true } : null));
  const stage = createStage(el, ctx, 'finish');
  const { root } = stage;
  let resolve;
  const done = new Promise((r) => { resolve = r; });
  stage.onDestroy(() => resolve());
  let dark = false;

  root.innerHTML = `<svg class="cafe-art" aria-hidden="true"></svg>
    <div class="cafe-head"><h1>Everyone’s full</h1><p aria-live="polite">${COUNT[activities.length]} fed. That’s it for today.</p>
      <button type="button" class="cafe-go">Lights out</button></div>
    <div class="cafe-label cafe-today"><b>You did all of this today</b><ul>${activities.map((a) => `<li>${escapeHtml(a.title)}</li>`).join('')}</ul></div>
    <nav class="cafe-nav" aria-label="More"><button type="button" class="cafe-pill" data-to="collection">The regulars</button><button type="button" class="cafe-pill" data-to="parent">Grown-ups</button></nav>`;
  const art = root.querySelector('.cafe-art');
  const head = root.querySelector('.cafe-head');
  const words = head.querySelector('p');
  const button = head.querySelector('button');
  const panel = root.querySelector('.cafe-today');
  const dishes = menu(ctx.visits);

  stage.layout((size) => {
    const f = frameOf(size);
    root.style.setProperty('--k', f.k.toFixed(3));
    root.classList.toggle('phone', f.phone);
    root.classList.toggle('tall', f.tall);
    const lights = 50 * f.k;
    place(head, { left: f.pad, top: f.awning + lights + 16 * f.k, width: f.tall ? f.w - f.pad * 2 : f.x0 - f.pad - 8 });
    const width = f.tall ? Math.min(620, f.w - f.pad * 2) : Math.min(600 * f.k, f.w - f.x0 - f.safe.right - 60);
    place(panel, { width });
    const a = arrange(f, {
      textBottom: head.offsetTop + head.offsetHeight,
      frontH: panel.offsetHeight + 28 * Math.max(0.7, f.k),
      floorH: 0,
      animals: guests,
      clock: false,
      night: true,
    });
    const over = `<rect class="cafe-night" width="${f.w}" height="${f.h}" fill="#1B2150"/><g class="cafe-fairy">${fairyLights(f.w, f.k, f.awning + 8 * f.k)}</g>`;
    art.setAttribute('viewBox', `0 0 ${f.w} ${f.h}`);
    art.innerHTML = drawRoom(a, { guests, dishes, over });
    const middle = f.tall ? f.w / 2 : f.x0 + (f.w - f.x0 - f.safe.right) / 2 + 7 * f.k;
    place(panel, { left: middle - width / 2, top: a.frontTop + (a.front - panel.offsetHeight) / 2 });
  });
  blinking(stage);

  stage.on(button, 'click', () => {
    dark = !dark;
    root.classList.toggle('dark', dark);
    button.textContent = dark ? 'Lights on' : 'Lights out';
    words.textContent = dark ? 'The animals are asleep. That’s it for today.' : `${COUNT[activities.length]} fed. That’s it for today.`;
    if (dark) stage.after(stage.calm ? 500 : 1700, resolve);
  });
  stage.on(root.querySelector('.cafe-nav'), 'click', (e) => {
    const to = e.target.closest('button')?.dataset.to;
    if (to === 'collection') ctx.openCollection();
    if (to === 'parent') ctx.openParent();
  });
  return { destroy: stage.destroy, done };
}
