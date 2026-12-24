import { num, money, plural } from '../text.js';

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];
const digits = (n) => String(n).split('').reverse().map(Number);
const chart = (...list) => ({
  type: 'placevalue',
  columns: ['ten thousands', 'thousands', 'hundreds', 'tens', 'ones'],
  rows: list.map((n) => String(n).padStart(5, ' ').split('')),
});

function level1({ rng, say }) {
  const idea = rng.pick(['digit-value', 'build', 'largest']);
  if (idea === 'digit-value') {
    const [a, b, c, d, e] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const n = a * 10000 + b * 1000 + c * 100 + d * 10 + e;
    const place = rng.int(1, 4);
    const digit = digits(n)[place];
    const ans = digit * 10 ** place;
    const why = `In ${num(n)}, the ${digit} is in the ${PLACES[place]} place. ${digit} ${PLACES[place].replace(/s$/, digit === 1 ? '' : 's')} is ${num(ans)}.`;
    const slips = [
      { v: digit, tag: 'face-value', text: `${digit} is the digit you can see. Its place tells how much it is worth. ${why}` },
      { v: ans / 10, tag: 'place-out', text: `That is one place too small. Start at the ones on the right and count the places. ${why}` },
      { v: n % 10 ** (place + 1), tag: 'read-the-rest', text: `You read the ${digit} and all the digits after it. We only want what the ${digit} is worth. ${why}` },
    ];
    if (place < 4) slips.push({ v: ans * 10, tag: 'place-out', text: `That is one place too big. Start at the ones on the right and count the places. ${why}` });
    return {
      idea,
      kind: 'number',
      prompt: say(`What is the ${digit} worth in ${num(n)}?`, `What is the value of the digit ${digit} in ${num(n)}?`),
      visual: null,
      answer: ans,
      slips: slips.map((s) => ({ ...s, visual: chart(n) })),
      hint: { text: 'Start at the right. Say the places as you go: ones, tens, hundreds. Which place is this digit in?', visual: null },
      explain: { text: why, visual: chart(n) },
    };
  }
  if (idea === 'build') {
    const d = Array.from({ length: 5 }, () => rng.int(1, 9));
    const gap = rng.int(1, 3);
    d[gap] = 0;
    const n = Number(d.join(''));
    const bits = d.map((x, i) => x * 10 ** (4 - i)).filter(Boolean);
    const empty = PLACES[4 - gap];
    const why = `Put each part in its place. There are no ${empty}, so put a 0 there to hold the place. That makes ${num(n)}.`;
    const packed = Number(d.filter(Boolean).join(''));
    const late = d.filter(Boolean);
    late.splice(gap === 1 ? 2 : gap - 1, 0, 0);
    return {
      idea,
      kind: 'number',
      prompt: say(`What number do these parts make? ${bits.map(num).join(' + ')}`, `Which number is equal to ${bits.map(num).join(' + ')}?`),
      visual: null,
      answer: n,
      slips: [
        { v: packed, tag: 'zero-left-out', text: `The digits are right, but one place is missing. Without a 0, the bigger digits slide into smaller places. ${why}` },
        { v: packed * 10, tag: 'zero-at-end', text: `You used a 0, and that is a good idea. It needs to go in the empty place, not at the end. ${why}` },
        { v: Number(late.join('')), tag: 'zero-out-of-place', text: `You used a 0 to hold a place. Check which place is empty. ${why}` },
      ].map((s) => ({ ...s, visual: chart(n) })),
      hint: { text: 'Draw five places, from ten thousands to ones. Put each part in. Is any place empty?', visual: chart('') },
      explain: { text: why, visual: chart(n) },
    };
  }
  const t = rng.int(1, 8);
  const th = rng.int(1, 8);
  const h = rng.int(1, 8);
  const top = t * 10000 + th * 1000 + h * 100 + rng.int(10, 49);
  const why = `Look at the biggest place first. Compare ten thousands, then thousands, then hundreds. ${num(top)} is the largest.`;
  const close = t * 10000 + th * 1000 + rng.int(0, h - 1) * 100 + rng.int(70, 99);
  const lower = t * 10000 + rng.int(0, th - 1) * 1000 + 900 + rng.int(10, 99);
  const short = 9000 + rng.int(500, 999);
  return {
    idea,
    kind: 'choice',
    prompt: say('Which number is the largest?', 'Which of these numbers has the greatest value?'),
    visual: null,
    answer: num(top),
    slips: [
      { v: num(short), tag: 'first-digit-only', text: `${num(short)} starts with a 9, but that is 9 thousands. It has only 4 digits. ${num(top)} has 5 digits, so it has ten thousands too. ${why}`, visual: chart(top, short) },
      { v: num(close), tag: 'end-digits', text: `${num(close)} has bigger digits at the end. But the hundreds matter more than the tens and ones. ${why}`, visual: chart(top, close) },
      { v: num(lower), tag: 'end-digits', text: `${num(lower)} has 9 hundreds. But the thousands matter more than the hundreds. ${why}`, visual: chart(top, lower) },
    ],
    hint: { text: 'Count how many digits each number has. Then compare from the left, one place at a time.', visual: null },
    explain: { text: why, visual: chart(top) },
  };
}

