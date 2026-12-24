// Reading: chooses a passage and turns it into an activity.
// Pure data and logic. The same inputs always give the same activity.

import { hash, makeRng } from '../../engine/rng.js';
import year3 from './year3.js';
import year4 from './year4.js';
import year5 from './year5.js';
import year6 from './year6.js';

export const PASSAGES = { 1: year3, 2: year4, 3: year5, 4: year6 };

const levels = [3, 4, 5, 6].map((year, i) => ({
  level: i + 1, year, code: `AC9E${year}LY05`, title: `Year ${year} passages`,
}));

// Word questions use the vocabulary code where that year's code is about
// words in context. Everything else uses the comprehension code.
const WORD_CODES = { 1: 'AC9E3LA10', 2: 'AC9E4LA11', 3: 'AC9E5LA08' };
const codeOf = (q, level) => q.extra?.code || q.code
  || (q.type === 'word' && WORD_CODES[level]) || levels[level - 1].code;

const LABELS = {
  story: 'A story', information: 'True facts', letter: 'A letter',
  instructions: 'How to make it', poem: 'A poem', persuasive: 'A speech',
};

// Unread passages first, and not the same kind twice running if that can be
// helped. When all have been read, the one read longest ago.
function choose(list, history, rng) {
  const lastRead = new Map();
  history.forEach((e, i) => { if (e.item) lastRead.set(e.item, i); });
  const unread = list.filter((p) => !lastRead.has(p.id));
  if (!unread.length) {
    return list.reduce((a, b) => (lastRead.get(b.id) < lastRead.get(a.id) ? b : a));
  }
  const previous = Object.values(PASSAGES).flat().find((p) => p.id === history.at(-1)?.item);
  const change = unread.filter((p) => p.kind !== previous?.kind);
  return rng.pick(change.length ? change : unread);
}

// With fewer than five, keep one question that joins up clues and a mix of
// the rest, in the order they were written.
function chooseQuestions(all, count, rng) {
  const want = Math.max(1, Math.min(count, all.length));
  if (want === all.length) return all.map((_, i) => i);
  const order = rng.shuffle(all.map((_, i) => i));
  const first = order.find((i) => all[i].type === 'inferred');
  const spare = order.filter((i) => i !== first);
  const mixed = [...spare.filter((i) => all[i].type !== 'inferred'), ...spare.filter((i) => all[i].type === 'inferred')];
  return [first, ...mixed].slice(0, want).sort((a, b) => a - b);
}

export function buildQuestion(passage, index, level, seed = 0, testWording = true) {
  const q = passage.questions[index];
  const formal = Boolean(q.plain) && testWording;
  const own = hash('reading', passage.id, index, seed);
  return {
    id: `${passage.id}-${index + 1}`,
    skill: 'reading',
    level,
    seed: own,
    kind: 'choice',
    type: q.type,
    code: codeOf(q, level),
    prompt: q.plain && !testWording ? q.plain : q.prompt,
    options: makeRng('options', own).shuffle([q.answer, ...q.others.map((o) => o[0])]),
    answer: q.answer,
    visual: null,
    hint: { text: q.hint },
    mistakes: Object.fromEntries(q.others.map(([option, tag, text]) => [option, { tag, text }])),
    explain: { text: q.explain },
    ...(formal && { testWording: true }),
  };
}

export default {
  id: 'reading',
  name: 'Reading',
  levels,
  activity({ level = 1, history = [], date = '', seed = 0, count = 5, testWording = true } = {}) {
    const at = Math.max(1, Math.min(levels.length, Math.round(level) || 1));
    const rng = makeRng('reading', date, seed, at);
    const passage = choose(PASSAGES[at], history, rng);
    const { id, title, kind, paragraphs } = passage;
    const picked = chooseQuestions(passage.questions, count, rng);
    return {
      type: 'reading',
      skill: 'reading',
      level: at,
      title: 'Reading',
      detail: `${LABELS[kind]}: ${title}`,
      passage: { id, title, kind, paragraphs: [...paragraphs] },
      questions: picked.map((i) => buildQuestion(passage, i, at, hash(date, seed), testWording)),
    };
  },
};
