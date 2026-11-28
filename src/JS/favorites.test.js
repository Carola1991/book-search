import { describe, it, expect } from 'vitest';
import { toggleFavorite, isFavorite, loadFavorites } from './favorites.js';

const dune = { key: '/works/OL1W', title: 'Dune', authors: ['Frank Herbert'] };
describe('favorites', () => {
  it('adds a book, then removes it on the second toggle', () => {
    const one = toggleFavorite([], dune);
    expect(one).toEqual([dune]);
    expect(isFavorite(one, dune.key)).toBe(true);
    expect(toggleFavorite(one, dune)).toEqual([]);
  });
  it('keeps the full author list and does not change the original list', () => {
    const list = [];
    const next = toggleFavorite(list, { key: '/works/2', title: 'Les Misérables', authors: ['Victor Hugo', 'Charles E. Wilbour'] });
    expect(list).toEqual([]);
    expect(next[0].authors).toEqual(['Victor Hugo', 'Charles E. Wilbour']);
  });
  it('stores a missing author list as an empty one', () => expect(toggleFavorite([], { key: 'k', title: 'T' })[0].authors).toEqual([]));
  it('loads an empty list when storage is unavailable', () => expect(loadFavorites()).toEqual([]));
});
