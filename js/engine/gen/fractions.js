import { parts, frac, plural, cap } from '../text.js';

const SAME = 'They are the same';
const bars = (...rows) => ({ type: 'bars', rows: rows.map(([n, d]) => ({ n, d })) });
const mixed = (w, n, d) => `${w} ${n}/${d}`;
const count = (n, d) => `${n} ${parts(d, n)}`;

function level1({ rng, say }) {
  const idea = rng.pick(['name', 'unit-size', 'make-whole']);
  if (idea === 'unit-size') {
    const [a, b] = rng.shuffle([2, 3, 4, 5, 10]).slice(0, 2).sort((x, y) => x - y);
    const [one, two] = rng.shuffle([a, b]);
    const visual = bars([1, a], [1, b]);
    return {
      idea,
      kind: 'choice',
      prompt: say(`Which is bigger, 1/${one} or 1/${two} of the same cake?`, `Two cakes are the same size. Which piece is larger, 1/${one} or 1/${two}?`),
      visual: null,
      answer: frac(1, a),
      slips: [
        { v: frac(1, b), tag: 'bigger-bottom', text: `${b} is a bigger number than ${a}. But the bottom number tells how many equal parts the cake is cut into. More parts means smaller pieces. So 1/${a} is bigger.` },
        { v: SAME, tag: 'same-top', text: `Both have 1 piece, but the pieces are not the same size. A cake cut into ${a} has bigger pieces than a cake cut into ${b}. So 1/${a} is bigger.` },
      ].map((s) => ({ ...s, visual })),
      hint: { text: 'Picture two cakes the same size. Cut each one into equal parts. Which cake has bigger pieces?', visual },
      explain: { text: `Fewer parts means bigger pieces. ${a} parts is fewer than ${b} parts, so 1/${a} is bigger.`, visual },
    };
  }
  const d = rng.pick([2, 3, 4, 5, 10]);
  if (idea === 'name') {
    const n = rng.chance(0.5) ? 1 : rng.int(1, d - 1);
    const visual = bars([n, d]);
    const rest = d - n;
    const why = `There are ${d} equal parts in the whole bar. ${n} ${n === 1 ? 'is' : 'are'} coloured. That is ${n}/${d}.`;
    return {
      idea,
      kind: 'choice',
      prompt: say('What fraction of the bar is coloured?', 'Which fraction shows how much of the bar is coloured?'),
      visual,
      answer: frac(n, d),
      slips: [
        { v: frac(n, rest), tag: 'part-to-part', text: `You compared the coloured ${n === 1 ? 'part' : 'parts'} with the ${rest} left over. The bottom number counts all the parts, coloured or not. ${why}` },
        { v: frac(d, n), tag: 'upside-down', text: `You found the two numbers that matter. They need to swap places. All the parts go on the bottom. The coloured ones go on top. ${why}` },
        { v: frac(rest, d), tag: 'counted-blank', text: `${rest}/${d} is the part that is not coloured. We want the coloured part. ${why}` },
      ],
      hint: { text: 'Count all the equal parts first. That is the bottom number. Then count the coloured ones.', visual },
      explain: { text: why, visual },
    };
  }
  const n = rng.int(1, d - 1);
  const rest = d - n;
  const visual = bars([n, d]);
  const why = `The whole bar is ${d}/${d}. ${n}/${d} is coloured, and ${d} − ${n} = ${rest}. So ${rest}/${d} more makes one whole.`;
  return {
    idea,
    kind: 'choice',
    prompt: say(`${n}/${d} of the bar is coloured. How much more would fill the whole bar?`, `${n}/${d} of the bar is coloured. Which fraction must be added to make one whole?`),
    visual,
    answer: frac(rest, d),
    slips: [
      { v: frac(n, d), tag: 'same-again', text: `${n}/${d} is the part that is already coloured. Count the parts that are not. ${why}` },
      { v: frac(d, d), tag: 'gave-whole', text: `${d}/${d} is the whole bar. Some of it is coloured already, so you need less than that. ${why}` },
      { v: frac(1, d), tag: 'one-part', text: `1/${d} is just one more part. That leaves some parts blank. ${why}` },
    ],
    hint: { text: 'Count the parts that are not coloured yet. The size of the parts stays the same.', visual },
    explain: { text: why, visual },
  };
}

