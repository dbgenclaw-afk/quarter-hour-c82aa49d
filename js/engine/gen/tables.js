import { num } from '../text.js';

// [one container, many containers, things, in or on]
const THINGS = {
  neutral: [['bag', 'bags', 'marbles', 'in'], ['box', 'boxes', 'pencils', 'in'], ['shelf', 'shelves', 'books', 'on']],
  space: [['rocket', 'rockets', 'astronauts', 'in'], ['crate', 'crates', 'moon rocks', 'in'], ['robot', 'robots', 'lights', 'on']],
  cafe: [['table', 'tables', 'cups', 'on'], ['tray', 'trays', 'muffins', 'on'], ['jar', 'jars', 'biscuits', 'in']],
};

const lots = (n, of) => `${n} ${n === 1 ? 'lot' : 'lots'} of ${of}`;
const grid = (rows, cols, split = 0) => ({ type: 'array', rows, cols, split });

// Real slips for a × b, where a is the number of groups.
function timesSlips(a, b) {
  const p = a * b;
  const out = [];
  const oneOut = (n, of) => {
    out.push({ v: (n - 1) * of, tag: 'one-group-short', text: `${(n - 1) * of} is ${lots(n - 1, of)}. You need ${lots(n, of)}, so add one more ${of}. ${(n - 1) * of} + ${of} = ${p}.`, visual: grid(n, of, n - 1) });
    out.push({ v: (n + 1) * of, tag: 'one-group-over', text: `${(n + 1) * of} is ${lots(n + 1, of)}. You need ${lots(n, of)}, so take one ${of} away. ${(n + 1) * of} − ${of} = ${p}.`, visual: grid(n, of) });
  };
  out.push({ v: a + b, tag: 'added', text: `${a + b} is ${a} + ${b}. This is about equal groups, so multiply. Think of ${a} rows with ${b} in each row. That makes ${p}.`, visual: grid(a, b) });
  for (const [x, y] of [[a, b], [b, a]]) {
    if (x === 9) out.push({ v: 10 * y - 1, tag: 'nines-trick', text: `Starting from 10 × ${y} = ${10 * y} is a clever way. But 9 × ${y} is one whole group of ${y} less, not just 1 less. ${10 * y} − ${y} = ${p}.`, visual: grid(10, y, 9) });
    if (x === 6) out.push({ v: 5 * y + 1, tag: 'sixes-trick', text: `Starting from 5 × ${y} = ${5 * y} is a clever way. Then add one more group. A group is ${y}, not 1. ${5 * y} + ${y} = ${p}.`, visual: grid(6, y, 5) });
    if (x === 4) out.push({ v: 2 * y, tag: 'doubled-once', text: `${2 * y} is double ${y}, which is 2 × ${y}. For 4 × ${y}, double it again. ${2 * y} + ${2 * y} = ${p}.`, visual: grid(4, y, 2) });
    if (x === 3) out.push({ v: 2 * y, tag: 'doubled-once', text: `${2 * y} is double ${y}, which is 2 × ${y}. For 3 × ${y}, add one more ${y}. ${2 * y} + ${y} = ${p}.`, visual: grid(3, y, 2) });
    if (x === 8) out.push({ v: 4 * y, tag: 'doubled-twice', text: `${4 * y} is 4 × ${y}. For 8 × ${y}, double it one more time. ${4 * y} + ${4 * y} = ${p}.`, visual: grid(8, y, 4) });
  }
  if (p === 56) out.push({ v: 54, tag: 'near-fact', text: '54 is 6 × 9. These two are easy to mix up. Think 5, 6, 7, 8: 56 = 7 × 8.', visual: grid(a, b) });
  if (p === 54) out.push({ v: 56, tag: 'near-fact', text: '56 is 7 × 8. These two are easy to mix up. 10 lots of 6 is 60, so 9 lots of 6 is 60 − 6 = 54.', visual: grid(a, b) });
  oneOut(a, b);
  oneOut(b, a);
  return out.filter((s) => s.v > 0);
}

