import { time, nextHour, mins, pad } from '../text.js';

const face = (h, m) => ({ type: 'clock', h, m });

// The time in everyday words.
function words(h, m) {
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${nextHour(h)}`;
  return m < 30 ? `${mins(m)} past ${h}` : `${mins(60 - m)} to ${nextHour(h)}`;
}

// Digital time, with the everyday words for quarters and halves.
const named = (h, m) => (m % 15 ? time(h, m) : `${time(h, m)}, or ${words(h, m)}`);

// Where the short hand sits.
function hourHand(h, m) {
  const H = nextHour(h);
  if (m === 0) return `The short hand points right at ${h}.`;
  if (m < 30) return `The short hand is past ${h}, but closer to ${h} than ${H}.`;
  if (m === 30) return `The short hand is halfway between ${h} and ${H}.`;
  return `The short hand is between ${h} and ${H}, and closer to ${H}.`;
}

// What you get when the long hand is read as the hour and the short as minutes.
const swapped = (h, m) => [Math.round(m / 5) % 12 || 12, (h % 12) * 5];

const readHint = (h, m) => ({
  text: 'Start with the short hand. Which number is it on, or did it just go past? That is the hour. Then use the long hand for the minutes.',
  visual: face(h, m),
});

const hourSlip = (h, m, v) => ({
  v,
  tag: 'next-hour',
  text: `The short hand is between ${h} and ${nextHour(h)}. It has not reached ${nextHour(h)} yet, so the hour is still ${h}. The time is ${named(h, m)}.`,
  visual: face(h, m),
});

const swapSlip = (h, m, v) => ({
  v,
  tag: 'hands-swapped',
  text: `It looks like the two hands got swapped. The short hand tells the hour. The long hand tells the minutes. Read that way, it is ${named(h, m)}.`,
  visual: face(h, m),
});

function minuteWalk(m) {
  const big = Math.floor(m / 5);
  const extra = m % 5;
  if (m === 0) return 'The long hand is on 12, so no minutes have gone past.';
  if (!big) return `Count the small marks after 12. There ${extra === 1 ? 'is 1' : `are ${extra}`}.`;
  const start = big === 1 ? 'The long hand has reached 1, which is 5 minutes.' : `Count in fives from 12 round to ${big}. That is ${big * 5} minutes.`;
  return extra ? `${start} Then count ${extra} more small ${extra === 1 ? 'mark' : 'marks'}. That makes ${m} minutes.` : start;
}

const readExplain = (h, m) => ({
  text: `The short hand ${m ? `has gone past ${h}` : `points right at ${h}`}, so the hour is ${h}. ${minuteWalk(m)} The time is ${named(h, m)}.`,
  visual: face(h, m),
});

function setClock({ say }, h, m, label, more = []) {
  const [sh, sm] = swapped(h, m);
  const slips = [
    ...more,
    {
      v: time(sh, sm),
      tag: 'hands-swapped',
      text: `It looks like the two hands got swapped. The short hand goes to the hour, ${h}. The long hand shows the minutes.`,
    },
  ];
  if (m >= 30) {
    slips.push({
      v: time(nextHour(h), m),
      tag: 'next-hour',
      text: `Your short hand has gone past ${nextHour(h)}. For ${label}, it is still on its way there. Keep it between ${h} and ${nextHour(h)}.`,
    });
  }
  if (m === 0) {
    slips.push({
      v: time(h, 30),
      tag: 'oclock-half',
      text: `With the long hand on 6, it is half past. For o'clock, the long hand points straight up to 12.`,
    });
  } else {
    slips.push({
      v: time(h, 0),
      tag: 'minutes-left-out',
      text: `You have the hour, ${h}. Now move the long hand too. ${minuteWalk(m)}`,
    });
  }
  return {
    idea: 'set',
    kind: 'clockset',
    prompt: say(`Set the clock to ${label}.`, `Move the hands so the clock shows ${label}.`),
    answer: time(h, m),
    slips: slips.map((s) => ({ ...s, visual: face(h, m) })),
    hint: {
      text: 'Put the long hand in place first. Going from one big number to the next is 5 minutes. Then set the short hand.',
      visual: { type: 'clockface' },
    },
    explain: {
      text: `${minuteWalk(m)} ${hourHand(h, m)}`,
      visual: face(h, m),
    },
  };
}

