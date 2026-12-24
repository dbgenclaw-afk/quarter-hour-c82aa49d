// The plain look. Used for testing and whenever another theme cannot load.
// It also shows the smallest thing a theme has to do.

import { esc } from '../../text.js';

const page = (el, cls, html) => {
  el.innerHTML = `<div class="pl ${cls}">${html}</div>`;
  return el.firstElementChild;
};
const list = (ctx) => `<ol class="pl-list">${ctx.activities.map((a) => `<li class="${a.done ? 'done' : ''}"${a.index === ctx.current ? ' aria-current="step"' : ''}><b>${esc(a.title)}</b><span>${esc(a.detail)}</span>${a.done ? '<em>Done</em>' : ''}</li>`).join('')}</ol>`;
const days = (n) => (n === 1 ? '1 day finished' : `${n} days finished`);

function wire(el, ctx) {
  const go = { start: ctx.start, collection: ctx.openCollection, home: ctx.home, parent: ctx.openParent };
  el.onclick = (e) => go[e.target.closest('[data-go]')?.dataset.go]?.();
  return { destroy() { el.onclick = null; } };
}

function home(el, ctx) {
  const begun = ctx.current > 0;
  page(el, 'pl-home', `<div class="pl-top"><button type="button" data-go="collection">Your shelf</button><button type="button" data-go="parent">Grown-ups</button></div>
    <h1>Hello, ${esc(ctx.name)}.</h1><p>${begun ? 'Ready for the next one?' : 'Four short activities today.'}</p>${list(ctx)}
    <button type="button" class="pl-go" data-go="start">${begun ? 'Next activity' : 'Start'}</button>`);
  return wire(el, ctx);
}

function backdrop(el) {
  page(el, 'pl-back', '');
  return { destroy() {} };
}

function reward(el, ctx) {
  const a = ctx.activities[ctx.current - 1];
  const box = page(el, 'pl-reward', `<svg viewBox="0 0 120 120" width="180" aria-hidden="true"><circle cx="60" cy="60" r="54"/><path d="M34 62l18 18 36-40"/></svg><h1>${esc(a?.title || 'That one')}: done.</h1>`);
  let finish;
  const done = new Promise((r) => { finish = r; });
  const timer = setTimeout(finish, ctx.calm ? 1500 : 1800);
  box.onclick = finish;
  return { done, destroy() { clearTimeout(timer); finish(); } };
}

function finish(el, ctx) {
  page(el, 'pl-finish', `<div class="pl-top"><button type="button" data-go="collection">Your shelf</button><button type="button" data-go="parent">Grown-ups</button></div>
    <h1>That’s it for today.</h1><p>All four are done, ${esc(ctx.name)}. There’ll be new ones tomorrow.</p>${list(ctx)}`);
  return { done: Promise.resolve(), ...wire(el, ctx) };
}

function collection(el, ctx) {
  const total = ctx.visits + (ctx.current >= ctx.activities.length ? 1 : 0);
  page(el, 'pl-shelf', `<div class="pl-top"><button type="button" data-go="home">Back</button></div><h1>Your shelf</h1><p>${total ? `${days(total)}.` : 'The first book goes here when today is finished.'}</p>
    <div class="pl-books" aria-hidden="true">${Array.from({ length: Math.min(total, 60) }, (_, i) => `<i style="height:${90 + ((i * 37) % 50)}px"></i>`).join('')}</div>`);
  return wire(el, ctx);
}

export default { id: 'plain', name: 'Plain', story: 'neutral', css: new URL('./theme.css', import.meta.url).href, home, backdrop, reward, finish, collection };
