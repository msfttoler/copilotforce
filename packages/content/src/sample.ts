import type { Domain, Question } from './types';
import { BLUEPRINT } from './blueprint';
import { QUESTION_BANK } from './bank';

export type Rng = () => number;

export interface SampleOptions {
  /** Source pool. Defaults to the full {@link QUESTION_BANK}. */
  bank?: Question[];
  /** Random source in [0,1). Inject for deterministic tests. */
  rng?: Rng;
}

function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick `count` questions stratified across exam domains per {@link BLUEPRINT}.
 *
 * Selection is without replacement and always returns exactly
 * `min(count, bank.length)` questions: per-domain rounding shortfalls are
 * back-filled from the remaining pool, so callers never get a short round.
 */
export function sampleQuestions(count: number, opts: SampleOptions = {}): Question[] {
  const bank = opts.bank ?? QUESTION_BANK;
  const rng = opts.rng ?? Math.random;
  const target = Math.max(0, Math.min(count, bank.length));
  if (target === 0) return [];

  const byDomain = new Map<Domain, Question[]>();
  for (const q of bank) {
    const list = byDomain.get(q.domain) ?? [];
    list.push(q);
    byDomain.set(q.domain, list);
  }

  const selected: Question[] = [];
  const used = new Set<number>();

  for (const [domain, info] of Object.entries(BLUEPRINT) as [Domain, (typeof BLUEPRINT)[Domain]][]) {
    const pool = shuffle(byDomain.get(domain) ?? [], rng);
    const want = Math.round(target * info.weight);
    for (let i = 0; i < want && i < pool.length; i++) {
      selected.push(pool[i]);
      used.add(pool[i].id);
    }
  }

  // Back-fill (or trim) to hit exactly `target`.
  if (selected.length < target) {
    const remainder = shuffle(bank.filter((q) => !used.has(q.id)), rng);
    for (const q of remainder) {
      if (selected.length >= target) break;
      selected.push(q);
      used.add(q.id);
    }
  }

  return shuffle(selected, rng).slice(0, target);
}
