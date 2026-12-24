// Plans one day: four short activities, then finished.

import { hash, makeRng } from './rng.js';
import { SKILL_IDS, maxLevel } from './skills.js';
import { daysBetween, isWeekend } from './adapt.js';
import { face, generate, usesTestWording } from './engine.js';

const MINUTES = { weekday: 15, weekend: 20 };
const RECENT = 10;

// Splits a day's minutes over the four activities. Spare minutes go to maths.
function dayShape(total) {
  if (!Number.isInteger(total) || total < 8 || total > 40) throw new RangeError(`Minutes must be 8 to 40, not ${total}`);
  const each = Math.floor(total / 4);
  const spare = total % 4;
  const minutes = [0, 1, 3, 2].reduce((out, slot, i) => {
    out[slot] = each + (i < spare ? 1 : 0);
    return out;
  }, []);
  return { minutes, questions: Math.round(total / 3) };
}

// How well a skill is going lately, from 0 to 1. Null until there is enough to go on.
function success(history, skill) {
  const recent = history.filter((e) => e.skill === skill).slice(-RECENT);
  if (recent.length < 4) return null;
  return recent.filter((e) => e.firstTry && !e.hint).length / recent.length;
}

function chooseSkills({ date, skillStates, focus, history, rng }) {
  const order = rng.shuffle(SKILL_IDS);
  const away = (s) => (skillStates[s].lastSeen ? daysBetween(skillStates[s].lastSeen, date) : 99);
  // A repeated mistake makes a skill feel longer ago, so it comes back sooner.
  const pull = (s) => away(s) + (skillStates[s].repeats.length ? 3 : 0);
  const longest = (list) => list.slice().sort((a, b) => pull(b) - pull(a))[0];
  const inFocus = (s) => focus.includes(s);

  // Strong: going well lately, outside the focus list where possible.
  const going = Object.fromEntries(order.map((s) => [s, success(history, s)]));
  const well = order.filter((s) => going[s] !== null && going[s] >= 0.8);
  const outside = well.filter((s) => !inFocus(s));
  const strength = (s) => (going[s] === null ? 0.5 : going[s]) + skillStates[s].level / maxLevel(s) / 10 - (inFocus(s) ? 0.05 : 0);
  let strong;
  if (outside.length) strong = longest(outside);
  else if (well.length) strong = longest(well);
  else strong = order.slice().sort((a, b) => strength(b) - strength(a))[0];

  const free = order.filter((s) => s !== strong);
  const first = longest(free.filter(inFocus)) || longest(free);
  const rest = free.filter((s) => s !== first);
  const review = longest(rest.filter((s) => !inFocus(s) && skillStates[s].due));
  const second = review || longest(rest.filter(inFocus)) || longest(rest);
  const role = (s) => (inFocus(s) ? 'focus' : 'review');
  return [
    { skill: first, role: role(first) },
    { skill: second, role: role(second) },
    { skill: strong, role: 'strong' },
  ];
}

// Picks count questions, then up to count more for a child who finishes early.
function chooseQuestions({ skill, level, repeats, count, from, seed, testWording }) {
  const questions = [];
  const faces = new Set();
  for (let i = 0; i < count * 2; i++) {
    const formal = testWording && (from + i) % 6 === 5;
    const wantTag = i < 2 && repeats.length > 0;
    let spare = null;
    let found = null;
    for (let go = 0; go < 300 && !found; go++) {
      const q = { skill, level, seed: hash(seed, skill, level, i, go) };
      if (usesTestWording(q.seed) !== formal) continue;
      const made = generate(q);
      const look = face(made);
      if (faces.has(look)) continue;
      const hit = !wantTag || Object.values(made.mistakes).some((m) => repeats.includes(m.tag));
      if (hit) found = { q, look };
      else {
        spare = spare || { q, look };
        // The idea may belong to another level, so do not look forever.
        if (go > 200) break;
      }
    }
    const chosen = found || spare;
    if (!chosen && i >= count) break;
    if (!chosen) throw new Error(`No new question for ${skill} ${level}`);
    faces.add(chosen.look);
    questions.push(chosen.q);
  }
  return { questions: questions.slice(0, count), extras: questions.slice(count) };
}

// minutes: {weekday, weekend}. testWording: false leaves out national test wording.
export function plan({ date, skillStates, focus = [], history = [], seed = 0, minutes = {}, testWording = true }) {
  const shape = dayShape({ ...MINUTES, ...minutes }[isWeekend(date) ? 'weekend' : 'weekday']);
  const rng = makeRng('plan', date, seed);
  const daySeed = hash('day', date, seed);
  const offset = rng.int(0, 5);
  const chosen = chooseSkills({ date, skillStates, focus, history, rng });
  const activities = chosen.map(({ skill, role }, i) => ({
    type: 'maths',
    skill,
    level: skillStates[skill].level,
    role,
    ...chooseQuestions({
      skill,
      level: skillStates[skill].level,
      repeats: skillStates[skill].repeats,
      count: shape.questions,
      from: offset + i * shape.questions,
      seed: daySeed,
      testWording,
    }),
  }));
  // Reading sits third, and the day ends on something the learner does well.
  activities.splice(2, 0, { type: 'reading' });
  return {
    date,
    minutes: shape.minutes.reduce((a, b) => a + b, 0),
    activities: activities.map((a, i) => ({ ...a, minutes: shape.minutes[i] })),
  };
}
