import { mins, hm, pad, time, t12, t12ap, t24, cap, plural } from '../text.js';

const EVENTS = {
  neutral: ['swimming lesson', 'art class', 'soccer game', 'train trip', 'movie', 'bike ride'],
  space: ['moon walk', 'rocket check', 'robot race', 'shuttle ride', 'star show', 'crater hunt'],
  cafe: ['baking class', 'tea party', 'cake sale', 'market trip', 'menu meeting', 'picnic'],
};

const line = (points, jumps = []) => ({
  type: 'timeline',
  points: points.map((at) => (typeof at === 'number' ? { at, label: t12(at) } : at)),
  jumps,
});
const jump = (from, to, label = `${to - from} min`) => ({ from, to, label });
const hourAfter = (t) => (Math.floor(t / 60) + 1) * 60;

// Start and end joined by easy jumps through the next full hour.
function bridge(s, e) {
  const top = hourAfter(s);
  if (e <= top) return line([s, e], [jump(s, e)]);
  return line([s, top, e], [jump(s, top), jump(top, e)]);
}

function level1({ rng, say, theme }) {
  const event = rng.pick(EVENTS[theme]);
  const h = rng.int(1, 12) * 60;
  const sm = rng.int(1, 8) * 5;
  const d = rng.int(2, (55 - sm) / 5) * 5;
  const s = h + sm;
  const e = s + d;
  const visual = line([s, e], [jump(s, e)]);
  if (rng.chance(0.5)) {
    return {
      idea: 'how-long',
      kind: 'number',
      unit: 'minutes',
      prompt: `The ${event} starts at ${t12(s)} and ends at ${t12(e)}. ${say('How many minutes does it go for?', `How long is the ${event} in minutes?`)}`,
      answer: d,
      slips: [
        { v: sm + d, tag: 'end-minutes-only', text: `${sm + d} is how many minutes past the hour it ended. It did not start on the hour. It started at ${t12(s)}, so count from ${sm} up to ${sm + d}. That is ${mins(d)}.` },
        { v: d + 5, tag: 'counted-start', text: `${d + 5} counts one five too many. The start, ${t12(s)}, counts as 0. The first jump of five lands on ${t12(s + 5)}. From there to ${t12(e)} makes ${mins(d)} in all.` },
        { v: sm * 2 + d, tag: 'added-times', text: `${sm * 2 + d} comes from adding the minutes together. To find how long, look at the gap between them. From ${sm} to ${sm + d} is ${mins(d)}.` },
      ],
      hint: { text: 'Put your finger on the start time. Jump in fives until you reach the end time.', visual: line([s, e], [jump(s, e, '?')]) },
      explain: { text: `Both times are in the same hour. Count from ${sm} up to ${sm + d}. ${sm + d} − ${sm} = ${d}, so it goes for ${mins(d)}.`, visual },
    };
  }
  const slips = [
    { v: time(h / 60, d), tag: 'length-as-end', text: `${time(h / 60, d)} uses the ${d} minutes as the end time. The ${event} did not start on the hour. Start at ${t12(s)} and go forward ${d} more. That is ${t12(e)}.` },
    { v: t12(e - 5), tag: 'counted-start', text: `${t12(e - 5)} is one five short. The start, ${t12(s)}, counts as 0. The first jump lands on ${t12(s + 5)}. Keep going for ${mins(d)} and you reach ${t12(e)}.` },
  ];
  if (sm >= d) slips.push({ v: t12(s - d), tag: 'went-back', text: `${t12(s - d)} is before the start. The end comes after the start, so jump forward. ${sm} + ${d} = ${sm + d}, so it ends at ${t12(e)}.` });
  return {
    idea: 'end-time',
    kind: 'choice',
    prompt: `The ${event} starts at ${t12(s)}. It goes for ${mins(d)}. ${say('What time does it end?', 'Which time does it finish?')}`,
    answer: t12(e),
    slips,
    hint: { text: 'Start at the start time and jump forward in fives.', visual: line([s], []) },
    explain: { text: `Start at ${t12(s)} and go forward ${mins(d)}. ${sm} + ${d} = ${sm + d}, so it ends at ${t12(e)}.`, visual },
  };
}

