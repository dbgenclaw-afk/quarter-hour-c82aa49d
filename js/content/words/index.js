// Spelling, word building, vocabulary, grammar and punctuation.
// Data and logic only: the same inputs always give the same activity.

import { hash, makeRng } from '../../engine/rng.js';
import { TAGS } from './build.js';
import year3 from './year3.js';
import year4 from './year4.js';
import year5 from './year5.js';
import year6 from './year6.js';

const BY_LEVEL = [year3, year4, year5, year6];

export { TAGS };
export const sets = BY_LEVEL.flatMap((list, i) => list.map((s) => ({ ...s, level: i + 1 })));

const levels = [
  { level: 1, year: 3, code: 'AC9E3LY10', title: 'Building words' },
  { level: 2, year: 4, code: 'AC9E4LY10', title: 'Patterns and word families' },
  { level: 3, year: 5, code: 'AC9E5LY09', title: 'Word parts and histories' },
  { level: 4, year: 6, code: 'AC9E6LY09', title: 'Greek and Latin roots' },
];

// A set not yet seen at this level, or else the one seen longest ago.
function chooseSet(pool, history, rng) {
  const lastSeen = new Map();
  history.forEach((entry, i) => lastSeen.set(entry?.item, i));
  const unseen = pool.filter((s) => !lastSeen.has(s.id));
  if (unseen.length) return rng.pick(unseen);
  return pool.reduce((a, b) => (lastSeen.get(b.id) < lastSeen.get(a.id) ? b : a));
}

// Puts each answer in one of the places used least so far.
function arrange(question, used, rng) {
  const options = rng.shuffle(question.slips.map(([value]) => value));
  const places = used.slice(0, options.length + 1);
  const low = Math.min(...places);
  const at = rng.pick(places.map((n, i) => (n === low ? i : null)).filter((i) => i !== null));
  used[at] += 1;
  options.splice(at, 0, question.answer);
  return options;
}

function activity({ level = 1, history = [], date = '', seed = 0, count } = {}) {
  const at = Math.min(BY_LEVEL.length, Math.max(1, Math.round(level) || 1));
  const rng = makeRng('words', at, date, seed);
  const chosen = chooseSet(BY_LEVEL[at - 1], history, rng);
  const total = chosen.questions.length;
  const wanted = Math.min(total, Math.max(1, Math.floor(count) || total));
  // Fewer than all of them: leave some out, but keep the written order.
  const keep = new Set(rng.shuffle(chosen.questions.map((_, i) => i)).slice(0, wanted));
  const used = [0, 0, 0, 0];

  const questions = chosen.questions.flatMap((q, i) => {
    if (!keep.has(i)) return [];
    return [{
      id: `${chosen.id}-${i + 1}`,
      item: chosen.id,
      skill: 'words',
      level: at,
      seed: hash(chosen.id, i, date, seed),
      code: chosen.code,
      kind: 'choice',
      prompt: q.prompt,
      options: arrange(q, used, rng),
      answer: q.answer,
      visual: null,
      hint: { text: q.hint },
      mistakes: Object.fromEntries(q.slips.map(([value, tag, text]) => [value, { tag, text }])),
      explain: { text: q.explain },
      ...(q.testWording ? { testWording: true } : {}),
    }];
  });

  return {
    type: 'words',
    skill: 'words',
    level: at,
    item: chosen.id,
    title: 'Words',
    detail: chosen.title,
    questions,
  };
}

export default { id: 'words', name: 'Words', levels, activity };
