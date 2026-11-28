import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { BookService, PAGE_SIZE } from '../src/JS/bookService.js';
import { OpenLibraryRepository } from '../src/JS/openLibraryRepository.js';
import { fitSpine, authorLabel, commonHeight } from '../src/JS/bookLayout.js';
import { toggleFavorite, isFavorite } from '../src/JS/favorites.js';
import { messages } from '../src/JS/translations.js';

const WORKS = [
  { key: '/works/OL1W', title: 'Dune', authors: [{ name: 'Frank Herbert' }] },
  { key: '/works/OL2W', title: 'Les Misérables', authors: [{ name: 'Victor Hugo' }, { name: 'Charles E. Wilbour' }, { name: 'Victor Hugo' }] },
  { key: '/works/OL3W', title: 'The Hobbit, or There and Back Again', authors: [{ name: 'J. R. R. Tolkien' }, {}] },
  { key: '/works/OL4W', title: 'Anonymous Tales', authors: [] },
];

/* A simulated HTTP client that answers the Open Library endpoints the app uses */
const simulatedHttp = (total = WORKS.length) => {
  const calls = [];
  return {
    calls,
    get: async (url, config = {}) => {
      calls.push([url, config]);
      if (url.startsWith('/search.json')) return { data: { numFound: total, docs: WORKS.map((w) => ({ key: w.key, title: w.title, author_name: w.authors.map((a) => a.name) })) } };
      if (url.startsWith('/subjects/')) return { data: { work_count: total, works: WORKS } };
      return { data: { description: { type: '/type/text', value: 'A long description.' } } };
    },
  };
};
const makeService = (http) => new BookService(new OpenLibraryRepository(http));

describe('from the Open Library response to the shelf (integration)', () => {
  it('turns a book category page, showing on spines: full title, first author', async () => {
    const { books, total, pages } = await makeService(simulatedHttp()).searchByCategory('Fantasy', 0);
    expect(books.length).toBe(4);
    expect(books[1].authors).toEqual(['Victor Hugo', 'Charles E. Wilbour']);
    expect(books[2].authors).toEqual(['J. R. R. Tolkien']);
    expect(books[3].authors).toEqual([]);
    const labels = books.map((b) => authorLabel(b.authors, 'Unknown'));
    expect(labels).toEqual(['Frank Herbert', 'Victor Hugo…', 'J. R. R. Tolkien', 'Unknown']);
    const R = commonHeight(books.map((b, i) => fitSpine(b.title, labels[i], 200)), 200);
    books.forEach((b, i) => {
      const m = fitSpine(b.title, labels[i], R);
      expect(m.titleLines.join(' ')).toBe(b.title);
      expect(m.authorLines.join(' ')).toBe(labels[i]);
      expect(m.height).toBeLessThanOrEqual(R);
      expect(m.height).toBeGreaterThanOrEqual(Math.round(R * 0.9));
    });
    expect(total).toBe(4);
    expect(pages).toBe(1);
  });

  it('asks for the right page: offset = page x 24, slug with underscores', async () => {
    const http = simulatedHttp(60);
    const res = await makeService(http).searchByCategory('science fiction', 2);
    expect(http.calls[0][0]).toBe('/subjects/science_fiction.json');
    expect(http.calls[0][1].params).toEqual({ limit: PAGE_SIZE, offset: 2 * PAGE_SIZE });
    expect(res.pages).toBe(3);
  });

  it('lists the whole category A-Z through the search endpoint', async () => {
    const http = simulatedHttp(60);
    const res = await makeService(http).searchByCategory('Fantasy', 1, 'title');
    expect(http.calls[0][0]).toBe('/search.json');
    expect(http.calls[0][1].params.sort).toBe('title');
    expect(http.calls[0][1].params.q).toBe('subject_key:"fantasy"');
    expect(http.calls[0][1].params.offset).toBe(PAGE_SIZE);
    expect(res.books[1].authors).toEqual(['Victor Hugo', 'Charles E. Wilbour']);
  });

  it('loads the description of the chosen book with its key', async () => {
    const http = simulatedHttp();
    expect(await makeService(http).getDescription('/works/OL1W')).toBe('A long description.');
    expect(http.calls[0][0]).toBe('/works/OL1W.json');
  });

  it('keeps the full author list when a book is saved as a favorite', async () => {
    const { books } = await makeService(simulatedHttp()).searchByCategory('Fantasy', 0);
    const favorites = toggleFavorite([], books[1]);
    expect(isFavorite(favorites, '/works/OL2W')).toBe(true);
    expect(favorites[0].authors).toEqual(['Victor Hugo', 'Charles E. Wilbour']);
  });
});

describe('page texts (integration)', () => {
  it('every data-translate key used in the page exists in all five languages', () => {
    const sources = ['index.html', 'src/JS/scene.js'].map((f) => readFileSync(f, 'utf8')).join('\n');
    const keys = [...sources.matchAll(/data-translate(?:-ph)?="(\w+)"/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(5);
    ['en', 'it', 'fr', 'de', 'es'].forEach((lang) => keys.forEach((key) => expect(messages[lang][key]).toBeTruthy()));
  });
});
