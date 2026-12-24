// Finds themes and content. Anything missing or broken falls back quietly,
// so one bad file can never leave a child with a blank screen.

import plain from './themes/plain/index.js';
import stub from './stub.js';

const THEMES = {
  plain: () => Promise.resolve({ default: plain }),
  blocks: () => import('./themes/blocks/index.js'),
  cafe: () => import('./themes/cafe/index.js'),
};
const CONTENT = {
  reading: () => import('./content/reading/index.js'),
  words: () => import('./content/words/index.js'),
};
const PARTS = ['home', 'backdrop', 'reward', 'finish', 'collection'];

export async function loadTheme(id) {
  try {
    const theme = (await THEMES[id]()).default;
    if (PARTS.every((p) => typeof theme[p] === 'function') && theme.css) return theme;
  } catch { /* not here yet */ }
  return plain;
}

export async function loadContent() {
  const found = {};
  for (const [id, get] of Object.entries(CONTENT)) {
    try {
      const mod = (await get()).default;
      if (typeof mod.activity === 'function' && mod.levels.length) found[id] = mod;
    } catch { /* not here yet */ }
  }
  if (!found.reading) found.reading = stub;
  return found;
}

export { plain, stub };
