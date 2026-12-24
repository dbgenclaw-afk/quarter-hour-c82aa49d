// The big clock you can set: drag either hand, or tap the minute buttons.

import { dialBody, handAngles } from './visuals.js';

export const wrap = (t) => ((t % 720) + 720) % 720;
export const toTime = (t) => ({ h: Math.floor(wrap(t) / 60) || 12, m: wrap(t) % 60 });
export const fromTime = ({ h, m }) => wrap((h % 12) * 60 + m);

const apart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// Which hand did the finger land on? Past the tip of the short hand it is the long one.
export function pickHand(t, deg, radius) {
  const [ha, ma] = handAngles(Math.floor(t / 60), t % 60);
  if (radius > 56) return 'minute';
  return apart(deg, ha) <= apart(deg, ma) ? 'hour' : 'minute';
}

// Moves the time to follow the finger. The long hand carries the hour with it.
// The short hand changes the hour and leaves the minutes alone.
export function dragTo(t, hand, deg) {
  const m = t % 60;
  if (hand === 'hour') return wrap(Math.round((deg - m / 2) / 30) * 60 + m);
  let step = (Math.round(deg / 6) % 60) - m;
  if (step > 30) step -= 60;
  if (step < -30) step += 60;
  return wrap(t + step);
}

const STEPS = [[-5, '5 minutes back', '−5'], [-1, '1 minute back', '−1'], [1, '1 minute on', '+1'], [5, '5 minutes on', '+5']];

export function mountDial(host, stepHost, { entry, onChange }) {
  let t = entry ? fromTime(entry) : 0;
  let locked = false;
  host.innerHTML = `<svg class="dial" viewBox="0 0 200 200" role="img">${dialBody(12, 0)}</svg>`;
  stepHost.innerHTML = STEPS.map(([n, label, sign]) => `<button type="button" class="stepper" data-step="${n}" aria-label="${label}">${sign}</button>`).join('');
  const svg = host.firstElementChild;
  const [hour, minute] = [svg.querySelector('.dial-hour'), svg.querySelector('.dial-minute')];

  function draw() {
    const { h, m } = toTime(t);
    const [ha, ma] = handAngles(h, m);
    hour.setAttribute('transform', `rotate(${ha} 100 100)`);
    minute.setAttribute('transform', `rotate(${ma} 100 100)`);
    svg.setAttribute('aria-label', `Your clock is set to ${h}:${String(m).padStart(2, '0')}`);
  }
  function set(next) {
    if (locked) return;
    t = next;
    draw();
    onChange(toTime(t));
  }
  const spot = (e) => {
    const box = svg.getBoundingClientRect();
    const dx = e.clientX - box.left - box.width / 2;
    const dy = e.clientY - box.top - box.height / 2;
    return { deg: ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360, r: (Math.hypot(dx, dy) * 200) / Math.min(box.width, box.height) };
  };
  let hand = null;
  svg.addEventListener('pointerdown', (e) => {
    if (locked || !e.isPrimary) return;
    const p = spot(e);
    if (p.r > 100) return;
    hand = pickHand(t, p.deg, p.r);
    svg.setPointerCapture(e.pointerId);
    // Taking hold of the short hand should not make it jump.
    if (hand === 'minute') set(dragTo(t, hand, p.deg));
  });
  svg.addEventListener('pointermove', (e) => {
    if (!hand || !e.isPrimary) return;
    const p = spot(e);
    if (p.r > 8) set(dragTo(t, hand, p.deg));
  });
  const drop = () => { hand = null; };
  svg.addEventListener('pointerup', drop);
  svg.addEventListener('pointercancel', drop);
  stepHost.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (b) set(wrap(t + Number(b.dataset.step)));
  });
  draw();
  return {
    lock() {
      locked = true;
      hand = null;
      svg.classList.add('locked');
      stepHost.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    },
  };
}
