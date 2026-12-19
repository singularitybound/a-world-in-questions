import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng, rand, uint32 } from '../core/rng.ts';
import { Cursor } from '../core/cursor.ts';
import { foraging, defaultForaging, foragingStats } from '../models/foraging.ts';
import { bridge, defaultBridge, cumulativeShortShare } from '../models/bridge.ts';

test('rng: same seed gives the same sequence, different seeds differ', () => {
  const a = makeRng(42), b = makeRng(42), c = makeRng(43);
  const sa = [1, 2, 3, 4, 5].map(() => uint32(a));
  const sb = [1, 2, 3, 4, 5].map(() => uint32(b));
  const sc = [1, 2, 3, 4, 5].map(() => uint32(c));
  assert.deepEqual(sa, sb);
  assert.notDeepEqual(sa, sc);
  const r = makeRng(1);
  for (let i = 0; i < 10000; i++) {
    const x = rand(r);
    assert.ok(x >= 0 && x < 1);
  }
});

test('cursor: seeking frames out of order matches sequential stepping exactly (required for Remotion parallel rendering)', () => {
  const p = { ...defaultForaging, ants: 60 };
  const seq = new Cursor(foraging, p, 7, 50);
  const a = seq.seek(300).x.slice();
  const shuffled = new Cursor(foraging, p, 7, 50);
  shuffled.seek(250);
  shuffled.seek(120); // jump backward
  const b = shuffled.seek(300).x.slice();
  assert.deepEqual(a, b);
});

test('foraging: no trails with "follow" off; with all four rules on most ants end up on trails', () => {
  const base = { ...defaultForaging, ants: 300 };
  const steps = 150 / base.dt;
  const off = foraging.init({ ...base, rules: { ...base.rules, follow: false } }, 3);
  const on = foraging.init(base, 3);
  for (let i = 0; i < steps; i++) {
    foraging.step(off);
    foraging.step(on);
  }
  assert.ok(foragingStats(on).onTrailFrac > 0.5, `on=${foragingStats(on).onTrailFrac}`);
  assert.ok(on.delivered > 5 * off.delivered, `on=${on.delivered} off=${off.delivered}`);
});

test('foraging: no trails appear from nothing without food (outbound trips leave only faint scent)', () => {
  const s = foraging.init({ ...defaultForaging, foods: [] }, 1);
  for (let i = 0; i < 30 * 240; i++) foraging.step(s);
  assert.equal(s.delivered, 0);
  assert.ok(foragingStats(s).onTrailFrac < 0.05, `onTrailFrac ${foragingStats(s).onTrailFrac}`);
  // with outbound marking off there is no scent at all
  const z = foraging.init({ ...defaultForaging, foods: [], depositSearch: 0 }, 1);
  for (let i = 0; i < 1000; i++) foraging.step(z);
  assert.equal(Math.max(...z.trail.v), 0);
});

test('double bridge: no ant takes the short branch while it is closed', () => {
  const s = bridge.init({ ...defaultBridge, shortOpen: false }, 1);
  for (let i = 0; i < 3000; i++) bridge.step(s);
  assert.equal(cumulativeShortShare(s), 0);
});

import { scoreCrossings } from '../models/bridge.ts';
import { harvester, defaultHarvester, rates } from '../models/harvester.ts';

function bridgeBins(over: Partial<typeof defaultBridge>, from: number, to: number, runs: number) {
  const bins = [0, 0, 0, 0, 0];
  for (let seed = 1; seed <= runs; seed++) {
    const s = bridge.init({ ...defaultBridge, ...over }, seed);
    while (s.crossings.length < to) bridge.step(s);
    bins[Math.min(4, Math.floor(scoreCrossings(s, from, to) * 5))]++;
  }
  return bins.map((b) => b / runs);
}

test('double bridge: reproduces the Goss 1989 model distribution (r=2: most runs 80–100% on the short branch; r=1: random between branches)', () => {
  const r2 = bridgeBins({ ratio: 2 }, 500, 1000, 200);
  assert.ok(r2[4] > 0.5 && r2[0] < 0.25, `r=2 bins ${r2}`);
  const r1 = bridgeBins({ ratio: 1 }, 500, 1000, 200);
  assert.ok(Math.abs(r1[4] - r1[0]) < 0.15, `r=1 bins ${r1}`);
});

test('double-bridge shortcut: opening the short branch after the long one is established keeps almost all runs on the long branch', () => {
  const bins = bridgeBins({ ratio: 2, shortOpen: false, events: [{ at: 10000, type: 'openShort' }] }, 1500, 2000, 100);
  assert.ok(bins[0] > 0.9, `bins ${bins}`);
});

test('harvester ants: departure rate tracks return rate; departures drop when seeds run low', () => {
  const s = harvester.init({ ...defaultHarvester, events: [{ at: 3600, type: 'food', value: 0.2 }] }, 1);
  for (let i = 0; i < 3600; i++) harvester.step(s);
  const before = rates(s, 600);
  for (let i = 0; i < 1800; i++) harvester.step(s);
  const after = rates(s, 600);
  assert.ok(Math.abs(before.out - before.back) / before.back < 0.2, JSON.stringify(before));
  assert.ok(after.out < 0.6 * before.out, `before ${before.out} after ${after.out}`);
});
