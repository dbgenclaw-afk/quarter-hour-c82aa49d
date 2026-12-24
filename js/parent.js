// Grown-ups' pages: the gate, progress, one skill, settings.

import { esc, fmt } from './text.js';
import { doing, homeTip, mistakes, report, skillReport, STATUS, summary, week } from './progress.js';
import { FOCUS, WEEKDAY_MINUTES, WEEKEND_MINUTES } from './store.js';
import { keypad, typeKey } from './question.js';
import { tipFor } from './tips.js';

const back = (act, label) => `<button type="button" class="sec" data-act="${act}">${label}</button>`;
export function seg(name, key, options, value) {
  const on = (v) => (Array.isArray(value) ? value.includes(v) : value === v);
  return `<div class="seg" role="group" aria-label="${name}">${options.map(([v, label]) => `<button type="button" data-set="${key}" data-value="${v}" aria-pressed="${on(v)}">${label}</button>`).join('')}</div>`;
}

export function newSum(random = Math.random) {
  const a = 12 + Math.floor(random() * 8);
  const b = 13 + Math.floor(random() * 16);
  return { a, b, answer: a * b };
}

export function mountGate(root, { onPass, onBack }) {
  let sum = newSum();
  let typed = '';
  root.innerHTML = `<main class="page gate">
    <div class="page-top">${back('home', 'Back')}</div>
    <h1>For grown-ups</h1>
    <p class="lead">Work this out to go in.</p>
    <p class="gate-sum" aria-live="polite"></p>
    <div class="q-entry" role="status" aria-label="Your answer"><span class="q-digits"></span></div>
    ${keypad()}
    <button type="button" class="pri" data-act="go">Open</button>
    <p class="note" role="status"></p>
  </main>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    $('.gate-sum').textContent = `${sum.a} × ${sum.b}`;
    $('.q-digits').textContent = typed;
    $('.q-digits').classList.toggle('empty', !typed);
  };
  const go = () => {
    if (!typed) return;
    if (Number(typed) === sum.answer) { onPass(); return; }
    sum = newSum();
    typed = '';
    $('.note').textContent = 'Not that one. Here’s a new one.';
    draw();
  };
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.key !== undefined) { typed = typeKey(typed, b.dataset.key).slice(0, 4); draw(); }
    else if (b.dataset.act === 'go') go();
    else if (b.dataset.act === 'home') onBack();
  };
  const onKey = (e) => {
    if (/^\d$/.test(e.key)) typed = typeKey(typed, e.key).slice(0, 4);
    else if (e.key === 'Backspace') typed = typed.slice(0, -1);
    else if (e.key === 'Enter' && !e.target.closest?.('button')) { go(); return; } else return;
    draw();
  };
  document.addEventListener('keydown', onKey);
  draw();
  return { destroy() { document.removeEventListener('keydown', onKey); root.onclick = null; } };
}

function track(r) {
  const x = (p) => 2 + p * 106.5;
  const ticks = [0, 1, 2, 3, 4].map((i) => `<path d="M${x(i)} 11V29"/>`).join('');
  const line = `<g stroke="#CBD3DF" stroke-width="4"><path d="M0 20H430"/>${ticks}</g>`;
  let dots = '';
  if (r.seen && r.now !== null) {
    if (r.then !== null) {
      dots += `<path d="M${x(r.then)} 20H${x(r.now)}" stroke="#14213D" stroke-width="8"/><circle cx="${x(r.then)}" cy="20" r="8" fill="#fff" stroke="#14213D" stroke-width="4"/>`;
    }
    dots += `<circle cx="${x(r.now)}" cy="20" r="12" fill="#14213D"/>`;
    if (r.then !== null && r.then === r.now) dots += `<circle cx="${x(r.now)}" cy="20" r="17" fill="none" stroke="#14213D" stroke-width="3"/>`;
  }
  return `<svg class="track" viewBox="-8 0 446 40" aria-hidden="true">${line}${dots}</svg>`;
}

const bars = (w) => {
  const top = Math.max(20, ...w.minutes);
  return `<div class="wk" role="img" aria-label="${w.minutes.map((m, i) => `${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i]} ${m} minutes`).join(', ')}">${w.minutes.map((m, i) => `<span><i style="height:${Math.max(3, (m / top) * 44).toFixed(0)}px"></i>${'MTWTFSS'[i]}</span>`).join('')}</div>`;
};
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function mountProgress(root, { state, date, content, onSkill, onSettings, onHome }) {
  const rows = report(state, date, content);
  const w = week(state, date);
  const tip = homeTip(rows);
  const old = rows.some((r) => r.seen && r.then !== null);
  root.innerHTML = `<main class="page progress">
    <div class="page-head"><div><h1>${esc(state.profile.name)}</h1><p class="lead">${esc(summary(rows))}</p></div>
      <div class="page-buttons">${back('home', 'Done')}${back('settings', 'Settings')}</div></div>
    <div class="skills"><div class="hd"><span>Skill</span><span class="yr"><i>Year 3</i><i>Year 4</i><i>Year 5</i><i>Year 6</i></span><span class="now">Working on now</span><span></span></div>
    ${rows.map((r) => `<button type="button" class="row" data-skill="${r.id}" aria-label="${esc(r.name)}, ${r.seen ? `Year ${r.year} work, ` : ''}${STATUS[r.status]}"><b>${esc(r.name)}</b>${track(r)}<span class="now">${r.seen ? esc(r.title) : 'Not started yet'}</span><em class="${r.status}">${STATUS[r.status]}</em></button>`).join('')}</div>
    <p class="legend">${old ? 'Open circle: four weeks ago. Solid circle: now.' : 'Solid circle: now. A four weeks ago marker shows up once there’s enough to compare.'}</p>
    <div class="pair"><section><h2>This week: ${count(w.days, 'day')}, ${count(w.total, 'minute')}</h2>${bars(w)}</section>
    <section><h2>Try this at home</h2><p>${esc(tip.text)}</p></section></div>
  </main>`;
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.skill) onSkill(b.dataset.skill);
    else if (b.dataset.act === 'settings') onSettings();
    else if (b.dataset.act === 'home') onHome();
  };
  return { destroy() { root.onclick = null; } };
}

export function mountSkill(root, { state, date, content, skill, story, onBack }) {
  const r = skillReport(state, skill, date, content);
  const list = mistakes(state, r, story);
  const right = r.of ? ` ${r.right} of the last ${r.of} ${r.of === 1 ? 'was' : 'were'} right first time.` : '';
  root.innerHTML = `<main class="page skill">
    <div class="page-top">${back('back', `Back to ${esc(state.profile.name)}`)}</div>
    <h1>${esc(r.name)}</h1>
    <p class="lead">${r.seen ? `Doing Year ${r.year} work.${right}` : 'Not started yet. It will come up in the next few days.'}</p>
    <section class="missed"><h2>What’s getting in the way</h2>${list.length
      ? list.map((m) => `<div class="ms"><div><b>${fmt(m.ask)}</b><small>Answer: ${fmt(m.answer)}</small></div><span>Said <b>${fmt(m.said)}</b></span><span>${esc(m.why)}</span></div>`).join('')
      : `<p class="ms-none">${r.seen < 4 ? 'There isn’t enough here to say yet.' : 'Nothing just now. No recent mistakes to show.'}</p>`}</section>
    <div class="pair"><section><h2>What the app is doing</h2><p>${esc(doing(state, r))}</p></section>
    <section><h2>Try this at home</h2><p>${esc(tipFor(skill, r.tag))}</p></section></div>
  </main>`;
  root.onclick = (e) => { if (e.target.closest('[data-act=back]')) onBack(); };
  return { destroy() { root.onclick = null; } };
}

/* A two-second hold that works with a finger, a mouse or a key. */
export function holdButton(button, onDone, ms = 2000) {
  let timer = null;
  let holder = null;
  const stop = () => { clearTimeout(timer); holder = null; button.classList.remove('holding'); };
  const begin = (who) => {
    stop();
    holder = who;
    button.classList.add('holding');
    timer = setTimeout(() => { stop(); onDone(); }, ms);
  };
  button.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0) begin(e.pointerId); });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, (e) => { if (holder === e.pointerId) stop(); });
  button.addEventListener('pointermove', (e) => {
    if (holder !== e.pointerId) return;
    const b = button.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) stop();
  });
  button.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) begin(e.key);
  });
  button.addEventListener('keyup', (e) => { if (holder === e.key) stop(); });
  button.addEventListener('blur', stop);
  button.addEventListener('contextmenu', (e) => e.preventDefault());
  return stop;
}

export function mountSettings(root, { state, onBack, onSet, onProfile, onSave, onFile, onErase }) {
  const s = state.settings;
  const row = (title, sub, html) => `<div class="st"><span><b>${title}</b>${sub}</span>${html}</div>`;
  root.innerHTML = `<main class="page settings">
    <div class="page-top">${back('back', 'Back to progress')}${back('profile', 'Name, year and look')}</div>
    <h1>Settings</h1>
    <div class="sts">
      ${row('School days', 'Minutes a day', seg('School days', 'weekday', WEEKDAY_MINUTES.map((m) => [m, m]), s.weekday))}
      ${row('Weekends', 'Minutes a day', seg('Weekends', 'weekend', WEEKEND_MINUTES.map((m) => [m, m]), s.weekend))}
      ${row('More of', 'Shows up most days', seg('More of', 'focus', FOCUS, s.focus))}
      ${row('NAPLAN-style questions', 'About one in six, not labelled', seg('NAPLAN-style questions', 'testWording', [['on', 'On'], ['off', 'Off']], s.testWording ? 'on' : 'off'))}
    </div>
    <p class="note" role="status"></p>
    <section class="keep"><h2>Kept on this iPad only</h2><p>Nothing is sent anywhere. Save a copy now and then in case the iPad is lost or reset.</p>
      <div class="ask" hidden></div>
      <div class="keep-buttons"><button type="button" class="pri" data-act="save">Save a copy</button><button type="button" class="sec" data-act="load">Load a copy</button><button type="button" class="hold"><span>Hold to erase everything</span></button></div>
      <input type="file" accept=".json,application/json" hidden aria-label="Choose a saved copy"></section>
  </main>`;
  const $ = (q) => root.querySelector(q);
  const note = (t) => { $('.note').textContent = t; };
  root.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.set) {
      note(onSet(b.dataset.set, b.dataset.value));
      const now = state.settings;
      const on = { weekday: (v) => now.weekday === Number(v), weekend: (v) => now.weekend === Number(v), focus: (v) => now.focus.includes(v), testWording: (v) => now.testWording === (v === 'on') }[b.dataset.set];
      root.querySelectorAll(`[data-set=${b.dataset.set}]`).forEach((x) => x.setAttribute('aria-pressed', String(on(x.dataset.value))));
      return;
    }
    if (b.dataset.act === 'back') onBack();
    else if (b.dataset.act === 'profile') onProfile();
    else if (b.dataset.act === 'save') note(await onSave());
    else if (b.dataset.act === 'load') $('input[type=file]').click();
  };
  $('input[type=file]').onchange = (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (file) onFile(file, $('.ask'), note);
  };
  const stop = holdButton($('.hold'), onErase);
  return { destroy() { stop(); root.onclick = null; } };
}

// Reads a chosen file, says whose it is, and asks before replacing anything.
export async function askToLoad(file, box, note, { parse, replacing, onLoad }) {
  let copy;
  note('');
  try {
    copy = parse(await file.text());
  } catch {
    box.hidden = true;
    note('That file isn’t a saved copy from this app. Try another one.');
    return;
  }
  const [y, m, d] = copy.saved.split('-').map(Number);
  const when = `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`;
  box.innerHTML = `<p>This copy is for <b>${esc(copy.state.profile.name)}</b>, Year ${copy.state.profile.year}, saved on ${when}.${replacing ? ' It will replace what’s on this iPad.' : ''}</p>
    <button type="button" class="pri" data-ask="yes">Load it</button><button type="button" class="sec" data-ask="no">Leave it</button>`;
  box.hidden = false;
  box.onclick = (e) => {
    const b = e.target.closest('[data-ask]');
    if (!b) return;
    e.stopPropagation();
    box.hidden = true;
    if (b.dataset.ask === 'yes') onLoad(copy.state);
  };
  box.querySelector('button').focus();
}