const readPrompt = (say) => say('What time does this clock show?', 'Which time is shown on the clock?');

function reading(ctx, idea, h, m, answer, slips) {
  return {
    idea,
    kind: 'choice',
    prompt: readPrompt(ctx.say),
    visual: face(h, m),
    answer,
    slips,
    hint: readHint(h, m),
    explain: readExplain(h, m),
  };
}

function level1(ctx) {
  const h = ctx.rng.int(1, 12);
  const idea = ctx.rng.pick(['read-oclock', 'read-half', 'set']);
  if (idea === 'set') {
    const m = ctx.rng.pick([0, 30]);
    return setClock(ctx, h, m, words(h, m));
  }
  if (idea === 'read-oclock') {
    const [sh, sm] = swapped(h, 0);
    return reading(ctx, idea, h, 0, words(h, 0), [
      { v: "12 o'clock", tag: 'long-hand-as-hour', text: `The long hand is on 12, and the long hand shows minutes. The short hand shows the hour. It points to ${h}, so it is ${h} o'clock.` },
      { v: `half past ${h}`, tag: 'oclock-half', text: `The hour is ${h}. At half past, the long hand points down to 6. Here it points up to 12, so it is ${h} o'clock.` },
      swapSlip(h, 0, words(sh, sm)),
    ]);
  }
  return reading(ctx, idea, h, 30, words(h, 30), [
    hourSlip(h, 30, `half past ${nextHour(h)}`),
    { v: `${h} o'clock`, tag: 'minutes-left-out', text: `The hour is ${h}. Now look at the long hand. It is on 6, halfway round, so it is half past ${h}.` },
    { v: "6 o'clock", tag: 'long-hand-as-hour', text: `The long hand is on 6, but the long hand shows minutes. At 6 it is halfway round. The short hand is just past ${h}, so it is half past ${h}.` },
    { v: 'half past 6', tag: 'long-hand-as-hour', text: `You saw that it is half past. The 6 comes from the long hand, though. The short hand tells the hour. It has gone past ${h}, so it is half past ${h}.` },
  ]);
}

function level2(ctx) {
  const h = ctx.rng.int(1, 12);
  const H = nextHour(h);
  const idea = ctx.rng.pick(['read-quarter-past', 'read-quarter-to', 'set']);
  const toPast = {
    tag: 'to-past',
    text: `Quarter past means 15 minutes after the hour. Quarter to means 15 minutes before it. For quarter to ${H}, the short hand has not reached ${H} yet.`,
  };
  if (idea === 'set') {
    if (ctx.rng.chance(0.5)) {
      return setClock(ctx, h, 15, words(h, 15), [
        { v: time(h, 45), tag: 'to-past', text: `With the long hand on 9, it is a quarter to the next hour. For quarter past, the long hand goes a quarter of the way round, to 3.` },
      ]);
    }
    return setClock(ctx, h, 45, words(h, 45), [
      { ...toPast, v: time(H, 15) },
      { v: time(h, 15), tag: 'to-past', text: `With the long hand on 3, it is quarter past. For quarter to, the long hand is on 9. It has one quarter of the way left to go.` },
    ]);
  }
  const [sh, sm] = swapped(h, idea === 'read-quarter-past' ? 15 : 45);
  if (idea === 'read-quarter-past') {
    return reading(ctx, idea, h, 15, words(h, 15), [
      { v: `quarter to ${h}`, tag: 'to-past', text: `The hour ${h} has already gone past, so we say past. The long hand has gone a quarter of the way round. It is quarter past ${h}.` },
      { v: `3 minutes past ${h}`, tag: 'number-as-minutes', text: `The long hand is on 3, but that does not mean 3 minutes. Each big number is 5 minutes. 3 fives are 15, and that is quarter past ${h}.` },
      swapSlip(h, 15, words(sh, sm)),
    ]);
  }
  return reading(ctx, idea, h, 45, words(h, 45), [
    { v: `quarter past ${H}`, tag: 'to-past', text: `The short hand has not reached ${H} yet. There is still a quarter of an hour to go, so it is quarter to ${H}.` },
    { v: `quarter to ${h}`, tag: 'to-which-hour', text: `The short hand has already gone past ${h}. Quarter to names the hour that is coming next. That is ${H}, so it is quarter to ${H}.` },
    { v: `9 minutes past ${h}`, tag: 'number-as-minutes', text: `The long hand is on 9, but that does not mean 9 minutes. Each big number is 5 minutes. 9 fives are 45, so it is quarter to ${H}.` },
    swapSlip(h, 45, words(sh, sm)),
  ]);
}