function level2({ rng, say, theme }) {
  const event = rng.pick(EVENTS[theme]);
  const h = rng.int(1, 11);
  const sm = rng.int(3, 11) * 5;
  const s = h * 60 + sm;
  const toHour = 60 - sm;
  const em = rng.int(1, Math.min(9, (55 - toHour) / 5)) * 5;
  const d = toHour + em;
  const e = s + d;
  const top = hourAfter(s);
  const visual = bridge(s, e);
  const H = t12(top).split(':')[0];
  if (rng.chance(0.4)) {
    const slips = [
      { v: d + 40, tag: 'hour-as-100', text: `${d + 40} comes from ${H}${pad(em)} − ${h}${pad(sm)}. That treats an hour like 100 minutes, but an hour has 60. Jump to ${t12(top)} first. That is ${mins(toHour)}. Then ${em} more makes ${d}.` },
      { v: toHour, tag: 'stopped-at-hour', text: `${mins(toHour)} takes you to ${t12(top)}. That is a good first jump. Now go on to ${t12(e)}. That is ${em} more, so it is ${mins(d)}.` },
      { v: em, tag: 'end-minutes-only', text: `${mins(em)} is the part after ${t12(top)}. There is a part before it too. From ${t12(s)} to ${t12(top)} is ${mins(toHour)}. ${toHour} + ${em} = ${d}.` },
      { v: Math.abs(sm - em), tag: 'minutes-swapped', text: `${Math.abs(sm - em)} is the gap between the numbers ${sm} and ${em}. But the time goes past the hour in between. Jump to ${t12(top)}, then on to ${t12(e)}. ${toHour} + ${em} = ${d}.` },
    ].filter((x) => x.v > 0);
    return {
      idea: 'how-long',
      kind: 'number',
      unit: 'minutes',
      prompt: `The ${event} starts at ${t12(s)} and ends at ${t12(e)}. ${say('How many minutes does it go for?', `How long is the ${event} in minutes?`)}`,
      answer: d,
      slips: slips.map((x) => ({ ...x, visual })),
      hint: { text: `Jump to ${t12(top)} first. Then jump on to the end. Add the two jumps.`, visual: line([s, top, e], [jump(s, top, '?'), jump(top, e, '?')]) },
      explain: { text: `From ${t12(s)} to ${t12(top)} is ${mins(toHour)}. From ${t12(top)} to ${t12(e)} is ${mins(em)}. ${toHour} + ${em} = ${d} minutes.`, visual },
    };
  }
  const sum = sm + d;
  const regroup = `${sm} + ${d} makes ${sum} minutes. An hour only has 60 minutes`;
  const slips = [
    { v: `${h}:${sum}`, tag: 'sixty-minutes', text: `${regroup}, so ${sum} minutes cannot stay there. Swap 60 of them for 1 hour. That leaves ${em}, so it ends at ${t12(e)}.` },
    { v: `${H}:${sum}`, tag: 'sixty-minutes', text: `You moved on to the next hour. Now the minutes need to change too. ${sum} minutes is 60 + ${em}. The 60 became the hour, so ${em} are left. It ends at ${t12(e)}.` },
    { v: `${h}:${pad(em)}`, tag: 'hour-not-carried', text: `The ${pad(em)} is just right. But the time went past ${t12(top)}, so the hour changes too. It ends at ${t12(e)}, not before it started.` },
  ];
  if (sum >= 100) slips.push({ v: `${H}:${pad(sum - 100)}`, tag: 'hour-as-100', text: `${sm} + ${d} = ${sum}. It looks like you swapped 100 minutes for an hour. An hour has only 60 minutes. ${sum} − 60 = ${em}, so it ends at ${t12(e)}.` });
  return {
    idea: 'end-time',
    kind: 'choice',
    prompt: `The ${event} starts at ${t12(s)}. It goes for ${mins(d)}. ${say('What time does it end?', 'Which time does it finish?')}`,
    answer: t12(e),
    slips: slips.map((x) => ({ ...x, visual })),
    hint: { text: `How many minutes from ${t12(s)} to ${t12(top)}? Use those first. Then add what is left.`, visual: line([s, top], [jump(s, top, '?')]) },
    explain: { text: `Use ${toHour} of the minutes to get from ${t12(s)} to ${t12(top)}. There are ${em} left. So it ends at ${t12(e)}.`, visual },
  };
}

