import { describe, it, expect } from 'vitest';
import { skyAt } from './sky.js';

describe('skyAt', () => {
  it('is bright at midday: sun high, no stars, birds out', () => {
    const k = skyAt(12.5);
    expect(k.stars).toBe(0);
    expect(k.dark).toBe(0);
    expect(k.sun.o).toBe(1);
    expect(k.sun.y).toBeLessThan(20);
    expect(k.birdO).toBeGreaterThan(0.9);
    expect(k.moon.o).toBe(0);
  });
  it('is dark at midnight: stars and moon, no sun, no birds', () => {
    const k = skyAt(0);
    expect(k.stars).toBe(1);
    expect(k.dark).toBeGreaterThan(0.3);
    expect(k.moon.o).toBe(1);
    expect(k.sun.o).toBe(0);
    expect(k.birdO).toBe(0);
  });
  it('wraps around midnight', () => expect(skyAt(24)).toEqual(skyAt(0)));
  it('puts the sun on the horizon at 6 and 18', () => {
    expect(skyAt(6).sun.y).toBeGreaterThan(80);
    expect(skyAt(18).sun.y).toBeGreaterThan(80);
  });
  it('always returns sensible values, every quarter of an hour', () => {
    for (let h = 0; h < 24; h += 0.25) {
      const k = skyAt(h);
      expect(k.top).toMatch(/^rgb\(\d+,\d+,\d+\)$/);
      expect(k.stars).toBeGreaterThanOrEqual(0);
      expect(k.stars).toBeLessThanOrEqual(1);
      expect(k.dark).toBeGreaterThanOrEqual(0);
      expect(k.dark).toBeLessThanOrEqual(0.4);
    }
  });
});