// A way to work out a × b from an easier fact.
function strategy(a, b) {
  const p = a * b;
  const has = (n) => a === n || b === n;
  const other = (n) => (a === n ? b : a);
  if (has(10)) return { text: `10 lots of ${other(10)} is ${other(10)} tens. That is ${p}.`, visual: grid(a, b) };
  if (has(5)) return { text: `Count in fives, ${other(5)} times. Or halve 10 × ${other(5)}. Half of ${10 * other(5)} is ${p}.`, visual: grid(other(5), 5) };
  if (has(2)) return { text: `2 × ${other(2)} is double ${other(2)}. ${other(2)} + ${other(2)} = ${p}.`, visual: grid(2, other(2), 1) };
  if (has(9)) return { text: `Start with 10 × ${other(9)} = ${10 * other(9)}. Take away one ${other(9)}. ${10 * other(9)} − ${other(9)} = ${p}.`, visual: grid(10, other(9), 9) };
  if (has(4)) return { text: `Double ${other(4)} is ${2 * other(4)}. Double that is ${p}.`, visual: grid(4, other(4), 2) };
  if (has(3)) return { text: `Double ${other(3)} is ${2 * other(3)}. Add one more ${other(3)}. That makes ${p}.`, visual: grid(3, other(3), 2) };
  if (has(6)) return { text: `Start with 5 × ${other(6)} = ${5 * other(6)}. Add one more ${other(6)}. ${5 * other(6)} + ${other(6)} = ${p}.`, visual: grid(6, other(6), 5) };
  if (has(8)) return { text: `Double ${other(8)} is ${2 * other(8)}. Double again is ${4 * other(8)}. Double again is ${p}.`, visual: grid(8, other(8), 4) };
  return { text: `Split 7 into 5 and 2. 5 × ${b} = ${5 * b} and 2 × ${b} = ${2 * b}. ${5 * b} + ${2 * b} = ${p}.`, visual: grid(7, b, 5) };
}

const TIPS = [
  [10, 'Think of tens. How many tens do you have?'],
  [5, 'Count in fives. Or think of the ten times table and halve it.'],
  [2, 'Think of doubles.'],
  [9, 'Start with ten groups. Then take one group away.'],
  [4, 'Double it. Then double it again.'],
  [3, 'Double it. Then add one more group.'],
  [6, 'Start with five groups. Then add one more group.'],
  [8, 'Double it, double it, and double it once more.'],
  [7, 'Split seven groups into five groups and two groups.'],
];

function times({ rng, say, theme }, a, b) {
  const base = {
    kind: 'number',
    answer: a * b,
    slips: timesSlips(a, b),
    hint: { text: TIPS.find(([n]) => a === n || b === n)[1], visual: grid(a, b) },
    explain: strategy(a, b),
  };
  if (rng.chance(0.65)) {
    return { ...base, idea: 'fact', prompt: say(`What is ${a} × ${b}?`, `${a} × ${b} = ?`), visual: null };
  }
  const [one, many, thing, on] = rng.pick(THINGS[theme]);
  return {
    ...base,
    idea: 'groups',
    prompt: say(`There are ${a} ${many}. Each ${one} has ${b} ${thing}. How many ${thing} are there altogether?`, `There are ${a} ${many} with ${b} ${thing} ${on} each ${one}. What is the total number of ${thing}?`),
    visual: { type: 'groups', total: a * b, groups: a, take: 0 },
  };
}

const factLevel = (facts) => (ctx) => {
  const pair = [ctx.rng.pick(facts), ctx.rng.int(2, 10)];
  const [a, b] = ctx.rng.shuffle(pair);
  return times(ctx, a, b);
};

function level5(ctx) {
  const { rng, say } = ctx;
  const a = rng.int(3, 9);
  const b = rng.int(3, 9);
  if (rng.chance(0.7)) return times(ctx, a, b);
  const [x, y] = [rng.int(4, 9), rng.int(3, 9)];
  const k = x - 1;
  return {
    idea: 'split',
    kind: 'choice',
    prompt: say(`Which one is the same as ${x} × ${y}?`, `${x} × ${y} has the same value as which of these?`),
    visual: null,
    answer: `${k} × ${y} + ${y}`,
    slips: [
      { v: `${k} × ${y} + ${x}`, tag: 'added-other-number', text: `${k} × ${y} is ${lots(k, y)}. You need one more group. Each group is ${y}, not ${x}. So add ${y}: ${k * y} + ${y} = ${x * y}.` },
      { v: `${k} × ${y} + 1`, tag: 'added-one', text: `${lots(k, y)} is a good start. You need one more group, not just 1 more. A group is ${y}. ${k * y} + ${y} = ${x * y}.` },
      { v: `${x} × ${y} + ${y}`, tag: 'extra-group', text: `${x} × ${y} is all there already. Adding ${y} makes one group too many. Start with ${k} groups, then add one.` },
    ].map((s) => ({ ...s, visual: grid(x, y, k) })),
    hint: { text: `${x} × ${y} means ${lots(x, y)}. If you only had one group less, what would you need to add?`, visual: grid(x, y, k) },
    explain: { text: `${lots(x, y)} is ${lots(k, y)} and one more ${y}. ${k * y} + ${y} = ${x * y}.`, visual: grid(x, y, k) },
  };
}

