import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commons, simulate, outcome, growth, maxRent, defaultCommons as D, WEEKS, type CommonsParams } from '../models/commons.ts';
import { Cursor } from '../core/cursor.ts';

const P = (o: Partial<CommonsParams>) => ({ ...D, ...o }) as CommonsParams;

test('same seed, identical results', () => {
  for (const regime of ['open', 'state', 'self'] as const) assert.deepEqual(simulate(P({ regime }), 7), simulate(P({ regime }), 7));
});

test('sampling with the cursor out of order matches a sequential run', () => {
  const p = P({ regime: 'self', years: 6 });
  const a = new Cursor(commons, p, 3, 50);
  const b = new Cursor(commons, p, 3, 50);
  const seq: number[] = [];
  for (let t = 0; t <= 6 * WEEKS; t += 13) seq.push(a.seek(t).B);
  const order = seq.map((_, i) => i).reverse();
  for (const i of order) assert.equal(b.seek(i * 13).B, seq[i]);
});

test('with nobody fishing (going out always loses money), the fish grow back to near K', () => {
  const ys = simulate(P({ costRatio: 2, B0: 0.3, years: 40 }), 1);
  assert.ok(ys.every((y) => y.catch === 0));
  assert.ok(ys[39].stock > 0.97 * D.K, `${ys[39].stock}`);
});

test('below the Allee threshold, the stock shrinks even without fishing', () => {
  assert.ok(growth(D, 0.03 * D.K) < 0);
  assert.ok(growth(D, 0.5 * D.K) > 0);
  const ys = simulate(P({ costRatio: 2, B0: 0.04, years: 20 }), 1);
  assert.ok(ys[19].stock < 0.04 * D.K);
});

test('with strong enforcement and everyone following the rules, no villager catches more than the quota in any year', () => {
  for (const regime of ['state', 'self'] as const) {
    const ys = simulate(P({ regime, inspect: 1, fineState: 10, moralMax: 0.999 }), 2);
    for (const y of ys) {
      assert.equal(y.cheaters, 0);
      assert.ok(y.catch <= y.quota + 1e-6, `${regime} year ${y.year} ${y.catch} > ${y.quota}`);
    }
  }
});

test('A: a growing fleet collapses; a fleet that does not grow and starts small does not', () => {
  for (let s = 1; s <= 5; s++) {
    assert.ok(outcome(D, simulate(P({ regime: 'open' }), s)).collapsed);
    assert.ok(outcome(D, simulate(P({ regime: 'open', invest: 0, harvest0: 0.2 }), s)).alive);
  }
});

test('A: the stock ends up where fishing just stops paying (when the cost ratio is above the Allee threshold)', () => {
  const ys = simulate(P({ regime: 'open', costRatio: 0.2 }), 1);
  assert.ok(Math.abs(ys[49].stock / D.K - 0.2) < 0.02, `${ys[49].stock}`);
});

test('maximum long-run net income is near K/2', () => {
  const m = maxRent(D);
  assert.ok(m.stock > 0.45 * D.K && m.stock < 0.6 * D.K);
});