function numberSlip(h, m) {
  const big = Math.floor(m / 5);
  const extra = m % 5;
  return {
    v: time(h, big + extra),
    tag: 'number-as-minutes',
    text: `${extra ? `The long hand is just past ${big}` : `The long hand is on ${big}`}, but that number is not the minutes. Each big number is worth 5 minutes. ${minuteWalk(m)} The time is ${time(h, m)}.`,
    visual: face(h, m),
  };
}

function level3(ctx) {
  const h = ctx.rng.int(1, 12);
  const m = ctx.rng.int(1, 11) * 5;
  if (ctx.rng.chance(0.35)) return setClock(ctx, h, m, time(h, m));
  const [sh, sm] = swapped(h, m);
  const slips = [numberSlip(h, m), swapSlip(h, m, time(sh, sm))];
  if (m >= 30) slips.push(hourSlip(h, m, time(nextHour(h), m)));
  if (m <= 50) {
    slips.push({
      v: time(h, m + 5),
      tag: 'count-start',
      text: `${m + 5} is one five too many. The 12 is where you start, so it counts as 0. The first five is at 1. ${minuteWalk(m)}`,
      visual: face(h, m),
    });
  }
  return reading(ctx, 'read', h, m, time(h, m), slips);
}

function level4(ctx) {
  const h = ctx.rng.int(1, 12);
  const big = ctx.rng.int(1, 11);
  const extra = ctx.rng.int(1, 4);
  const m = big * 5 + extra;
  if (ctx.rng.chance(0.35)) {
    return setClock(ctx, h, m, time(h, m), [
      { v: time(h, big * 5), tag: 'small-marks', text: `You are at ${big * 5} minutes. The clock needs to show ${m}. Move the long hand ${extra} more small ${extra === 1 ? 'mark' : 'marks'}.` },
    ]);
  }
  const slips = [
    numberSlip(h, m),
    { v: time(h, big * 5), tag: 'small-marks', text: `The long hand has gone a little past ${big}. ${big} means ${big * 5} minutes. Now count the small marks after it. There ${extra === 1 ? 'is 1' : `are ${extra}`}, so it is ${time(h, m)}.` },
  ];
  if (m >= 30) slips.push(hourSlip(h, m, time(nextHour(h), m)));
  if (big < 11) {
    slips.push({
      v: time(h, m + 5),
      tag: 'count-on-from-next',
      text: `The long hand has not reached ${big + 1} yet, so start from ${big}. That is ${big * 5} minutes. Then add the small marks: ${extra}. It is ${time(h, m)}.`,
    });
  }
  return reading(ctx, 'read', h, m, time(h, m), slips);
}

