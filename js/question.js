// The question screen. Layout by data-layout:
//   split    picture left, answers right, prompt across the top
//   words    no picture: prompt left, answers right
//   clock    the dial you set left, the rest right
//   passage  text left, question right

import { fmt, esc } from './text.js';
import { drawVisual } from './visuals.js';
import { mountDial } from './dial.js';
import { hasEntry, sayEntry } from './day.js';

const MAX_DIGITS = 6;
const EMPTY = {
  choice: 'Pick one first. A guess is fine.',
  number: 'Put in a number first. A guess is fine.',
  clockset: 'Move a hand first. A guess is fine.',
};

const spaced = (s) => (s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, '\u00a0'));

export function keypad() {
  const key = (k, label, sign = k) => `<button type="button" class="q-key" data-key="${k}"${label ? ` aria-label="${label}"` : ''}>${sign}</button>`;
  return `<div class="q-pad" role="group" aria-label="Number pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(n)).join('')}`
    + `${key('clear', '', 'Clear')}${key(0)}${key('back', 'Delete one', '<svg viewBox="0 0 32 24" width="34" height="26" aria-hidden="true"><path d="M10 3h18v18H10L2 12zM15 8l8 8M23 8l-8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')}</div>`;
}
export function typeKey(now, key) {
  if (key === 'clear') return '';
  if (key === 'back') return now.slice(0, -1);
  if (!/^\d$/.test(key) || now.length >= MAX_DIGITS) return now;
  return now === '0' ? key : now + key;
}

function optionShape(options) {
  const longest = Math.max(...options.map((o) => o.length));
  if (longest <= 5) return 'big';
  if (longest <= 8) return 'short';
  return longest <= 17 ? 'mid' : 'long';
}

function answerLead(q) {
  const unit = q.unit ? ` ${q.unit}` : '';
  const said = q.kind === 'number' ? spaced(String(q.answer)) : String(q.answer);
  return /^[\d$]/.test(said) && said.length <= 24 ? `Yes, ${said}${unit}.` : 'Yes, that\u2019s it.';
}

/* opts: {q, passage, meta, cur, followUp, onEntry(entry), onCheck(), onHelp(), onNext()}
   cur is the live {entry, help, result} object; outcome() gives the words for a finished question. */