const SETS = {
  neutral: ['marbles', 'stickers', 'pencils', 'shells'],
  space: ['moon rocks', 'star maps', 'robots', 'space helmets'],
  cafe: ['muffins', 'cups', 'biscuits', 'berries'],
};
const DONE = {
  neutral: ['blue', 'new'],
  space: ['silver', 'shiny'],
  cafe: ['pink', 'warm'],
};

function level2({ rng, say, theme }) {
  const d = rng.pick([2, 3, 4, 5, 10]);
  const n = rng.chance(0.4) ? 1 : rng.int(1, d - 1);
  const each = rng.int(2, d === 10 ? 4 : 8);
  const total = d * each;
  const ans = n * each;
  const thing = rng.pick(SETS[theme]);
  const look = rng.pick(DONE[theme]);
  const visual = { type: 'groups', total, groups: d, take: n };
  const why = n === 1
    ? `Share ${total} into ${d} equal groups. ${total} ÷ ${d} = ${each}. One group is ${each}.`
    : `Share ${total} into ${d} equal groups. ${total} ÷ ${d} = ${each} in each group. Take ${n} groups: ${n} × ${each} = ${ans}.`;
  const slips = [
    { v: total - d, tag: 'subtracted-bottom', text: `${total - d} is ${total} − ${d}. The ${d} is not something to take away. It tells you to make ${d} equal groups. ${why}` },
    { v: d, tag: 'gave-groups', text: `${d} is how many groups there are. We want how many ${n === 1 ? 'are in one group' : `are in ${n} of the groups`}. ${why}` },
  ];
  if (n > 1) slips.push({ v: each, tag: 'one-group-only', text: `${each} is one group, which is 1/${d} of ${total}. The top number says to take ${n} groups. ${n} × ${each} = ${ans}.` });
  slips.push({ v: total - ans, tag: 'gave-left-over', text: `${total - ans} is what is left after you take ${n}/${d} away. We want the ${n}/${d} part. ${why}` });
  const story = rng.chance(0.5);
  return {
    idea: story ? 'of-set-story' : 'of-set',
    kind: 'number',
    prompt: story
      ? say(`There are ${total} ${thing}. ${n}/${d} of them are ${look}. How many ${thing} are ${look}?`, `${n}/${d} of the ${total} ${thing} are ${look}. What is the number of ${look} ${thing}?`)
      : say(`What is ${n}/${d} of ${total}?`, `${n}/${d} of ${total} = ?`),
    visual: null,
    answer: ans,
    slips: slips.map((s) => ({ ...s, visual })),
    hint: { text: 'The bottom number tells how many equal groups to make. The top number tells how many groups to take.', visual: { ...visual, take: 0 } },
    explain: { text: why, visual },
  };
}

const EASY = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]];

