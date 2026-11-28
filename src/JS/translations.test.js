import { describe, it, expect } from 'vitest';
import { messages, t, setLanguage } from './translations.js';

describe('translations', () => {
  it('every language defines the same keys as English', () => {
    const keys = Object.keys(messages.en).sort();
    for (const lang of ['it', 'fr', 'de', 'es']) expect(Object.keys(messages[lang]).sort()).toEqual(keys);
  });
  it('translates and interpolates', () => {
    setLanguage('it');
    expect(t('shelf', { category: 'fantasy' })).toBe('Scaffale: fantasy');
    setLanguage('en');
  });
  it('falls back to the key when unknown', () => expect(t('nope')).toBe('nope'));
});