export function mountQuestion(root, opts) {
  const { q, passage, cur } = opts;
  const own = drawVisual(q.visual);
  const layout = passage ? 'passage' : q.kind === 'clockset' ? 'clock' : own ? 'split' : 'words';
  const shape = q.kind === 'choice' ? optionShape(q.options) : '';

  const head = `<header class="q-head"><p class="q-meta">${esc(opts.meta)}</p><h1 class="q-prompt" tabindex="-1">${fmt(q.prompt)}</h1></header>`;
  const text = passage ? `<article class="q-passage" tabindex="0" aria-label="${esc(passage.title)}"><h2>${esc(passage.title)}</h2>${passage.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</article>` : '';
  const picture = layout === 'clock'
    ? '<div class="q-dial"></div><div class="steppers" role="group" aria-label="Move the minutes"></div><p class="q-tip">Drag a hand, or tap the minutes.</p>'
    : passage ? '' : `<div class="q-visual"${own ? '' : ' hidden'}>${own}</div>`;
  const answers = q.kind === 'choice'
    ? `<div class="q-options" data-shape="${shape}" data-count="${q.options.length}" role="group" aria-label="Answers">${q.options.map((o, i) => `<button type="button" class="q-option" data-i="${i}" aria-pressed="false">${fmt(o)}</button>`).join('')}</div>`
    : q.kind === 'number' ? `<div class="q-entry" role="status" aria-label="Your answer"><span class="q-digits"></span>${q.unit ? `<span class="q-unit">${esc(q.unit)}</span>` : ''}</div>${keypad()}` : '';
  const feedback = '<div class="q-feedback" aria-live="polite"></div>';
  const lowLeft = q.kind === 'number'; // the pad needs the room on the right
  root.innerHTML = `<section class="q-screen" data-layout="${layout}" data-kind="${q.kind}">
    <div class="q-scroll">
      ${layout === 'split' ? head : ''}
      <div class="q-left">${text}${layout === 'words' ? head : ''}${picture}${lowLeft ? feedback : ''}</div>
      <div class="q-right">${layout === 'clock' || layout === 'passage' ? head : ''}${answers}${lowLeft ? '' : feedback}</div>
    </div>
    <div class="q-actions"><button type="button" class="q-check">Check answer</button><button type="button" class="q-next" hidden>Next</button><button type="button" class="q-help">Show me how</button></div>
  </section>`;

  const $ = (s) => root.querySelector(s);
  const box = $('.q-feedback');
  const checkButton = $('.q-check');
  const nextButton = $('.q-next');
  const helpButton = $('.q-help');
  let dial = null;
  if (layout === 'clock') {
    dial = mountDial($('.q-dial'), $('.steppers'), { entry: cur.entry, onChange: (t) => { opts.onEntry(t); nudge(''); } });
  }

  function say(lead, words, picHtml = '', tone = '') {
    box.dataset.tone = tone;
    box.innerHTML = lead || words
      ? `<div class="q-words"><p>${lead ? `<b>${fmt(lead)}</b> ` : ''}${fmt(words)}</p></div>${picHtml ? `<div class="q-side">${picHtml}</div>` : ''}` : '';
  }
  let nudged = false;
  function nudge(words) {
    if (words) { say('', words); nudged = true; return; }
    if (nudged) { nudged = false; draw(); }
  }

  function drawEntry() {
    if (q.kind === 'choice') {
      root.querySelectorAll('.q-option').forEach((b) => {
        const o = q.options[Number(b.dataset.i)];
        b.setAttribute('aria-pressed', String(cur.entry === o));
        if (!cur.result) return;
        b.disabled = true;
        if (o === String(q.answer)) {
          b.dataset.state = 'answer';
          if (!b.querySelector('.q-tick')) b.insertAdjacentHTML('beforeend', '<svg class="q-tick" viewBox="0 0 24 24" role="img" aria-label="The answer"><path d="M4 13l5 5L20 6"/></svg>');
        }
      });
    } else if (q.kind === 'number') {
      const digits = $('.q-digits');
      digits.textContent = spaced(cur.entry || '');
      digits.classList.toggle('empty', !cur.entry);
      if (cur.result) root.querySelectorAll('.q-key').forEach((b) => { b.disabled = true; });
    }
  }

  // The picture goes in the main spot when that is free, otherwise beside the words.
  function place(visual, reveal) {
    const drawn = drawVisual(visual, reveal);
    const slot = $('.q-visual');
    if (!slot) return drawn;
    if (!drawn) {
      slot.innerHTML = own;
      slot.hidden = !own;
      return '';
    }
    const same = JSON.stringify(visual) === JSON.stringify(q.visual);
    if (reveal || !own || same) {
      slot.innerHTML = drawn;
      slot.hidden = false;
      return '';
    }
    slot.innerHTML = own;
    return drawn;
  }

  function draw() {
    drawEntry();
    const done = Boolean(cur.result);
    checkButton.hidden = done;
    nextButton.hidden = !done;
    helpButton.hidden = done;
    if (done) {
      const r = opts.outcome();
      dial?.lock();
      nextButton.textContent = opts.followUp() ? 'Try one like it' : 'Next';
      if (r.correct) say(answerLead(q), r.text, dial ? '' : place(r.visual, true), 'yes');
      else {
        const lead = r.shown ? 'Here\u2019s how it works.' : dial ? `You set ${sayEntry(cur.entry)}.` : 'Not yet.';
        say(lead, r.text, place(r.visual, true), 'look');
      }
    } else if (cur.help) {
      helpButton.textContent = 'Show me the answer';
      say('', q.hint.text, place(q.hint.visual, false), 'hint');
    } else say('', '');
  }

  function check() {
    if (cur.result) return;
    if (!hasEntry(q, cur.entry)) { nudge(EMPTY[q.kind]); return; }
    nudged = false;
    opts.onCheck();
    draw();
    settle();
  }
  // Keep the words and the next button in reach on small screens.
  function settle() {
    const scroller = $('.q-scroll');
    if (getComputedStyle(scroller).display === 'contents') box.scrollTop = 0;
    else {
      const a = box.getBoundingClientRect();
      const b = scroller.getBoundingClientRect();
      if (a.bottom > b.bottom) scroller.scrollTop += Math.min(a.bottom - b.bottom + 12, a.top - b.top - 12);
      else if (a.top < b.top) scroller.scrollTop -= b.top - a.top + 12;
    }
    if (cur.result) nextButton.focus({ preventScroll: true });
  }

  function enter(value) {
    if (cur.result) return;
    opts.onEntry(value);
    nudge('');
    drawEntry();
  }
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.i !== undefined) enter(q.options[Number(b.dataset.i)]);
    else if (b.dataset.key !== undefined) enter(typeKey(cur.entry || '', b.dataset.key));
    else if (b === checkButton) check();
    else if (b === nextButton) { nextButton.disabled = true; opts.onNext(); }
    else if (b === helpButton) { nudged = false; opts.onHelp(); draw(); settle(); }
  };
  const onKey = (e) => {
    if (q.kind !== 'number' || cur.result || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) enter(typeKey(cur.entry || '', e.key));
    else if (e.key === 'Backspace') { e.preventDefault(); enter(typeKey(cur.entry || '', 'back')); }
    else if (e.key === 'Enter' && !e.target.closest?.('button')) check();
  };
  document.addEventListener('keydown', onKey);

  const passageBox = $('.q-passage');
  const more = () => passageBox.classList.toggle('more', passageBox.scrollHeight - passageBox.scrollTop - passageBox.clientHeight > 12);
  let watch = null;
  if (passageBox) {
    passageBox.addEventListener('scroll', more, { passive: true });
    watch = new ResizeObserver(more);
    watch.observe(passageBox);
    if (opts.passageTop) passageBox.scrollTop = opts.passageTop;
  }
  draw();
  (cur.result ? nextButton : $('.q-prompt')).focus({ preventScroll: true });
  return {
    passageTop: () => passageBox?.scrollTop || 0,
    destroy() {
      document.removeEventListener('keydown', onKey);
      watch?.disconnect();
      root.onclick = null;
    },
  };
}
