import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promotion, efficiency, defaultPromotion as D, skillNow, type PromotionParams, type Strategy } from '../models/promotion.ts';
import { Cursor } from '../core/cursor.ts';
import { cell } from '../../scripts/ep004-lib.ts';
const corr = (rho: number) => ({ transfer: { kind: 'corr' as const, rho } });
const go = (over: Partial<PromotionParams>, seed: number, years: number) => { const s = promotion.init({ ...D, ...over }, seed); for (let i = 0; i < years; i++) promotion.step(s); return s; };
const many = (over: Partial<PromotionParams>) => cell(over, 10, 300, 200);

test('promotion: same seed, same result, also when the cursor fetches frames out of order', () => {
  const a = go({ strategy: 'random' }, 7, 80), b = go({ strategy: 'random' }, 7, 80);
  assert.deepEqual(a.seats, b.seats);
  const c = new Cursor(promotion, { ...D, strategy: 'random' }, 7, 20);
  c.seek(75); c.seek(13);
  assert.deepEqual(c.seek(80).seats, a.seats);
});
test('promotion: the number of jobs never changes, nobody holds two seats, nobody stays past retirement age', () => {
  for (const strategy of ['best', 'worst', 'random', 'potential'] as Strategy[]) {
    const s = promotion.init({ ...D, strategy }, 3);
    for (let y = 0; y < 100; y++) {
      promotion.step(s);
      assert.deepEqual(s.seats.map((r) => r.length), D.sizes);
      const all = s.seats.flat();
      assert.equal(new Set(all.map((x) => x.id)).size, 160);
      s.seats.forEach((r, l) => r.forEach((x) => { assert.equal(x.level, l); assert.ok(x.age < 60); assert.ok(skillNow(x) >= 1 && skillNow(x) <= 10); }));
      for (const e of s.events) if (e.kind === 'promote') assert.equal(e.from - e.to, 1);
    }
  }
});
test('promotion: for a given seed, the k-th hire does not depend on the promotion rule', () => {
  const a = promotion.init({ ...D, strategy: 'best' }, 5), b = promotion.init({ ...D, strategy: 'worst' }, 5);
  assert.deepEqual(a.seats, b.seats);
  const seen = new Map<number, number[]>();
  for (const s of [a, b]) for (let y = 0; y < 60; y++) { promotion.step(s); for (const x of s.seats.flat()) { const k = [...x.skill].slice(0, 5); if (seen.has(x.id)) assert.deepEqual(k, seen.get(x.id)); else seen.set(x.id, k); } }
});
test('promotion: the correlation between the skills on two floors matches rho', () => {
  const s = promotion.init({ ...D, ...corr(0.5), sizes: [1, 20000], weights: [1, 0.2] }, 1), xs = s.seats[1];
  const m = (f: (i: number) => number) => xs.reduce((a, _, i) => a + f(i), 0) / xs.length;
  const u = (i: number) => xs[i].skill[1], v = (i: number) => xs[i].skill[0], mu = m(u), mv = m(v);
  const r = m((i) => (u(i) - mu) * (v(i) - mv)) / Math.sqrt(m((i) => (u(i) - mu) ** 2) * m((i) => (v(i) - mv) ** 2));
  assert.ok(Math.abs(r - 0.5) < 0.03, `r=${r}`);
});
test('promotion: with rho = 1 skill never changes, and promoting by potential equals promoting the best', () => {
  const s = go(corr(1), 2, 100);
  for (const x of s.seats.flat()) for (let l = 0; l < x.level; l++) assert.ok(Math.abs(x.skill[l] - x.skill[x.level]) < 1e-9);
  assert.equal(efficiency(go({ ...corr(1), strategy: 'potential' }, 2, 100)), efficiency(s));
});
test('promotion: reproduces Pluchino 2010 table 1 (relative to the initial efficiency of 69.68%: all six cells same direction, same order, error at most 3.3 points)', () => {
  const paper: [string, Partial<PromotionParams>, number][] = [
    ['CS best', { strategy: 'best', transfer: { kind: 'delta', delta: 1 } }, 9], ['CS worst', { strategy: 'worst', transfer: { kind: 'delta', delta: 1 } }, -5],
    ['CS random', { strategy: 'random', transfer: { kind: 'delta', delta: 1 } }, 2], ['PH best', { strategy: 'best' }, -10],
    ['PH worst', { strategy: 'worst' }, 12], ['PH random', { strategy: 'random' }, 1]];
  const got = paper.map(([k, o, want]) => { const g = many(o).mean - 69.68; assert.equal(Math.sign(g), Math.sign(want), k); assert.ok(Math.abs(g - want) < 3.3, `${k} ${g.toFixed(1)} paper ${want}`); return g; });
  assert.ok(got[0] > got[2] && got[2] > got[1] && got[4] > got[5] && got[5] > got[3]);
});
test('promotion: random beats promoting the best at small rho, and the reverse at large rho', () => {
  assert.ok(many({ ...corr(0.5), strategy: 'random' }).mean > many({ ...corr(0.5), strategy: 'best' }).mean + 3);
  assert.ok(many({ ...corr(0.9), strategy: 'best' }).mean > many({ ...corr(0.9), strategy: 'random' }).mean + 3);
});
test('promotion: two skills; with carry = 1 leading skill is the same on every floor; with carry = 0 and rho = 0 it matches the redraw-every-floor setup bit for bit', () => {
  const two = (rho: number, carry: number) => ({ transfer: { kind: 'two' as const, rho, carry } });
  for (const x of go(two(0.3, 1), 4, 60).seats.flat()) if (x.level < 5) for (let l = 0; l < 4; l++) if (x.skill[l + 1] !== undefined && l + 1 <= 4 && x.skill[l + 1] > 0 && x.skill[l] > 0) assert.ok(Math.abs(x.skill[l] - x.skill[l + 1]) < 1e-9);
  assert.deepEqual(go(two(0, 0), 4, 60).seats, go(corr(0), 4, 60).seats);
});
test('promotion: choosing from a pool and random quitting both run, and the defaults leave the original results unchanged', () => {
  assert.deepEqual(go({ pool: 999 }, 4, 60).seats, go({}, 4, 60).seats);
  const s = go({ pool: 5, quit: 0.2 }, 4, 60);
  assert.deepEqual(s.seats.map((r) => r.length), D.sizes);
});
test('promotion: when leavers are handled floor by floor, all six cells of Pluchino 2010 table 1 are within 2 points', () => {
  const by = { leaveByFloor: true }, d1 = { transfer: { kind: 'delta' as const, delta: 1 } };
  for (const [o, want] of [[{ ...d1, strategy: 'best' }, 9], [{ ...d1, strategy: 'worst' }, -5], [{ ...d1, strategy: 'random' }, 2], [{ strategy: 'best' }, -10], [{ strategy: 'worst' }, 12], [{ strategy: 'random' }, 1]] as [Partial<PromotionParams>, number][])
    assert.ok(Math.abs(many({ ...by, ...o }).mean - 69.68 - want) < 2, `${JSON.stringify(o)} ${(many({ ...by, ...o }).mean - 69.68).toFixed(1)} paper ${want}`);
});
