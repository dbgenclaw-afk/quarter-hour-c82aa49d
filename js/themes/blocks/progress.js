// Works out where the ship is from the number of completed days. No storage.
//
// One completed day builds one base. Five bases fill a world, six worlds make a
// round of 30 days. Then the next round starts at the first world with a new look.

export const BASES = 5;
export const WORLD_IDS = ['home', 'twin', 'frost', 'ember', 'deep', 'glow'];
export const ROUND = BASES * WORLD_IDS.length;
export const LOOKS = ['day', 'night', 'dawn'];

const whole = (n) => (Number.isFinite(Number(n)) ? Math.max(0, Math.floor(Number(n))) : 0);

export const lookOf = (round) => LOOKS[round % LOOKS.length];

// The place that a given number of completed days leads to.
export function place(visits) {
  const v = whole(visits);
  const inRound = v % ROUND;
  const round = Math.floor(v / ROUND);
  const world = Math.floor(inRound / BASES);
  return { visits: v, round, world, id: WORLD_IDS[world], base: (inRound % BASES) + 1, look: lookOf(round) };
}

// Finished bases on one world over all rounds, after a number of completed days.
export function builtOn(world, days) {
  const v = whole(days);
  const left = (v % ROUND) - world * BASES;
  return Math.floor(v / ROUND) * BASES + Math.min(BASES, Math.max(0, left));
}

// The newest finished version of a base (1 to 5), or null if it is not built yet.
export function newest(world, base, days) {
  const v = whole(days);
  const slot = world * BASES + base - 1;
  if (v <= slot) return null;
  const round = Math.floor((v - 1 - slot) / ROUND);
  return { round, world, id: WORLD_IDS[world], base, look: lookOf(round) };
}

// Everything a scene needs to know, from the shared ctx.
export function progress(ctx) {
  const activities = Array.isArray(ctx.activities) ? ctx.activities : [];
  const here = place(ctx.visits);
  const done = activities.filter((a) => a.done).length;
  const allDone = activities.length > 0 && done === activities.length;
  const days = here.visits + (allDone ? 1 : 0);
  const current = Math.min(Math.max(0, whole(ctx.current)), Math.max(0, activities.length - 1));
  const nextWorld = (here.world + 1) % WORLD_IDS.length;
  return {
    ...here,
    activities,
    done,
    allDone,
    days,
    current,
    nextWorld,
    next: place(here.visits + 1),
    built: WORLD_IDS.map((_, i) => builtOn(i, days)),
    minutes: activities.reduce((sum, a) => sum + (Number(a.minutes) || 0), 0),
  };
}
