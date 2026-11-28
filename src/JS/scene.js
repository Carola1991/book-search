/*Furniture of the 3D room */
const FACES = ['f', 'k', 'l', 'r', 't', 'b'].map((c) => `<i class="${c}"></i>`).join('');
const pos = (w, h, x, yb, z, ry) => `--w:${w}px;--h:${h}px;--x:${x}px;--y:${-(yb + h / 2)}px;--z:${z}px;--ry:${ry}deg`;

const box = (cls, w, h, d, x = 0, yb = 0, z = 0, ry = 0) =>
  `<div class="box ${cls}" style="--d:${d}px;${pos(w, h, x, yb, z, ry)}">${FACES}</div>`;
const plane = (cls, w, h, x, yb, z, ry = 0, inner = '', id = '') =>
  `<div ${id ? `id="${id}"` : ''} class="plane ${cls}" style="${pos(w, h, x, yb, z, ry)}">${inner}</div>`;
const grp = (gx, gy, gz, gr, inner, sx = 0) =>
  `<div class="grp" style="--gx:${gx}px;--gy:${gy}px;--gz:${gz}px;--gr:${gr}deg;--sx:${sx}">${inner}</div>`;
const shadow = (w, h, x = 0, z = 0) => `<div class="shadow" style="--w:${w}px;--h:${h}px;--x:${x}px;--z:${z}px"></div>`;
const all = (items, fn) => items.map(fn).join('');

const turnedLeg = (x, z) =>
  box('goldleaf', 26, 10, 26, x, 0, z) + box('ebony', 18, 60, 18, x, 10, z) + box('goldleaf', 34, 12, 34, x, 70, z) +
  box('ebony', 32, 28, 32, x, 82, z) + box('ebony', 20, 70, 20, x, 110, z) + box('goldleaf', 28, 10, 28, x, 180, z) +
  box('ebony', 30, 19, 30, x, 190, z);

/* DeskStuff */
const pen = (cls, x, yb, z, ry) => {
  const a = (ry * Math.PI) / 180, dx = Math.cos(a) * 37, dz = -Math.sin(a) * 37;
  return box(cls, 64, 4, 4, x, yb, z, ry) + box('goldleaf', 10, 3, 3, x + dx, yb, z + dz, ry) + box('black', 8, 5, 5, x - dx, yb, z - dz, ry);
};
const deskStuff = () =>
  box('white', 24, 28, 24, -225, 257, 85) + box('goldleaf', 26, 4, 26, -225, 285, 85) +
  box('paper', 71, 1, 101, -140, 257, 60, -12) + box('paper', 71, 1, 101, -128, 258, 56, 9) + box('paper', 71, 1, 101, -55, 259, 70, -20) +
  pen('blue', -130, 259, 52, 25) + pen('red', -60, 260, 78, -35) + pen('black', -20, 257, 86, 70) +
  box('goldleaf', 28, 36, 28, -238, 257, -5) +
  box('red', 4, 38, 4, -244, 270, -9) + box('blue', 4, 40, 4, -236, 270, -3) + box('black', 4, 36, 4, -240, 270, 3);

/* Lamp lights the monitor */
const flat = (cls, w, d, x, yb, z) =>
  `<div class="plane flat ${cls}" style="--w:${w}px;--h:${d}px;--x:${x}px;--y:${-yb}px;--z:${z}px"></div>`;
const lampLight = () =>
  plane('lampglow', 240, 240, -200, 271, -66) + plane('beam', 285, 160, -65, 275, -55, -6) +
  plane('wash', 206, 124, 70, 295, -37) + flat('pool', 330, 170, -60, 257.6, 5);

const desk = () => grp(-380, 300, -250, 35,
  shadow(660, 350, 60, 10) +
  all([[-222, -100], [222, -100], [-222, 100], [222, 100]], ([x, z]) => turnedLeg(x, z)) +
  box('ebony', 520, 16, 244, 0, 239) + box('goldleaf', 526, 5, 250, 0, 234) + box('leather', 430, 2, 176, 0, 255, 8) +
  box('ebony', 470, 30, 10, 0, 209, 110) + box('ebony', 470, 30, 10, 0, 209, -110) +
  box('ebony', 10, 30, 210, -230, 209) + box('ebony', 10, 30, 210, 230, 209) +
  box('goldleaf', 70, 20, 4, 0, 214, 117) + box('goldleaf', 36, 14, 4, -150, 217, 117) + box('goldleaf', 36, 14, 4, 150, 217, 117) +
 
  box('black', 70, 5, 50, 70, 257, -25) + box('black', 14, 34, 12, 70, 262, -40) + box('black', 204, 122, 10, 70, 296, -45) +
  plane('', 192, 110, 70, 302, -39, 0, '<button id="monitor" class="scr" aria-label="Open search"><span data-translate="monitorTitle"></span></button>') +
  box('black', 150, 5, 48, 70, 257, 35) + box('black', 22, 8, 34, 170, 257, 35) +
  box('goldleaf', 44, 8, 44, -200, 257, -70) + box('goldleaf', 8, 100, 8, -200, 265, -70) + box('shade', 84, 52, 84, -200, 365, -70) +
  box('red', 88, 12, 64, 200, 257, -60) + box('teal', 80, 11, 58, 202, 269, -58) + box('gold', 74, 11, 54, 200, 280, -60) +
  deskStuff() + lampLight() + chair());