function level6({ rng, say, theme }) {
  const d = rng.int(2, 10);
  const q = rng.int(2, 10);
  const n = d * q;
  const back = `Think: ${d} times what makes ${n}? ${d} × ${q} = ${n}`;
  const slips = [
    { v: n - d, tag: 'subtracted', text: `${n - d} is ${n} − ${d}. Dividing means sharing into equal groups. ${back}, so the answer is ${q}.` },
    { v: q - 1, tag: 'one-group-short', text: `Check it: ${d} × ${q - 1} = ${d * (q - 1)}. There are still ${d} left to use, so go up one more. ${d} × ${q} = ${n}.` },
    { v: q + 1, tag: 'one-group-over', text: `Check it: ${d} × ${q + 1} = ${d * (q + 1)}. That is more than ${n}, so go back one. ${d} × ${q} = ${n}.` },
    { v: d, tag: 'gave-divisor', text: `${d} is the number you are dividing by. ${back}. The other number in that fact is ${q}.` },
  ];
  const base = {
    kind: 'number',
    answer: q,
    slips: slips.map((s) => ({ ...s, visual: grid(d, q) })),
    explain: { text: `${back}, so ${n} ÷ ${d} = ${q}.`, visual: grid(d, q) },
  };
  if (rng.chance(0.6)) {
    return {
      ...base,
      idea: 'divide',
      prompt: say(`What is ${n} ÷ ${d}?`, `${n} ÷ ${d} = ?`),
      visual: null,
      hint: { text: 'Turn it into a times question. What do you multiply the second number by to get the first?', visual: null },
    };
  }
  const [one, many, thing] = rng.pick(THINGS[theme]);
  return {
    ...base,
    idea: 'share',
    prompt: say(`You share ${n} ${thing} equally between ${d} ${many}. How many ${thing} does each ${one} get?`, `${n} ${thing} are shared equally between ${d} ${many}. How many ${thing} are there for each ${one}?`),
    visual: null,
    hint: { text: 'Turn it into a times question. How many groups are there? What goes in each group to make the total?', visual: null },
  };
}

function level7({ rng, say }) {
  const a = rng.int(3, 9);
  const b = rng.int(3, 9);
  const p = a * b;
  const steps = (...lines) => ({ type: 'steps', lines });
  if (rng.chance(0.55)) {
    const [x, y, word, z] = rng.pick([[1, 10, 'tens', 10], [1, 100, 'hundreds', 100], [10, 10, 'hundreds', 100]]);
    const [m, n] = [a * x, b * y];
    const ans = m * n;
    const why = x === 10
      ? `${m} is ${a} × 10 and ${n} is ${b} × 10. ${a} × ${b} = ${p}, and 10 × 10 = 100. ${p} × 100 = ${num(ans)}.`
      : `${n} is ${b} ${word}. ${a} × ${b} ${word} is ${p} ${word}. That is ${num(ans)}.`;
    const visual = steps(`${a} × ${b} = ${p}`, `${p} × ${z} = ${num(ans)}`);
    return {
      idea: 'times-tens',
      kind: 'number',
      prompt: say(`What is ${m} × ${n}?`, `${m} × ${n} = ?`),
      visual: null,
      answer: ans,
      slips: [
        { v: ans / 10, tag: 'zero-short', text: `${num(ans / 10)} is ten times too small. ${why}` },
        { v: ans * 10, tag: 'zero-over', text: `${num(ans * 10)} is ten times too big. ${why}` },
        { v: p, tag: 'zeros-dropped', text: `${a} × ${b} = ${p} is the right fact to use. Now put the size back. ${why}` },
        { v: m + n, tag: 'added', text: `${num(m + n)} is ${m} + ${n}. The × sign means equal groups. ${why}` },
      ].map((s) => ({ ...s, visual })),
      hint: { text: `Use a times table you know: ${a} × ${b}. Then think about how many times bigger these numbers are.`, visual: null },
      explain: { text: why, visual },
    };
  }
  const [y, word] = rng.pick([[10, 'tens'], [100, 'hundreds']]);
  const n = p * y;
  const ans = b * y;
  const why = `${num(n)} is ${p} ${word}. ${p} ${word} ÷ ${a} = ${b} ${word}. That is ${ans}.`;
  const visual = steps(`${p} ÷ ${a} = ${b}`, `${num(n)} ÷ ${a} = ${ans}`);
  return {
    idea: 'divide-tens',
    kind: 'number',
    prompt: say(`What is ${num(n)} ÷ ${a}?`, `${num(n)} ÷ ${a} = ?`),
    visual: null,
    answer: ans,
    slips: [
      { v: ans / 10, tag: 'zero-short', text: `${ans / 10} is ten times too small. ${why}` },
      { v: ans * 10, tag: 'zero-over', text: `${num(ans * 10)} is ten times too big. ${why}` },
      { v: n - a, tag: 'subtracted', text: `${num(n - a)} is ${num(n)} − ${a}. The ÷ sign means share into equal groups. ${why}` },
    ].map((s) => ({ ...s, visual })),
    hint: { text: `How many ${word} are in ${num(n)}? Share those first.`, visual: null },
    explain: { text: why, visual },
  };
}

export default [
  factLevel([2, 5, 10]), factLevel([3, 4]), factLevel([6, 9]), factLevel([7, 8]),
  level5, level6, level7,
];
