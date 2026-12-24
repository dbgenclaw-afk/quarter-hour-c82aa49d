import { createStage, blinking, squish, escapeHtml, place } from '../stage.js';
import { frameOf, arrange } from '../room-layout.js';
import { drawRoom } from '../draw-room.js';
import { wallClock, hourTurn, minuteTurn } from '../art/room.js';
import { foodPhrase } from '../art/food.js';
import { today, menu, SEATS } from '../progress.js';
import finish from './finish.js';

// "Sam’s", or plain "The" when there is no name yet.
const owner = (name) => `<span>${name ? `${escapeHtml(name)}’s` : 'The'}</span>`;

function welcome({ customers, dish }, ctx, now) {
  const guest = customers[now];
  const wants = `would like ${foodPhrase(guest.order)}`;
  if (now > 0) return `${customers[now - 1].name}’s fed. ${guest.name} ${wants}.`;
  if (!ctx.visits) return `Kip cooks. You serve. ${guest.name} is first, and ${wants}.`;
  if (guest.isNew) return `${guest.name} is new here, and ${wants}.`;
  if (dish) return `New on the menu: ${foodPhrase(dish)}. ${guest.name} is trying it first.`;
  return `${guest.name} is first today, and ${wants}.`;
}

function label(guest, activity, isNow) {
  const words = activity.done
    ? `<span class="cafe-what">${escapeHtml(activity.title)}: done</span>`
    : `<span class="cafe-what">${escapeHtml(activity.title)}, ${Number(activity.minutes)}&nbsp;min</span>${activity.detail ? `<span class="cafe-more">${escapeHtml(activity.detail)}</span>` : ''}`;
  return `<div class="cafe-label${isNow ? ' now' : ''}"><b>${guest.name}</b>${words}</div>`;
}

export default function home(el, ctx) {
  const activities = ctx.activities.slice(0, SEATS);
  if (activities.length && activities.every((a) => a.done)) return finish(el, ctx);
  const day = today(ctx.visits);
  const undone = activities.findIndex((a) => !a.done);
  const now = activities[ctx.current] && !activities[ctx.current].done ? ctx.current : Math.max(0, undone);
  // The first two sit at the counter. Once they are fed, the next two swap in.
  const order = now >= 2 ? [2, 3, 0, 1] : [0, 1, 2, 3];
  const guests = order.map((i) => (activities[i] ? { ...day.customers[i], fed: activities[i].done, index: i } : null));

  const stage = createStage(el, ctx, 'home');
  const { root } = stage;
  root.innerHTML = `<svg class="cafe-art" aria-hidden="true"></svg>
    <svg class="cafe-clock" viewBox="0 0 200 200" role="img" aria-label="Clock showing the real time"></svg>
    <div class="cafe-head"><h1>${owner(ctx.name)} animal café</h1><p>${escapeHtml(welcome(day, ctx, now))}</p>
      <button type="button" class="cafe-go">Serve ${day.customers[now].name}</button></div>
    ${guests.map((g) => (g ? label(g, activities[g.index], g.index === now) : '')).join('')}
    <nav class="cafe-nav" aria-label="More"><button type="button" class="cafe-pill" data-to="collection">The regulars</button><button type="button" class="cafe-pill" data-to="parent">Grown-ups</button></nav>`;
  const art = root.querySelector('.cafe-art');
  const dial = root.querySelector('.cafe-clock');
  const head = root.querySelector('.cafe-head');
  const labels = [...root.querySelectorAll('.cafe-label')];
  const labelFor = guests.map((g) => (g ? labels.shift() : null));
  const dishes = menu(ctx.visits);

  stage.layout((size) => {
    const f = frameOf(size);
    root.style.setProperty('--k', f.k.toFixed(3));
    root.classList.toggle('phone', f.phone);
    root.classList.toggle('tall', f.tall);
    const clockRoom = f.tall ? Math.max(84, Math.min(190, f.w * 0.21)) + 12 : 0;
    place(head, { left: f.pad, top: f.awning + (f.tall ? 14 : 20) * f.k, width: f.tall ? f.w - f.pad * 2 - clockRoom : f.x0 - f.pad - 12 });
    labelFor.forEach((node, i) => node && place(node, { width: i < 2 ? f.seatLabel : f.floorLabel }));
    const tallest = (from) => Math.max(0, ...labelFor.slice(from, from + 2).map((n) => (n ? n.offsetHeight : 0)));
    const a = arrange(f, {
      textBottom: head.offsetTop + head.offsetHeight,
      frontH: tallest(0) + 24 * Math.max(0.7, f.k),
      floorH: tallest(2),
      animals: guests,
    });
    art.setAttribute('viewBox', `0 0 ${f.w} ${f.h}`);
    art.innerHTML = drawRoom(a, { guests, dishes });
    place(dial, { left: a.dial.x, top: a.dial.y, width: a.dial.size });
    dial.style.height = dial.style.width;
    labelFor.forEach((node, i) => {
      if (!node) return;
      const x = i < 2 ? a.seats[i] : a.floor[i - 2];
      const width = i < 2 ? f.seatLabel : f.floorLabel;
      // Keep the label on screen and off its neighbour.
      const apart = i < 2 ? a.seats[1] - a.seats[0] : a.floor[1] - a.floor[0];
      const lean = (i % 2 ? 1 : -1) * Math.max(0, (width + f.gap - apart) / 2);
      const left = Math.max(f.gap, Math.min(f.w - f.safe.right - f.gap - width, x + lean - width / 2));
      place(node, { left, top: i < 2 ? a.frontTop + 14 * Math.max(0.7, f.k) : a.labelTop, width });
    });
  });

  const tick = () => {
    const t = ctx.now();
    dial.querySelector('.hand-hour').setAttribute('transform', `rotate(${hourTurn(t)} 100 100)`);
    dial.querySelector('.hand-minute').setAttribute('transform', `rotate(${minuteTurn(t)} 100 100)`);
  };
  dial.innerHTML = wallClock(ctx.now());
  stage.every(1000, tick);
  blinking(stage);
  // A newcomer gets a little hop as the cafe opens.
  if (day.customers[now].isNew) {
    stage.after(500, () => {
      const seat = guests.findIndex((g) => g?.index === now);
      const body = root.querySelectorAll('.plush:not([data-animal=chef]) .plush-body')[seat];
      if (body) squish(stage, body);
    });
  }

  stage.on(root.querySelector('.cafe-go'), 'click', () => ctx.start());
  stage.on(root.querySelector('.cafe-nav'), 'click', (e) => {
    const to = e.target.closest('button')?.dataset.to;
    if (to === 'collection') ctx.openCollection();
    if (to === 'parent') ctx.openParent();
  });
  return { destroy: stage.destroy };
}
