// The day: what to ask next, what to write down, and when to stop.
// No DOM here. Each function changes the state it is given.

import { check, face, generate, similar, usesTestWording } from './engine/engine.js';
import { levelFrom, states } from './engine/adapt.js';
import { hash } from './engine/rng.js';
import { getSkill, levelInfo, maxLevel, SKILL_IDS, startLevel } from './engine/skills.js';
import { plan } from './engine/session.js';
import { KEEP } from './store.js';
import stub from './stub.js';

const PLACEMENT_DAYS = 2;
const ENOUGH = 0.75; // stop adding extras after this share of the minutes
const IDLE = 120000; // a longer gap means nobody was there

export const isMaths = (skill) => SKILL_IDS.includes(skill);
export const nice = (title) => title.replace(/ x (?=\d|and)/g, ' × ').replace(/x and \//, '× and ÷').replace(/\+ and -/, '+ and −');

const topLevel = (skill) => (isMaths(skill) ? maxLevel(skill) : 4);
export const firstLevel = (skill, year) => (isMaths(skill) ? startLevel(skill, year) : Math.min(4, Math.max(1, year - 2)));

export function levelOf(state, skill) {
  const from = state.start[skill] ?? firstLevel(skill, state.profile.year);
  if (!state.placement.done) return state.placement.levels[skill] ?? from;
  const since = state.mark[skill] ?? 0;
  return levelFrom(state.history.filter((e) => e.skill === skill && !e.practice && e.n > since), from, topLevel(skill));
}

export const completedBefore = (state, date) => Object.entries(state.days).filter(([d, v]) => v.done && d < date).length;

function settlePlacement(state) {
  const { placement } = state;
  if (placement.done || placement.days.length < PLACEMENT_DAYS) return;
  for (const skill of [...SKILL_IDS, 'reading', 'words']) {
    state.start[skill] = placement.levels[skill] ?? firstLevel(skill, state.profile.year);
    state.mark[skill] = state.count;
  }
  placement.done = true;
}

function contentActivity(state, date, content, count) {
  const last = state.history.findLast((e) => e.skill === 'reading' || e.skill === 'words');
  const order = last?.skill === 'reading' ? ['words', 'reading'] : ['reading', 'words'];
  for (const id of order) {
    if (!content[id]) continue;
    try {
      const made = content[id].activity({
        level: levelOf(state, id),
        history: state.history.filter((e) => e.skill === id),
        date,
        seed: hash('content', date, state.seed),
        count,
      });
      if (made?.questions?.length) return { ...made, extras: [] };
    } catch { /* try the other one */ }
  }
  return { ...stub.activity({ level: levelOf(state, 'reading') }), extras: [] };
}

function makeDay(state, date, content) {
  const { settings } = state;
  const real = state.history.filter((e) => !e.practice);
  const skillStates = states({ history: real, start: state.start, date });
  for (const skill of SKILL_IDS) skillStates[skill].level = levelOf(state, skill);
  const day = plan({
    date,
    skillStates,
    focus: settings.focus,
    history: real,
    seed: state.seed,
    minutes: { weekday: settings.weekday, weekend: settings.weekend },
    testWording: settings.testWording,
  });
  const count = day.activities.find((a) => a.type === 'maths').questions.length;
  const activities = day.activities.map((a) => (a.type === 'maths'
    ? { ...a, title: getSkill(a.skill).name, detail: nice(levelInfo(a.skill, a.level).title) }
    : { ...contentActivity(state, date, content, count), minutes: a.minutes }));
  return { date, minutes: day.minutes, activities, index: 0, cur: null };
}

// Makes sure today's plan exists. A new date drops whatever was unfinished.
export function openDay(state, date, content) {
  if (state.today?.date === date) return false;
  settlePlacement(state);
  state.today = makeDay(state, date, content);
  return true;
}

// After a settings change: plan again, but only if today has not begun.
export function replan(state, date, content) {
  const t = state.today;
  if (t && t.date === date && (t.index > 0 || t.cur)) return false;
  state.today = null;
  openDay(state, date, content);
  return true;
}

export const dayDone = (state) => Boolean(state.today) && state.today.index >= state.today.activities.length;
export const activityNow = (state) => state.today.activities[state.today.index];

// ---- questions ----

const wordingOf = (state) => ({ testWording: state.settings.testWording });
const build = (ref, story) => generate({ ...ref, theme: story });

function refAt(state, i, used) {
  const a = activityNow(state);
  if (a.type !== 'maths') return { at: i };
  const planned = [...a.questions, ...a.extras][i];
  const level = state.placement.done ? planned.level : levelOf(state, a.skill);
  if (level === planned.level) return planned;
  // Working out the level: same skill, one step up or down.
  const formal = state.settings.testWording && usesTestWording(planned.seed);
  const faces = used.map((r) => face(build(r)));
  let spare = null;
  for (let go = 0; go < 400; go++) {
    const ref = { skill: a.skill, level, seed: hash('place', planned.seed, level, go) };
    if (usesTestWording(ref.seed) !== formal) continue;
    spare = spare || ref;
    if (!faces.includes(face(build(ref)))) return ref;
  }
  return spare;
}

const fresh = { entry: null, help: 0, result: null };

export function startActivity(state) {
  const t = state.today;
  if (t.cur || dayDone(state)) return;
  t.cur = { i: 0, ms: 0, follow: false, used: [], ref: refAt(state, 0, []), ...fresh };
}

export function question(state, story = 'neutral') {
  const { cur } = state.today;
  const a = activityNow(state);
  if (a.type !== 'maths') return a.questions[cur.ref.at];
  const q = build(cur.ref, story);
  return cur.follow ? similar(q, wordingOf(state)) : q;
}

export function tick(state, ms) {
  const t = state.today;
  if (!t?.cur || !(ms > 0)) return;
  const add = Math.min(ms, IDLE);
  t.cur.ms += add;
  const day = (state.days[t.date] ??= { ms: 0, done: false });
  day.ms += add;
}

const minutesUsed = (state) => state.today.cur.ms / 60000 / activityNow(state).minutes;

// True only when this is certain to be the last one.
export function isLast(state) {
  const a = activityNow(state);
  const { cur } = state.today;
  const n = cur.i + 1;
  if (minutesUsed(state) >= 1) return true;
  return n >= a.questions.length && (n >= a.questions.length + a.extras.length || minutesUsed(state) >= ENOUGH);
}

function place(state, skill, good, missed) {
  const p = state.placement;
  if (!p.days.includes(state.today.date)) p.days.push(state.today.date);
  let level = levelOf(state, skill);
  let run = p.runs[skill] || 0; // above zero: right in a row. Below: misses in a row.
  if (good) run = Math.max(run, 0) + 1;
  else if (missed) run = Math.min(run, 0) - 1;
  else run = 0;
  if (run >= 3) { level = Math.min(level + 1, topLevel(skill)); run = 0; }
  if (run <= -2) { level = Math.max(level - 1, 1); run = 0; }
  p.levels[skill] = level;
  p.runs[skill] = run;
}

function write(state, q, { correct, hint, tag, said }) {
  const t = state.today;
  const a = activityNow(state);
  const skill = a.skill;
  const before = levelOf(state, skill);
  const entry = { skill, level: q.level ?? a.level, seed: q.seed ?? 0, date: t.date, firstTry: correct, hint, n: ++state.count };
  if (tag) entry.tag = tag;
  if (a.type !== 'maths') entry.item = a.passage?.id ?? a.item ?? q.item ?? q.id;
  if (t.cur.follow) entry.practice = true;
  if (said !== undefined) entry.said = String(said).slice(0, 80);
  if (!correct && a.type !== 'maths') {
    entry.ask = String(q.prompt).slice(0, 140);
    entry.answer = String(q.answer).slice(0, 80);
  }
  state.history.push(entry);
  if (!entry.practice) {
    if (!state.placement.done) place(state, skill, correct && !hint, !correct);
    else {
      // The count starts again after a change, so the run can be worked out
      // from here even when older entries have been dropped.
      const after = levelOf(state, skill);
      if (after !== before) {
        state.start[skill] = after;
        state.mark[skill] = entry.n;
      }
    }
  }
  if (state.history.length > KEEP) state.history.splice(0, state.history.length - KEEP);
}

const sayTime = (e) => `${e.h}:${String(e.m).padStart(2, '0')}`;
export const sayEntry = (e) => (e && typeof e === 'object' ? sayTime(e) : String(e));

export function hasEntry(q, entry) {
  if (q.kind === 'clockset') return Boolean(entry) || q.answer === '12:00';
  return entry !== null && entry !== '';
}

export function answer(state, story) {
  const { cur } = state.today;
  const q = question(state, story);
  if (cur.result || !hasEntry(q, cur.entry)) return null;
  if (q.kind === 'clockset' && !cur.entry) cur.entry = { h: 12, m: 0 };
  const r = check(q, cur.entry);
  cur.result = { correct: r.correct };
  write(state, q, { correct: r.correct, hint: cur.help > 0, tag: r.tag, said: r.correct ? undefined : sayEntry(cur.entry) });
  return r;
}

// First tap: the hint. Second tap: the whole answer, which ends the question.
export function help(state, story) {
  const { cur } = state.today;
  if (cur.result || cur.help >= 2) return;
  cur.help += 1;
  if (cur.help === 2) {
    cur.result = { correct: false, shown: true };
    write(state, question(state, story), { correct: false, hint: true });
  }
}

// What to show for a finished question. Worked out again after a reload.
export function outcome(state, q) {
  const { cur } = state.today;
  if (!cur.result) return null;
  if (cur.result.shown) return { correct: false, shown: true, ...q.explain };
  return check(q, cur.entry);
}

export const hasFollowUp = (state) => {
  const { cur } = state.today;
  return Boolean(cur.result) && !cur.result.correct && !cur.follow && activityNow(state).type === 'maths';
};

// Moves on. Returns 'question' or 'done' (that activity has finished).
export function next(state) {
  const t = state.today;
  const { cur } = t;
  const a = activityNow(state);
  if (hasFollowUp(state)) {
    Object.assign(cur, fresh, { follow: true });
    return 'question';
  }
  const i = cur.i + 1;
  const total = a.questions.length + a.extras.length;
  const used = minutesUsed(state);
  const more = used < 1 && (i < a.questions.length || (i < total && used < ENOUGH));
  if (more) {
    const seen = [...cur.used, cur.ref];
    Object.assign(cur, fresh, { i, follow: false, used: seen, ref: refAt(state, i, seen) });
    return 'question';
  }
  t.cur = null;
  t.index += 1;
  if (dayDone(state)) (state.days[t.date] ??= { ms: 0, done: false }).done = true;
  return 'done';
}