function level3({ rng, say }) {
  const [n, d] = rng.pick(EASY);
  const k = rng.pick([2, 3, 4, 5].filter((x) => d * x <= 20 && d * x !== 18));
  const [N, D] = [n * k, d * k];
  const visual = bars([n, d], [N, D]);
  const idea = rng.pick(['missing-top', 'which-equal', 'simplify']);
  const why = `${d} × ${k} = ${D}, so each part was cut into ${k}. Do the same to the top: ${n} × ${k} = ${N}. ${n}/${d} is the same as ${N}/${D}.`;
  if (idea === 'missing-top') {
    return {
      idea,
      kind: 'number',
      prompt: say(`What is the missing top number? ${n}/${d} = ?/${D}`, `Which number makes this true? ${n}/${d} = ?/${D}`),
      visual: null,
      answer: N,
      slips: [
        { v: n, tag: 'top-unchanged', text: `The parts are smaller now, so you need more of them. Keeping ${n} on top makes a smaller fraction. ${why}` },
        { v: n + D - d, tag: 'added-same', text: `${n + D - d} comes from adding ${D - d} to the top, because ${d} + ${D - d} = ${D}. Equal fractions use times, not plus. ${why}` },
        { v: D - d, tag: 'gave-difference', text: `${D - d} is the gap between ${d} and ${D}. Equal fractions use times, not plus or minus. ${why}` },
        { v: k, tag: 'gave-multiplier', text: `${k} is a good number to find. The bottom was multiplied by ${k}. Now multiply the top by ${k} too: ${n} × ${k} = ${N}.` },
      ].map((s) => ({ ...s, visual })),
      hint: { text: 'What was the bottom number multiplied by? Do the same to the top number.', visual: bars([n, d], [0, D]) },
      explain: { text: why, visual },
    };
  }
  if (idea === 'which-equal') {
    return {
      idea,
      kind: 'choice',
      prompt: say(`Which fraction is the same size as ${n}/${d}?`, `Which of these is equivalent to ${n}/${d}?`),
      visual: bars([n, d]),
      answer: frac(N, D),
      slips: [
        { v: frac(n + k, d + k), tag: 'added-same', text: `It looks like ${k} was added to the top and the bottom. That changes the size of the fraction. Equal fractions use times. ${why}`, visual: bars([n, d], [n + k, d + k]) },
        { v: frac(n, D), tag: 'top-unchanged', text: `The bottom was multiplied by ${k}, so the parts are smaller. You need more of them, so multiply the top by ${k} too. ${why}`, visual: bars([n, d], [n, D]) },
        { v: frac(N, d), tag: 'bottom-unchanged', text: `The top was multiplied by ${k}, but the bottom stayed the same. That makes the fraction bigger. ${why}`, visual: bars([n, d], [N, d]) },
      ],
      hint: { text: 'Cut every part into the same number of smaller parts. The coloured amount stays the same size.', visual: bars([n, d]) },
      explain: { text: why, visual },
    };
  }
  const whyDown = `Divide the top and bottom by the same number. ${N} ÷ ${k} = ${n} and ${D} ÷ ${k} = ${d}. So ${N}/${D} is the same as ${n}/${d}.`;
  const slips = [
    { v: frac(N, d), tag: 'top-unchanged', text: `The bottom was divided by ${k}, but the top stayed the same. ${whyDown}`, visual: bars([N, D], [N, d]) },
    { v: frac(n, D), tag: 'bottom-unchanged', text: `The top was divided by ${k}, but the bottom stayed the same. ${whyDown}`, visual: bars([N, D], [n, D]) },
  ];
  if (N - k > 0) slips.push({ v: frac(N - k, D - k), tag: 'subtracted-same', text: `It looks like ${k} was taken from the top and the bottom. That changes the size of the fraction. ${whyDown}`, visual: bars([N, D], [N - k, D - k]) });
  return {
    idea,
    kind: 'choice',
    prompt: say(`Which fraction is the same size as ${N}/${D}?`, `Which of these is equivalent to ${N}/${D}?`),
    visual: bars([N, D]),
    answer: frac(n, d),
    slips,
    hint: { text: 'Is there a number that divides evenly into the top and the bottom?', visual: bars([N, D]) },
    explain: { text: whyDown, visual },
  };
}