const STORIES = {
  neutral: ['stickers', 'books', 'shells'],
  space: ['moon rocks', 'stars', 'robot parts'],
  cafe: ['muffins', 'cups', 'biscuits'],
};

function level2({ rng, say, theme }) {
  const thing = rng.pick(STORIES[theme]);
  const story = rng.chance(0.4);
  if (rng.chance(0.5)) {
    const a = rng.int(125, 690);
    const b = rng.int(28, 990 - a);
    const [x, y] = [digits(a), digits(b)];
    const sums = x.map((v, i) => v + (y[i] || 0));
    const at = sums.findIndex((s) => s > 9);
    const ans = a + b;
    const line = at < 0 ? '' : `In the ${PLACES[at]}, ${x[at]} + ${y[at] || 0} = ${sums[at]}.`;
    const split = at < 0 ? '' : `That is 1 ${PLACES[at + 1].slice(0, -1)} and ${sums[at] - 10} ${sums[at] - 10 === 1 ? PLACES[at].slice(0, -1) : PLACES[at]}`;
    const carry = `${line} ${split}`;
    const noCarry = sums.reduce((t, s, i) => t + (s % 10) * 10 ** i, 0);
    const wide = Number(sums.slice().reverse().join(''));
    const why = `${carry}, so carry the 1 to the next place. ${a} + ${b} = ${ans}.`;
    return {
      idea: story ? 'add-story' : 'add',
      kind: 'number',
      prompt: story
        ? say(`There are ${a} ${thing}. Then ${b} more ${thing} arrive. How many are there now?`, `There were ${a} ${thing}, and ${b} more were added. What is the total?`)
        : say(`What is ${a} + ${b}?`, `${a} + ${b} = ?`),
      visual: null,
      answer: ans,
      // No carry means no real mistake to teach, so ask for a redraw.
      slips: at < 0 ? [] : [
        { v: noCarry, tag: 'carry-left-out', text: `Your columns are lined up well. ${carry}. That extra ${PLACES[at + 1].slice(0, -1)} needs to join the ${PLACES[at + 1]}. ${a} + ${b} = ${ans}.` },
        { v: wide, tag: 'wrote-both-digits', text: `${line} Only one digit fits in each place, so ${sums[at]} cannot all go there. ${split}, so carry the 1. ${a} + ${b} = ${ans}.` },
        { v: a - b, tag: 'other-operation', text: `${a - b} is ${a} − ${b}. We are putting the two amounts together, so add. ${a} + ${b} = ${ans}.` },
      ].filter((s) => s.v > 0),
      hint: { text: 'Line up the ones, tens and hundreds. If a place makes 10 or more, what can you do with the extra?', visual: { type: 'steps', lines: [`${a} + ${b}`] } },
      explain: { text: why, visual: { type: 'steps', lines: [`${a} + ${b} = ${ans}`] } },
    };
  }
  const a = rng.int(210, 990);
  const b = rng.int(38, a - 25);
  const [x, y] = [digits(a), digits(b)];
  const at = x.findIndex((v, i) => v < (y[i] || 0));
  const ans = a - b;
  const flip = x.reduce((t, v, i) => t + Math.abs(v - (y[i] || 0)) * 10 ** i, 0);
  const next = at < 0 ? '' : PLACES[at + 1].slice(0, -1);
  const line = at < 0 ? '' : `In the ${PLACES[at]}, you need ${x[at]} − ${y[at]}. ${x[at]} is not enough, so trade 1 ${next} for 10 ${PLACES[at]}. Now it is ${x[at] + 10} − ${y[at]} = ${x[at] + 10 - y[at]}.`;
  return {
    idea: story ? 'subtract-story' : 'subtract',
    kind: 'number',
    prompt: story
      ? say(`There are ${a} ${thing}. ${b} of them are packed away. How many are left?`, `From ${a} ${thing}, ${b} were taken away. What number of ${thing} is left?`)
      : say(`What is ${a} − ${b}?`, `${a} − ${b} = ?`),
    visual: null,
    answer: ans,
    slips: at < 0 ? [] : [
      { v: flip, tag: 'smaller-from-larger', text: `In the ${PLACES[at]}, it looks like you did ${y[at]} − ${x[at]}. We are taking away the ${y[at]}, so it cannot swap around. ${line} ${a} − ${b} = ${ans}.` },
      { v: ans + 10 ** (at + 1), tag: 'trade-left-out', text: `You traded 1 ${next}, and that was a good move. Then there is one ${next} less in the next place. ${a} − ${b} = ${ans}.` },
      { v: a + b, tag: 'other-operation', text: `${num(a + b)} is ${a} + ${b}. We are taking away, so the answer is smaller than ${a}. ${a} − ${b} = ${ans}.` },
    ],
    hint: { text: 'Line up the places. If there is not enough on top, trade one from the next place.', visual: { type: 'steps', lines: [`${a} − ${b}`] } },
    explain: { text: `${line} ${a} − ${b} = ${ans}.`, visual: { type: 'steps', lines: [`${a} − ${b} = ${ans}`] } },
  };
}

