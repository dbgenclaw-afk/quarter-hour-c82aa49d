// Shared plumbing for every scene: the root element, measuring, taps on the
// plush animals, animation, and one destroy() that stops everything.

export const PHONE = 600;

export function createStage(el, ctx, name) {
  const root = document.createElement('div');
  root.className = `cafe cafe-${name}${ctx.calm ? ' calm' : ''}`;
  el.replaceChildren(root);
  const calm = Boolean(ctx.calm) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop = new AbortController();
  const running = new Set();
  const timers = new Set();
  const cleanups = [];
  let alive = true;
  let draw = null;
  let frame = 0;
  let size = '';

  const stage = {
    root,
    calm,
    get alive() { return alive; },
    on(target, type, fn, options = {}) { target.addEventListener(type, fn, { ...options, signal: stop.signal }); },
    onDestroy(fn) { cleanups.push(fn); },
    after(ms, fn) {
      const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms);
      timers.add(id);
      return id;
    },
    every(ms, fn) { const id = setInterval(fn, ms); cleanups.push(() => clearInterval(id)); },
    // Movement becomes a short fade when things should stay calm.
    play(node, frames, options) {
      if (!node || !alive) return null;
      const a = calm
        ? node.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 350, delay: options.delay || 0, fill: 'backwards' })
        : node.animate(frames, options);
      running.add(a);
      const forget = () => running.delete(a);
      a.addEventListener('finish', forget);
      a.addEventListener('cancel', forget);
      return a;
    },
    finishAll() { [...running].forEach((a) => { if (a.effect.getTiming().iterations === Infinity) a.cancel(); else a.finish(); }); },
    // fn({w, h, safe, phone, tall}) lays the scene out again whenever the size changes.
    layout(fn) {
      draw = fn;
      stage.redraw();
      const watch = new ResizeObserver(() => {
        const next = `${root.clientWidth}x${root.clientHeight}`;
        if (next === size) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(stage.redraw);
      });
      watch.observe(root);
      cleanups.push(() => watch.disconnect());
      // Text widths change when the fonts arrive. If they are here already, leave
      // the art alone: drawing it again would stop anything that is moving.
      const fonts = ['400 40px Bomb', '500 20px Atkinson'];
      if (!fonts.every((f) => document.fonts.check(f))) {
        Promise.all(fonts.map((f) => document.fonts.load(f))).then(() => { if (alive) stage.redraw(); }, () => {});
      }
    },
    redraw() {
      if (!alive || !draw) return;
      const w = root.clientWidth;
      const h = root.clientHeight;
      if (!w || !h) return;
      size = `${w}x${h}`;
      const css = getComputedStyle(root);
      const px = (v) => parseFloat(css.getPropertyValue(v)) || 0;
      const safe = { top: px('padding-top'), right: px('padding-right'), bottom: px('padding-bottom'), left: px('padding-left') };
      draw({ w, h, safe, phone: Math.min(w, h) < PHONE, tall: h >= w });
    },
    destroy() {
      if (!alive) return;
      alive = false;
      stop.abort();
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      [...running].forEach((a) => a.cancel());
      cleanups.forEach((fn) => fn());
      root.remove();
    },
  };

  // Only the animals themselves take taps; the rest of the art lets them through.
  stage.on(root, 'pointerdown', (e) => {
    const body = e.target.closest?.('.plush')?.firstElementChild;
    if (body) squish(stage, body);
  });
  return stage;
}

export function squish(stage, body, options = {}) {
  body.getAnimations().filter((a) => a.id === 'squish').forEach((a) => a.cancel());
  const a = stage.play(body, [
    { transform: 'scale(1, 1)' },
    { transform: 'scale(1.14, .8)', offset: 0.25 },
    { transform: 'scale(.94, 1.08)', offset: 0.55 },
    { transform: 'scale(1.03, .97)', offset: 0.8 },
    { transform: 'scale(1, 1)' },
  ], { duration: 600, easing: 'ease-out', ...options });
  if (a) a.id = 'squish';
  return a;
}

// A slow blink now and then, so the cafe feels lived in.
export function blinking(stage) {
  if (stage.calm) return;
  let turn = 0;
  stage.every(1700, () => {
    if (document.hidden) return;
    const all = [...stage.root.querySelectorAll('.plush .eye-open')];
    if (!all.length || stage.root.classList.contains('dark')) return;
    const eyes = all[(turn++ * 2) % all.length];
    stage.play(eyes, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)', offset: 0.5 }, { transform: 'scaleY(1)' }], { duration: 200 });
  });
}

export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const place = (node, { left, top, width }) => {
  if (left !== undefined) node.style.left = `${left.toFixed(1)}px`;
  if (top !== undefined) node.style.top = `${top.toFixed(1)}px`;
  if (width !== undefined) node.style.width = `${width.toFixed(1)}px`;
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