function level4({ rng, say }) {
  const d = rng.pick([2, 3, 4, 5, 6, 8]);
  const r = rng.int(1, d - 1);
  const w = rng.int(1, 3);
  const N = w * d + r;
  const visual = bars([N, d]);
  const idea = rng.pick(['to-mixed', 'to-improper', 'number-line']);
  const wholes = plural(w, 'whole');
  if (idea === 'to-mixed') {
    const why = `${d} ${parts(d)} make 1 whole. ${N} ÷ ${d} is ${w}, with ${r} left over. So ${N}/${d} is ${mixed(w, r, d)}.`;
    return {
      idea,
      kind: 'choice',
      prompt: say(`How do you write ${N}/${d} as a whole number and a fraction?`, `Which mixed numeral is equal to ${N}/${d}?`),
      visual,
      answer: mixed(w, r, d),
      slips: [
        { v: mixed(r, w, d), tag: 'whole-and-left-swapped', text: `You found ${w} and ${r}, and those are the right numbers. They need to swap places. The ${w} counts the wholes. The ${r} counts the ${parts(d)} left over. It is ${mixed(w, r, d)}.` },
        { v: mixed(w + 1, r, d), tag: 'counted-started-whole', text: `Only full wholes count. ${N} ${parts(d)} fill ${wholes}. The next one is only started, and that is the ${r}/${d}. It is ${mixed(w, r, d)}.` },
        { v: mixed(w, r, N), tag: 'kept-old-top', text: `The ${w} and the ${r} are right. The size of the parts has not changed, so the bottom stays ${d}. It is ${mixed(w, r, d)}.` },
      ],
      hint: { text: `How many ${parts(d)} make one whole? How many full wholes can you make?`, visual },
      explain: { text: why, visual },
    };
  }
  if (idea === 'to-improper') {
    const why = `Each whole is ${d} ${parts(d)}. ${w} × ${d} = ${w * d}. Then add the ${r} more: ${w * d} + ${r} = ${N}. So it is ${N}/${d}.`;
    return {
      idea,
      kind: 'choice',
      prompt: say(`How many ${parts(d)} are in ${mixed(w, r, d)}? Pick the fraction.`, `Which fraction is equal to ${mixed(w, r, d)}?`),
      visual,
      answer: frac(N, d),
      slips: [
        { v: frac(w + r, d), tag: 'added-whole-to-top', text: `${w + r} is ${w} + ${r}. But the ${w} means ${wholes}, not ${count(w, d)}. ${why}` },
        { v: frac(Number(`${w}${r}`), d), tag: 'joined-digits', text: `${w}${r} puts the ${w} and the ${r} side by side. The ${w} means ${wholes}. ${why}` },
        { v: frac(w * d, d), tag: 'left-out-extra', text: `${w * d}/${d} is just the ${w === 1 ? 'whole' : 'wholes'}. There ${r === 1 ? 'is' : 'are'} ${count(r, d)} more. ${why}` },
        { v: frac(w * r, d), tag: 'multiplied-top', text: `${w * r} is ${w} × ${r}. We need to know how many ${parts(d)} are in the ${w === 1 ? 'whole' : 'wholes'} first. ${why}` },
      ],
      hint: { text: `How many ${parts(d)} are in one whole? Count those first. Then add the extra ones.`, visual: bars([d, d]) },
      explain: { text: why, visual },
    };
  }
  const line = { type: 'numberline', from: 0, to: w + 1, parts: d, points: [{ n: N, d, label: '?' }], jumps: [] };
  const why = `The arrow is past ${w}. There are ${d} equal spaces between whole numbers, so each space is 1/${d}. The arrow is ${plural(r, 'space')} past ${w}. That is ${mixed(w, r, d)}.`;
  const slips = [
    { v: frac(r, d), tag: 'whole-left-out', text: `${r}/${d} is how far it is past ${w}. Remember to say the ${w} as well. ${why}` },
    { v: mixed(w + 1, r, d), tag: 'next-whole', text: `The arrow has not reached ${w + 1} yet. The whole number is the last one it went past. ${why}` },
  ];
  if (r + 1 < d) slips.push({ v: mixed(w, r + 1, d), tag: 'counted-marks', text: `It looks like you counted the mark at ${w} as 1. Count the spaces, not the marks. ${why}` });
  if (r < d - 1) slips.push({ v: mixed(w, r, d - 1), tag: 'counted-marks-between', text: `There are ${plural(d - 1, 'small mark')} between the whole numbers, but they make ${d} spaces. Count the spaces. ${why}` });
  return {
    idea,
    kind: 'choice',
    prompt: say('What number is the arrow pointing to?', 'Which number is shown by the arrow on the number line?'),
    visual: line,
    answer: mixed(w, r, d),
    slips: slips.map((s) => ({ ...s, visual: line })),
    hint: { text: 'Which whole number did the arrow go past last? Now count the spaces between two whole numbers.', visual: line },
    explain: { text: why, visual: line },
  };
}