const SHOP = {
  neutral: [['notebook', 'notebooks'], ['ruler', 'rulers'], ['puzzle', 'puzzles'], ['ball', 'balls']],
  space: [['star map', 'star maps'], ['toy rocket', 'toy rockets'], ['moon torch', 'moon torches'], ['robot kit', 'robot kits']],
  cafe: [['muffin', 'muffins'], ['hot chocolate', 'hot chocolates'], ['fruit cup', 'fruit cups'], ['milkshake', 'milkshakes']],
};
const steps = (...lines) => ({ type: 'steps', lines });

function level3({ rng, say, theme }) {
  const [one, two] = rng.shuffle(SHOP[theme]);
  const idea = rng.pick(['total', 'change', 'several']);
  const price = () => rng.int(1, 9) * 100 + rng.int(1, 19) * 5;
  const a = price();
  if (idea === 'total') {
    const b = price();
    const [ac, bc] = [a % 100, b % 100];
    const [ad, bd] = [(a - ac) / 100, (b - bc) / 100];
    const c = ac + bc;
    const ans = money(a + b);
    const why = c >= 100
      ? `${ac}c + ${bc}c = ${c}c. That is $1 and ${c - 100}c. Then $${ad} + $${bd} + $1 = $${ad + bd + 1}. The total is ${ans}.`
      : `$${ad} + $${bd} = $${ad + bd}. ${ac}c + ${bc}c = ${c}c. The total is ${ans}.`;
    return {
      idea,
      kind: 'choice',
      prompt: say(`A ${one[0]} costs ${money(a)}. A ${two[0]} costs ${money(b)}. How much for both?`, `A ${one[0]} is ${money(a)} and a ${two[0]} is ${money(b)}. What is the total cost?`),
      visual: null,
      answer: ans,
      slips: c < 100 ? [] : [
        { v: `$${ad + bd}.${c}`, tag: 'cents-over-100', text: `${c} cents is more than a dollar, so it cannot all stay in the cents. Swap 100 cents for $1. ${why}` },
        { v: money((ad + bd) * 100 + c - 100), tag: 'dollar-not-carried', text: `The cents are right. But 100 of those cents made a new dollar, and it needs to be added too. ${why}` },
        { v: money(Math.abs(a - b)), tag: 'other-operation', text: `That is how much more one costs than the other. For both, add the prices together. ${why}` },
      ].filter((s) => s.v !== '$0.00'),
      hint: { text: 'Add the dollars. Add the cents. Do the cents make another whole dollar?', visual: steps(`${money(a)} + ${money(b)}`) },
      explain: { text: why, visual: steps(`${money(a)} + ${money(b)} = ${ans}`) },
    };
  }
  if (idea === 'change') {
    const paid = rng.pick([10, 20, 50].filter((x) => x * 100 > a + 100)) * 100;
    const ans = paid - a;
    const [d, c] = [Math.floor(a / 100), a % 100];
    const left = paid / 100 - d;
    const why = `Count up from ${money(a)}. ${100 - c}c more makes $${d + 1}. Then $${left - 1} more makes $${paid / 100}. The change is ${money(ans)}.`;
    return {
      idea,
      kind: 'choice',
      prompt: say(`You buy a ${one[0]} for ${money(a)}. You pay with a $${paid / 100} note. How much change do you get?`, `A ${one[0]} costs ${money(a)}. What is the change from $${paid / 100}?`),
      visual: null,
      answer: money(ans),
      slips: [
        { v: money(left * 100 + 100 - c), tag: 'dollar-not-traded', text: `The cents are right. But those cents came from breaking up one of the dollars. So there is one dollar less. ${why}` },
        { v: money(left * 100 + c), tag: 'cents-copied', text: `You took away the $${d}. The ${c}c needs to be taken away too, so the change is less than $${left}. ${why}` },
        { v: money(paid + a), tag: 'other-operation', text: `That is more money than you paid. Change is what comes back to you, so take the price away. ${why}` },
      ],
      hint: { text: 'Count up from the price. First get to the next whole dollar. Then keep going to the amount you paid.', visual: steps(`$${paid / 100}.00 − ${money(a)}`) },
      explain: { text: why, visual: steps(`${money(a)} + ${money(100 - c)} = ${money((d + 1) * 100)}`, `${money((d + 1) * 100)} + ${money((left - 1) * 100)} = ${money(paid)}`) },
    };
  }
  const n = rng.int(3, 6);
  const e = rng.int(1, 5) * 100 + rng.pick([20, 25, 30, 40, 50, 60, 75, 80]);
  const [d, c] = [Math.floor(e / 100), e % 100];
  const ans = money(n * e);
  const why = `${n} × $${d} = $${n * d}. ${n} × ${c}c = ${n * c}c, which is ${money(n * c)}. Together that is ${ans}.`;
  return {
    idea,
    kind: 'choice',
    prompt: say(`One ${one[0]} costs ${money(e)}. How much do ${n} ${one[1]} cost?`, `What is the total cost of ${n} ${one[1]} at ${money(e)} each?`),
    visual: null,
    answer: ans,
    slips: [
      { v: money(n * d * 100 + c), tag: 'only-dollars-multiplied', text: `You multiplied the dollars. Each ${one[0]} costs ${c}c as well, so multiply the cents too. ${why}` },
      { v: money(e + n * 100), tag: 'added', text: `That adds $${n} to the price of one. You are buying ${n}, so you need ${n} lots of ${money(e)}. ${why}` },
      { v: money((n - 1) * e), tag: 'one-group-short', text: `That is enough for ${n - 1}. Add one more ${money(e)}. ${why}` },
    ],
    hint: { text: 'Work out the dollars first. Then work out the cents. Put them together at the end.', visual: null },
    explain: { text: why, visual: steps(`${n} × ${money(e)} = ${ans}`) },
  };
}

