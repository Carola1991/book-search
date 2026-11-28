const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = rgb(a), B = rgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};
const NIGHT = { top: '#060c26', bottom: '#172552', stars: 1, dark: 0.34, cloud: '#56658f', cloudO: 0.5 };
/* Sky look at some hours of the day */
const KEYS = [
  { h: 0, ...NIGHT },
  { h: 5, top: '#0b1432', bottom: '#2b3a73', stars: 0.9, dark: 0.3, cloud: '#56658f', cloudO: 0.5 },
  { h: 6.3, top: '#46568f', bottom: '#ff9f70', stars: 0.15, dark: 0.12, cloud: '#ffc4a0', cloudO: 0.85 }, // dawn
  { h: 8, top: '#4f9be0', bottom: '#cfe8ff', stars: 0, dark: 0, cloud: '#ffffff', cloudO: 0.95 },
  { h: 12.5, top: '#2f86de', bottom: '#aedcff', stars: 0, dark: 0, cloud: '#ffffff', cloudO: 1 }, // midday
  { h: 16.5, top: '#4a90d9', bottom: '#ffe3b0', stars: 0, dark: 0.02, cloud: '#fff1dd', cloudO: 0.95 },
  { h: 18.6, top: '#4a3f8f', bottom: '#ff7a45', stars: 0.2, dark: 0.14, cloud: '#ffb08a', cloudO: 0.85 }, // sunset
  { h: 20.2, top: '#1a1f4f', bottom: '#5a3f7a', stars: 0.7, dark: 0.26, cloud: '#6d6a9a', cloudO: 0.6 }, // dusk
  { h: 21.8, ...NIGHT },
  { h: 24, ...NIGHT },
];

const arc = (t) => ({ x: +(50 - 44 * Math.cos(Math.PI * t)).toFixed(1), y: +(88 - 78 * Math.sin(Math.PI * t)).toFixed(1) });
const r2 = (v) => +v.toFixed(2);

/* Sky for a local hour (0-24): colours, stars, clouds, sun, moon, birds, room darkness */
export const skyAt = (hour) => {
  const h = ((hour % 24) + 24) % 24;
  const i = KEYS.findIndex((k, n) => h >= k.h && h < KEYS[n + 1].h);
  const a = KEYS[i], b = KEYS[i + 1], t = (h - a.h) / (b.h - a.h);
  const sunO = clamp(Math.min(h - 5.5, 18.5 - h));
  const hm = h < 12 ? h + 24 : h;
  const moonO = clamp(Math.min(hm - 17.5, 30.5 - hm));
  return {
    top: mix(a.top, b.top, t), bottom: mix(a.bottom, b.bottom, t), cloud: mix(a.cloud, b.cloud, t),
    stars: r2(lerp(a.stars, b.stars, t)), dark: r2(lerp(a.dark, b.dark, t)), cloudO: r2(lerp(a.cloudO, b.cloudO, t)),
    birdO: r2(sunO),
    sun: { ...arc((h - 6) / 12), o: r2(sunO) },
    moon: { ...arc((hm - 18) / 12), o: r2(moonO) },
  };
};