function level3({ rng, say, theme }) {
  const event = rng.pick(EVENTS[theme]);
  const h = rng.int(2, 12);
  const em = rng.int(0, 9) * 5;
  const e = h * 60 + em;
  const d = rng.int(em / 5 + 1, 11) * 5;
  const s = e - d;
  const top = h * 60;
  const left = d - em;
  const visual = em ? line([s, top, e], [jump(s, top), jump(top, e)]) : line([s, e], [jump(s, e)]);
  const back = em
    ? `Go back ${em} to ${t12(top)}. Then go back ${left} more to ${t12(s)}.`
    : `Go back ${d} from ${t12(top)}. That lands on ${t12(s)}.`;
  const slips = [
    { v: em + d < 60 ? time(h, em + d) : t12(e + d), tag: 'went-forward', text: `${t12(e + d)} is after the end. The start comes first, so go back in time. ${back}` },
    { v: time(h, left), tag: 'took-smaller', text: em
      ? `It looks like you did ${d} − ${em}. We need to go back ${d} from ${t12(e)}, and that goes past the hour. ${back}`
      : `${time(h, left)} is after the end. The start comes first, so go back in time. ${back}` },
    { v: time(h - 1, 100 + em - d), tag: 'hour-as-100', text: `Swapping 1 hour for minutes is a good idea. But 1 hour is 60 minutes, not 100. 60${em ? ` + ${em}` : ''} − ${d} = ${s % 60}, so it started at ${t12(s)}.` },
    { v: time(h, 60 + em - d), tag: 'hour-not-changed', text: `The ${pad(s % 60)} is just right. But going back went past ${t12(top)}, so the hour is ${h - 1}, not ${h}. It started at ${t12(s)}.` },
  ];
  return {
    idea: 'start-time',
    kind: 'choice',
    prompt: `The ${event} ends at ${t12(e)}. It went for ${mins(d)}. ${say('What time did it start?', 'Which time did it begin?')}`,
    answer: t12(s),
    slips: slips.map((x) => ({ ...x, visual })),
    hint: { text: em ? `Go back in time. First go back to ${t12(top)}. How many minutes are still left to go back?` : 'Go back in time from the end. You will land in the hour before.', visual: em ? line([top, e], [jump(top, e, '?')]) : line([e]) },
    explain: { text: `Start at the end, ${t12(e)}. ${back}`, visual },
  };
}