const PACKS = {
  neutral: [['box', 'boxes', 'pencils'], ['shelf', 'shelves', 'books']],
  space: [['rocket', 'rockets', 'astronauts'], ['crate', 'crates', 'moon rocks']],
  cafe: [['tray', 'trays', 'biscuits'], ['bag', 'bags', 'berries']],
};

function level4({ rng, say, theme }) {
  const [one, many, thing] = rng.pick(PACKS[theme]);
  if (rng.chance(0.45)) {
    const [t, o] = [rng.int(1, 6), rng.int(2, 9)];
    const [u, v] = [rng.int(1, 4), rng.int(2, 9)];
    const [a, b] = [t * 10 + o, u * 10 + v];
    const ans = a * b;
    const [byTens, byOnes] = [a * u * 10, a * v];
    const visual = { type: 'area', across: [t * 10, o], down: [u * 10, v] };
    const why = `Split ${b} into ${u * 10} and ${v}. ${a} × ${u * 10} = ${num(byTens)}. ${a} × ${v} = ${byOnes}. ${num(byTens)} + ${byOnes} = ${num(ans)}.`;
    return {
      idea: 'two-digit',
      kind: 'number',
      prompt: say(`What is ${a} × ${b}?`, `${a} × ${b} = ?`),
      visual: null,
      answer: ans,
      slips: [
        { v: t * u * 100 + o * v, tag: 'missing-parts', text: `You did ${t * 10} × ${u * 10} and ${o} × ${v}. There are two more parts: ${t * 10} × ${v} and ${o} × ${u * 10}. Every part of ${a} needs to be multiplied by every part of ${b}. ${why}` },
        { v: a * v + a * u, tag: 'tens-as-ones', text: `The ${u} in ${b} means ${u} ${u === 1 ? 'ten' : 'tens'}, so it is ${u * 10}, not ${u}. ${why}` },
        { v: byOnes, tag: 'only-ones-multiplied', text: `${byOnes} is ${a} × ${v}. That is a good start. Now do ${a} × ${u * 10} and add it on. ${why}` },
      ].map((s) => ({ ...s, visual })),
      hint: { text: 'Split the second number into tens and ones. Multiply by each part. Then add.', visual },
      explain: { text: why, visual },
    };
  }
  const big = rng.chance(0.4);
  const a = big ? rng.int(112, 489) : rng.int(13, 98);
  const m = rng.int(3, 9);
  const d = digits(a);
  const split = d.map((x, i) => x * 10 ** i).reverse().filter(Boolean);
  const ans = a * m;
  const ones = d[0] * m;
  const carried = Math.floor(ones / 10);
  const visual = { type: 'area', across: split, down: [m] };
  const why = `Split ${a} into ${split.join(' + ')}. ${split.map((x) => `${x} × ${m} = ${num(x * m)}`).join('. ')}. Add them to get ${num(ans)}.`;
  const slips = [
    { v: a - d[0] + ones, tag: 'only-ones-multiplied', text: `You did ${d[0]} × ${m} = ${ones}. The rest of ${a} needs to be multiplied by ${m} too. ${why}` },
    { v: a + m, tag: 'added', text: `${a + m} is ${a} + ${m}. We need ${m} lots of ${a}, so multiply. ${why}` },
  ];
  if (carried) {
    slips.push({ v: ans - carried * 10, tag: 'carry-left-out', text: `${d[0]} × ${m} = ${ones}. That is ${plural(carried, 'ten')} and ${ones % 10} ${ones % 10 === 1 ? 'one' : 'ones'}. The ${carried === 1 ? 'ten needs' : 'tens need'} to be added on too. ${why}` });
    if (!big) slips.push({ v: Number(`${d[1] * m}${ones}`), tag: 'wrote-both-digits', text: `You found ${d[1]} × ${m} = ${d[1] * m} and ${d[0]} × ${m} = ${ones}. They cannot just sit side by side. The ${d[1]} means ${d[1] * 10}, so that part is ${d[1] * m * 10}. ${d[1] * m * 10} + ${ones} = ${num(ans)}.` });
  }
  const story = rng.chance(0.4);
  return {
    idea: story ? 'multiply-story' : 'one-digit',
    kind: 'number',
    prompt: story
      ? say(`One ${one} holds ${a} ${thing}. How many ${thing} do ${m} ${many} hold?`, `There are ${a} ${thing} in every ${one}. What is the total for ${m} ${many}?`)
      : say(`What is ${a} × ${m}?`, `${a} × ${m} = ?`),
    visual: null,
    answer: ans,
    slips: slips.map((s) => ({ ...s, visual })),
    hint: { text: `Split the bigger number into ${big ? 'hundreds, tens and ones' : 'tens and ones'}. Multiply each part. Then add.`, visual },
    explain: { text: why, visual },
  };
}

