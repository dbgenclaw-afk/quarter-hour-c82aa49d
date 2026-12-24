import { createStage, blinking } from '../stage.js';
import { wall, awning } from '../art/room.js';
import { plush, topOf } from '../art/plush.js';
import { today } from '../progress.js';

// The sizes here come from the same custom properties in theme.css that keep
// the question clear of the awning, the floor and the customer.
export default function backdrop(el, ctx) {
  const { customers } = today(ctx.visits);
  const guest = customers[Math.max(0, Math.min(customers.length - 1, ctx.current || 0))];
  const stage = createStage(el, ctx, 'backdrop');
  const { root } = stage;
  const top = Math.min(-108, topOf(guest.kind) - 4);
  root.innerHTML = `<i class="cafe-gauge roof"></i><i class="cafe-gauge floor"></i><svg class="cafe-art" aria-hidden="true"></svg><svg class="cafe-guest" viewBox="-140 ${top} 280 ${106 - top}" aria-hidden="true">${plush(guest.kind, 0, 0, 1)}</svg>`;
  const art = root.querySelector('.cafe-art');
  stage.layout(({ w, h, safe }) => {
    const [roof, floor] = [...root.querySelectorAll('.cafe-gauge')].map((g) => g.getBoundingClientRect().height);
    const k = Math.max(0.3, roof / 108);
    art.setAttribute('viewBox', `0 0 ${w} ${h}`);
    art.innerHTML = wall(w, h, h - floor - safe.bottom, Math.max(0.5, k)) + awning(w, k, safe.top);
  });
  blinking(stage);
  return { destroy: stage.destroy };
}
