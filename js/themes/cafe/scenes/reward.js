import { createStage, place, clamp } from '../stage.js';
import { wall, awning, awningHeight, counter } from '../art/room.js';
import { plush, CHEF_HAT, HAT_TOP, topOf } from '../art/plush.js';
import { food, foodName } from '../art/food.js';
import { CHEF } from '../animals.js';
import { today } from '../progress.js';

const HEART = 'M0 3C-28-14-20-34-8-32-2-32 0-26 0-24 0-26 2-32 8-32 20-34 28-14 0 3Z';
const LENGTH = 2700;

// The app has already moved ctx.current on to the next activity by now, so the
// one just finished is the last one marked done.
const justFinished = (ctx) => {
  const last = ctx.activities.reduce((found, a, i) => (a.done ? i : found), -1);
  return last < 0 ? ctx.current || 0 : last;
};

export default function reward(el, ctx) {
  const { customers } = today(ctx.visits);
  const guest = customers[clamp(justFinished(ctx), 0, customers.length - 1)];
  const stage = createStage(el, ctx, 'reward');
  const { root } = stage;
  let resolve;
  const done = new Promise((r) => { resolve = r; });
  stage.onDestroy(() => resolve());

  root.innerHTML = `<svg class="cafe-art" aria-hidden="true"></svg>
    <div class="cafe-head" role="status"><h1>${guest.name}’s fed</h1><p>${guest.name} loves the ${foodName(guest.order)}.</p></div>`;
  const art = root.querySelector('.cafe-art');
  const head = root.querySelector('.cafe-head');

  let gap = 0;
  let finished = false;
  stage.layout(({ w, h, safe, phone, tall }) => {
    const k = tall ? clamp(w / 820, 0.5, 1.25) : clamp(Math.min(w / 1180, h / 820), 0.45, 1.35);
    root.style.setProperty('--k', k.toFixed(3));
    root.classList.toggle('phone', phone);
    root.classList.toggle('tall', tall);
    const pad = phone ? 16 : 48 * k;
    const roof = awningHeight(k, safe.top);
    place(head, { left: pad, top: roof + 22 * k, width: w - pad * 2 });
    const textBottom = head.offsetTop + head.offsetHeight;
    const lowest = h * (tall ? 0.72 : 0.76);
    const height = 100 - Math.min(HAT_TOP, topOf(guest.kind));
    const s = Math.min((lowest - textBottom - 40 * k) / height, w / 2 / 260, 2.1);
    // With room to spare, the counter moves up so the wall is not left empty.
    const top = lowest - Math.max(0, lowest - textBottom - 40 * k - height * s) * 0.5;
    const chefX = w * (tall ? 0.25 : 0.32);
    const guestX = w * (tall ? 0.74 : 0.67);
    const y = top + 6 * k - 100 * s;
    const plate = 0.64 * s;
    const foodX = guestX - 80 * s;
    gap = chefX - foodX;
    const hearts = [[-86, -70, 0.62], [92, -84, 0.8], [-48, -128, 0.5], [54, -140, 0.58], [2, -156, 0.7]]
      .map(([hx, hy, hs]) => `<g transform="translate(${(guestX + hx * s).toFixed(1)} ${(y + hy * s).toFixed(1)}) scale(${(hs * s).toFixed(3)})"><path class="cafe-heart" d="${HEART}" fill="#E8486A"/></g>`).join('');
    art.setAttribute('viewBox', `0 0 ${w} ${h}`);
    art.innerHTML = `${wall(w, h, top + 40 * k, k)}${plush(CHEF.kind, chefX, y, s, { hat: CHEF_HAT, id: 'chef' })}${plush(guest.kind, guestX, y, s)}${counter(-20, w, top, h - top, k)}${food(guest.order, foodX, top + 16 * k - 50 * plate, plate)}${hearts}${awning(w, k, safe.top)}`;
  });

  const end = () => {
    if (finished || !stage.alive) return;
    finished = true;
    stage.finishAll();
    root.classList.add('happy');
    resolve();
  };
  const $ = (s) => art.querySelector(s);
  // A redraw replaces the art, so the parts are looked up when each step starts.
  if (stage.calm) {
    root.classList.add('happy');
    stage.play(art, [], {});
    stage.after(1600, end);
  } else {
    const s = gap / 100;
    const hop = `${-Math.abs(gap) * 0.16}px`;
    stage.play($('.food-body'), [
      { transform: `translate(${gap / foodScale($('.food'))}px, 0)`, easing: 'cubic-bezier(.3,0,.3,1)' },
      { transform: `translate(${gap / foodScale($('.food')) / 2}px, ${hop})`, offset: 0.5, easing: 'cubic-bezier(.4,0,.5,1)' },
      { transform: 'translate(0, 0)', offset: 0.86 },
      { transform: 'scale(1.1, .88)', offset: 0.93 },
      { transform: 'none' },
    ], { duration: 950, delay: 250, fill: 'backwards' });
    stage.play($('[data-animal=chef] .plush-body'), lean(s), { duration: 700, delay: 100 });
    stage.after(1150, () => {
      if (finished) return;
      root.classList.add('happy');
      stage.play(art.querySelectorAll('.plush-body')[1], [
        { transform: 'none' }, { transform: 'scale(1.1, .86)', offset: 0.1 },
        { transform: 'translateY(-26px) scale(.95, 1.07)', offset: 0.27 }, { transform: 'scale(1.1, .88)', offset: 0.44 },
        { transform: 'translateY(-18px) scale(.96, 1.05)', offset: 0.62 }, { transform: 'scale(1.06, .94)', offset: 0.8 }, { transform: 'none' },
      ], { duration: 1250, easing: 'ease-in-out' });
      art.querySelectorAll('.cafe-heart').forEach((heart, i) => stage.play(heart, [
        { transform: 'translateY(50px) scale(0)', opacity: 0 }, { transform: 'translateY(0) scale(1.15)', opacity: 1, offset: 0.4 }, { transform: 'translateY(-6px) scale(1)', opacity: 1 },
      ], { duration: 800, delay: i * 90, fill: 'backwards', easing: 'ease-out' }));
    });
    stage.after(LENGTH, end);
  }
  stage.on(root, 'pointerdown', end);
  return { destroy: stage.destroy, done };
}

const foodScale = (g) => Number(/scale\(([\d.]+)\)/.exec(g.getAttribute('transform'))[1]);
const lean = (s) => [{ transform: 'none' }, { transform: `rotate(${s < 0 ? 5 : -5}deg)`, offset: 0.45 }, { transform: 'none' }];
