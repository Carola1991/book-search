import get from 'lodash-es/get';
import map from 'lodash-es/map';
import isString from 'lodash-es/isString';

export const PAGE_SIZE = 24;

/* Number of pages needed for total books */
export const totalPages = (total, size = PAGE_SIZE) => Math.max(1, Math.ceil((Number(total) || 0) / size));

/* API offset of a zero-based page */
export const pageOffset = (page, size = PAGE_SIZE) => Math.max(0, Number(page) || 0) * size;

/* Real number of books in the category, as reported by Open Library */
export const getWorkCount = (data) => Number(get(data, 'work_count', 0)) || 0;

/* Turns the user's text into an Open Library subject slug */
export const toSubjectSlug = (category = '') =>
  encodeURIComponent(String(category).trim().toLowerCase().replace(/\s+/g, '_'));

/* Authors as a clean list: strings only, trimmed, no blanks, no duplicates */
export const cleanAuthors = (list) => [...new Set((Array.isArray(list) ? list : [list]).filter(isString).map((a) => a.trim()).filter(Boolean))];

const COLLATOR = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

/* Alphabetical order by title */
export const sortByTitle = (books) => [...books].sort((a, b) => COLLATOR.compare(a.title, b.title));

/* Solr query selecting the same subject the category list comes from */
export const subjectQuery = (category) => {
  const slug = String(category).trim().toLowerCase().replace(/["\\]/g, '').replace(/\s+/g, '_');
  return slug ? `subject_key:"${slug}"` : '';
};

/* Same shape as normalizeSubject, for /search.json responses */
export const normalizeSearch = (data) =>
  map(get(data, 'docs', []), (d) => ({
    key: get(d, 'key', ''),
    title: get(d, 'title', ''),
    authors: cleanAuthors(get(d, 'author_name', [])),
  })).filter((b) => b.key && b.title);

export const getSearchTotal = (data) => Number(get(data, 'numFound', 0)) || 0;

/* Keeps only what the UI needs from a subject response */
export const normalizeSubject = (data) =>
  map(get(data, 'works', []), (w) => ({
    key: get(w, 'key', ''),
    title: get(w, 'title', ''),
    authors: cleanAuthors(map(get(w, 'authors', []), (a) => get(a, 'name', ''))),
  })).filter((b) => b.key && b.title);

/* Descriptions are either a string or { type, value } */
export const normalizeDescription = (data) => {
  const d = get(data, 'description', '');
  return (isString(d) ? d : get(d, 'value', '')).trim();
};

/* Service: manages a repository and normalizes its output */
export class BookService {
  constructor(repository) { this.repository = repository; }
  /* One page of a category. sort = 'title' lists the whole category A-Z (the server sorts) */
  /* If that search is unavailable, the page is sorted here instead */
  async searchByCategory(category, page = 0, sort = 'default') {
    const slug = toSubjectSlug(category);
    if (!slug) return { books: [], total: 0, page: 0, pages: 1 };
    const offset = pageOffset(page);
    if (sort === 'title') {
      try {
        const found = await this.repository.searchWorks(subjectQuery(category), 'title', offset, PAGE_SIZE);
        const books = normalizeSearch(found);
        if (books.length) { const total = getSearchTotal(found); return { books, total, page, pages: totalPages(total) }; }
      } catch { /* fall back to the subject list below */ }
    }
    const data = await this.repository.fetchSubject(slug, offset, PAGE_SIZE);
    const total = getWorkCount(data);
    const books = normalizeSubject(data);
    return { books: sort === 'title' ? sortByTitle(books) : books, total, page, pages: totalPages(total) };
  }
  async getDescription(key) {
    return normalizeDescription(await this.repository.fetchWork(key));
  }
}