function level4({ rng, say, theme }) {
  const event = rng.pick(EVENTS[theme]);
  const NOON = 720;
  if (rng.chance(0.5)) {
    const s = rng.int(9, 11) * 60 + rng.int(0, 11) * 5;
    const e = rng.int(13, 16) * 60 + rng.int(0, 11) * 5;
    const d = e - s;
    const [sm, em] = [s % 60, e % 60];
    const hours = Math.floor(e / 60) - Math.floor(s / 60);
    const visual = line([{ at: s, label: t12ap(s) }, { at: NOON, label: '12 noon' }, { at: e, label: t12ap(e) }], [jump(s, NOON, hm(NOON - s)), jump(NOON, e, hm(e - NOON))]);
    const jumps = `From ${t12ap(s)} to noon is ${hm(NOON - s)}. From noon to ${t12ap(e)} is ${hm(e - NOON)}. Together that is ${hm(d)}.`;
    const slips = [];
    const face = Math.abs((s % 720) - (e % 720));
    slips.push({ v: hm(face), tag: 'ignored-noon', text: `${hm(face)} is the gap between the numbers ${t12(s)} and ${t12(e)}. But the hours start again after 12 noon. ${jumps}` });
    if (em < sm) {
      slips.push({ v: hm(hours * 60 + sm - em), tag: 'hour-not-full', text: `From ${t12ap(s)} to ${t12ap(e + sm - em)} is ${plural(hours, 'hour')}. It ended ${mins(sm - em)} before that. So take ${sm - em} minutes off, not on. That is ${hm(d)}.` });
      slips.push({ v: `${plural(hours - 1, 'hour')} ${mins(100 + em - sm)}`, tag: 'hour-as-100', text: `The hours fit. The minutes treat an hour like 100 minutes, but an hour has only 60. ${jumps}` });
    } else {
      slips.push({ v: hm(d + 60), tag: 'counted-start', text: `That is one hour too many. The start hour counts as 0. The first full hour ends at ${t12ap(s + 60)}. ${jumps}` });
      slips.push({ v: hm(d - 60), tag: 'skipped-twelve', text: `That is one hour short. After 11 comes 12, then 1. It is easy to skip the 12. ${jumps}` });
    }
    return {
      idea: 'how-long',
      kind: 'choice',
      prompt: `The ${event} starts at ${t12ap(s)} and ends at ${t12ap(e)}. ${say('How long does it go for?', `Which of these is the length of the ${event}?`)}`,
      answer: hm(d),
      slips: slips.map((x) => ({ ...x, visual })),
      hint: { text: 'Stop at 12 noon on the way. How long is it before noon? How long is it after noon?', visual: line([{ at: s, label: t12ap(s) }, { at: NOON, label: '12 noon' }, { at: e, label: t12ap(e) }], [jump(s, NOON, '?'), jump(NOON, e, '?')]) },
      explain: { text: jumps, visual },
    };
  }
  const s = rng.int(9, 11) * 60 + rng.int(0, 11) * 5;
  const dm = rng.int(1, 11) * 5;
  const need = 13 * 60 - s - dm;
  const dh = rng.int(Math.max(1, Math.ceil(need / 60)), 4);
  const d = dh * 60 + dm;
  const e = s + d;
  const sm = s % 60;
  const sum = sm + dm;
  const mid = s + dh * 60;
  const visual = line([{ at: s, label: t12ap(s) }, { at: mid, label: t12ap(mid) }, { at: e, label: t12ap(e) }], [jump(s, mid, hm(dh * 60)), jump(mid, e, mins(dm))]);
  const slips = [
    { v: `${t12(e)} am`, tag: 'am-pm', text: `${t12(e)} is just right. But the ${event} went past 12 noon on the way. After noon we use pm, so it ends at ${t12ap(e)}.` },
    { v: `${Math.floor(e / 60)}:${pad(e % 60)} pm`, tag: 'mixed-24-hour', text: `${Math.floor(e / 60)}:${pad(e % 60)} is how 24-hour time writes it, and 24-hour time does not use pm. With am and pm, the hours start again at 1 after 12. It ends at ${t12ap(e)}.` },
    { v: t12ap(e + 60), tag: 'skipped-twelve', text: `That is one hour too far. After 11 comes 12, then 1. It is easy to skip the 12. Add ${plural(dh, 'hour')} to get ${t12ap(mid)}. Then add ${mins(dm)} to get ${t12ap(e)}.` },
  ];
  if (sum >= 60) {
    slips.push({ v: `${t12(mid).split(':')[0]}:${sum} ${mid < NOON ? 'am' : 'pm'}`, tag: 'sixty-minutes', text: `${sm} + ${dm} makes ${sum} minutes. An hour only has 60 minutes, so ${sum} cannot stay there. Swap 60 of them for 1 hour. It ends at ${t12ap(e)}.` });
    slips.push({ v: t12ap(e - 60), tag: 'hour-not-carried', text: `The minutes are just right. ${sm} + ${dm} = ${sum}, and 60 of those make 1 more hour. Add that hour too. It ends at ${t12ap(e)}.` });
  }
  return {
    idea: 'end-time',
    kind: 'choice',
    prompt: `The ${event} starts at ${t12ap(s)}. It goes for ${hm(d)}. ${say('What time does it end?', 'Which time does it finish?')}`,
    answer: t12ap(e),
    slips: slips.map((x) => ({ ...x, visual })),
    hint: { text: 'Add the hours first. Then add the minutes. Watch what happens when you go past 12 noon.', visual: line([{ at: s, label: t12ap(s) }, { at: NOON, label: '12 noon' }]) },
    explain: { text: `Start at ${t12ap(s)}. Add ${plural(dh, 'hour')} to get ${t12ap(mid)}. Add ${mins(dm)} to get ${t12ap(e)}.`, visual },
  };
}

