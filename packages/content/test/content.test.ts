import { describe, it, expect } from 'vitest';
import {
  QUESTION_BANK,
  validateBank,
  sampleQuestions,
  BLUEPRINT,
  DOMAINS,
  type Rng,
} from '../src/index';

/** Deterministic RNG (mulberry32) for reproducible sampling tests. */
function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('question bank', () => {
  it('validates against the schema', () => {
    expect(() => validateBank(QUESTION_BANK)).not.toThrow();
  });

  it('has 100 questions with unique ids', () => {
    expect(QUESTION_BANK).toHaveLength(100);
    expect(new Set(QUESTION_BANK.map((q) => q.id)).size).toBe(100);
  });

  it('covers every blueprint domain', () => {
    const present = new Set(QUESTION_BANK.map((q) => q.domain));
    for (const d of DOMAINS) expect(present.has(d)).toBe(true);
  });

  it('provides a teaching explanation for every question', () => {
    const without = QUESTION_BANK.filter((q) => !q.explanation || q.explanation.trim().length === 0);
    expect(without.map((q) => q.id)).toEqual([]);
  });

  it('blueprint weights sum to ~1', () => {
    const sum = Object.values(BLUEPRINT).reduce((s, d) => s + d.weight, 0);
    expect(sum).toBeCloseTo(1, 2);
  });
});

describe('sampleQuestions', () => {
  it('returns exactly the requested count', () => {
    for (const n of [10, 15, 20, 25, 30, 50]) {
      expect(sampleQuestions(n, { rng: seeded(n) })).toHaveLength(n);
    }
  });

  it('never exceeds the bank size', () => {
    expect(sampleQuestions(999, { rng: seeded(1) })).toHaveLength(QUESTION_BANK.length);
  });

  it('samples without replacement (no duplicate ids)', () => {
    const picked = sampleQuestions(50, { rng: seeded(7) });
    expect(new Set(picked.map((q) => q.id)).size).toBe(picked.length);
  });

  it('is deterministic for a given seed', () => {
    const a = sampleQuestions(20, { rng: seeded(42) }).map((q) => q.id);
    const b = sampleQuestions(20, { rng: seeded(42) }).map((q) => q.id);
    expect(a).toEqual(b);
  });

  it('returns an empty round for count 0', () => {
    expect(sampleQuestions(0)).toEqual([]);
  });

  it('roughly tracks the blueprint distribution on a full round', () => {
    const picked = sampleQuestions(100, { rng: seeded(3) });
    const featuresShare = picked.filter((q) => q.domain === 'features').length / picked.length;
    // features is the largest domain (~30%); assert it dominates without being brittle.
    expect(featuresShare).toBeGreaterThan(0.2);
  });
});
