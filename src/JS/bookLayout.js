const len = (s) => [...String(s)].length;
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 1000, 7);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* Estimated width of one character */
const charEm = (ch) => {
  if (ch === ' ') return 0.32;
  if (/[iljtfI.,;:'!|]/.test(ch)) return 0.38;
  if (/[mwMW@%]/.test(ch)) return 0.98;
  if (/[A-Z0-9&]/.test(ch)) return 0.74;
  if (ch.codePointAt(0) > 0x2e80) return 1.05;
  return 0.6;
};
/* Estimated text length */
export const textEm = (s) => [...String(s)].reduce((a, c) => a + charEm(c), 0) * 1.1;

const toWords = (text, maxEm) => String(text).trim().split(/\s+/).filter(Boolean).flatMap((w) => {
  if (textEm(w) <= maxEm) return [w];
  const out = [];
  let cur = '';
  for (const ch of w) {
    if (cur && textEm(cur + ch) > maxEm) { out.push(cur); cur = ''; }
    cur += ch;
  }
  return cur ? [...out, cur] : out;
});
const wrap = (words, limit) => {
  const lines = [];
  let cur = '';
  words.forEach((w) => {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && textEm(next) > limit) { lines.push(cur); cur = w; } else cur = next;
  });
  return cur ? [...lines, cur] : lines;
};

/* Splits text on word boundaries into at most k lines, keeping the longest as short as possible */
export const splitLines = (text, k, maxEm = Infinity) => {
  const words = toWords(text, maxEm);
  if (!words.length) return { lines: [], em: 0 };
  let lo = Math.max(...words.map(textEm)), hi = textEm(words.join(' '));
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (wrap(words, mid).length <= k) hi = mid; else lo = mid;
  }
  const lines = wrap(words, hi);
  return { lines, em: Math.max(...lines.map(textEm)) };
};

const SIZES = [22, 20, 18, 16, 15, 14, 13, 12];
const PAD = 28, GAP = 10, MAX_W = 190;

/* Sizes a spine so the complet title and author are always shown */
/* Books share one common height, so they stay proportional to each other */
export const fitSpine = (title, authors, rowPx = 200) => {
  let best = null;
  search: for (const H of [rowPx]) {
    for (const fs of SIZES) {
      const fa = clamp(Math.round(fs * 0.72), 12, 15);
      for (let kT = 1; kT <= 5; kT++) {
        const t = splitLines(title, kT, (H - PAD - GAP - fa * 3) / fs);
        for (let kA = 1; kA <= 3; kA++) {
          const a = splitLines(authors, kA, (H * 0.5) / fa);
          const need = Math.ceil(t.em * fs + a.em * fa + PAD + GAP);
          const width = Math.round(t.lines.length * fs * 1.3 + a.lines.length * fa * 1.4 + 30);
          if (need <= H && width <= MAX_W) { best = { t, a, fs, fa, need, width }; break search; }
        }
      }
    }
  }
  if (!best) { 
    const t = splitLines(title, 6), a = splitLines(authors, 3);
    best = { t, a, fs: 12, fa: 12, need: Math.ceil(t.em * 12 + a.em * 12 + PAD + GAP), width: Math.round(t.lines.length * 15.6 + a.lines.length * 16.8 + 30) };
  }
  const variety = 0.9 + (hash(title) % 9) / 100; 
  return { height: Math.round(Math.max(best.need, rowPx * variety)), width: best.width, titleLines: best.t.lines, authorLines: best.a.lines, titleSize: best.fs, authorSize: best.fa };
};

/* Splits spine widths into shelf rows that fit maxWidth */
export const packRows = (widths, maxWidth, gap = 10) => {
  const rows = [];
  let cur = [], used = 0;
  widths.forEach((w, i) => {
    if (cur.length && used + gap + w > maxWidth) { rows.push(cur); cur = []; used = 0; }
    used += cur.length ? gap + w : w;
    cur.push(i);
  });
  if (cur.length) rows.push(cur);
  return rows;
};

/* Spine text for the authors: only the first one and after ... */
export const authorLabel = (authors, fallback = '') =>
  authors.length ? `${authors[0]}${authors.length > 1 ? '…' : ''}` : fallback;

/* One common spine height for a whole page  */
export const commonHeight = (spines, base) => Math.min(base * 1.3, Math.max(base, ...spines.map((x) => x.height)));
