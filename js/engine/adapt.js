// Per-skill levels, worked out from the history each time. No stored totals.
//
// A history entry: {skill, level, seed, date:'YYYY-MM-DD', firstTry, hint, tag?}
//   firstTry  right the first time
//   hint      opened the hint first
//   tag       the mistake tag from check(), when there was one
// Entries are in the order they were answered.

import { SKILL_IDS, maxLevel } from './skills.js';

const REVIEW_AFTER = 7;
const REPEAT_REVIEW_AFTER = 2;
const RECENT = 10;

function dayNumber(date) {
  const t = /^\d{4}-\d\d-\d\d$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  if (Number.isNaN(t)) throw new RangeError(`Date must look like 2026-02-28, not ${date}`);
  return t / 864e5;
}
export const daysBetween = (from, to) => dayNumber(to) - dayNumber(from);
export const isWeekend = (date) => [0, 6].includes(new Date(dayNumber(date) * 864e5).getUTCDay());

const tally = (list, fn) => list.filter(fn).length;

// The up and down rule for any run of entries. Reading and words use it too.
export function levelFrom(entries, start = 1, top = 1) {
  let level = Math.min(Math.max(start, 1), top);
  let run = [];
  for (const e of entries) {
    if (e.level !== level) continue;
    run.push(e);
    if (level < top && tally(run.slice(-6), (x) => x.firstTry && !x.hint) >= 5) {
      level += 1;
      run = [];
    } else if (level > 1 && tally(run.slice(-5), (x) => !x.firstTry) >= 3) {
      level -= 1;
      run = [];
    }
  }
  return level;
}

function repeatedTags(recent) {
  const seen = {};
  for (const e of recent) if (e.tag) seen[e.tag] = (seen[e.tag] || 0) + 1;
  return Object.keys(seen).filter((tag) => seen[tag] >= 2);
}

// start: {skill: level} to begin from. date: today, used for review.
export function states({ history = [], start = {}, date }) {
  return Object.fromEntries(SKILL_IDS.map((skill) => {
    const mine = history.filter((e) => e.skill === skill);
    const recent = mine.slice(-RECENT);
    const repeats = repeatedTags(recent);
    const lastSeen = mine.length ? mine[mine.length - 1].date : null;
    const away = lastSeen ? daysBetween(lastSeen, date) : null;
    return [skill, {
      level: levelFrom(mine, start[skill] || 1, maxLevel(skill)),
      lastSeen,
      repeats,
      due: away === null || away >= (repeats.length ? REPEAT_REVIEW_AFTER : REVIEW_AFTER),
    }];
  }));
}
