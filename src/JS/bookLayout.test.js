import { describe, it, expect } from 'vitest';
import { fitSpine, packRows, splitLines, textEm, authorLabel, commonHeight } from './bookLayout.js';

const CASES = [
  ['Dune', 'Frank Herbert'],
  ['The Lion, the Witch and the Wardrobe', 'C. S. Lewis'],
  ['Harry Potter and the Chamber of Secrets', 'J. K. Rowling'],
  ['An Extraordinarily Long Title of a Very Thorough Book on Everything You Need to Know', 'Jean-Baptiste Poquelin…'],
];

describe('splitLines', () => {
  it('keeps every word, in order, within k lines', () => {
    const { lines } = splitLines('The Lion, the Witch and the Wardrobe', 3);
    expect(lines.length).toBeLessThanOrEqual(3);
    expect(lines.join(' ')).toBe('The Lion, the Witch and the Wardrobe');
  });
  it('returns nothing for empty text', () => expect(splitLines('  ', 2)).toEqual({ lines: [], em: 0 }));
});

describe('fitSpine shows the complete title and the author label', () => {
  it.each(CASES)('%s / %s', (title, author) => {
    const m = fitSpine(title, author, 200);
    expect(m.titleLines.join(' ')).toBe(title);
    expect(m.authorLines.join(' ')).toBe(author);
    expect(m.titleSize).toBeGreaterThanOrEqual(12);
    const longestT = Math.max(...m.titleLines.map(textEm)) * m.titleSize;
    const longestA = Math.max(...m.authorLines.map(textEm)) * m.authorSize;
    expect(longestT + longestA + 38).toBeLessThanOrEqual(m.height);
  });
  it('keeps ordinary books proportional: 90-100% of the common row height', () => {
    CASES.slice(0, 3).forEach(([t, a]) => {
      const { height } = fitSpine(t, a, 200);
      expect(height).toBeGreaterThanOrEqual(180);
      expect(height).toBeLessThanOrEqual(200);
    });
  });
  it('uses bigger type for short titles than for long ones', () => {
    expect(fitSpine('Dune', 'F. Herbert').titleSize).toBeGreaterThan(fitSpine(CASES[3][0], CASES[3][1]).titleSize);
  });
});

describe('authorLabel', () => {
  it('shows one author as is', () => expect(authorLabel(['Jane Austen'])).toBe('Jane Austen'));
  it('shows only the first author when there are several', () => expect(authorLabel(['A. Dumas', 'V. Hugo'])).toBe('A. Dumas…'));
  it('uses the fallback when there are none', () => expect(authorLabel([], 'Unknown')).toBe('Unknown'));
});

describe('packRows', () => {
  it('keeps order and respects the max width', () => {
    const widths = [60, 80, 70, 90, 50, 100];
    const rows = packRows(widths, 200, 10);
    expect(rows.flat()).toEqual([0, 1, 2, 3, 4, 5]);
    rows.forEach((r) => expect(r.reduce((s, i) => s + widths[i], 0) + (r.length - 1) * 10).toBeLessThanOrEqual(200));
  });
  it('handles empty input and oversized items', () => {
    expect(packRows([], 100)).toEqual([]);
    expect(packRows([300], 100)).toEqual([[0]]);
  });
});

describe('every book gets a congruent spine (all categories)', () => {
  const titles = ['Dune', 'Emma', 'The Lion, the Witch and the Wardrobe', 'Harry Potter and the Philosopher’s Stone', 'Il nome della rosa', 'A Tale of Two Cities', 'Don Quixote de la Mancha', 'Pride and Prejudice'];
  const authorLists = [[], ['Jane Austen'], ['Alexandre Dumas', 'Auguste Maquet'], ['J. R. R. Tolkien', 'Christopher Tolkien', 'Alan Lee'], ['Gabriel García Márquez'], ['Miguel de Cervantes Saavedra', 'Anonymous']];
  it('shows only the first author, or the fallback when there is none', () => {
    authorLists.forEach((authors) => expect(authorLabel(authors, 'Unknown')).toBe(authors.length ? `${authors[0]}${authors.length > 1 ? '…' : ''}` : 'Unknown'));
  });
  it('shows the full title and author label, and all books of a page share one height (90-100%)', () => {
    authorLists.forEach((authors) => {
      const label = authorLabel(authors, 'Unknown');
      const R = commonHeight(titles.map((title) => fitSpine(title, label, 200)), 200);
      expect(R).toBeGreaterThanOrEqual(200);
      expect(R).toBeLessThanOrEqual(260);
      titles.forEach((title) => {
        const m = fitSpine(title, label, R);
        expect(m.titleLines.join(' ')).toBe(title);
        expect(m.authorLines.join(' ')).toBe(label);
        expect(m.height).toBeGreaterThanOrEqual(Math.round(R * 0.9));
        expect(m.height).toBeLessThanOrEqual(R);
        expect(m.width).toBeLessThanOrEqual(190);
      });
    });
  });
});