const factorsOf = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0);

function level5({ rng, say }) {
  const idea = rng.pick(['factor', 'multiple', 'count-factors']);
  if (idea === 'count-factors') {
    const n = rng.pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 36, 40]);
    const all = factorsOf(n);
    const pairs = all.filter((x) => x * x <= n).map((x) => [x, n / x]);
    const square = pairs.find(([x, y]) => x === y);
    const visual = steps(...pairs.map(([x, y]) => `${x} × ${y} = ${n}`));
    const why = `Find the pairs that multiply to make ${n}: ${pairs.map(([x, y]) => `${x} × ${y}`).join(', ')}.${square ? ` Count the ${square[0]} once only.` : ''} The factors are ${all.join(', ')}. That is ${all.length}.`;
    return {
      idea,
      kind: 'number',
      prompt: say(`How many factors does ${n} have?`, `What is the total number of factors of ${n}?`),
      visual: null,
      answer: all.length,
      slips: [
        { v: pairs.length, tag: 'counted-pairs', text: `You counted ${pairs.length} pairs. Each number in a pair is a factor, so count them all. ${why}` },
        { v: all.length - 2, tag: 'left-out-1-and-itself', text: `1 and ${n} are factors too, because 1 × ${n} = ${n}. They are easy to leave out. ${why}` },
        { v: all.length - 1, tag: 'left-out-one', text: `Nearly all there. Check for 1 and for ${n} itself. Both are factors. ${why}` },
        ...(square ? [{ v: all.length + 1, tag: 'counted-square-twice', text: `${square[0]} × ${square[0]} = ${n}, but ${square[0]} is only one factor. ${why}` }] : []),
      ].map((s) => ({ ...s, visual })),
      hint: { text: `Start with 1 × ${n}. Find each pair of numbers that multiply to make ${n}. Count every different number.`, visual: null },
      explain: { text: why, visual },
    };
  }
  if (idea === 'factor') {
    const n = rng.pick([12, 15, 16, 18, 20, 24, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 54, 56]);
    const f = rng.pick(factorsOf(n).filter((x) => x > 2 && x < n));
    const other = n / f;
    const last = n % 10;
    const not = (x) => x > 1 && n % x !== 0;
    const why = `A factor of ${n} divides into it with nothing left over. ${f} × ${other} = ${n}, so ${f} is a factor.`;
    const rest = (x) => `${n} ÷ ${x} leaves ${n % x} left over`;
    const near = [f + 1, f - 1].find((x) => not(x));
    const tail = [last, last + 10].find((x) => not(x) && x < n);
    const slips = [
      { v: String(n * 2), tag: 'factor-multiple-swapped', text: `${n * 2} is a multiple of ${n}, because 2 × ${n} = ${n * 2}. Multiples are ${n} or bigger. Factors of ${n} are ${n} or smaller. ${why}` },
    ];
    if (near) slips.push({ v: String(near), tag: 'near-fact', text: `${near} is close, but ${rest(near)}. ${why}` });
    if (tail) slips.push({ v: String(tail), tag: 'last-digit', text: `${n} and ${tail} both end in ${last}. That does not make ${tail} a factor. ${rest(tail)}. ${why}` });
    return {
      idea,
      kind: 'choice',
      prompt: say(`Which number is a factor of ${n}?`, `Which of these numbers divides into ${n} with no remainder?`),
      visual: null,
      answer: String(f),
      slips: slips.map((s) => ({ ...s, visual: { type: 'array', rows: f, cols: other, split: 0 } })),
      hint: { text: `Factors of ${n} divide into it with nothing left over. Try each number.`, visual: null },
      explain: { text: why, visual: { type: 'array', rows: f, cols: other, split: 0 } },
    };
  }
  const f = rng.int(3, 9);
  const k = rng.int(3, 11);
  const n = f * k;
  const why = `Multiples of ${f} are what you get when you count in ${f}s. ${f} × ${k} = ${n}, so ${n} is a multiple.`;
  const left = (x) => `${x} ÷ ${f} leaves ${x % f} left over`;
  const tail = [f + 10, f + 20, f + 30].filter((x) => x % f !== 0);
  const small = factorsOf(f).filter((x) => x > 1 && x < f);
  const slips = [
    { v: String(n + (rng.chance(0.5) ? 1 : -1)), tag: 'count-slip' },
    ...(tail.length ? [{ v: String(rng.pick(tail)), tag: 'last-digit' }] : []),
    ...(small.length ? [{ v: String(rng.pick(small)), tag: 'factor-multiple-swapped' }] : []),
  ].map((s) => ({
    ...s,
    visual: { type: 'array', rows: k, cols: f, split: 0 },
    text: {
      'count-slip': `${s.v} is only 1 away from a multiple. ${left(Number(s.v))}. ${why}`,
      'last-digit': `${s.v} ends in ${f}, but that does not make it a multiple of ${f}. ${left(Number(s.v))}. ${why}`,
      'factor-multiple-swapped': `${s.v} is a factor of ${f}, because it divides into ${f}. Multiples of ${f} are ${f} or bigger. ${why}`,
    }[s.tag],
  }));
  return {
    idea,
    kind: 'choice',
    prompt: say(`Which number is a multiple of ${f}?`, `Which of these numbers can be divided by ${f} with no remainder?`),
    visual: null,
    answer: String(n),
    slips,
    hint: { text: `Count in ${f}s. Which of these numbers do you land on?`, visual: null },
    explain: { text: why, visual: { type: 'array', rows: k, cols: f, split: 0 } },
  };
}

export default [level1, level2, level3, level4, level5];