const COMPARE = (a, b) => ({
  plain: `Which is bigger, ${a} or ${b}?`,
  test: `Which of these numbers is greater, ${a} or ${b}?`,
});

function pickBigger({ rng, say }, idea, A, B, visual, answer, slips, hint, why) {
  const [x, y] = rng.shuffle([A, B]);
  const words = COMPARE(x, y);
  return {
    idea,
    kind: 'choice',
    prompt: say(words.plain, words.test),
    visual: null,
    answer,
    slips: slips.map((s) => ({ ...s, visual })),
    hint,
    explain: { text: why, visual },
  };
}

function level5(ctx) {
  const { rng, say } = ctx;
  const idea = rng.pick(['compare-same', 'compare-related', 'compare-related', 'compare-equal', 'compare-mixed', 'order']);
  if (idea === 'compare-same') {
    const d = rng.pick([4, 5, 6, 8, 10, 12]);
    const lo = rng.int(1, d - 2);
    const hi = rng.int(lo + 1, d - 1);
    const visual = bars([lo, d], [hi, d]);
    const why = `Both are cut into ${parts(d)}, so the parts are the same size. ${hi} parts is more than ${plural(lo, 'part')}. ${hi}/${d} is bigger.`;
    return pickBigger(ctx, idea, frac(lo, d), frac(hi, d), visual, frac(hi, d), [
      { v: frac(lo, d), tag: 'smaller-looks-bigger', text: `A smaller bottom number means bigger pieces. But here the bottoms match, so look at the top. ${why}` },
      { v: SAME, tag: 'same-bottom', text: `The bottoms match, so the parts are the same size. But the top numbers are different. ${why}` },
    ], { text: 'Are the parts the same size? If they are, who has more parts?', visual }, why);
  }
  if (idea === 'compare-mixed') {
    const d = rng.pick([3, 4, 5, 6, 8]);
    const w = rng.int(1, 4);
    const small = rng.int(1, d - 2);
    const big = rng.int(small + 1, d - 1);
    const A = mixed(w + 1, small, d);
    const B = mixed(w, big, d);
    const visual = bars([(w + 1) * d + small, d], [w * d + big, d]);
    const why = `Look at the whole numbers first. ${w + 1} wholes is more than ${plural(w, 'whole')}. The extra ${big}/${d} is less than 1 whole, so it cannot catch up. ${A} is bigger.`;
    return pickBigger(ctx, idea, A, B, visual, A, [
      { v: B, tag: 'fraction-part-first', text: `${big}/${d} is bigger than ${small}/${d}. But the whole numbers matter most. ${why}` },
      { v: SAME, tag: 'same-bottom', text: `Both use ${parts(d)}, so the parts are the same size. But there are not the same number of them. ${why}` },
    ], { text: 'Look at the whole numbers first. Then look at the fraction parts.', visual: null }, why);
  }
  if (idea === 'order') {
    const family = rng.pick([[2, 4, 8], [3, 6, 12], [2, 5, 10], [2, 6, 12]]);
    const base = family[2];
    const set = family.map((d) => {
      const n = rng.int(1, d - 1);
      return { n, d, size: n * (base / d), text: frac(n, d) };
    });
    const list = (sorted) => sorted.map((f) => f.text).join(', ');
    const by = (fn) => list(set.slice().sort((a, b) => fn(a, b)));
    const right = set.slice().sort((a, b) => a.size - b.size);
    const tie = new Set(set.map((f) => f.size)).size < 3;
    const visual = bars(...right.map((f) => [f.n, f.d]));
    const renamed = right.map((f) => (f.d === base ? f.text : `${f.text} = ${f.size}/${base}`)).join(', ');
    const mixedUp = list(rng.shuffle(set));
    const why = `Turn them all into ${parts(base)}. ${renamed}. Now the parts match, so put the tops in order: ${right.map((f) => f.size).join(', ')}.`;
    return {
      idea,
      kind: 'choice',
      prompt: say(`Put ${mixedUp} in order, smallest first.`, `Which list shows ${mixedUp} in order from smallest to largest?`),
      visual: null,
      answer: list(right),
      // Two equal fractions would allow two right orders, so ask for a redraw.
      slips: tie ? [] : [
        { v: by((a, b) => a.d - b.d), tag: 'bigger-bottom', text: `That puts the bottom numbers in order. The bottom tells how small the parts are, so it cannot be used by itself. ${why}` },
        { v: by((a, b) => b.d - a.d), tag: 'bottom-only', text: `Bigger bottom numbers do mean smaller parts. But you also need to see how many parts there are. ${why}` },
        { v: by((a, b) => a.n - b.n || a.d - b.d), tag: 'only-top', text: `That puts the top numbers in order. But the parts are different sizes, so the tops cannot be compared yet. ${why}` },
        { v: list(right.slice().reverse()), tag: 'reversed', text: `You have them in order, from biggest to smallest. The question asks for smallest first, so turn the list around. ${why}` },
      ].map((s) => ({ ...s, visual })),
      hint: { text: `Turn them all into ${parts(base)}. Then the parts will be the same size.`, visual: null },
      explain: { text: why, visual },
    };
  }
  const d = rng.pick([2, 3, 4, 5]);
  const k = rng.pick([2, 3, 4].filter((x) => d * x <= 12));
  const D = d * k;
  const n = rng.int(1, d - 1);
  const same = n * k;
  const change = `${n}/${d} is the same as ${same}/${D}.`;
  const A = frac(n, d);
  const hint = { text: `Change ${A} into ${parts(D)}. Then the parts will be the same size.`, visual: null };
  if (idea === 'compare-equal') {
    const B = frac(same, D);
    const visual = bars([n, d], [same, D]);
    const why = `${n} × ${k} = ${same} and ${d} × ${k} = ${D}. ${change} They cover the same amount.`;
    return pickBigger(ctx, idea, A, B, visual, SAME, [
      { v: A, tag: 'bigger-pieces', text: `${cap(parts(d))} are bigger pieces than ${parts(D)}. But there are more of the small pieces, and it evens out. ${why}` },
      { v: B, tag: 'bigger-numbers', text: `${B} has bigger numbers, but the pieces are smaller. ${why}` },
    ], hint, why);
  }
  const m = rng.pick(Array.from({ length: D - 1 }, (_, i) => i + 1).filter((x) => x !== same));
  const B = frac(m, D);
  const [big, small] = same > m ? [A, B] : [B, A];
  const visual = bars([n, d], [m, D]);
  const why = `${change} Now the parts match. ${Math.max(same, m)} is more than ${Math.min(same, m)}, so ${big} is bigger.`;
  let slip;
  if (small === A) slip = { tag: 'bigger-pieces', text: `${count(1, d)} is a bigger piece than ${count(1, D)}. But you also need to see how many pieces there are. ${why}` };
  else if (m > n) slip = { tag: 'bigger-numbers', text: `${B} has bigger numbers, but its pieces are smaller. ${why}` };
  else slip = { tag: 'bigger-bottom', text: `${D} is a bigger number than ${d}. But a bigger bottom number means smaller pieces. ${why}` };
  return pickBigger(ctx, idea, A, B, visual, big, [
    { ...slip, v: small },
    { v: SAME, tag: 'not-renamed', text: `To check if they match, use parts of the same size. ${why} They are ${count(Math.abs(same - m), D)} apart.` },
  ], hint, why);
}

