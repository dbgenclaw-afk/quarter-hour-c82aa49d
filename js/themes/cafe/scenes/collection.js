import { createStage, blinking } from '../stage.js';
import { wall, awning, awningHeight } from '../art/room.js';
import { plush, CHEF_HAT, topOf } from '../art/plush.js';
import { food, foodName } from '../art/food.js';
import { ANIMALS } from '../animals.js';
import { met, menu } from '../progress.js';

const BACK = ['#CDE8F3', '#D7EDDD', '#E4DCF5', '#FFE7B0', '#F9D3D8'];
// Tall ears and antlers sit a little lower and smaller so they stay on the card.
const portrait = (animal, options) => {
  const top = options.hat ? -150 : topOf(animal.kind);
  const s = Math.min(0.68, 166 / (100 - top));
  return `<svg viewBox="0 0 176 176" aria-hidden="true">${plush(animal.kind, 88, options.hat ? 118 : 174 - 98 * s, options.hat ? 0.62 : s * 0.98, options)}</svg>`;
};

export default function collection(el, ctx) {
  const friends = met(ctx.visits);
  const dishes = menu(ctx.visits);
  const everyone = friends.length === ANIMALS.length;
  const stage = createStage(el, ctx, 'collection');
  const { root } = stage;
  const cards = ANIMALS.map((animal, i) => (i < friends.length
    ? `<li class="cafe-card"><div class="cafe-photo" style="background:${BACK[(i * 2 + Math.floor(i / 5)) % 5]}">${portrait(animal, { hat: i ? '' : CHEF_HAT })}</div><h2>${animal.name}${i ? '' : ', the chef'}</h2><p>${animal.fact}</p></li>`
    : `<li class="cafe-card cafe-unmet"><div class="cafe-photo">${portrait(animal, { shadow: '#DCC3C2' })}</div><p>Not met yet</p></li>`)).join('');
  const plates = dishes.map((d, i) => ({ d, i })).reverse()
    .map(({ d, i }) => `<li class="cafe-card cafe-dish"><div class="cafe-photo" style="background:${BACK[(i * 3) % 5]}"><svg viewBox="-60 -88 120 150" aria-hidden="true">${food(d, 0, 0, 1)}</svg></div><p>${foodName(d)[0].toUpperCase()}${foodName(d).slice(1)}, ${d.topping} on top</p></li>`).join('');

  root.innerHTML = `<svg class="cafe-art" aria-hidden="true"></svg>
    <main class="cafe-scroll" tabindex="0" aria-label="The regulars"><div class="cafe-top"><h1>The regulars</h1>
      <p>${everyone ? 'You know everyone now. Kip still adds something new to the menu every few visits.' : 'Someone new drops in every few visits. Miss a day and nobody minds. They’ll still be here.'}</p>
      <button type="button" class="cafe-go cafe-back">Back to the café</button></div>
      ${dishes.length ? `<h2 class="cafe-section">Kip’s new menu</h2><ul class="cafe-grid cafe-menu">${plates}</ul><h2 class="cafe-section">The animals</h2>` : ''}
      <ul class="cafe-grid">${cards}</ul></main>
    <svg class="cafe-art cafe-roof" aria-hidden="true"></svg>`;
  const [back, roof] = root.querySelectorAll('.cafe-art');
  stage.layout(({ w, h, safe, phone, tall }) => {
    const k = tall ? Math.max(0.5, Math.min(1.25, w / 820)) : Math.max(0.45, Math.min(1.35, w / 1180, h / 820));
    root.style.setProperty('--k', k.toFixed(3));
    root.style.setProperty('--roof', `${awningHeight(k, safe.top).toFixed(1)}px`);
    root.classList.toggle('phone', phone);
    root.classList.toggle('tall', tall);
    [back, roof].forEach((s) => s.setAttribute('viewBox', `0 0 ${w} ${h}`));
    back.innerHTML = wall(w, h, h - 50 * k, k);
    roof.innerHTML = awning(w, k, safe.top);
  });
  blinking(stage);
  stage.on(root.querySelector('.cafe-back'), 'click', () => ctx.home());
  return { destroy: stage.destroy };
}
