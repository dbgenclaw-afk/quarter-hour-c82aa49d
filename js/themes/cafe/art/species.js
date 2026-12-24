// How each plush animal is drawn. Everything sits round (0, 0): the egg body
// runs from y -104 to 100 and x -100 to 100.
//
//   c, b, d   main, light and dark colours
//   under     drawn behind the body (ears, wings, shells); part of the silhouette
//   over      drawn on top of the body and also part of the silhouette
//   face      markings under the nose and eyes
//   nose      nose, beak and mouth
//   eyes      {x, y, light}; light = white eyes for dark faces
//   belly     false to leave the tummy patch off
//   cheeks    false for none, or how strong the blush is
//   fit       [dx, dy, scale] for a smaller body inside a shell
//   top       highest point, for layout
//
// Each part is a function of k: {f, c, b, d, g(colour), clip}. k.f is the
// shaded body fill, k.g makes a shaded fill from another colour and k.clip
// is a clip path the shape of the body.

const INK = '#2B1C22';
const pair = (fn) => fn(-1) + fn(1);
const mirror = (s) => `${s}<g transform="scale(-1 1)">${s}</g>`;
const line = (d, w = 5, colour = INK) =>
  `<path d="${d}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const smile = (y, x = 16, dip = 10) => line(`M${-x} ${y}C${-x / 2} ${y + dip} ${x / 2} ${y + dip} ${x} ${y}`);
const tinyMouth = (y, colour = INK) => line(`M-9 ${y}q9 7 18 0`, 4, colour);
const catMouth = (y) => line(`M0 ${y - 6}V${y}M-13 ${y}q6.5 9 13 0q6.5 9 13 0`, 4);

export const SPECIES = {
  koala: {
    c: '#A9B3BF', b: '#EEF1F3', d: '#6F7A88', top: -106,
    under: (k) => pair((q) => `<circle cx="${q * 80}" cy="-66" r="38" fill="${k.f}"/><circle cx="${q * 82}" cy="-64" r="21" fill="#F6C6CB"/>`),
    nose: () => '<path d="M0-22C15-22 18 0 16 14 12 24-12 24-16 14-18 0-15-22 0-22Z" fill="#3E4650"/>',
  },
  bear: {
    c: '#C98B5E', b: '#F3DFC2', d: '#8A5636', top: -112,
    under: (k) => pair((q) => `<circle cx="${q * 62}" cy="-84" r="27" fill="${k.f}"/><circle cx="${q * 62}" cy="-84" r="13" fill="${k.b}"/>`),
    nose: (k) => `<ellipse cy="8" rx="25" ry="19" fill="${k.b}"/><ellipse rx="9" ry="6.5" fill="${INK}"/>${line('M0 6v7M-9 16q9 6 18 0', 4)}`,
  },
  lamb: {
    c: '#F7EFE2', b: '#5D4A46', d: '#D9CBB8', top: -106, belly: false, eyes: { x: 24, y: -16, light: true },
    under: (k) => pair((q) => `<ellipse cx="${q * 92}" cy="-34" rx="30" ry="16" fill="${k.b}" transform="rotate(${q * -24} ${q * 92} -34)"/>`),
    face: (k) => `<path d="M0-62C44-62 60-34 58-2 54 34 26 42 0 42-26 42-54 34-58-2-60-34-44-62 0-62Z" fill="${k.b}"/>`,
    over: (k) => `<g fill="${k.f}">${[-40, -14, 14, 40].map((x, i) => `<circle cx="${x}" cy="${i === 1 || i === 2 ? -74 : -66}" r="19"/>`).join('')}</g>`,
    nose: () => `<ellipse cy="4" rx="8" ry="6" fill="#F6C6CB"/>${tinyMouth(14, '#F6C6CB')}`,
  },
  frog: {
    c: '#7DBB6A', b: '#E9F3C9', d: '#4F8A43', top: -124, eyes: { x: 44, y: -90 }, cheeks: false,
    under: (k) => pair((q) => `<circle cx="${q * 44}" cy="-92" r="30" fill="${k.f}"/>`),
    nose: () => line('M-34-30C-18-10 18-10 34-30'),
  },
  axolotl: {
    c: '#F6A6B5', b: '#FCE3E3', d: '#D9566F', top: -110, cheeks: 0.75,
    under: (k) => pair((q) => [-30, 0, 30].map((a) => `<path d="M0 0C-8-26-6-44 0-60 8-44 10-26 0 0Z" fill="${k.d}" stroke="${k.d}" stroke-width="12" stroke-linejoin="round" transform="translate(${q * 78} -44) rotate(${q * (66 + a)})"/>`).join('')),
    nose: () => smile(2),
  },
  fox: {
    c: '#EE8A4A', b: '#FFF3E3', d: '#A94E1D', top: -132, belly: false,
    under: (k) => pair((q) => `<path d="M${q * 88}-46 ${q * 84}-126 ${q * 26}-94Z" fill="${k.f}" stroke="${k.c}" stroke-width="8" stroke-linejoin="round"/><path d="M${q * 76}-70 ${q * 74}-106 ${q * 46}-90Z" fill="${k.d}"/>`),
    face: (k) => `<path d="M-94-10C-60-20-24-4 0 16 24-4 60-20 94-10 104 74 62 98 0 98-62 98-104 74-94-10Z" fill="${k.b}"/>`,
    nose: () => `<ellipse cy="12" rx="8" ry="6" fill="${INK}"/>${tinyMouth(24)}`,
  },
  duck: {
    c: '#FFD25E', b: '#FFF1C4', d: '#E88A1A', top: -132,
    under: (k) => `<path d="M-6-100C-16-128 8-134 4-116 14-132 30-118 12-100Z" fill="${k.c}"/>`,
    nose: (k) => `<path d="M-24 6C-10-8 10-8 24 6 14 22-14 22-24 6Z" fill="${k.d}"/>`,
  },
  rabbit: {
    c: '#C9A68F', b: '#FBEFE2', d: '#EFB3B6', top: -160,
    under: (k) => `<path d="M-64-78C-84-124-74-160-54-158-32-156-20-122-20-90Z" fill="${k.f}"/><path d="M-57-92C-68-122-63-144-53-143-41-141-34-118-33-98Z" fill="${k.d}"/>`
      + `<path d="M20-90C16-126 34-152 60-148 94-142 116-106 108-74 103-56 88-60 84-74 80-90 72-98 64-84Z" fill="${k.f}"/><path d="M72-134C94-124 106-100 101-78 98-70 93-72 91-80 87-98 80-108 68-110Z" fill="${k.d}"/>`,
    face: (k) => `<ellipse cx="-12" cy="14" rx="17" ry="14" fill="${k.b}"/><ellipse cx="12" cy="14" rx="17" ry="14" fill="${k.b}"/>`,
    nose: () => `<rect x="-6" y="16" width="12" height="13" rx="3.5" fill="#fff" stroke="#D9BFAE" stroke-width="1.5"/><path d="M0 17v11" stroke="#D9BFAE" stroke-width="1.5"/><path d="M-9-2Q0-8 9-2 6 8 0 8-6 8-9-2Z" fill="#D9707E"/>${line('M0 8v6M-13 15q6.5 7 13 0q6.5 7 13 0', 4)}`,
  },
  penguin: {
    c: '#5B86BD', b: '#FFFDF8', d: '#F2A03D', top: -106, belly: false,
    under: (k) => pair((q) => `<path d="M${q * 86}-22C${q * 116}-10 ${q * 134} 34 ${q * 126} 58 ${q * 112} 64 ${q * 94} 46 ${q * 84} 30Z" fill="${k.g('#4A70A3')}"/>`) + pair((q) => `<ellipse cx="${q * 34}" cy="96" rx="27" ry="12" fill="${k.d}"/>`),
    face: (k) => `<path d="M0-44C14-68 62-64 66-20 68 6 62 20 66 44 66 82 36 97 0 97-36 97-66 82-66 44-62 20-68 6-66-20-62-64-14-68 0-44Z" fill="${k.b}"/>`,
    nose: (k) => `<path d="M-15-2Q0-13 15-2 8 14 0 16-8 14-15-2Z" fill="${k.d}"/><path d="M-12 1Q0 6 12 1" stroke="#B86A12" stroke-width="2.5" fill="none"/>`,
  },
  pig: {
    c: '#F7B3BA', b: '#FBD3D6', d: '#D9707E', top: -116, cheeks: 0.75,
    under: (k) => pair((q) => `<path d="M${q * 84}-54C${q * 96}-92 ${q * 84}-114 ${q * 70}-114 ${q * 54}-110 ${q * 42}-100 ${q * 34}-90Z" fill="${k.d}"/>`),
    nose: (k) => `<ellipse cy="8" rx="26" ry="18" fill="${k.d}"/>${pair((q) => `<ellipse cx="${q * 9}" cy="8" rx="4" ry="6" fill="#7A2F3C"/>`)}${tinyMouth(33)}`,
  },
  cat: {
    c: '#F3AE5B', b: '#FFF3E0', d: '#C9752B', top: -136,
    under: (k) => `${line('M66 84C112 88 126 54 112 30 104 16 118 2 124 4', 20, '#F3AE5B')}${line('M117 56l-20-4M114 28l-13 7', 7, '#C9752B')}`
      + pair((q) => `<path d="M${q * 84}-50C${q * 88}-90 ${q * 84}-124 ${q * 74}-132 ${q * 56}-124 ${q * 34}-104 ${q * 22}-92Z" fill="${k.f}" stroke="${k.c}" stroke-width="6" stroke-linejoin="round"/><path d="M${q * 74}-72C${q * 76}-94 ${q * 74}-108 ${q * 70}-114 ${q * 60}-108 ${q * 50}-98 ${q * 44}-90Z" fill="#F6B9B4"/>`),
    face: (k) => `${line('M0-98V-62M-22-94V-70M22-94V-70', 9, k.d)}${pair((q) => line(`M${q * 95}-6L${q * 78}-4M${q * 97} 34L${q * 80} 30`, 8, k.d))}<ellipse cx="-12" cy="13" rx="17" ry="14" fill="${k.b}"/><ellipse cx="12" cy="13" rx="17" ry="14" fill="${k.b}"/>`,
    nose: () => `<path d="M-8-3H8L0 7Z" fill="#D9707E" stroke="#D9707E" stroke-width="3" stroke-linejoin="round"/>${catMouth(14)}${pair((q) => line(`M${q * 40} 12L${q * 78} 4M${q * 40} 22L${q * 78} 24`, 2.6, '#8A5A2E'))}`,
  },
  octopus: {
    c: '#5CBDBE', b: '#D3F1EC', d: '#33898C', top: -106, belly: false, cheeks: 0.6,
    under: (k) => pair((q) => `${line(`M${q * 60} 52C${q * 96} 70 ${q * 124} 62 ${q * 120} 34 ${q * 116} 18 ${q * 100} 24 ${q * 104} 36`, 21, '#4FAFB1')}${line(`M${q * 62} 78C${q * 90} 98 ${q * 112} 92 ${q * 122} 78`, 21, '#4FAFB1')}`),
    over: (k) => [-60, -21, 21, 60].map((x) => `<path d="M${x - 19} 62C${x - 24} 88 ${x - 18} 102 ${x} 102 ${x + 18} 102 ${x + 24} 88 ${x + 19} 62Z" fill="${k.g('#5CBDBE')}"/>`).join(''),
    detail: (k) => [-60, -21, 21, 60].map((x) => `<circle cx="${x}" cy="90" r="6" fill="${k.b}"/><circle cx="${x}" cy="75" r="4.5" fill="${k.b}"/>`).join('') + pair((q) => `<circle cx="${q * 118}" cy="50" r="4" fill="${k.b}"/><circle cx="${q * 100}" cy="92" r="4" fill="${k.b}"/>`) + `<circle cx="-34" cy="-70" r="9" fill="${k.d}" opacity=".35"/><circle cx="-12" cy="-84" r="6" fill="${k.d}" opacity=".35"/><circle cx="38" cy="-72" r="7" fill="${k.d}" opacity=".35"/>`,
    nose: () => smile(4, 20, 13),
  },
  owl: {
    c: '#8E7BB8', b: '#EFE6FA', d: '#5E4A8A', top: -122, eyes: { x: 30, y: -14 }, cheeks: false,
    under: (k) => pair((q) => `<path d="M${q * 84}-40C${q * 92}-80 ${q * 84}-112 ${q * 74}-120 ${q * 62}-104 ${q * 44}-100 ${q * 24}-98Z" fill="${k.f}"/>`) + pair((q) => `<path d="M${q * 82}-10C${q * 114} 6 ${q * 118} 50 ${q * 100} 74 ${q * 90} 66 ${q * 84} 40 ${q * 82}-10Z" fill="${k.d}"/>`),
    face: (k) => pair((q) => `<circle cx="${q * 32}" cy="-16" r="34" fill="${k.b}"/>`),
    detail: (k) => line('M-26 58q8 9 16 0M10 58q8 9 16 0M-8 74q8 9 16 0', 4, k.c),
    nose: () => '<path d="M-10 4H10L0 20Z" fill="#F0A93A" stroke="#F0A93A" stroke-width="3" stroke-linejoin="round"/>',
  },
  elephant: {
    c: '#A9ABCB', b: '#E9E9F5', d: '#7F81A8', top: -106, eyes: { x: 40, y: -20 },
    under: (k) => pair((q) => `<path d="M${q * 60}-84C${q * 104}-108 ${q * 138}-76 ${q * 134}-30 ${q * 130} 14 ${q * 104} 34 ${q * 78} 22Z" fill="${k.f}"/><path d="M${q * 78}-70C${q * 104}-84 ${q * 122}-60 ${q * 119}-28 ${q * 116} 0 ${q * 100} 14 ${q * 86} 10Z" fill="#F3C3CC"/>`),
    detail: (k) => `${line('M0 0C-2 24-6 44 0 58 6 70 20 68 24 58', 33, '#8A8CB2')}${line('M0-2C-2 24-6 44 0 58 6 70 20 68 24 58', 28, '#B4B6D4')}${line('M-13 12q12 5 24 0M-15 27q12 5 24 0M-15 42q12 5 24 0', 3, k.d)}`,
    nose: () => '',
  },
  cow: {
    c: '#FFFFFF', b: '#F9C5C7', d: '#4B3B3B', top: -128, belly: false, cheeks: false,
    under: (k) => `<ellipse cx="-92" cy="-52" rx="30" ry="16" fill="${k.d}" transform="rotate(18 -92 -52)"/><ellipse cx="92" cy="-52" rx="30" ry="16" fill="${k.f}" transform="rotate(-18 92 -52)"/><path d="M-50-94C-60-112-54-124-46-126-44-112-36-106-30-100ZM50-94C60-112 54-124 46-126 44-112 36-106 30-100Z" fill="#DDBF85"/>`,
    face: (k) => `<path d="M20-103C64-100 88-62 95-20 70-8 40-20 30-46 24-64 26-84 20-103Z" fill="${k.d}"/><path d="M-97 34C-70 28-50 46-54 66-58 84-70 84-80 78-92 66-97 52-97 34Z" fill="${k.d}"/><ellipse cy="26" rx="52" ry="30" fill="${k.b}"/>`,
    eyes: { x: 40, y: -20, ring: true },
    nose: () => `${pair((q) => `<ellipse cx="${q * 20}" cy="20" rx="6" ry="8" fill="#8A4A50"/>`)}${line('M-12 38q12 8 24 0', 4, '#8A4A50')}`,
  },
  echidna: {
    c: '#8D6B58', b: '#EBD3B8', d: '#4C382F', top: -138, belly: false,
    under: (k) => {
      const spike = (a, r, w, colour) => `<path d="M${-w} 0L0 ${-r}L${w} 0Z" fill="${colour}" stroke="${colour}" stroke-width="4" stroke-linejoin="round" transform="translate(0 -6) rotate(${a}) translate(0 -72)"/>`;
      const a = Array.from({ length: 15 }, (_, i) => -119 + i * 17);
      return a.map((x) => spike(x, 58, 12, k.d)).join('') + a.slice(1).map((x) => spike(x - 8.5, 49, 9, '#F3DDB3')).join('');
    },
    face: (k) => `<path d="M0-60C44-60 66-30 64 10 62 60 40 92 0 92-40 92-62 60-64 10-66-30-44-60 0-60Z" fill="${k.b}"/>`,
    detail: (k) => [[-62, -62], [-30, -84], [4, -88], [36, -82], [66, -58]].map(([x, y]) => `<path d="M${x - 6} ${y + 9}L${x} ${y - 9}L${x + 6} ${y + 9}Z" fill="#F3DDB3"/>`).join(''),
    nose: () => `<path d="M-9 0C-8 24-6 46 0 50 6 46 8 24 9 0 5-7-5-7-9 0Z" fill="#5E473D"/><path d="M-3 4C-3 18-2 30-1 38" stroke="#8D6B58" stroke-width="3.5" stroke-linecap="round" fill="none"/>${line('M-15 52Q-8 62 0 58Q8 62 15 52', 4)}`,
  },
  bee: {
    c: '#FFD04F', b: '#FFF3C6', d: '#4A3630', top: -142, belly: false,
    under: (k) => pair((q) => `<path d="M${q * 60}-30C${q * 80}-84 ${q * 126}-92 ${q * 134}-58 ${q * 138}-28 ${q * 104}-6 ${q * 70} 0Z" fill="#D4ECF7"/><path d="M${q * 70}-2C${q * 104}-10 ${q * 130} 6 ${q * 122} 28 ${q * 112} 46 ${q * 88} 36 ${q * 70} 18Z" fill="#BFE0F0"/>${line(`M${q * 24}-94C${q * 26}-114 ${q * 34}-126 ${q * 44}-128`, 6, k.d)}<circle cx="${q * 46}" cy="-129" r="10" fill="${k.d}"/>`),
    face: (k) => `<g clip-path="${k.clip}"><path d="M-110 34Q0 54 110 34V58Q0 78-110 58Z" fill="${k.d}"/><path d="M-110 78Q0 98 110 78V104Q0 118-110 104Z" fill="${k.d}"/><path d="M-110-70Q0-50 110-70V-120H-110Z" fill="${k.d}"/></g>`,
    nose: () => smile(4, 14, 10),
  },
  panda: {
    c: '#FBF9F5', b: '#FFFFFF', d: '#3B3438', top: -112, belly: false, eyes: { x: 36, y: -14, light: true },
    under: (k) => pair((q) => `<circle cx="${q * 64}" cy="-82" r="28" fill="${k.g(k.d)}"/>`),
    face: (k) => `<g clip-path="${k.clip}">${pair((q) => `<path d="M${q * 112} 24C${q * 74} 26 ${q * 50} 48 ${q * 54} 66 ${q * 60} 80 ${q * 90} 74 ${q * 112} 62Z" fill="${k.d}"/>`)}</g>${pair((q) => `<ellipse cx="${q * 38}" cy="-10" rx="20" ry="25" fill="${k.d}" transform="rotate(${q * -28} ${q * 38} -10)"/>`)}`,
    nose: () => `<ellipse cy="8" rx="9" ry="6.5" fill="${INK}"/>${line('M0 13v5M-10 21q10 7 20 0', 4)}`,
  },
  turtle: {
    c: '#8FCB8B', b: '#EAF5CF', d: '#4F8A5B', top: -118, fit: [0, 34, 0.68], eyes: { x: 36, y: -24 },
    under: (k) => `${pair((q) => `<path d="M${q * 70} 20C${q * 112} 10 ${q * 136} 34 ${q * 130} 62 ${q * 112} 72 ${q * 84} 60 ${q * 62} 54Z" fill="${k.g('#7DBB7A')}"/>`)}<path d="M0-116C74-116 118-62 116 0 114 34 84 48 0 48-84 48-114 34-116 0-118-62-74-116 0-116Z" fill="${k.g('#B78351')}" stroke="#E7C48F" stroke-width="7"/>`,
    shell: () => `<g fill="none" stroke="#8E5F36" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M-34-106L-46-78-20-56H20L46-78 34-106M-46-78L-78-68-86-24-60-6M46-78L78-68 86-24 60-6M-78-68L-90-76M78-68L90-76M-86-24L-110-20M86-24L110-20"/></g>`,
    detail: (k) => `<circle cx="-24" cy="-74" r="8" fill="${k.d}" opacity=".35"/><circle cx="6" cy="-84" r="6" fill="${k.d}" opacity=".35"/><circle cx="30" cy="-70" r="7" fill="${k.d}" opacity=".35"/>`,
    nose: () => `${pair((q) => `<circle cx="${q * 5}" cy="-4" r="2.6" fill="${INK}"/>`)}${smile(10, 20, 12)}`,
  },
  platypus: {
    c: '#8F6449', b: '#EFD9BC', d: '#4F5D70', top: -106, eyes: { x: 36, y: -36 }, cheeks: 0.55,
    under: (k) => `<path d="M58 60C84 30 112 14 128 26 142 42 134 84 110 98 90 106 62 96 52 88Z" fill="${k.g('#6E4A35')}"/>${line('M84 52l26 34M102 36l24 28M78 88l32-52M100 92l30-44', 3.5, '#4F3425')}${pair((q) => `<path d="M${q * 20} 90C${q * 24} 82 ${q * 54} 82 ${q * 60} 92L${q * 64} 104 ${q * 50} 101 ${q * 40} 106 ${q * 30} 101 ${q * 16} 104Z" fill="${k.d}"/>`)}`,
    nose: (k) => `<path d="M-30-12C-14-20 14-20 30-12 44-8 66 6 64 22 60 40 28 42 0 42-28 42-60 40-64 22-66 6-44-8-30-12Z" fill="${k.g('#64748A')}"/>${pair((q) => `<ellipse cx="${q * 9}" cy="-3" rx="3.6" ry="4.6" fill="#2F3947"/>`)}${line('M-46 22Q0 38 46 22', 4, '#2F3947')}`,
  },
  lion: {
    c: '#F4C667', b: '#FFF0CD', d: '#B9662B', top: -140,
    under: (k) => `${line('M70 88C104 96 122 78 118 56', 12, '#F4C667')}<circle cx="117" cy="48" r="15" fill="${k.d}"/>${Array.from({ length: 15 }, (_, i) => { const a = (-133 + i * 19) * Math.PI / 180; return `<circle cx="${(96 * Math.sin(a)).toFixed(1)}" cy="${(-24 - 86 * Math.cos(a)).toFixed(1)}" r="28" fill="${i % 2 ? '#C97632' : '#B9662B'}"/>`; }).join('')}`,
    over: (k) => pair((q) => `<circle cx="${q * 58}" cy="-86" r="19" fill="${k.f}"/><circle cx="${q * 58}" cy="-85" r="10" fill="#E8A35B"/>`),
    face: (k) => `<ellipse cx="-13" cy="15" rx="19" ry="15" fill="${k.b}"/><ellipse cx="13" cy="15" rx="19" ry="15" fill="${k.b}"/>`,
    nose: () => `<path d="M-12-4Q0-10 12-4 8 8 0 9-8 8-12-4Z" fill="#7A4524"/>${catMouth(17)}${pair((q) => `<circle cx="${q * 20}" cy="13" r="2" fill="#B9662B"/><circle cx="${q * 26}" cy="19" r="2" fill="#B9662B"/>`)}`,
  },
  crab: {
    c: '#EF6F5E', b: '#FFD9C9', d: '#C2483B', top: -146, eyes: { x: 28, y: -124 }, fit: [0, 22, 0.78],
    under: (k) => pair((q) => `${line(`M${q * 66} 34L${q * 112} 26 ${q * 126} 44M${q * 66} 56L${q * 108} 56 ${q * 120} 76M${q * 58} 74L${q * 92} 84 ${q * 98} 98`, 12, k.d)}${line(`M${q * 62}-8C${q * 90}-12 ${q * 100}-24 ${q * 100}-40`, 17, k.d)}<path d="M${q * 96}-34C${q * 66}-46 ${q * 60}-86 ${q * 82}-106 ${q * 84}-90 ${q * 90}-80 ${q * 100}-74 ${q * 104}-88 ${q * 112}-100 ${q * 126}-104 ${q * 140}-78 ${q * 128}-40 ${q * 96}-34Z" fill="${k.g('#EF6F5E')}"/>`),
    stalks: (k) => pair((q) => `${line(`M${q * 26}-94V-112`, 12, k.c)}<circle cx="${q * 28}" cy="-124" r="21" fill="${k.f}"/>`),
    nose: () => line('M-30-14C-16 8 16 8 30-14'),
    cheeks: 0.6, cheekY: -14,
  },
  giraffe: {
    c: '#F7D27C', b: '#FFF0D2', d: '#B9743A', top: -156, eyes: { x: 32, y: -56 }, cheeks: 0.5, cheekX: 46, cheekY: -32,
    egg: 'M0-112C46-112 66-82 64-44 62-10 66 6 82 30 100 58 96 100 0 100-96 100-100 58-82 30-66 6-62-10-64-44-66-82-46-112 0-112Z',
    belly: false,
    under: (k) => pair((q) => `${line(`M${q * 24}-100L${q * 28}-136`, 11, k.c)}<circle cx="${q * 29}" cy="-143" r="12" fill="${k.d}"/><path d="M${q * 54}-82C${q * 74}-108 ${q * 104}-106 ${q * 108}-92 ${q * 102}-74 ${q * 80}-64 ${q * 58}-66Z" fill="${k.f}"/><path d="M${q * 70}-83C${q * 80}-95 ${q * 94}-97 ${q * 98}-91 ${q * 92}-79 ${q * 82}-74 ${q * 72}-74Z" fill="#F3B9A8"/>`),
    face: (k) => `<g clip-path="${k.clip}" fill="${k.d}" opacity=".85"><path d="M-14-116L16-114 12-90-10-88Z"/><path d="M-66 20L-46 14-36 30-50 48-78 44Z"/><path d="M50 18L76 22 88 48 62 52 46 38Z"/><path d="M-26 34L2 30 14 48-2 64-28 58Z"/><path d="M-96 62L-66 58-50 78-66 100-98 96Z"/><path d="M-34 74L-4 76 4 104-34 104Z"/><path d="M22 66L50 62 60 82 44 102 18 94Z"/><path d="M74 66L102 62V96L74 92Z"/></g><path d="M0-46C34-46 50-26 48-6 46 14 24 20 0 20-24 20-46 14-48-6-50-26-34-46 0-46Z" fill="${k.b}"/>`,
    nose: () => `${pair((q) => `<ellipse cx="${q * 14}" cy="-22" rx="4" ry="5.5" fill="#8A5636"/>`)}${smile(-6, 15, 10)}`,
  },
  mouse: {
    c: '#B8AFC0', b: '#F6EEF2', d: '#EFA9B4', top: -116, fit: [0, 14, 0.86],
    under: (k) => `${line('M50 84C96 104 128 84 118 54 112 38 126 26 134 30', 8, '#EFA9B4')}${pair((q) => `<ellipse cx="${q * 82}" cy="-52" rx="40" ry="45" fill="${k.f}" transform="rotate(${q * 28} ${q * 82} -52)"/><ellipse cx="${q * 84}" cy="-51" rx="25" ry="30" fill="#F6C3CA" transform="rotate(${q * 28} ${q * 84} -51)"/>`)}`,
    over: () => '',
    face: (k) => `<path d="M0-22C22-20 34 4 30 18 24 34-24 34-30 18-34 4-22-20 0-22Z" fill="${k.b}"/>`,
    nose: () => `<rect x="-6" y="19" width="12" height="11" rx="3" fill="#fff" stroke="#C9BCC6" stroke-width="1.5"/><path d="M0 20v9" stroke="#C9BCC6" stroke-width="1.5"/><ellipse cy="-4" rx="10" ry="8" fill="#E07A8C"/>${line('M0 4v10M-11 16q5.5 6 11 0q5.5 6 11 0', 4)}${pair((q) => line(`M${q * 34} 8L${q * 74} 30M${q * 34} 16L${q * 66} 44`, 2.4, '#857A8E'))}`,
  },
  snail: {
    c: '#F1D3A4', b: '#FFF2D9', d: '#D08B4E', top: -112, fit: [-34, 40, 0.6], eyes: { x: 32, y: -22 },
    under: (k) => `<path d="M-60 60C0 40 90 50 128 90 132 98 126 101 116 101H-60Z" fill="${k.g('#E9C48E')}"/><circle cx="34" cy="-18" r="86" fill="${k.g('#F08E8A')}"/>`,
    shell: () => `<path d="M34-18C34-32 54-32 56-16 58 6 28 16 12 2-10-18 6-58 38-60 78-62 104-20 92 18" fill="none" stroke="#C25560" stroke-width="10" stroke-linecap="round"/>${pair((q) => `<path d="M${-34 + q * 22}-10C${-34 + q * 24}-32 ${-34 + q * 26}-42 ${-34 + q * 30}-52" stroke="#E2BC85" stroke-width="9" stroke-linecap="round"/><circle cx="${-34 + q * 31}" cy="-56" r="9" fill="#D08B4E"/>`)}`,
    nose: () => smile(4, 18, 12),
  },
  walrus: {
    c: '#A98292', b: '#F1DCDD', d: '#7C5B6B', top: -106, belly: false, eyes: { x: 40, y: -30 },
    under: (k) => pair((q) => `<path d="M${q * 78} 30C${q * 112} 36 ${q * 136} 66 ${q * 130} 86 ${q * 112} 98 ${q * 84} 88 ${q * 66} 78Z" fill="${k.g('#8E6A7B')}"/>`),
    detail: () => pair((q) => `<path d="M${q * 12} 26H${q * 30}C${q * 32} 54 ${q * 26} 76 ${q * 18} 84 ${q * 12} 72 ${q * 10} 48 ${q * 12} 26Z" fill="#FFFBEF" stroke="#DCCBB4" stroke-width="2.5"/>`),
    nose: (k) => `${pair((q) => `<ellipse cx="${q * 25}" cy="16" rx="32" ry="24" fill="${k.b}"/>`)}<path d="M-13-6Q0-15 13-6 9 6 0 7-9 6-13-6Z" fill="${INK}"/>${pair((q) => [[20, 12], [34, 10], [27, 22], [42, 20]].map(([x, y]) => `<circle cx="${q * x}" cy="${y}" r="2.6" fill="#8E6A7B"/>`).join(''))}`,
  },
  deer: {
    c: '#CF9A68', b: '#FFF3E2', d: '#8A5B38', top: -158,
    under: (k) => pair((q) => `${line(`M${q * 26}-92C${q * 32}-116 ${q * 60}-118 ${q * 56}-150M${q * 42}-112C${q * 32}-124 ${q * 30}-134 ${q * 32}-146M${q * 54}-126C${q * 70}-126 ${q * 78}-134 ${q * 80}-144`, 10, k.d)}<path d="M${q * 62}-74C${q * 84}-102 ${q * 124}-98 ${q * 130}-78 ${q * 118}-56 ${q * 92}-44 ${q * 76}-48Z" fill="${k.f}"/><path d="M${q * 80}-72C${q * 94}-88 ${q * 112}-88 ${q * 118}-78 ${q * 108}-64 ${q * 94}-58 ${q * 84}-60Z" fill="#F7C9BE"/>`),
    face: (k) => `<ellipse cy="13" rx="28" ry="21" fill="${k.b}"/>${[[-30, -78], [-8, -88], [16, -84], [36, -70], [80, 30], [72, 52], [-80, 30], [-72, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${k.b}"/>`).join('')}`,
    nose: () => `<ellipse cy="3" rx="11" ry="8" fill="${INK}"/>${line('M0 9v6M-9 19q9 6 18 0', 4)}`,
  },
  bat: {
    c: '#6E5F78', b: '#E79A55', d: '#4A3E55', top: -136, belly: false, eyes: { x: 34, y: -22, light: true },
    under: (k) => pair((q) => `<path d="M${q * 70}-30C${q * 88}-62 ${q * 112}-78 ${q * 138}-76 ${q * 132}-52 ${q * 138}-20 ${q * 136} 24 ${q * 126} 14 ${q * 118} 16 ${q * 114} 40 ${q * 104} 30 ${q * 96} 34 ${q * 92} 62L${q * 70} 40Z" fill="${k.d}" stroke="${k.d}" stroke-width="5" stroke-linejoin="round"/>${line(`M${q * 134}-72L${q * 90}-6L${q * 114} 36M${q * 90}-6L${q * 134} 20`, 3, '#7B6B8C')}<path d="M${q * 72}-66C${q * 76}-104 ${q * 72}-126 ${q * 62}-134 ${q * 44}-126 ${q * 28}-108 ${q * 20}-92Z" fill="${k.f}"/><path d="M${q * 62}-80C${q * 64}-100 ${q * 62}-112 ${q * 58}-118 ${q * 48}-110 ${q * 40}-100 ${q * 36}-92Z" fill="#C99AA8"/>`),
    face: (k) => `<g clip-path="${k.clip}"><path d="M-110 20C-80 30-50 26 0 26 50 26 80 30 110 20V50Q96 62 82 54 68 68 52 58 40 72 26 62 12 74 0 62-12 74-26 62-40 72-52 58-68 68-82 54-96 62-110 50Z" fill="${k.b}"/></g><ellipse cy="10" rx="24" ry="19" fill="#A08FA8"/>`,
    nose: () => `<ellipse cy="1" rx="9" ry="6.5" fill="${INK}"/>${line('M0 6v7M-10 17q10 7 20 0', 4)}`,
  },
};
