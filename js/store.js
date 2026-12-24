// Everything the app remembers, in one versioned localStorage key.
// A second key holds the last copy that loaded cleanly, in case the first is damaged.

export const KEY = 'quarterhour.v1';
export const GOOD_KEY = `${KEY}.good`;
export const VERSION = 1;
export const KEEP = 2000;
const FILE_KIND = 'quarter-hour-copy';

export const LOOKS = ['blocks', 'cafe', 'plain'];
export const FOCUS = [['clock', 'Clocks'], ['fractions', 'Fractions'], ['tables', 'Tables']];
export const WEEKDAY_MINUTES = [10, 15, 20];
export const WEEKEND_MINUTES = [15, 20, 25];

export function createState(seed = Math.floor(Math.random() * 1e9)) {
  return {
    version: VERSION,
    seed,
    profile: null, // {name, year, look}
    settings: { weekday: 15, weekend: 20, focus: [], testWording: true },
    placement: { days: [], levels: {}, runs: {}, done: false },
    start: {}, // level each skill was last known to begin a run at
    mark: {}, // number of the entry that run begins after
    count: 0, // entries ever written
    history: [],
    days: {}, // date: {ms, done}
    today: null,
  };
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isCount = (v) => Number.isSafeInteger(v) && v >= 0;
const isLevel = (v) => Number.isSafeInteger(v) && v >= 1 && v <= 20;
const mapOf = (v, ok) => isObject(v) && Object.values(v).every(ok);
export function isDate(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
function need(ok, what) {
  if (!ok) throw new TypeError(`Saved data: ${what}`);
}

const goodEntry = (e) => isObject(e) && typeof e.skill === 'string' && isLevel(e.level) && isDate(e.date)
  && typeof e.firstTry === 'boolean' && typeof e.hint === 'boolean' && isCount(e.n)
  && (e.tag === undefined || typeof e.tag === 'string');

function goodToday(t) {
  return isObject(t) && isDate(t.date) && isCount(t.index) && Array.isArray(t.activities) && t.activities.length > 0
    && t.index <= t.activities.length
    && t.activities.every((a) => isObject(a) && typeof a.skill === 'string' && Array.isArray(a.questions) && a.questions.length > 0
      && a.questions.every(isObject) && Array.isArray(a.extras) && a.minutes > 0)
    && (t.cur === null || (isObject(t.cur) && isObject(t.cur.ref) && isCount(t.cur.i) && Number.isFinite(t.cur.ms) && Array.isArray(t.cur.used)))
    && !(t.cur && t.index >= t.activities.length);
}

// Returns a clean state or throws. One odd history entry is dropped, not fatal.
export function validate(raw) {
  need(isObject(raw), 'not a record');
  need(raw.version === VERSION, `version ${raw.version}`);
  const s = { ...createState(0), ...Object.fromEntries(Object.entries(raw).filter(([k]) => k in createState(0))) };
  need(isCount(s.seed), 'seed');
  if (s.profile !== null) {
    const p = s.profile;
    need(isObject(p) && typeof p.name === 'string' && p.name.trim() && p.name.length <= 40, 'name');
    need([3, 4, 5, 6].includes(p.year), 'year');
    need(LOOKS.includes(p.look), 'look');
  }
  need(isObject(s.settings), 'settings');
  s.settings = { ...createState(0).settings, ...s.settings };
  need(WEEKDAY_MINUTES.includes(s.settings.weekday) && WEEKEND_MINUTES.includes(s.settings.weekend), 'minutes');
  need(Array.isArray(s.settings.focus) && s.settings.focus.every((f) => FOCUS.some(([id]) => id === f)), 'focus');
  need(typeof s.settings.testWording === 'boolean', 'test wording');
  const p = s.placement;
  need(isObject(p) && Array.isArray(p.days) && p.days.every(isDate) && mapOf(p.levels, isLevel)
    && mapOf(p.runs, Number.isSafeInteger) && typeof p.done === 'boolean', 'placement');
  need(mapOf(s.start, isLevel) && mapOf(s.mark, isCount) && isCount(s.count), 'levels');
  need(Array.isArray(s.history), 'history');
  s.history = s.history.filter(goodEntry).slice(-KEEP);
  need(isObject(s.days) && Object.entries(s.days).every(([d, v]) => isDate(d) && isObject(v)
    && Number.isFinite(v.ms) && v.ms >= 0 && typeof v.done === 'boolean'), 'days');
  if (!goodToday(s.today)) s.today = null; // the day simply starts again
  return s;
}

function read(storage, key) {
  try {
    const text = storage.getItem(key);
    return text === null ? null : validate(JSON.parse(text));
  } catch {
    return null;
  }
}

export function load(storage) {
  const state = read(storage, KEY);
  if (state) {
    try { storage.setItem(GOOD_KEY, JSON.stringify(state)); } catch { /* the main copy is still fine */ }
    return state;
  }
  return read(storage, GOOD_KEY) || createState();
}

export function save(storage, state) {
  try {
    storage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function erase(storage) {
  storage.removeItem(KEY);
  storage.removeItem(GOOD_KEY);
  return createState();
}

export function toCopy(state, date) {
  return JSON.stringify({ kind: FILE_KIND, saved: date, state }, null, 1);
}

export function fromCopy(text) {
  const raw = JSON.parse(text);
  need(isObject(raw) && raw.kind === FILE_KIND && isDate(raw.saved), 'not a saved copy');
  const state = validate(raw.state);
  need(state.profile, 'no name');
  return { saved: raw.saved, state };
}