function level5(ctx) {
  const { rng, say } = ctx;
  const h = rng.int(1, 12);
  const H = nextHour(h);
  const m = rng.pick([35, 40, 50, 55, 35, 40, 50, 55, 33, 38, 42, 47, 52, 56]);
  const left = 60 - m;
  const label = `${mins(left)} to ${H}`;
  const idea = rng.pick(['read-to', 'digital-to-words', 'words-to-digital', 'set']);
  const past = { tag: 'to-past', text: `To means before the hour. ${H} o'clock has not come yet. There are ${left} minutes to go, so the hour is still ${h}. It is ${time(h, m)}.` };
  if (idea === 'set') return setClock(ctx, h, m, label, [{ ...past, v: time(H, left) }]);
  const explain = {
    text: `An hour has 60 minutes. ${m} have gone past ${h} o'clock. 60 − ${m} = ${left}, so there are ${left} minutes to go. ${time(h, m)} is ${label}.`,
    visual: face(h, m),
  };
  if (idea === 'words-to-digital') {
    return {
      idea,
      kind: 'choice',
      prompt: say(`Which time is the same as ${label}?`, `A clock shows ${label}. Which digital time matches?`),
      answer: time(h, m),
      slips: [
        { ...past, v: time(H, left) },
        { v: time(H, m), tag: 'to-which-hour', text: `The ${m} minutes fit well. But ${H} o'clock has not come yet. The hour is still ${h}, so it is ${time(h, m)}.` },
        { v: time(h, left), tag: 'minutes-to-as-past', text: `${time(h, left)} is ${left} minutes after ${h}. We want ${left} minutes before ${H}. Count back from 60: 60 − ${left} = ${m}. It is ${time(h, m)}.` },
      ],
      hint: { text: `Think of ${H} o'clock. Now go back a little. Which hour are you in?`, visual: { type: 'clockface' } },
      explain,
    };
  }
  return {
    idea,
    kind: 'choice',
    prompt: idea === 'read-to'
      ? readPrompt(say)
      : say(`What is another way to say ${time(h, m)}?`, `Which of these means the same as ${time(h, m)}?`),
    visual: idea === 'read-to' ? face(h, m) : { type: 'digital', text: time(h, m) },
    answer: label,
    slips: [
      { v: `${mins(left)} to ${h}`, tag: 'to-which-hour', text: `${left} minutes to go is right. But ${h} o'clock has already gone past. The hour coming next is ${H}, so it is ${label}.` },
      { v: `${mins(left)} past ${H}`, tag: 'to-past', text: `${H} o'clock has not come yet, so we say to, not past. It is ${label}.` },
      { v: `${m} minutes to ${H}`, tag: 'minutes-past-as-to', text: `${m} minutes have already gone past ${h}. To tells how many are left. 60 − ${m} = ${left}, so it is ${label}.` },
    ],
    hint: { text: 'How many more minutes until the next hour? Count from the long hand up to 12.', visual: face(h, m) },
    explain,
  };
}

const SCENES = [
  { text: 'It is the middle of the night. Everyone is asleep.', hours: [1, 2, 3], half: 'am' },
  { text: 'The sun has just come up. It is time for breakfast.', hours: [6, 7], half: 'am' },
  { text: 'It is morning tea time at school.', hours: [10], half: 'am' },
  { text: 'School has finished for the day.', hours: [3], half: 'pm' },
  { text: 'The sun is going down. The family is eating dinner.', hours: [5, 6], half: 'pm' },
  { text: 'It is a sunny afternoon at the park.', hours: [1, 2, 4], half: 'pm' },
];

