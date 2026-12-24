import { BOX, num } from '../text.js';

const whole = (total, a, b) => ({ type: 'partwhole', whole: total, parts: [a, b] });
const ask = (say, equation) => say(`What number goes in the box? ${equation}`, `Which number makes this true? ${equation}`);

// Takes the smaller digit from the bigger one in every column.
function flipped(a, b) {
  let out = 0;
  for (let place = 1; place <= a; place *= 10) {
    out += Math.abs((Math.floor(a / place) % 10) - (Math.floor(b / place) % 10)) * place;
  }
  return out;
}

const flipSlip = (total, part, ans) => ({
  v: flipped(total, part),
  tag: 'smaller-from-larger',
  text: `You set it up well: ${num(total)} − ${num(part)}. In one column, it looks like the top digit was taken from the bottom one. Trade a ten or a hundred to make enough on top. ${num(total)} − ${num(part)} = ${num(ans)}.`,
});

const tenSlip = (total, part, ans) => ({
  v: ans + 10,
  tag: 'ten-out',
  text: `That is 10 too many. Check it: ${num(part)} + ${num(ans + 10)} = ${num(total + 10)}. If you traded a ten, remember there is one ten less. ${num(total)} − ${num(part)} = ${num(ans)}.`,
});

function addSubtract({ rng, say }, idea, lo, hi) {
  const total = rng.int(lo, hi);
  const a = rng.int(Math.floor(total * 0.15) + 2, Math.floor(total * 0.85) - 1);
  const b = total - a;
  if (idea === 'start') {
    const visual = whole(total, a, b);
    const why = `${num(a)} was taken away and ${num(b)} is left. Put them back together to find the start. ${num(b)} + ${num(a)} = ${num(total)}.`;
    return {
      idea,
      kind: 'number',
      prompt: ask(say, `${BOX} − ${num(a)} = ${num(b)}`),
      visual: whole(null, a, b),
      answer: total,
      slips: [
        { v: Math.abs(b - a), tag: 'followed-the-sign', text: `The − sign makes it look like you should take away. But the box is the number you start with, so it is the biggest one. ${why}` },
        { v: b, tag: 'copied-number', text: `${num(b)} is what is left at the end. The box is what you had at the start. ${why}` },
        ...(b > 10 ? [{ v: total - 10, tag: 'ten-out', text: `That is 10 too few. Check it: ${num(total - 10)} − ${num(a)} = ${num(b - 10)}, but we need ${num(b)}. ${num(b)} + ${num(a)} = ${num(total)}.` }] : []),
      ].filter((s) => s.v > 0).map((s) => ({ ...s, visual })),
      hint: { text: 'The box is what you had at the start. Is the start bigger or smaller than what is left?', visual: whole(null, a, b) },
      explain: { text: why, visual },
    };
  }
  const visual = whole(total, a, b);
  const adding = idea === 'add';
  const first = adding && rng.chance(0.5);
  const why = adding
    ? `${num(a)} and the box make ${num(total)} altogether. Take ${num(a)} away from ${num(total)} to find the box. ${num(total)} − ${num(a)} = ${num(b)}.`
    : `${num(total)} is the whole. ${num(a)} is the part that is left. The box is the other part. ${num(total)} − ${num(a)} = ${num(b)}.`;
  const equation = adding
    ? (first ? `${BOX} + ${num(a)} = ${num(total)}` : `${num(a)} + ${BOX} = ${num(total)}`)
    : `${num(total)} − ${BOX} = ${num(a)}`;
  return {
    idea,
    kind: 'number',
    prompt: ask(say, equation),
    visual: whole(total, a, null),
    answer: b,
    slips: [
      { v: total + a, tag: adding ? 'followed-the-sign' : 'added-instead', text: `${num(total + a)} is ${num(total)} + ${num(a)}. But ${num(total)} is already the whole amount, so the box must be smaller than that. ${why}` },
      { v: total, tag: 'copied-number', text: `${num(total)} is the whole amount. The box is only one part of it. ${why}` },
      flipSlip(total, a, b),
      tenSlip(total, a, b),
    ].map((s) => ({ ...s, visual })),
    hint: { text: adding ? 'The two parts make the whole. You know the whole and one part. How can you find the other part?' : 'Start with the whole. Some is taken away and some is left. How can you find the part that was taken?', visual: whole(total, a, null) },
    explain: { text: why, visual },
  };
}

const level1 = (ctx) => addSubtract(ctx, ctx.rng.pick(['add', 'take-away', 'start']), 11, 99);