/* Chair */
const chair = () => grp(135, 0, 250, -15,
  shadow(210, 210, 25, 0) +
  all([[-62, -62], [62, -62]], ([x, z]) => box('goldleaf', 10, 60, 10, x, 0, z) + box('goldleaf', 16, 68, 16, x, 60, z) + box('goldleaf', 20, 8, 20, x, 120, z)) +
  all([[-62, 62], [62, 62]], ([x, z]) => box('goldleaf', 10, 60, 10, x, 0, z) + box('goldleaf', 16, 68, 16, x, 60, z) + box('goldleaf', 20, 8, 20, x, 120, z) + box('goldleaf', 14, 190, 14, x, 128, z)) +
  box('goldleaf', 164, 14, 158, 0, 128) + box('velvet', 152, 24, 146, 0, 142) +
  box('goldleaf round', 128, 144, 10, 0, 172, 66) + box('velvet round', 108, 124, 14, 0, 182, 66) + box('goldleaf', 44, 14, 12, 0, 314, 66));

/* Bookcase */
const bookcase = () => grp(630, 300, -300, -35,
  shadow(490, 240, 80, 10) +
  box('walnut dark', 340, 600, 6, 0, 40, -52) + box('walnut', 14, 600, 110, -163, 40) + box('walnut', 14, 600, 110, 163, 40) +
  box('walnut', 350, 40, 118) + box('goldleaf', 354, 5, 122, 0, 40) + box('walnut', 340, 40, 110, 0, 600) + box('goldleaf', 300, 6, 4, 0, 612, 56) +
  all([1, 2, 3, 4], (k) => box('walnut', 312, 10, 100, 0, 40 + 112 * k - 5) + box('goldleaf', 312, 10, 3, 0, 40 + 112 * k - 5, 51)) +
  all([-1, 1], (s) => box('goldleaf', 34, 18, 34, s * 172, 40, 57) + box('fluted', 26, 542, 26, s * 172, 58, 57) + box('goldleaf', 34, 22, 34, s * 172, 600, 57)) +
  box('walnut', 372, 16, 124, 0, 640) + box('goldleaf', 380, 6, 130, 0, 656) + box('walnut', 392, 20, 136, 0, 662) + box('goldleaf', 396, 6, 140, 0, 682) +
  box('walnut', 170, 22, 112, 0, 688) + box('goldleaf', 110, 22, 104, 0, 710) + box('goldleaf', 26, 30, 26, 0, 732) +
  plane('', 312, 560, 0, 40, 10, 0, '<div id="fillerRows" class="shelf-rows"></div>', 'bookcase'), 0.5);

/* Plant */
const plantMarkup = (seed) => {
  let r = seed * 977;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const leaf = 'M0 0C-16-8-32-34-29-62C-26-86-9-99 0-101C9-99 26-86 29-62C32-34 16-8 0 0Z';
  const veins = 'M0-4V-96M0-26L-17-42M0-26L17-42M0-50L-21-67M0-50L21-67M0-72L-14-86M0-72L14-86';
  const g = `g${seed}`, l = `l${seed}`;
  const use = (amp, dur, delay) => `<use class="lf" href="#${l}" style="--amp:${amp};--t:${dur}s;--d:${delay}s"/>`;
  let leaves = '';
  for (let i = 0; i < 16; i++) {
    const t = i / 15, side = i % 2 ? 1 : -1;
    const ang = side * (22 + rnd() * 48 + (1 - t) * 18), sc = 0.78 + rnd() * 0.4 - t * 0.12;
  
    leaves += `<g transform="translate(${150 + side * 2} ${Math.round(440 - t * 300)}) rotate(${Math.round(ang)}) scale(${sc.toFixed(2)})">${use((1.2 + t * 3.8).toFixed(1), (3 + rnd() * 2.5).toFixed(1), (-rnd() * 6).toFixed(1))}</g>`;
  }
  leaves += `<g transform="translate(150 150) rotate(-8) scale(.95)">${use(5, 3.4, -1)}</g><g transform="translate(150 150) rotate(14) scale(.8)">${use(5.5, 3.9, -2.6)}</g>`;
  return `<svg viewBox="0 0 300 480" width="300" height="480" style="animation-delay:-${(seed * 2.1).toFixed(1)}s"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fbf55"/><stop offset="1" stop-color="#1f6b34"/></linearGradient><g id="${l}"><path d="${leaf}" fill="url(#${g})" stroke="#17512a" stroke-width="1.6"/><path d="${veins}" stroke="#c4f0a0" stroke-width="1.6" fill="none" opacity=".7"/></g></defs><path d="M150 478C147 400 154 260 150 150" stroke="#6b4a2b" stroke-width="7" fill="none" stroke-linecap="round"/>${leaves}</svg>`;
};
const plant = () => grp(-705, 300, -300, 0,
  shadow(190, 150, 25, 0) +
  box('ceramic', 80, 78, 80) + box('goldleaf', 84, 6, 84, 0, 60) + box('ceramic', 88, 10, 88, 0, 78) + box('soot', 72, 4, 72, 0, 86) +
  all([0, 40, 80], (a, i) => plane('foliage', 300, 480, 0, 74, 0, a, plantMarkup(i + 3))), -1);

