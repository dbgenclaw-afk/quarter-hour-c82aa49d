// Starts the app and moves between screens.

import { APP_NAME } from './name.js';
import { advance, localDate, now, TESTING } from './clock.js';
import * as store from './store.js';
import * as day from './day.js';
import { loadContent, loadTheme, plain } from './registry.js';
import { mountQuestion } from './question.js';
import { askToLoad, mountGate, mountProgress, mountSettings, mountSkill } from './parent.js';
import { mountSetup } from './setup.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
let state = store.load(localStorage);
let theme = plain;
let content = {};
let screen = null; // {name, destroy()}
let saved = true;

const save = () => { saved = store.save(localStorage, state); };
const story = () => theme.story;

// ---- time spent, never shown ----
let lastMark = null;
function mark() {
  const t = now().getTime();
  if (lastMark !== null && screen?.name === 'question') day.tick(state, t - lastMark);
  lastMark = document.visibilityState === 'visible' ? t : null;
}

// ---- screens ----
function open(name, { themed = false } = {}) {
  mark();
  try { screen?.destroy?.(); } catch { /* it is going away anyway */ }
  root.replaceChildren();
  root.className = themed ? `themed theme-${theme.id}` : 'plainly';
  root.dataset.screen = name;
  const el = document.createElement('div');
  el.className = `view view-${name}`;
  root.append(el);
  window.scrollTo(0, 0);
  screen = { name, destroy() {} };
  return el;
}

function context() {
  const t = state.today;
  return {
    name: state.profile.name,
    visits: day.completedBefore(state, t.date),
    activities: t.activities.map((a, index) => ({
      index, title: a.title, detail: a.detail || '', minutes: a.minutes, done: index < t.index, skill: a.skill,
    })),
    current: t.index,
    calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
    now,
    start,
    openCollection,
    home: goHome,
    openParent,
  };
}

// Runs one theme scene. If a theme breaks, the plain one takes its place.
function scene(part) {
  let el = open(part, { themed: true });
  let shown;
  try {
    shown = theme[part](el, context());
  } catch (error) {
    console.error(error);
    if (theme === plain) throw error;
    theme = plain;
    useCss(plain.css);
    el = open(part, { themed: true });
    shown = plain[part](el, context());
  }
  screen.destroy = () => shown?.destroy?.();
  return { el, shown };
}

// Home and the finished scene always have a way in for grown-ups,
// whether the theme draws its own button or not.
function ensureGrownUps(el) {
  const own = () => [...el.querySelectorAll('button')].find((b) => !b.classList.contains('grown-ups') && /grown.?ups/i.test(b.textContent + (b.getAttribute('aria-label') || '')));
  const spare = document.createElement('button');
  spare.type = 'button';
  spare.className = 'grown-ups';
  spare.textContent = 'Grown-ups';
  spare.onclick = openParent;
  const sync = () => { if (own()) spare.remove(); else if (!spare.isConnected) el.parentElement?.append(spare); };
  sync();
  const watch = new MutationObserver(sync);
  watch.observe(el, { childList: true, subtree: true });
  const { destroy } = screen;
  screen.destroy = () => { watch.disconnect(); destroy(); };
}

function goHome() {
  if (!state.profile) { goSetup(); return; }
  openToday();
  if (day.dayDone(state)) { goFinish(); return; }
  ensureGrownUps(scene('home').el);
}

function goFinish() {
  const { el, shown } = scene('finish');
  shown?.done?.catch?.(() => {});
  ensureGrownUps(el);
}

function openCollection() { scene('collection'); }

function openToday() {
  if (day.openDay(state, localDate(), content)) save();
}

function start() {
  // Left open overnight? Then this tap belongs to a new day.
  if (state.today?.date !== localDate()) { goHome(); return; }
  if (day.dayDone(state)) { goFinish(); return; }
  day.startActivity(state);
  save();
  goQuestion();
}

function metaLine() {
  const { cur } = state.today;
  const { title } = day.activityNow(state);
  if (cur.follow) return `${title}: one like the last`;
  if (day.isLast(state)) return `${title}: last question`;
  return `${title}: question ${cur.i + 1}`;
}

function goQuestion(passageTop = 0) {
  let q;
  try {
    q = day.question(state, story());
    if (!q) throw new Error('No question');
  } catch (error) {
    // Saved by an older version and no longer readable: plan today again.
    console.error(error);
    state.today = null;
    goHome();
    return;
  }
  const el = open('question', { themed: true });
  const back = document.createElement('div');
  back.className = 'q-backdrop';
  back.setAttribute('aria-hidden', 'true');
  const front = document.createElement('div');
  front.className = 'q-front';
  el.append(back, front);
  let art = null;
  try { art = theme.backdrop(back, context()); } catch (error) { console.error(error); }
  const { cur } = state.today;
  const view = mountQuestion(front, {
    q,
    passage: day.activityNow(state).passage,
    passageTop,
    meta: metaLine(),
    cur,
    outcome: () => day.outcome(state, q),
    followUp: () => day.hasFollowUp(state),
    onEntry(entry) { cur.entry = entry; mark(); save(); },
    onCheck() { mark(); day.answer(state, story()); save(); },
    onHelp() { mark(); day.help(state, story()); save(); },
    onNext() {
      mark();
      const top = view.passageTop();
      const what = day.next(state);
      save();
      if (what === 'question') goQuestion(top);
      else goReward();
    },
  });
  screen.destroy = () => { view.destroy(); art?.destroy?.(); };
}

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