function level2(ctx) {
  const { rng, say } = ctx;
  const idea = rng.pick(['add', 'take-away', 'start', 'balance']);
  if (idea !== 'balance') return addSubtract(ctx, idea, 150, 900);
  const ans = rng.int(6, 60);
  const a = rng.int(12, 80);
  const total = a + ans;
  const c = rng.int(5, total - 6);
  const b = total - c;
  const visual = { type: 'balance', left: `${a} + ${BOX}`, right: `${b} + ${c}` };
  const why = `Work out the full side first. ${b} + ${c} = ${total}. The other side must make ${total} too. ${total} − ${a} = ${ans}.`;
  const slips = [
    { v: total, tag: 'gave-other-side', text: `${total} is what ${b} + ${c} makes. That is a good first step. The box needs ${a} added to it to make ${total}. ${total} − ${a} = ${ans}.` },
    { v: a + total, tag: 'added-everything', text: `That adds all three numbers. The = sign means both sides are worth the same. ${why}` },
  ];
  // The box must not match a number already on show, or the picture tells.
  const clear = a !== b && ![a, b, c].includes(ans);
  if (b > a) slips.push({ v: b - a, tag: 'stopped-at-first-number', text: `${a} + ${b - a} makes ${b}. But the other side is ${b} + ${c}, not just ${b}. ${why}` });
  return {
    idea,
    kind: 'number',
    prompt: ask(say, `${a} + ${BOX} = ${b} + ${c}`),
    visual,
    answer: ans,
    slips: (clear ? slips : []).map((s) => ({ ...s, visual })),
    hint: { text: 'Both sides must be worth the same. One side has no box. Work that side out first.', visual },
    explain: { text: why, visual },
  };
}

function level3({ rng, say }) {
  const a = rng.int(2, 10);
  const b = rng.int(2, 12);
  const p = a * b;
  const idea = rng.pick(['times', 'divide-by', 'divide-start']);
  const grid = { type: 'array', rows: a, cols: b, split: 0 };
  if (idea === 'divide-start') {
    const why = `The box was shared into ${a} equal groups with ${b} in each. ${a} × ${b} = ${p}, so the box is ${p}.`;
    const slips = [
      { v: a + b, tag: 'added-instead', text: `${a + b} is ${a} + ${b}. Dividing is about equal groups, so use times to undo it. ${why}` },
      { v: p - a, tag: 'one-group-out', text: `Check it: ${p - a} ÷ ${a} = ${b - 1}. You need one more group of ${a}. ${why}` },
      { v: p + a, tag: 'one-group-out', text: `Check it: ${p + a} ÷ ${a} = ${b + 1}. That is one group of ${a} too many. ${why}` },
    ];
    if (b % a === 0) slips.push({ v: b / a, tag: 'followed-the-sign', text: `The ÷ sign makes it look like you should divide. But the box is the number before it was shared, so it is bigger. ${why}` });
    return {
      idea,
      kind: 'number',
      prompt: ask(say, `${BOX} ÷ ${a} = ${b}`),
      visual: null,
      answer: p,
      slips: slips.map((s) => ({ ...s, visual: grid })),
      hint: { text: 'The box is the number before it was shared. What undoes dividing?', visual: null },
      explain: { text: why, visual: grid },
    };
  }
  const times = idea === 'times';
  const first = times && rng.chance(0.5);
  const why = times
    ? `Dividing undoes times. ${p} ÷ ${a} = ${b}. Check it: ${a} × ${b} = ${p}.`
    : `Think of the fact family. ${a} × ${b} = ${p}, so ${p} ÷ ${b} = ${a}. The box is ${b}.`;
  const equation = times ? (first ? `${BOX} × ${a} = ${p}` : `${a} × ${BOX} = ${p}`) : `${p} ÷ ${BOX} = ${a}`;
  return {
    idea,
    kind: 'number',
    prompt: ask(say, equation),
    visual: null,
    answer: b,
    slips: [
      { v: p - a, tag: 'subtracted', text: `${p - a} is ${p} − ${a}. That undoes adding. Here the sign is ${times ? '×' : '÷'}, so think of equal groups. ${why}` },
      { v: b - 1, tag: 'one-group-out', text: `Check it: ${a} × ${b - 1} = ${a * (b - 1)}. You need ${a} more to make ${p}, so go up by one. ${why}` },
      { v: b + 1, tag: 'one-group-out', text: `Check it: ${a} × ${b + 1} = ${a * (b + 1)}. That is ${a} too many, so go down by one. ${why}` },
      ...(times ? [{ v: a * p, tag: 'followed-the-sign', text: `The × sign makes it look like you should multiply. But ${p} is already the answer to the times. ${why}` }] : []),
    ].map((s) => ({ ...s, visual: grid })),
    hint: { text: times ? 'You know the total and one of the numbers. What undoes times?' : 'Think of a times fact that uses both numbers. What is the missing one?', visual: null },
    explain: { text: why, visual: grid },
  };
}