const ROUTES = {
  neutral: { ride: 'bus', stops: ['Station', 'Library', 'Pool', 'Beach'] },
  space: { ride: 'shuttle', stops: ['Launch Pad', 'Moon Base', 'Star Dock', 'Crater Camp'] },
  cafe: { ride: 'van', stops: ['Bakery', 'Market', 'Farm', 'Cafe'] },
};

function level5({ rng, say, theme }) {
  const { ride, stops } = ROUTES[theme];
  const legs = [0, rng.int(8, 26), rng.int(8, 26), rng.int(8, 26)];
  const offset = legs.map((_, i) => legs.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const starts = [rng.pick([8, 9, 13, 14]) * 60 + rng.int(0, 11) * 5];
  for (let i = 0; i < 3; i++) starts.push(starts[i] + rng.int(7, 13) * 5);
  const at = (stop, k) => starts[k] + offset[stop];
  const services = [1, 2, 3, 4].map((n) => `${cap(ride)} ${n}`);
  const visual = { type: 'timetable', services, rows: stops.map((stop, i) => ({ stop, times: starts.map((_, k) => t24(at(i, k))) })) };
  const idea = rng.pick(['trip', 'latest', 'wait']);
  const through = (a, b) => {
    const top = hourAfter(a);
    return b > top
      ? `From ${t24(a)} to ${t24(top)} is ${mins(top - a)}. Then ${b - top} more to ${t24(b)}. That is ${mins(b - a)}.`
      : `From ${t24(a)} to ${t24(b)} is ${mins(b - a)}.`;
  };
  const span = (a, b, label) => ({ type: 'timeline', points: [a, b].map((x) => ({ at: x, label: t24(x) })), jumps: [jump(a, b, label)] });
  const hundred = (a, b) => (Math.floor(a / 60) === Math.floor(b / 60) ? [] : [{
    v: b - a + 40,
    tag: 'hour-as-100',
    text: `That treats an hour like 100 minutes, but an hour has only 60. ${through(a, b)}`,
  }]);

  if (idea === 'trip') {
    const i = rng.int(0, 2);
    const j = rng.int(i + 1, Math.min(3, i + 2));
    const k = rng.int(0, 3);
    const [a, b] = [at(i, k), at(j, k)];
    const slips = [...hundred(a, b)];
    if (j - i === 2) slips.push({ v: legs[i + 1], tag: 'one-stop-only', text: `${mins(legs[i + 1])} takes you to the ${stops[i + 1]}. Stay on for one more stop to reach the ${stops[j]}. ${through(a, b)}` });
    slips.push({ v: offset[3], tag: 'whole-trip', text: `${mins(offset[3])} is the whole trip, from the first stop to the last. We only want the ${stops[i]} to the ${stops[j]}. ${through(a, b)}` });
    slips.push({ v: b % 60, tag: 'end-minutes-only', text: `${b % 60} is the minutes part of when you get there. To find how long, count from when you leave. ${through(a, b)}` });
    return {
      idea,
      kind: 'number',
      unit: 'minutes',
      prompt: say(`You ride ${services[k]} from the ${stops[i]} to the ${stops[j]}. How many minutes does it take?`, `Use the timetable. How many minutes does ${services[k]} take to go from the ${stops[i]} to the ${stops[j]}?`),
      visual,
      answer: b - a,
      slips: slips.filter((x) => x.v > 0),
      hint: { text: `Find ${services[k]} at the top. Go down to the two stops. How long is it between those two times?`, visual: span(a, b, '?') },
      explain: { text: `${services[k]} leaves the ${stops[i]} at ${t24(a)}. It gets to the ${stops[j]} at ${t24(b)}. ${through(a, b)}`, visual: span(a, b) },
    };
  }
  if (idea === 'latest') {
    const j = rng.int(1, 3);
    const k = rng.int(1, 2);
    const gap = at(j, k + 1) - at(j, k);
    const by = at(j, k) + rng.int(1, Math.floor((gap - 1) / 5)) * 5;
    const pickOne = `${services[k]} gets to the ${stops[j]} at ${t24(at(j, k))}. That is in time, and the next one is too late. It leaves the ${stops[0]} at ${t24(starts[k])}.`;
    return {
      idea,
      kind: 'choice',
      prompt: say(`You must be at the ${stops[j]} by ${t24(by)}. You want the last ${ride} that gets there in time. When does it leave the ${stops[0]}?`, `You must be at the ${stops[j]} by ${t24(by)}. Which is the latest ${ride} you can catch from the ${stops[0]}?`),
      visual,
      answer: t24(starts[k]),
      slips: [
        { v: t24(starts[k + 1]), tag: 'too-late', text: `The ${t24(starts[k + 1])} ${ride} gets to the ${stops[j]} at ${t24(at(j, k + 1))}. That is after ${t24(by)}. ${pickOne}` },
        { v: t24(starts[k - 1]), tag: 'not-latest', text: `The ${t24(starts[k - 1])} ${ride} does get there in time. But there is a later one that works too. ${pickOne}` },
        { v: t24(at(j, k)), tag: 'arrive-not-leave', text: `${t24(at(j, k))} is when it gets to the ${stops[j]}. You found the best ${ride}. Now look up to the ${stops[0]} row. It leaves at ${t24(starts[k])}.` },
      ].map((x) => ({ ...x, visual })),
      hint: { text: `Look along the ${stops[j]} row. Find the last time that is not after ${t24(by)}. Then go up that column to the ${stops[0]}.`, visual: null },
      explain: { text: pickOne, visual },
    };
  }
  const i = rng.int(0, 2);
  const k = rng.int(0, 2);
  const [last, next] = [at(i, k), at(i, k + 1)];
  const now = rng.int(last + 3, next - 4);
  return {
    idea,
    kind: 'number',
    unit: 'minutes',
    prompt: say(`You get to the ${stops[i]} at ${t24(now)}. How many minutes until the next ${ride} leaves?`, `It is ${t24(now)} at the ${stops[i]}. How many minutes must you wait for the next ${ride}?`),
    visual,
    answer: next - now,
    slips: [
      ...hundred(now, next),
      { v: now - last, tag: 'missed-one', text: `That is how long ago the ${t24(last)} ${ride} left. It has gone. The next one leaves at ${t24(next)}. ${through(now, next)}` },
      { v: next - last, tag: 'gap-between', text: `${mins(next - last)} is the time from one ${ride} to the next. You got there after the ${t24(last)} ${ride} left, so your wait is shorter. ${through(now, next)}` },
    ],
    hint: { text: `Look along the ${stops[i]} row. Find the first time after ${t24(now)}. How far away is it?`, visual: null },
    explain: { text: `The next ${ride} leaves the ${stops[i]} at ${t24(next)}. ${through(now, next)}`, visual: span(now, next) },
  };
}

export default [level1, level2, level3, level4, level5];
