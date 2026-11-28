import { describe, it, expect } from 'vitest';
import { QUOTES, quoteText, quoteAuthor, quoteFontSize } from './quotes.js';

describe('quotes', () => {
  it('every phrase is available in all five languages and has an author', () => {
    Object.values(QUOTES).forEach((q) => {
      expect(q.author).toBeTruthy();
      ['en', 'it', 'fr', 'de', 'es'].forEach((l) => expect(q[l]).toBeTruthy());
    });
  });
  it('picks the language, a custom phrase, or falls back to English', () => {
    expect(quoteText('q1', 'it')).toBe('Ogni lettore, quando legge, legge se stesso.');
    expect(quoteText('q1', 'it', { 'q1:it': 'Ciao' })).toBe('Ciao');
    expect(quoteText('q1', 'xx')).toBe(QUOTES.q1.en);
    expect(quoteText('nope', 'en')).toBe('');
  });
  it('shows the author only for the original phrases', () => {
    expect(quoteAuthor('q4', 'it')).toBe('Stephen King');
    expect(quoteAuthor('q4', 'it', { 'q4:it': 'Ciao' })).toBe('');
    expect(quoteAuthor('nope', 'en')).toBe('');
  });
  it('reduces the font for longer phrases and stays within bounds', () => {
    const short = quoteFontSize('Hi', 200, 140), long = quoteFontSize('x'.repeat(120), 200, 140);
    expect(long).toBeLessThan(short);
    expect(long).toBeGreaterThanOrEqual(9);
    expect(short).toBeLessThanOrEqual(28);
  });
});