function level6(ctx) {
  const { rng, say } = ctx;
  if (rng.chance(0.65)) {
    const s = rng.pick(SCENES);
    const h = rng.pick(s.hours);
    const m = rng.int(1, 11) * 5;
    const other = s.half === 'am' ? 'pm' : 'am';
    const slips = [
      {
        v: `${time(h, m)} ${other}`,
        tag: 'am-pm',
        text: `You read the clock well. am runs from midnight to noon. pm runs from noon to midnight. This is ${s.half === 'am' ? 'before noon' : 'after noon'}, so it is ${time(h, m)} ${s.half}.`,
        visual: face(h, m),
      },
      { ...numberSlip(h, m), v: `${time(h, Math.floor(m / 5))} ${s.half}` },
    ];
    if (m >= 30) slips.push(hourSlip(h, m, `${time(nextHour(h), m)} ${s.half}`));
    return {
      idea: 'am-or-pm',
      kind: 'choice',
      prompt: `${s.text} ${say('What time is it?', 'Which time does the clock show?')}`,
      visual: face(h, m),
      answer: `${time(h, m)} ${s.half}`,
      slips,
      hint: { text: 'Read the clock first. Then ask: is this before or after 12 noon?', visual: face(h, m) },
      explain: {
        text: `The clock shows ${time(h, m)}. It is ${s.half === 'am' ? 'between midnight and noon, so we use am' : 'between noon and midnight, so we use pm'}.`,
        visual: face(h, m),
      },
    };
  }
  const m = rng.int(1, 11) * 5;
  const night = rng.chance(0.5);
  const [half, other] = night ? ['am', 'pm'] : ['pm', 'am'];
  const base = night ? 'midnight' : '12 noon';
  return {
    idea: 'noon-midnight',
    kind: 'choice',
    prompt: say(`It is ${m} minutes after ${base}. What time is it?`, `Which time is ${m} minutes after ${base}?`),
    answer: `12:${pad(m)} ${half}`,
    slips: [
      { v: `12:${pad(m)} ${other}`, tag: 'noon-midnight', text: night
        ? `12:${pad(m)} pm is just after lunch time. A new day starts at midnight, and its first half is am. So it is 12:${pad(m)} am.`
        : `12:${pad(m)} am is in the middle of the night. From noon on, we use pm. So it is 12:${pad(m)} pm.` },
      { v: `1:${pad(m)} ${half}`, tag: 'twelve-to-one', text: `It will not be 1 o'clock until 60 minutes have gone past. Only ${m} have, so the hour is still 12. It is 12:${pad(m)} ${half}.` },
      { v: `11:${pad(60 - m)} ${other}`, tag: 'before-after', text: `11:${pad(60 - m)} ${other} is ${m} minutes before ${base}. We want after, so go forward from 12:00. It is 12:${pad(m)} ${half}.` },
    ].map((s) => ({ ...s, visual: face(12, m) })),
    hint: { text: `Start at ${night ? '12 midnight' : '12 noon'}. Has a whole hour gone past yet? Then think: does am or pm start here?`, visual: face(12, 0) },
    explain: {
      text: `Start at 12:00 and go forward ${m} minutes. That is 12:${pad(m)}. ${night ? 'Midnight starts the am half of the day.' : 'Noon starts the pm half of the day.'} So it is 12:${pad(m)} ${half}.`,
      visual: face(12, m),
    },
  };
}