async function goReward() {
  const { shown } = scene('reward');
  const mine = screen;
  // A scene that never says it is done must not trap anyone.
  try { await Promise.race([shown?.done ?? wait(2000), wait(8000)]); } catch { /* carry on */ }
  if (screen === mine) goHome();
}

// ---- grown-ups ----
function openParent() {
  const el = open('gate');
  screen.destroy = mountGate(el, { onPass: goProgress, onBack: goHome }).destroy;
}
function goProgress() {
  openToday();
  const el = open('progress');
  screen.destroy = mountProgress(el, { state, date: localDate(), content, onSkill: goSkill, onSettings: goSettings, onHome: goHome }).destroy;
}
function goSkill(skill) {
  const el = open('skill');
  screen.destroy = mountSkill(el, { state, date: localDate(), content, skill, story: story(), onBack: goProgress }).destroy;
}

function change(key, value) {
  const s = state.settings;
  if (key === 'weekday' || key === 'weekend') s[key] = Number(value);
  else if (key === 'testWording') s.testWording = value === 'on';
  else if (key === 'focus') s.focus = s.focus.includes(value) ? s.focus.filter((f) => f !== value) : [...s.focus, value];
  const today = day.replan(state, localDate(), content);
  save();
  if (!saved) return 'This iPad couldn’t save that. It may be out of space.';
  return today ? 'Saved.' : 'Saved. Today has already begun, so this starts tomorrow.';
}

async function saveCopy() {
  const name = `${APP_NAME.toLowerCase().replace(/\s+/g, '-')}-copy-${localDate()}.json`;
  const file = new File([store.toCopy(state, localDate())], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'Copy saved.';
    } catch (error) {
      if (error.name === 'AbortError') return 'No copy saved this time.';
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'Copy saved to your downloads.';
}

const loadCopy = (file, box, note) => askToLoad(file, box, note, {
  parse: store.fromCopy,
  replacing: Boolean(state.profile),
  async onLoad(next) {
    state = next;
    save();
    await dress();
    goHome();
  },
});

function goSettings() {
  const el = open('settings');
  screen.destroy = mountSettings(el, {
    state,
    onBack: goProgress,
    onSet: change,
    onProfile: () => goSetup(true),
    onSave: saveCopy,
    onFile: loadCopy,
    onErase() {
      state = store.erase(localStorage);
      goSetup();
    },
  }).destroy;
}

function goSetup(editing = false) {
  const el = open('setup');
  screen.destroy = mountSetup(el, {
    profile: editing ? state.profile : null,
    onBack: goSettings,
    onFile: loadCopy,
    async onDone({ name, year, look, focus }) {
      state.profile = { name, year, look };
      if (!editing) state.settings.focus = focus;
      day.replan(state, localDate(), content);
      save();
      keep();
      await dress();
      if (editing) goSettings();
      else goHome();
    },
  }).destroy;
}

// ---- starting up ----
function useCss(href) {
  let link = document.getElementById('theme-css');
  if (link?.href === href) return Promise.resolve();
  const next = document.createElement('link');
  next.id = 'theme-css';
  next.rel = 'stylesheet';
  next.href = href;
  const ready = new Promise((resolve) => { next.onload = next.onerror = resolve; });
  link?.remove();
  document.head.append(next);
  return Promise.race([ready, wait(4000)]);
}
async function dress() {
  const forced = TESTING ? params.get('theme') : null;
  theme = await loadTheme(forced || state.profile?.look || 'plain');
  await useCss(theme.css);
}
const keep = () => navigator.storage?.persist?.().catch(() => {});

function resume() {
  if (!state.profile) { goSetup(); return; }
  openToday();
  if (!day.dayDone(state) && state.today.cur) goQuestion();
  else goHome();
}

document.addEventListener('visibilitychange', () => {
  mark();
  if (document.visibilityState === 'hidden') { save(); return; }
  // Woken up on a new day: start it, unless a grown-up is reading.
  const play = ['home', 'finish', 'question', 'collection'].includes(screen?.name);
  if (play && state.profile && state.today?.date !== localDate()) goHome();
});
window.addEventListener('pagehide', () => { mark(); save(); });
// iOS ignores the zoom limits in the viewport tag, so stop the gesture itself.
document.addEventListener('gesturestart', (e) => e.preventDefault());

function offline() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  navigator.serviceWorker.register(new URL('../sw.js', import.meta.url), { updateViaCache: 'none' }).catch(() => {});
}

async function boot() {
  document.title = APP_NAME;
  const meta = document.createElement('meta');
  meta.name = 'apple-mobile-web-app-title';
  meta.content = APP_NAME;
  document.head.append(meta);
  content = await loadContent();
  await dress();
  if (state.profile) keep();
  resume();
  root.dataset.ready = 'yes';
  offline(); // last, so saving files never slows the first screen
}

if (TESTING) {
  window.appTest = {
    advance: (ms) => { advance(ms); },
    question: () => day.question(state, story()),
    state: () => structuredClone(state),
    theme: () => theme.id,
  };
}

boot();
