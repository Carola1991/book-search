import { describe, it, expect, vi } from 'vitest';
import { toSubjectSlug, normalizeSubject, normalizeDescription, totalPages, pageOffset, getWorkCount, PAGE_SIZE, BookService, sortByTitle, cleanAuthors, subjectQuery, normalizeSearch, getSearchTotal } from './bookService.js';
import { OpenLibraryRepository } from './openLibraryRepository.js';

describe('toSubjectSlug', () => {
  it('lowercases, trims and joins words with underscores', () => expect(toSubjectSlug('  Science Fiction ')).toBe('science_fiction'));
  it('returns empty for blank input', () => expect(toSubjectSlug('   ')).toBe(''));
  it('encodes special characters', () => expect(toSubjectSlug('amore & guerra')).toBe('amore_%26_guerra'));
});

describe('normalizeSubject', () => {
  it('keeps key, title and author names', () => {
    const data = { works: [{ key: '/works/OL1W', title: 'Dune', authors: [{ name: 'Frank Herbert' }] }] };
    expect(normalizeSubject(data)).toEqual([{ key: '/works/OL1W', title: 'Dune', authors: ['Frank Herbert'] }]);
  });
  it('drops entries without key or title and tolerates missing data', () => {
    expect(normalizeSubject({ works: [{ title: 'No key' }, { key: '/works/X' }] })).toEqual([]);
    expect(normalizeSubject(undefined)).toEqual([]);
  });
});

describe('normalizeDescription', () => {
  it('reads plain strings', () => expect(normalizeDescription({ description: ' Hi ' })).toBe('Hi'));
  it('reads { value } objects', () => expect(normalizeDescription({ description: { type: '/type/text', value: 'Hello' } })).toBe('Hello'));
  it('returns empty when absent', () => expect(normalizeDescription({})).toBe(''));
});

describe('pagination helpers', () => {
  it('computes the number of pages from the real book count', () => {
    expect(totalPages(0)).toBe(1);
    expect(totalPages(24)).toBe(1);
    expect(totalPages(25)).toBe(2);
    expect(totalPages(1000)).toBe(Math.ceil(1000 / PAGE_SIZE));
  });
  it('computes the API offset for a page', () => {
    expect(pageOffset(0)).toBe(0);
    expect(pageOffset(2)).toBe(2 * PAGE_SIZE);
    expect(pageOffset(-3)).toBe(0);
  });
  it('reads work_count safely', () => {
    expect(getWorkCount({ work_count: 57 })).toBe(57);
    expect(getWorkCount({})).toBe(0);
  });
});

describe('BookService with a simulated repository', () => {
  it('searches a page using the right offset and returns paging info', async () => {
    const repo = { fetchSubject: vi.fn().mockResolvedValue({ work_count: 60, works: [{ key: '/works/1', title: 'T', authors: [] }] }) };
    const res = await new BookService(repo).searchByCategory('Fantasy', 1);
    expect(repo.fetchSubject).toHaveBeenCalledWith('fantasy', PAGE_SIZE, PAGE_SIZE);
    expect(res).toMatchObject({ total: 60, page: 1, pages: 3 });
    expect(res.books).toHaveLength(1);
  });
  it('skips the API for blank input', async () => {
    const repo = { fetchSubject: vi.fn() };
    expect(await new BookService(repo).searchByCategory(' ')).toEqual({ books: [], total: 0, page: 0, pages: 1 });
    expect(repo.fetchSubject).not.toHaveBeenCalled();
  });
  it('fetches the description with the work key', async () => {
    const repo = { fetchWork: vi.fn().mockResolvedValue({ description: 'Text' }) };
    expect(await new BookService(repo).getDescription('/works/1')).toBe('Text');
    expect(repo.fetchWork).toHaveBeenCalledWith('/works/1');
  });
});

describe('OpenLibraryRepository', () => {
  it('builds the expected endpoints and passes limit and offset', async () => {
    const http = { get: vi.fn().mockResolvedValue({ data: { ok: true } }) };
    const repo = new OpenLibraryRepository(http);
    await repo.fetchSubject('fantasy', 48, 24);
    await repo.fetchWork('/works/OL1W');
    expect(http.get.mock.calls[0]).toEqual(['/subjects/fantasy.json', { params: { limit: 24, offset: 48 } }]);
    expect(http.get.mock.calls[1][0]).toBe('/works/OL1W.json');
  });
});