const extras = () =>
  plant() +
  grp(300, 300, -80, 25, shadow(160, 160, 15, 0) + all([[-44, -44], [44, -44], [-44, 44], [44, 44]], ([x, z]) => box('goldleaf', 14, 18, 14, x, 0, z)) + box('velvet', 116, 44, 116, 0, 18) + box('goldleaf', 120, 6, 120, 0, 62));

/* Picture frames: the text is filled in by main.js from quotes.js */
const art = (id, w, h, x, yb, z = 0) =>
  plane('artframe', w, h, x, yb, z, 0, `<button class="art" data-quote="${id}"><span></span><cite></cite></button>`);

const frames = () => grp(0, 300, -598, 0, art('q1', 150, 190, -550, 425) + art('q2', 200, 155, -347, 443) + art('q4', 150, 190, -144, 425));

/* Fireplace */
const fire = () =>
  box('soot', 280, 328, 8, 0, 0, -70) + all([-1, 1], (s) => box('soot', 6, 328, 150, s * 137, 0, 0)) + box('soot', 280, 6, 150) +
  box('log', 180, 26, 34, 0, 8, 5, 6) + box('log', 170, 24, 32, 8, 8, -28, -14) + box('coal', 210, 12, 90, 0, 8, -10) +
  plane('flame', 150, 150, 0, 26, -45, 0, '<i class="f1"></i>') +
  plane('flame', 108, 108, -34, 24, -28, 0, '<i class="f2" style="animation-delay:-.25s"></i>') +
  plane('flame', 88, 88, 38, 22, -12, 0, '<i class="f3" style="animation-delay:-.5s"></i>') +
  plane('sparks', 200, 230, 0, 110, -5, 0, all([8, 24, 40, 56, 72, 88], (l, i) => `<i style="left:${l}%;animation-delay:-${(i * 0.37).toFixed(2)}s;--dx:${(i % 2 ? 1 : -1) * (14 + i * 6)}px"></i>`));
const fireplace = () => grp(130, 300, -520, 0,
  shadow(660, 280, 0, 70) + '<div class="shadow glow" style="--w:560px;--h:280px;--x:0px;--z:190px"></div>' +
  box('marble', 600, 8, 210, 0, 0, 40) +
  all([-1, 1], (s) => box('goldleaf', 110, 14, 163, s * 190, 0) + box('marble', 100, 302, 153, s * 190, 14) + box('goldleaf', 112, 12, 163, s * 190, 316)) +
  box('marble', 480, 50, 153, 0, 328) + box('goldleaf', 530, 6, 178, 0, 372) + box('marble', 540, 18, 185, 0, 378) +
  box('marble', 360, 330, 40, 0, 396, -55) + box('goldleaf', 370, 8, 46, 0, 396, -55) +
  fire() + art('q3', 260, 190, 0, 466, -33) + plane('wallglow', 760, 560, 0, 40, -79));

/* Books and sheets of paper scattered on the floor */
const floorClutter = () => grp(0, 297, 0, 0,
  box('red', 64, 12, 88, -250, 0, 150, 20) + box('teal', 58, 11, 82, -248, 12, 150, 28) + box('gold', 54, 10, 78, -252, 23, 152, 8) +
  box('velvet', 60, 12, 84, -40, 0, 190, -35) + box('terra', 60, 12, 84, 130, 0, 70, 50) + box('teal', 56, 11, 80, 260, 0, 190, -10) +
  box('red', 58, 12, 80, -120, 0, 20, 70) + box('gold', 56, 11, 78, 330, 0, 20, 15) +
  all([[-150, 200, 15], [-130, 178, -25], [30, 150, 40], [62, 138, -30], [190, 150, 70], [-20, 60, 10], [210, 10, -50], [-300, 50, 35], [10, -60, -20]],
    ([x, z, ry], i) => box('paper', 71, 1, 101, x, i % 3, z, ry)));

export const buildScene = (room) => room.insertAdjacentHTML('beforeend', desk() + bookcase() + extras() + frames() + fireplace() + floorClutter());
