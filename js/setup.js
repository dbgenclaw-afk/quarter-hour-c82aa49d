// First run, and later the same page for changing the name, year or look.

import { esc } from './text.js';
import { seg } from './parent.js';
import { FOCUS } from './store.js';

const YEARS = [3, 4, 5, 6].map((y) => [y, `Year ${y}`]);
const LOOKS = [['blocks', 'Block worlds'], ['cafe', 'Animal café']];

// iPhone and iPad Safari only: false means "in the browser, not on the Home Screen".
export const inSafariTab = () => navigator.standalone === false;

export function mountSetup(root, { profile, onDone, onBack, onFile }) {
  const editing = Boolean(profile);
  const form = { name: profile?.name || '', year: profile?.year || null, look: profile?.look || null, focus: [] };
  const row = (title, html) => `<div class="st"><b>${title}</b>${html}</div>`;
  root.innerHTML = `<main class="page setup">
    ${editing ? '<div class="page-top"><button type="button" class="sec" data-act="back">Back to settings</button></div>' : ''}
    <h1>${editing ? 'Name, year and look' : 'Set up this iPad'}</h1>
    <p class="lead">${editing ? 'The level of each skill stays where it is.' : 'Takes a minute. You can change any of it later.'}</p>
    ${!editing && inSafariTab() ? '<p class="tip-add"><b>Add this to the Home Screen first.</b> Tap Share, then Add to Home Screen. Open it from there and set it up, so everything stays together and works offline.</p>' : ''}
    <form class="sts" autocomplete="off">
      <label class="st"><b>First name</b><input name="name" maxlength="24" placeholder="Stays on this iPad" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" value="${esc(form.name)}"></label>
      ${row('School year', seg('School year', 'year', YEARS, form.year))}
      ${row('Look', seg('Look', 'look', LOOKS, form.look))}
      ${editing ? '' : row('Could use more help with', seg('Could use more help with', 'focus', FOCUS, form.focus))}
      <div class="setup-end"><button class="pri">${editing ? 'Save' : 'Start'}</button>${editing ? '' : '<p>The first two days work out the right level. They look like any other day.</p><button type="button" class="link" data-act="load">Load a copy instead</button>'}</div>
    </form>
    <p class="note" role="status"></p><div class="ask" hidden></div>
    <input type="file" accept=".json,application/json" hidden aria-label="Choose a saved copy">
  </main>`;
  const $ = (q) => root.querySelector(q);
  const note = (t) => { $('.note').textContent = t; };
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const { set: key, value } = b.dataset;
    if (key === 'focus') form.focus = form.focus.includes(value) ? form.focus.filter((f) => f !== value) : [...form.focus, value];
    else if (key === 'year') form.year = Number(value);
    else if (key === 'look') form.look = value;
    else if (b.dataset.act === 'back') { onBack(); return; } else if (b.dataset.act === 'load') { $('input[type=file]').click(); return; }
    if (key) {
      note('');
      root.querySelectorAll(`[data-set=${key}]`).forEach((x) => x.setAttribute('aria-pressed', String(key === 'focus' ? form.focus.includes(x.dataset.value) : String(form[key]) === x.dataset.value)));
    }
  };
  $('form').onsubmit = (e) => {
    e.preventDefault();
    form.name = $('input[name=name]').value.trim();
    const missing = [!form.name && 'a first name', !form.year && 'a school year', !form.look && 'a look'].filter(Boolean);
    if (missing.length) {
      note(`Just needs ${missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing.at(-1)}` : missing[0]}.`);
      if (!form.name) $('input[name=name]').focus();
      return;
    }
    document.activeElement?.blur();
    onDone(form);
  };
  $('input[type=file]').onchange = (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (file) onFile(file, $('.ask'), note);
  };
  return { destroy() { root.onclick = null; } };
}