describe('alphabetical order by title', () => {
  it('sorts ignoring case and accents, with numbers in natural order', () => {
    const books = ['banana', 'Árbol', 'apple', 'Book 10', 'Book 2'].map((title) => ({ title }));
    expect(sortByTitle(books).map((b) => b.title)).toEqual(['apple', 'Árbol', 'banana', 'Book 2', 'Book 10']);
  });
  it('does not change the original array', () => {
    const books = [{ title: 'b' }, { title: 'a' }];
    sortByTitle(books);
    expect(books[0].title).toBe('b');
  });
  it('builds the subject query and reads /search.json documents', () => {
    expect(subjectQuery(' Science Fiction ')).toBe('subject_key:"science_fiction"');
    expect(subjectQuery('  ')).toBe('');
    const data = { numFound: 7, docs: [{ key: '/works/OL1W', title: 'Dune', author_name: ['Frank Herbert'] }, { title: 'No key' }] };
    expect(normalizeSearch(data)).toEqual([{ key: '/works/OL1W', title: 'Dune', authors: ['Frank Herbert'] }]);
    expect(getSearchTotal(data)).toBe(7);
  });
  it('asks the server for the whole category sorted by title, with the page offset', async () => {
    const repo = { searchWorks: vi.fn().mockResolvedValue({ numFound: 50, docs: [{ key: '/works/1', title: 'A', author_name: ['X'] }] }), fetchSubject: vi.fn() };
    const res = await new BookService(repo).searchByCategory('Fantasy', 1, 'title');
    expect(repo.searchWorks).toHaveBeenCalledWith('subject_key:"fantasy"', 'title', PAGE_SIZE, PAGE_SIZE);
    expect(res).toMatchObject({ total: 50, page: 1, pages: 3 });
    expect(repo.fetchSubject).not.toHaveBeenCalled();
  });
  it('falls back to sorting the page itself when the search fails or is empty', async () => {
    const works = [{ key: '/works/2', title: 'Zeta', authors: [] }, { key: '/works/1', title: 'Alfa', authors: [] }];
    for (const searchWorks of [vi.fn().mockRejectedValue(new Error('down')), vi.fn().mockResolvedValue({ numFound: 0, docs: [] })]) {
      const repo = { searchWorks, fetchSubject: vi.fn().mockResolvedValue({ work_count: 2, works }) };
      const res = await new BookService(repo).searchByCategory('fantasy', 0, 'title');
      expect(res.books.map((b) => b.title)).toEqual(['Alfa', 'Zeta']);
    }
  });
  it('keeps the default order when no sort is requested', async () => {
    const works = [{ key: '/works/2', title: 'Zeta', authors: [] }, { key: '/works/1', title: 'Alfa', authors: [] }];
    const repo = { searchWorks: vi.fn(), fetchSubject: vi.fn().mockResolvedValue({ work_count: 2, works }) };
    const res = await new BookService(repo).searchByCategory('fantasy', 0);
    expect(res.books.map((b) => b.title)).toEqual(['Zeta', 'Alfa']);
    expect(repo.searchWorks).not.toHaveBeenCalled();
  });
  it('repository sends q, sort, fields, limit and offset', async () => {
    const http = { get: vi.fn().mockResolvedValue({ data: {} }) };
    await new OpenLibraryRepository(http).searchWorks('q1', 'title', 24, 24);
    expect(http.get).toHaveBeenCalledWith('/search.json', { params: { q: 'q1', sort: 'title', fields: 'key,title,author_name', limit: 24, offset: 24 } });
  });
});

describe('authors are always a clear list (every category)', () => {
  it('drops blanks, non-strings and duplicates, keeping the order', () => {
    expect(cleanAuthors(['  Victor Hugo ', '', null, 'Victor Hugo', 42, 'Charles Wilbour'])).toEqual(['Victor Hugo', 'Charles Wilbour']);
    expect(cleanAuthors(undefined)).toEqual([]);
    expect(cleanAuthors('Jane Austen')).toEqual(['Jane Austen']);
  });
  it('is applied to subject and search results', () => {
    const subject = normalizeSubject({ works: [{ key: '/works/1', title: 'T', authors: [{ name: 'A' }, { name: 'A' }, {}] }] });
    expect(subject[0].authors).toEqual(['A']);
    const found = normalizeSearch({ docs: [{ key: '/works/2', title: 'U', author_name: ['B', ' B ', ''] }] });
    expect(found[0].authors).toEqual(['B']);
  });
});