const SUM = (a, op, b) => [`What is ${a} ${op} ${b}?`, `${a} ${op} ${b} = ?`];

function level6({ rng, say }) {
  const d = rng.pick([4, 5, 6, 8, 10, 12]);
  const whole = rng.int(2, d - 1);
  const b = rng.int(1, whole - 1);
  const c = whole - b;
  if (rng.chance(0.5)) {
    const why = `The parts are all ${parts(d)}, so just count them. ${b} + ${c} = ${whole}. That is ${whole}/${d}.`;
    return {
      idea: 'add',
      kind: 'choice',
      prompt: say(...SUM(frac(b, d), '+', frac(c, d))),
      visual: bars([b, d], [c, d]),
      answer: frac(whole, d),
      slips: [
        { v: frac(whole, 2 * d), tag: 'added-bottoms', text: `The tops add up well. But the bottom tells the size of the parts. Adding does not change their size, so it stays ${d}. ${why}` },
        { v: frac(b * c, d), tag: 'multiplied-tops', text: `${b * c} is ${b} × ${c}. The + sign means put them together. ${why}` },
        ...(b === c ? [] : [{ v: frac(Math.abs(b - c), d), tag: 'other-operation', text: `That is the gap between them, which is taking away. The + sign means put them together. ${why}` }]),
        { v: frac(whole, d * d), tag: 'multiplied-bottoms', text: `The tops add up well. ${d} × ${d} = ${d * d}, but the bottoms do not get multiplied here. The parts are still ${parts(d)}. ${why}` },
      ].map((s) => ({ ...s, visual: bars([whole, d]) })),
      hint: { text: 'The parts are the same size. How many parts are there altogether?', visual: bars([b, d], [c, d]) },
      explain: { text: why, visual: bars([whole, d]) },
    };
  }
  const why = `The parts are all ${parts(d)}. Start with ${whole} and take away ${b}. ${whole} − ${b} = ${c}. That is ${c}/${d}.`;
  return {
    idea: 'subtract',
    kind: 'choice',
    prompt: say(...SUM(frac(whole, d), '−', frac(b, d))),
    visual: bars([whole, d]),
    answer: frac(c, d),
    slips: [
      { v: String(c), tag: 'subtracted-bottoms', text: `${c} would be ${plural(c, 'whole')}, and you started with less than 1 whole. The bottom number does not get taken away. It tells the size of the parts. ${why}` },
      { v: frac(whole + b, d), tag: 'other-operation', text: `${whole + b} is ${whole} + ${b}. The − sign means take away. ${why}` },
      { v: frac(c, 2 * d), tag: 'added-bottoms', text: `The tops are just right. But the bottom tells the size of the parts. That does not change, so it stays ${d}. ${why}` },
    ].map((s) => ({ ...s, visual: bars([whole, d], [c, d]) })),
    hint: { text: 'The parts are the same size. How many parts are left after you take some away?', visual: bars([whole, d]) },
    explain: { text: why, visual: bars([whole, d], [c, d]) },
  };
}

