// Skills and their ordered levels. Codes are from the Australian Curriculum v9.

const L = (year, code, title) => ({ year, code, title });

const defs = {
  clock: ['Clocks', [
    L(3, 'AC9M3M04', "O'clock and half past"),
    L(3, 'AC9M3M04', 'Quarter past and quarter to'),
    L(3, 'AC9M3M04', 'Five-minute times'),
    L(3, 'AC9M3M04', 'Times to the minute'),
    L(3, 'AC9M3M04', 'Minutes to the hour'),
    L(4, 'AC9M4M03', 'am and pm'),
    L(5, 'AC9M5M03', '24-hour time'),
  ]],
  duration: ['How long', [
    L(3, 'AC9M3M03', 'Inside one hour'),
    L(4, 'AC9M4M03', 'Crossing the hour'),
    L(4, 'AC9M4M03', 'Finding the start time'),
    L(4, 'AC9M4M03', 'Crossing noon'),
    L(6, 'AC9M6M03', 'Timetables'),
  ]],
  tables: ['Times tables', [
    L(3, 'AC9M3A03', '2, 5 and 10 times tables'),
    L(3, 'AC9M3A03', '3 and 4 times tables'),
    L(4, 'AC9M4A02', '6 and 9 times tables'),
    L(4, 'AC9M4A02', '7 and 8 times tables'),
    L(4, 'AC9M4A02', 'Mixed tables to 10 x 10'),
    L(4, 'AC9M4A02', 'Related division'),
    L(4, 'AC9M4N05', 'Multiples of 10'),
  ]],
  fractions: ['Fractions', [
    L(3, 'AC9M3N02', 'Unit fractions and the whole'),
    L(3, 'AC9M3N02', 'Fraction of a set'),
    L(4, 'AC9M4N03', 'Equivalent fractions'),
    L(4, 'AC9M4N04', 'Mixed numerals and number lines'),
    L(5, 'AC9M5N03', 'Compare and order'),
    L(5, 'AC9M5N05', 'Add and subtract, same denominator'),
    L(5, 'AC9M5N05', 'Add and subtract, related denominators'),
  ]],
  unknowns: ['Missing numbers', [
    L(3, 'AC9M3A01', 'Missing numbers in + and -'),
    L(4, 'AC9M4A01', 'Larger numbers and balanced sides'),
    L(5, 'AC9M5A02', 'Missing numbers in x and /'),
    L(6, 'AC9M6A02', 'Two steps and brackets'),
  ]],
  number: ['Number', [
    L(3, 'AC9M3N01', 'Place value'),
    L(3, 'AC9M3N03', 'Add and subtract'),
    L(4, 'AC9M4N08', 'Money'),
    L(5, 'AC9M5N06', 'Larger multiplication'),
    L(5, 'AC9M5N02', 'Factors and multiples'),
  ]],
};

export const SKILLS = Object.entries(defs).map(([id, [name, levels]]) => ({
  id,
  name,
  levels: levels.map((l, i) => ({ level: i + 1, ...l })),
}));

export const SKILL_IDS = SKILLS.map((s) => s.id);

export function getSkill(id) {
  const skill = SKILLS.find((s) => s.id === id);
  if (!skill) throw new RangeError(`Unknown skill: ${id}`);
  return skill;
}

export function maxLevel(id) {
  return getSkill(id).levels.length;
}

export function levelInfo(id, level) {
  const info = getSkill(id).levels[level - 1];
  if (!info) throw new RangeError(`Unknown level: ${id} ${level}`);
  return info;
}

// A sensible first level for a school year: the first level of that year,
// or the last one before it when the skill has none for that year.
export function startLevel(id, year) {
  const { levels } = getSkill(id);
  const same = levels.find((l) => l.year === year);
  if (same) return same.level;
  const before = levels.filter((l) => l.year < year);
  return before.length ? before[before.length - 1].level : 1;
}
