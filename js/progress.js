// Works out what the grown-ups' pages say, from real history only.

import { generate } from './engine/engine.js';
import { daysBetween } from './engine/adapt.js';
import { getSkill } from './engine/skills.js';
import { isMaths, levelOf, nice } from './day.js';
import { tipFor, why } from './tips.js';

export const ORDER = ['reading', 'words', 'tables', 'unknowns', 'clock', 'duration', 'fractions', 'number'];
const ENOUGH = 4;
const PLURAL = { clock: true, tables: true, fractions: true, unknowns: true };
const NAMES = { reading: 'Reading', words: 'Spelling and words' };

export const skillName = (id) => (isMaths(id) ? getSkill(id).name : NAMES[id]);
const levelsOf = (id, content) => (isMaths(id) ? getSkill(id).levels : content[id]?.levels || []);

// 0 is the start of Year 3 work and 4 is the end of Year 6 work.
export function position(levels, level) {
  const info = levels.find((l) => l.level === level);
  if (!info) return null;
  const same = levels.filter((l) => l.year === info.year);
  return info.year - 3 + (same.indexOf(info) + 0.5) / same.length;
}

const good = (e) => e.firstTry && !e.hint;

export function skillReport(state, id, date, content) {
  const mine = state.history.filter((e) => e.skill === id && !e.practice);
  const levels = levelsOf(id, content);
  const level = levelOf(state, id);
  const info = levels.find((l) => l.level === level) || levels.at(-1) || { year: state.profile.year, title: '' };
  const recent = mine.slice(-10);
  const rate = recent.length ? recent.filter(good).length / recent.length : null;
  const old = mine.findLast((e) => daysBetween(e.date, date) >= 28);
  const now = position(levels, info.level ?? level);
  const then = old ? position(levels, old.level) : null;
  const first = mine[0];
  const rose = first && level > (old ? old.level : first.level);
  const tags = {};
  for (const e of mine.slice(-20)) if (e.tag) tags[e.tag] = (tags[e.tag] || 0) + 1;
  const tag = Object.keys(tags).sort((a, b) => tags[b] - tags[a])[0] || null;

  let status = 'early';
  if (recent.length >= ENOUGH) {
    if (rate < 0.6) status = 'hand';
    else if (rose) status = 'up';
    else status = rate >= 0.75 ? 'well' : 'steady';
  }
  const last20 = mine.slice(-20);
  return {
    id, name: skillName(id), level, year: info.year, title: nice(info.title || ''),
    seen: mine.length, status, now, then, tag, repeats: tag ? tags[tag] : 0,
    right: last20.filter(good).length, of: last20.length, history: mine,
  };
}

export const STATUS = { hand: 'Needs a hand', up: 'Moving up', well: 'Going well', steady: 'Getting there', early: 'Not enough yet' };

export const report = (state, date, content) => ORDER
  .filter((id) => isMaths(id) || content[id])
  .map((id) => skillReport(state, id, date, content));

export function summary(rows) {
  const pick = (status) => rows.filter((r) => r.status === status).sort((a, b) => b.seen - a.seen)[0];
  const say = (r, one, many) => `${r.name} ${PLURAL[r.id] ? many : one}.`;
  const up = pick('up');
  const well = pick('well');
  const hand = pick('hand');
  const parts = [];
  if (up) parts.push(say(up, 'is moving up', 'are moving up'));
  else if (well) parts.push(say(well, 'is going well', 'are going well'));
  if (hand) parts.push(say(hand, 'needs a hand', 'need a hand'));
  if (!parts.length) {
    return rows.some((r) => r.status !== 'early') ? 'Getting there, a bit at a time.' : 'It’s early days. This page fills in after a few more activities.';
  }
  return parts.join(' ');
}

const shift = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// Monday to Sunday of the week this date is in.
export function week(state, date) {
  const monday = shift(date, -((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7));
  const minutes = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const ms = state.days[shift(monday, i)]?.ms || 0;
    return ms > 0 ? Math.max(1, Math.round(ms / 60000)) : 0;
  });
  return { minutes, days: minutes.filter(Boolean).length, total: minutes.reduce((a, b) => a + b, 0) };
}

export function homeTip(rows) {
  const busy = rows.filter((r) => r.seen > 0 && r.tag);
  const weight = (r) => (r.status === 'hand' ? 100 : 0) + r.repeats;
  const top = busy.sort((a, b) => weight(b) - weight(a))[0];
  if (top) return { skill: top.name, text: tipFor(top.id, top.tag) };
  const hand = rows.find((r) => r.status === 'hand');
  if (hand) return { skill: hand.name, text: tipFor(hand.id, null) };
  if (rows.some((r) => r.status !== 'early')) return { skill: null, text: 'Nothing is getting in the way just now. Ask to be taught something from today.' };
  return { skill: null, text: 'Tips show up here once there’s a mistake or two to go on.' };
}

// The latest different mistakes in a skill, newest first.
export function mistakes(state, r, story) {
  const seen = new Set();
  const out = [];
  for (const e of r.history.slice(-40).reverse()) {
    if (e.firstTry || e.said === undefined || seen.has(e.tag || e.seed)) continue;
    let ask = e.ask;
    let answer = e.answer;
    if (isMaths(e.skill)) {
      try {
        const q = generate({ skill: e.skill, level: e.level, seed: e.seed, theme: story });
        ask = q.prompt;
        answer = String(q.answer);
      } catch { continue; }
    }
    if (!ask) continue;
    seen.add(e.tag || e.seed);
    out.push({ ask, answer, said: e.said, why: why(e.skill, e.tag) });
    if (out.length === 3) break;
  }
  return out;
}

export function doing(state, r) {
  const focus = state.settings.focus.includes(r.id);
  const most = focus ? ' It’s on your “More of” list, so it shows up most days.' : '';
  if (r.status === 'early') return `Still finding the right level. It needs a few more questions.${most}`;
  if (r.status === 'hand') return `Staying at a level that fits, and stepping back if it’s still too hard. Mistakes that repeat come back sooner.${most}`;
  if (r.status === 'up') return `Bringing in harder questions one step at a time.${most}`;
  if (r.status === 'well') return `Keeping it fresh, and moving up a level when nearly all are right first time.${most}`;
  return `Practising at this level until it feels easy.${most}`;
}