function level7({ rng, say }) {
  const idea = rng.pick(['to-24', 'to-12', 'early-24']);
  const m = rng.int(1, 11) * 5;
  if (idea === 'early-24') {
    const h = rng.pick([12, 12, rng.int(1, 9)]);
    const answer = `${h === 12 ? '00' : pad(h)}:${pad(m)}`;
    const from = `${time(h, m)} am`;
    const slips = h === 12
      ? [
        { v: `12:${pad(m)}`, tag: 'midnight-24', text: `In 24-hour time, 12:${pad(m)} is just after noon. The day starts at 00:00, which is midnight. So ${from} is 00:${pad(m)}.` },
        { v: `24:${pad(m)}`, tag: 'midnight-24', text: `Once midnight comes, a new day begins and the hours start again at 00. So ${from} is 00:${pad(m)}.` },
      ]
      : [
        { v: `${h + 12}:${pad(m)}`, tag: 'added-12-to-am', text: `We only add 12 for pm times. ${h + 12}:${pad(m)} is ${time(h, m)} pm. This one is am, so it stays as ${answer}.` },
      ];
    if (h !== 12) slips.push({ v: `00:${pad(m)}`, tag: 'zero-hour', text: `00:${pad(m)} is just after midnight. At ${from}, ${h === 1 ? '1 hour has' : `${h} hours have`} gone past since midnight. It is ${answer}.` });
    return {
      idea,
      kind: 'choice',
      prompt: say(`How do you write ${from} in 24-hour time?`, `Which 24-hour time is the same as ${from}?`),
      visual: { type: 'digital', text: from },
      answer,
      slips,
      hint: { text: '24-hour time counts the hours since midnight. It always uses two digits for the hour. How many full hours have gone past?', visual: null },
      explain: { text: `24-hour time counts hours since midnight. At ${from}, ${h === 12 ? 'no full hours have' : h === 1 ? '1 full hour has' : `${h} full hours have`} gone past. Write it with two digits: ${answer}.`, visual: { type: 'digital', text: answer } },
    };
  }
  const h = rng.int(1, 10);
  const H = h + 12;
  const pm = `${time(h, m)} pm`;
  const big = `${H}:${pad(m)}`;
  if (idea === 'to-24') {
    return {
      idea,
      kind: 'choice',
      prompt: say(`How do you write ${pm} in 24-hour time?`, `Which 24-hour time is the same as ${pm}?`),
      visual: { type: 'digital', text: pm },
      answer: big,
      slips: [
        { v: `${h + 10}:${pad(m)}`, tag: 'added-10', text: `${h + 10} is ${h} + 10. There are 12 hours before noon, so add 12, not 10. ${h} + 12 = ${H}. It is ${big}.` },
        { v: `${pad(h)}:${pad(m)}`, tag: 'pm-kept', text: `${pad(h)}:${pad(m)} is ${time(h, m)} in the morning. For pm, 12 hours have already gone past. ${h} + 12 = ${H}, so it is ${big}.` },
        { v: `${h + 11}:${pad(m)}`, tag: 'count-from-noon', text: `It is easy to count one too few here. 12 is noon and 13 is 1 pm. Adding 12 works every time. ${h} + 12 = ${H}, so it is ${big}.` },
      ],
      hint: { text: '24-hour time keeps counting after noon. 1 pm is 13:00. How many hours have gone past before noon starts?', visual: null },
      explain: { text: `After noon, add 12 to the hour. ${h} + 12 = ${H}. The minutes stay the same. ${pm} is ${big}.`, visual: { type: 'digital', text: big } },
    };
  }
  return {
    idea,
    kind: 'choice',
    prompt: say(`What is ${big} in am or pm time?`, `A sign shows ${big}. Which time is the same?`),
    visual: { type: 'digital', text: big },
    answer: pm,
    slips: [
      { v: `${H - 10}:${pad(m)} pm`, tag: 'took-10', text: `${H - 10} comes from taking away 10. There are 12 hours before noon, so take away 12. ${H} − 12 = ${h}. It is ${pm}.` },
      { v: `${time(h, m)} am`, tag: 'am-pm', text: `The hour is ${h}, as you found. ${H} is bigger than 12, so noon has gone past. That makes it pm: ${pm}.` },
      { v: `${h + 1}:${pad(m)} pm`, tag: 'count-from-noon', text: `It is easy to be one hour out here. 13:00 is 1 pm, so take away 12. ${H} − 12 = ${h}. It is ${pm}.` },
    ],
    hint: { text: 'The hour is bigger than 12, so noon has gone past. How many hours past noon is it?', visual: null },
    explain: { text: `Take 12 from the hour. ${H} − 12 = ${h}. It is after noon, so it is ${pm}.`, visual: { type: 'digital', text: pm } },
  };
}

export default [level1, level2, level3, level4, level5, level6, level7];