function level4({ rng, say }) {
  const a = rng.int(2, 9);
  const x = rng.int(2, 12);
  const b = rng.int(2, 15);
  const idea = rng.pick(['times-then-add', 'times-then-subtract', 'brackets']);
  const steps = (...lines) => ({ type: 'steps', lines });
  if (idea === 'brackets') {
    const c = a * (x + b);
    const visual = steps(`${c} ÷ ${a} = ${x + b}`, `${x + b} − ${b} = ${x}`);
    const why = `Brackets come first, so undo them last. ${c} ÷ ${a} = ${x + b}, so the brackets are worth ${x + b}. Then ${x + b} − ${b} = ${x}.`;
    const slips = [
      { v: x + b, tag: 'stopped-early', text: `${x + b} is what the brackets are worth. That is a good first step. The box has ${b} added to it inside the brackets. ${x + b} − ${b} = ${x}.` },
      { v: x + b + b, tag: 'added-not-undone', text: `${c} ÷ ${a} = ${x + b} is right. Then ${b} needs to be undone. It was added, so take it away. ${x + b} − ${b} = ${x}.` },
      { v: c - a - b, tag: 'subtracted', text: `It looks like ${a} and ${b} were both taken away. The ${a} is multiplying, so undo it by dividing. ${why}` },
    ];
    if ((c - b) % a === 0) slips.push({ v: (c - b) / a, tag: 'order-swapped', text: `It looks like you took away ${b} first. The ${b} is inside the brackets, so it was multiplied too. Divide first. ${why}` });
    return {
      idea,
      kind: 'number',
      prompt: ask(say, `${a} × (${BOX} + ${b}) = ${c}`),
      visual: null,
      answer: x,
      slips: slips.filter((s) => s.v > 0).map((s) => ({ ...s, visual })),
      hint: { text: 'Think of the brackets as one mystery number. What must the brackets be worth?', visual: null },
      explain: { text: why, visual },
    };
  }
  const plus = idea === 'times-then-add';
  const p = a * x;
  const c = plus ? p + b : p - b;
  const [sign, undo] = plus ? ['+', '−'] : ['−', '+'];
  const visual = steps(`${c} ${undo} ${b} = ${p}`, `${p} ÷ ${a} = ${x}`);
  const why = `Undo the last step first. ${c} ${undo} ${b} = ${p}. Then ${p} ÷ ${a} = ${x}.`;
  const slips = [
    { v: p, tag: 'stopped-early', text: `${p} is a good first step. But ${p} is worth ${a} boxes, not one. ${p} ÷ ${a} = ${x}.` },
    { v: p - a, tag: 'subtracted', text: `You found ${p}. Then it looks like you took away ${a}. The ${a} is multiplying, so undo it by dividing. ${p} ÷ ${a} = ${x}.` },
  ];
  const other = plus ? c + b : c - b;
  if (other > 0 && other % a === 0) slips.push({ v: other / a, tag: 'did-not-undo', text: `The sum says ${sign} ${b}. To undo it, do the opposite: ${undo} ${b}. ${why}` });
  if (c > 0 && c % a === 0) {
    slips.push({ v: c / a, tag: 'left-out-step', text: `${c} ÷ ${a} = ${c / a}. That leaves out the ${b}. Deal with the ${b} first. ${why}` });
    const late = plus ? c / a - b : c / a + b;
    slips.push({ v: late, tag: 'order-swapped', text: `It looks like you divided first, then used the ${b}. The ${b} came last, so undo it first. ${why}` });
  }
  return {
    idea,
    kind: 'number',
    prompt: ask(say, `${a} × ${BOX} ${sign} ${b} = ${c}`),
    visual: null,
    answer: x,
    slips: (c > 0 ? slips : []).filter((s) => s.v > 0).map((s) => ({ ...s, visual })),
    hint: { text: 'Two things happened to the box. Which one happened last? Undo that one first.', visual: null },
    explain: { text: why, visual },
  };
}

export default [level1, level2, level3, level4];
