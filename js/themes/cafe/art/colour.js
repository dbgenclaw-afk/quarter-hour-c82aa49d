// Small colour helpers for the plush shading.
const rgb = (hex) => {
  const h = hex.length < 5 ? '#' + [...hex.slice(1)].map((q) => q + q).join('') : hex;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
};
export const lighter = (hex, t) => `rgb(${rgb(hex).map((v) => Math.round(v + (255 - v) * t))})`;
export const darker = (hex, t) => `rgb(${rgb(hex).map((v) => Math.round(v * t))})`;
