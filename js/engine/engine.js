// Question building. A question is rebuilt from {skill, level, seed};
// theme only changes the story words, never the numbers.
//
// Answers:  choice -> string, one of options
//           number -> number (question.unit names the unit, when there is one)
//           clockset -> 'h:mm' string
//
// Visuals are plain data for the app to draw:
//   {type:'clock', h, m}                         hands at that time
//   {type:'clockface'}                           no hands, minutes marked round the edge
//   {type:'digital', text}
//   {type:'timeline', points:[{at,label}], jumps:[{from,to,label}]}   at = minutes
//   {type:'timetable', services:[..], rows:[{stop, times:[..]}]}
//   {type:'array', rows, cols, split}            split = rows above the dividing line
//   {type:'groups', total, groups, take}
//   {type:'bars', rows:[{n,d}]}                  n may be larger than d
//   {type:'numberline', from, to, parts, points:[{n,d,label}], jumps}
//   {type:'partwhole', whole, parts}             null = the missing number
//   {type:'balance', left, right}
//   {type:'steps', lines:[..]}                   short lines of working
//   {type:'placevalue', columns:[..], rows:[[..]]}
//   {type:'area', across:[..], down:[..]}

import { hash, makeRng } from './rng.js';
import { levelInfo } from './skills.js';
import { time } from './text.js';
import clock from './gen/clock.js';
import duration from './gen/duration.js';
import tables from './gen/tables.js';
import fractions from './gen/fractions.js';
import unknowns from './gen/unknowns.js';
import number from './gen/number.js';

const GENERATORS = { clock, duration, tables, fractions, unknowns, number };
export const THEMES = ['neutral', 'space', 'cafe'];

// About one seed in six uses the wording style of a national test.
export const usesTestWording = (seed) => hash('wording', seed) % 6 === 0;

const fractionValue = (s) => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s);
  return m ? Number(m[1] || 0) + Number(m[2]) / Number(m[3]) : null;
};

function sameAnswer(a, b) {
  if (String(a) === String(b)) return true;
  const x = fractionValue(String(a));
  const y = fractionValue(String(b));
  return x !== null && y !== null && Math.abs(x - y) < 1e-9;
}

function givesAway(text, answer) {
  const safe = String(answer).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\d/:.])${safe}(?![\\d/:]|\\.\\d)`).test(text.replace(/\u00a0/g, ''));
}

// Turns a generator's draft into a question, or null if the numbers drawn
// do not make a fair one (too few real mistakes, or a hint that tells).
function finish(draft, rng) {
  const seen = new Set();
  let slips = draft.slips.filter((s) => {
    const key = String(s.v);
    if (seen.has(key) || sameAnswer(s.v, draft.answer)) return false;
    seen.add(key);
    return true;
  });
  if (slips.length < 2 || givesAway(draft.hint.text, draft.answer)) return null;
  const out = {};
  if (draft.kind === 'choice') {
    slips = rng.shuffle(slips).slice(0, 3);
    out.options = rng.shuffle([draft.answer, ...slips.map((s) => s.v)]);
  }
  out.mistakes = Object.fromEntries(
    slips.map((s) => [String(s.v), { tag: s.tag, text: s.text, visual: s.visual || draft.explain.visual }]),
  );
  return out;
}

export function generate({ skill, level, seed, theme = 'neutral', wording }) {
  levelInfo(skill, level);
  const story = THEMES.includes(theme) ? theme : 'neutral';
  const formal = wording ? wording === 'test' : usesTestWording(seed);
  for (let go = 0; go < 200; go++) {
    const rng = makeRng(skill, level, seed, go);
    const say = (plain, test) => (formal ? test : plain);
    const draft = GENERATORS[skill][level - 1]({ rng, say, theme: story });
    const done = finish(draft, rng);
    if (!done) continue;
    return {
      id: `${skill}-${level}-${seed}`,
      skill,
      level,
      seed,
      theme: story,
      idea: draft.idea,
      kind: draft.kind,
      prompt: draft.prompt,
      ...(draft.unit ? { unit: draft.unit } : {}),
      ...(done.options ? { options: done.options } : {}),
      answer: draft.answer,
      visual: draft.visual || null,
      hint: draft.hint,
      mistakes: done.mistakes,
      explain: draft.explain,
    };
  }
  throw new Error(`No fair question for ${skill} ${level} ${seed}`);
}

// Two questions with the same face are the same question to a child.
// A prompt with no numbers or picture, like "Which number is the largest?",
// is told apart by its answer.
export const face = (q) => JSON.stringify([q.prompt, q.visual, q.visual || /\d/.test(q.prompt) ? null : q.answer]);

// A new question on the same idea with different numbers.
// testWording: false keeps national test wording out.
export function similar(question, { testWording = true } = {}) {
  const { skill, level, seed, theme, idea } = question;
  let spare = null;
  for (let i = 1; i <= 400; i++) {
    const next = hash('similar', seed, i);
    if (!testWording && usesTestWording(next)) continue;
    const q = generate({ skill, level, theme, seed: next });
    if (q.idea !== idea || face(q) === face(question)) continue;
    if (q.answer !== question.answer) return q;
    spare = spare || q;
  }
  if (spare) return spare;
  throw new Error(`No similar question for ${question.id}`);
}

// Checks a response and returns the words to show.
export function check(question, response) {
  let given = response;
  if (response && typeof response === 'object') given = time(response.h, response.m);
  if (question.kind === 'number') {
    given = String(response).trim() === '' ? NaN : Number(String(response).replace(/[\s,]/g, ''));
  }
  if (String(given) === String(question.answer)) return { correct: true, tag: null, ...question.explain };
  const known = Object.hasOwn(question.mistakes, String(given)) ? question.mistakes[String(given)] : null;
  return known ? { correct: false, ...known } : { correct: false, tag: null, ...question.explain };
}
