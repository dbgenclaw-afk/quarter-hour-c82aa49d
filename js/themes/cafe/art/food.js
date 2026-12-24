// Food for the counter, the shelf and the menu. Each one is drawn round
// (0, 0), about 90 wide, standing on y 50.

const PASTRY = '#E3B06E';
const PLATE = '<ellipse cy="48" rx="50" ry="7" fill="#fff"/><ellipse cy="50" rx="50" ry="6" fill="#E9D3D3"/><ellipse cy="47" rx="50" ry="6" fill="#fff"/>';
const shine = (d) => `<path d="${d}" stroke="#fff" stroke-width="6" opacity=".7" fill="none" stroke-linecap="round"/>`;
const wave = (d) => `<path d="${d}" stroke="#fff" stroke-width="3" stroke-dasharray="5 5" fill="none"/>`;

// Each kind gives its art and the point where the topping sits.
export const KINDS = [
  { id: 'cupcake', top: [0, -46], art: (c) => `<path d="M-34-2H34L25 46Q0 54-25 46Z" fill="#7FC7B0"/><path d="M-17 6-13 45M0 6V48M17 6 13 45" stroke="#5FAE95" stroke-width="4" stroke-linecap="round"/><path d="M-42 0C-50-24-28-34-24-34-22-56 22-56 24-34 28-34 50-24 42 0 20 9-20 9-42 0Z" fill="${c}"/>${wave('M-32-6C-14 0 14 0 32-6')}${shine('M-20-32Q-8-43 6-40')}` },
  { id: 'doughnut', top: [0, -30], art: (c) => `<path fill-rule="evenodd" d="M0-46A48 48 0 1 1 0 50 48 48 0 1 1 0-46ZM0-12A14 14 0 1 0 0 16 14 14 0 1 0 0-12Z" fill="${PASTRY}"/><path fill-rule="evenodd" d="M0-40C24-42 42-24 41-2 44 16 32 20 28 32 16 34 10 46-4 40-18 44-24 32-34 26-36 14-46 4-40-10-36-30-20-40 0-40ZM0-15A17 17 0 1 0 0 19 17 17 0 1 0 0-15Z" fill="${c}"/>${shine('M-29-12Q-24-26-12-30')}` },
  { id: 'cake', top: [2, -30], art: (c) => `${PLATE}<path d="M-42-10L42-30V44H-42Z" fill="#F8DEA9" stroke="#F8DEA9" stroke-width="4" stroke-linejoin="round"/><path d="M-44 14L44 6V20L-44 26Z" fill="${c}"/><path d="M-46-12L44-34V-18C36-8 32-20 24-12 16 0 12-14 4-6-4 6-10-8-18 0-26 10-32-4-46 4Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>${shine('M-34-11L-8-18')}` },
  { id: 'pancakes', plural: true, top: [0, -20], art: (c) => `${PLATE}${[34, 18, 2].map((y) => `<rect x="-42" y="${y - 7}" width="84" height="17" rx="8.5" fill="${PASTRY}"/><path d="M-34 ${y + 5}H34" stroke="#F9E2B4" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M-36-6C-34-22 34-22 36-6 38 6 30 10 27 2 22-4 18 0 18 12 18 28 6 28 6 12 6 2-2 0-6 6-8 16-20 18-20 6-22-2-36 6-36-6Z" fill="${c}"/>${shine('M-24-11Q-12-15 0-14')}` },
  { id: 'sundae', top: [0, -48], art: (c) => `<circle cx="-18" cy="-8" r="21" fill="${c}"/><circle cx="18" cy="-8" r="21" fill="#FFF8EA"/><circle cy="-28" r="22" fill="${c}"/>${shine('M-12-36Q-6-43 4-42')}<path d="M-46-4H46C44 20 24 30 8 32V42H22Q28 50 20 50H-20Q-28 50-22 42H-8V32C-24 30-44 20-46-4Z" fill="#BFE3EE"/><path d="M-34 4C-30 16-20 21-14 23" stroke="#fff" stroke-width="5" opacity=".8" fill="none" stroke-linecap="round"/>` },
  { id: 'biscuit', top: [0, 14], art: (c) => `<g fill="${PASTRY}">${Array.from({ length: 10 }, (_, i) => `<circle cx="${(36 * Math.cos(i * Math.PI / 5)).toFixed(1)}" cy="${(4 + 36 * Math.sin(i * Math.PI / 5)).toFixed(1)}" r="13"/>`).join('')}<circle cy="4" r="38"/></g><circle cy="4" r="35" fill="${c}"/><circle cy="4" r="29" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/>` },
  { id: 'jelly', top: [0, -36], art: (c) => `${PLATE}<path d="M-42 44C-40 20-36-6-28-22-24-38 24-38 28-22 36-6 40 20 42 44 28 50-28 50-42 44Z" fill="${c}"/><path d="M-16-26C-20 0-22 24-22 44M0-28V46M16-26C20 0 22 24 22 44" stroke="#fff" stroke-width="4" opacity=".4" fill="none"/>${shine('M-29 14Q-27-4-22-16')}` },
  { id: 'tart', top: [0, -20], art: (c) => `<path d="M-40 4C-36-30 36-30 40 4Z" fill="${c}"/>${shine('M-24-8Q-14-17 0-18')}<path d="M-48 0Q-42-8-36 0T-24 0-12 0 0 0 12 0 24 0 36 0 48 0L36 46Q0 52-36 46Z" fill="${PASTRY}"/><path d="M-28 12-22 42M-10 12-8 44M10 12 8 44M28 12 22 42" stroke="#C48D4C" stroke-width="4" stroke-linecap="round"/>` },
  { id: 'milkshake', top: [-4, -40], art: (c) => `<path d="M12-20L24-74H36" stroke="#E8606A" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-30-24H30L22 46Q0 52-22 46Z" fill="${c}"/><path d="M-34-20C-40-36-18-48-4-44 12-50 38-36 34-20Z" fill="#FFF8EA"/><path d="M-20-10-15 38" stroke="#fff" stroke-width="6" opacity=".7" stroke-linecap="round"/>${wave('M-28-22H28')}` },
];

export const FLAVOURS = [
  ['strawberry', '#F7B7BC'], ['vanilla', '#FFF1D2'], ['caramel', '#D79A5E'], ['blueberry', '#A9B4EE'], ['mango', '#FFC25C'],
  ['lime', '#BFDF85'], ['peach', '#FFC3A0'], ['raspberry', '#E8799A'], ['lemon', '#FFE67E'], ['grape', '#C5A2DF'],
].map(([id, colour]) => ({ id, colour }));

export const TOPPINGS = [
  ['a strawberry', '<path d="M0 2C-20-6-22-32 0-32 22-32 20-6 0 2Z" fill="#D9303F"/><path d="M-12-30Q0-44 12-30 0-24-12-30Z" fill="#4F9B52"/><path d="M-6-18v2M6-18v2M0-9v2" stroke="#FFE3A8" stroke-width="3" stroke-linecap="round"/>'],
  ['a cherry', '<path d="M2-16Q4-34 18-38" stroke="#6E8F4A" stroke-width="4" fill="none" stroke-linecap="round"/><circle cy="-8" r="13" fill="#C4283C"/><circle cx="-4" cy="-12" r="3.5" fill="#fff" opacity=".8"/>'],
  ['blueberries', '<g fill="#5468B8"><circle cx="-12" cy="-6" r="10"/><circle cx="12" cy="-6" r="10"/><circle cy="-18" r="10"/></g><g fill="#33437F"><circle cx="-12" cy="-8" r="3.5"/><circle cx="12" cy="-8" r="3.5"/><circle cy="-20" r="3.5"/></g>'],
  ['sprinkles', '<g stroke-width="5.5" stroke-linecap="round"><path d="M-22 6l7 4" stroke="#E8606A"/><path d="M-8-4l6-5" stroke="#1F7A63"/><path d="M8 4l7 3" stroke="#4F6FD0"/><path d="M20-2l3 7" stroke="#D98A1F"/><path d="M-20-6l-3 4" stroke="#7A58B5"/><path d="M-2 9l5 3" stroke="#C2458F"/></g>'],
  ['a star', '<path d="M0-34L7-20 22-18 11-7 14 8 0 1-14 8-11-7-22-18-7-20Z" fill="#FFC93C" stroke="#D9951C" stroke-width="3" stroke-linejoin="round"/>'],
  ['a heart', '<path d="M0 3C-28-14-20-34-8-32-2-32 0-26 0-24 0-26 2-32 8-32 20-34 28-14 0 3Z" fill="#E8486A"/><path d="M-11-24q2-3 5-2" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>'],
  ['a daisy', '<g fill="#fff" stroke="#E2C9CF" stroke-width="1.5"><ellipse cy="-24" rx="6.5" ry="10"/><ellipse cy="-24" rx="6.5" ry="10" transform="rotate(72 0 -12)"/><ellipse cy="-24" rx="6.5" ry="10" transform="rotate(144 0 -12)"/><ellipse cy="-24" rx="6.5" ry="10" transform="rotate(216 0 -12)"/><ellipse cy="-24" rx="6.5" ry="10" transform="rotate(288 0 -12)"/></g><circle cy="-12" r="6.5" fill="#F5B52E"/>'],
  ['a mint leaf', '<path d="M0 2C-24 2-30-16-26-28-12-28 0-18 0 2ZM0 2C20 2 26-12 24-22 10-22 0-14 0 2Z" fill="#4FAA72"/><path d="M-3-2-18-20M3-2 16-15" stroke="#2F7A4E" stroke-width="2.5" stroke-linecap="round"/>'],
].map(([id, art]) => ({ id, art }));

const kindOf = (id) => KINDS.find((k) => k.id === id);
const flavourOf = (id) => FLAVOURS.find((f) => f.id === id);
const toppingOf = (id) => TOPPINGS.find((t) => t.id === id);

// item: {kind, flavour, topping} by id
export function food(item, x, y, scale) {
  const kind = kindOf(item.kind);
  const [tx, ty] = kind.top;
  return `<g class="food" transform="translate(${x} ${y}) scale(${scale})"><g class="food-body">${kind.art(flavourOf(item.flavour).colour)}<g transform="translate(${tx} ${ty})">${toppingOf(item.topping).art}</g></g></g>`;
}
export const foodName = (item) => `${item.flavour} ${item.kind}`;
export const foodPhrase = (item) => `${kindOf(item.kind).plural ? '' : 'a '}${foodName(item)}`;