function level7({ rng, say }) {
  const d = rng.pick([2, 3, 4, 5]);
  const k = rng.pick([2, 3, 4].filter((x) => d * x <= 12));
  const D = d * k;
  const n = rng.int(1, d - 1);
  const same = n * k;
  const change = `Change ${n}/${d} into ${parts(D)}. ${n} × ${k} = ${same} and ${d} × ${k} = ${D}, so it is ${same}/${D}.`;
  const hint = { text: `The parts need to be the same size first. Can you change ${n}/${d} into ${parts(D)}?`, visual: bars([n, d]) };
  if (rng.chance(0.5)) {
    const m = rng.int(1, Math.max(1, D - same - 1));
    if (m + same >= D) return { idea: 'add', kind: 'choice', answer: '', slips: [], hint, explain: { text: '', visual: null } };
    const sum = same + m;
    const [x, y] = rng.shuffle([frac(n, d), frac(m, D)]);
    const why = `${change} Now add: ${same} + ${m} = ${sum}. The answer is ${sum}/${D}.`;
    const visual = bars([same, D], [m, D], [sum, D]);
    return {
      idea: 'add',
      kind: 'choice',
      prompt: say(...SUM(x, '+', y)),
      visual: bars([n, d], [m, D]),
      answer: frac(sum, D),
      slips: [
        { v: frac(n + m, d + D), tag: 'added-bottoms', text: `That adds the tops, then adds the bottoms. The bottom tells the size of the parts, so it does not get added. ${why}` },
        { v: frac(n + m, D), tag: 'top-not-changed', text: `${cap(parts(D))} is a good choice for the bottom. But when ${d} becomes ${D}, the top has to change too. ${why}` },
        { v: frac(n + m, d), tag: 'mixed-part-sizes', text: `${count(n, d)} and ${count(m, D)} are different sizes, so they cannot be counted together yet. ${why}` },
      ].map((s) => ({ ...s, visual })),
      hint,
      explain: { text: why, visual },
    };
  }
  const m = rng.pick(Array.from({ length: D - 1 }, (_, i) => i + 1).filter((x) => x !== same));
  const big = Math.max(same, m);
  const small = Math.min(same, m);
  const left = big - small;
  const [x, y] = same > m ? [[n, d], [m, D]] : [[m, D], [n, d]];
  const why = `${change} Now take away: ${big} − ${small} = ${left}. The answer is ${left}/${D}.`;
  const visual = bars([big, D], [left, D]);
  const tops = x[0] - y[0];
  const slips = [];
  if (tops > 0) {
    slips.push({ v: frac(tops, D - d), tag: 'subtracted-bottoms', text: `That takes away the tops, then the bottoms. The bottom tells the size of the parts, so it does not get taken away. ${why}` });
    slips.push({ v: frac(tops, D), tag: 'top-not-changed', text: `${cap(parts(D))} is a good choice for the bottom. But when ${d} becomes ${D}, the top has to change too. ${why}` });
    slips.push({ v: frac(tops, d), tag: 'mixed-part-sizes', text: `${cap(parts(d))} and ${parts(D)} are different sizes, so you cannot take one from the other yet. ${why}` });
  } else if (tops < 0) {
    slips.push({ v: frac(-tops, D), tag: 'top-not-changed', text: `It looks like you used ${Math.max(x[0], y[0])} − ${Math.min(x[0], y[0])}. When ${d} becomes ${D}, the top has to change too. ${why}` });
    slips.push({ v: frac(-tops, D - d), tag: 'subtracted-bottoms', text: `That finds the gap between the tops and the gap between the bottoms. The bottom tells the size of the parts, so it does not get taken away. ${why}` });
  }
  slips.push({ v: frac(big + small, D), tag: 'other-operation', text: `${big + small} is ${big} + ${small}. You matched the parts well. The − sign means take away. ${why}` });
  return {
    idea: 'subtract',
    kind: 'choice',
    prompt: say(...SUM(frac(...x), '−', frac(...y))),
    visual: bars(x, y),
    answer: frac(left, D),
    slips: slips.map((s) => ({ ...s, visual })),
    hint,
    explain: { text: why, visual },
  };
}

export default [level1, level2, level3, level4, level5, level6, level7];
