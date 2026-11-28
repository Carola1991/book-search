const STORE = 'reading-study-favorites';

/* Favorites saved in the browser: [{ key, title, authors }] */
export const loadFavorites = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORE));
    return Array.isArray(list) ? list.filter((b) => b && b.key && b.title).map((b) => ({ ...b, authors: Array.isArray(b.authors) ? b.authors : [] })) : [];
  } catch { return []; }
};
export const saveFavorites = (list) => { try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* storage unavailable */ } };
export const isFavorite = (list, key) => list.some((b) => b.key === key);

/* Adds the book when it is not a favorite yet, removes it otherwise. Returns a new list */
export const toggleFavorite = (list, book) =>
  isFavorite(list, book.key)
    ? list.filter((b) => b.key !== book.key)
    : [...list, { key: book.key, title: book.title, authors: book.authors ?? [] }];
