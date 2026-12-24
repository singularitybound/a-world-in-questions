/** Collect the numbers the film's charts need into studio/src/ep002c/data.json (all from build/data and seed 58). */
import { readFileSync, writeFileSync } from 'node:fs';
import { board, boardTime, defaultBoarding as D, makeOrder, stowTimes, seatId, stowingAt, type Method } from '../engine/models/boarding.ts';
import { climb } from './ep002c-climb.ts';
const P = 'episodes/ep002-boarding/build/data/'; const J = (k: string) => JSON.parse(readFileSync(`${P}sim-${k}.json`, 'utf8'));
const a = J('a'), b = J('b'), S = 58, st = stowTimes(D, S);
const seeds = Array.from({ length: 200 }, (_, i) => i + 1), r1 = (x: number) => Math.round(x * 10) / 10;
const all = (m: Method) => seeds.map((s) => r1(boardTime(D, makeOrder(m, 30, s), stowTimes(D, s))));
const gaps = new Array(59).fill(0); for (const k of [0, 1, 2, 3, 4]) for (const r of J(`d${k}`).runs) r.gaps.forEach((v: number, i: number) => { gaps[i] += v; });
const c = climb(S, 10000);
// among the first 24 people, one real swap that slows boarding and one that speeds it up
const o = makeOrder('random', 30, S), base = boardTime(D, o, st); const sw: any[] = [];
for (let i = 0; i < 14; i++) for (let j = i + 3; j < 14; j++) { const q = o.slice(); [q[i], q[j]] = [q[j], q[i]]; sw.push({ i, j, d: r1(boardTime(D, q, st) - base) }); }
sw.sort((x, y) => x.d - y.d);
const air = (m: Method) => { const r = board(D, makeOrder(m, 30, S), st); const v: number[] = []; for (let t = 0.5; t < r.total; t++) v.push(stowingAt(r, t)); return v; };
const mean = (x: any) => Object.fromEntries(Object.entries(x).map(([k, v]: any) => [k, v.mean]));
writeFileSync('studio/src/ep002c/data.json', JSON.stringify({
  dots: { zones: all('zones'), random: all('random') }, zones: mean(b.zonesSweep), rowfront: a.rowfront.time.mean,
  mean: Object.fromEntries(['zones', 'random', 'wilma', 'steffen'].map((m) => [m, a[m].time.mean])),
  scramble: Object.fromEntries(Object.entries(b.scramble).map(([k, v]) => [k, mean(v)])), bag: Object.fromEntries(Object.entries(b.bagSweep).map(([k, v]) => [k, mean(v)])),
  priority: mean(b.priority), exp: { ours: mean(b.experiment), real: { rowback: 371, blocks: 414, wilma: 253, steffen: 216, random: 284 } },
  gaps, climb: { curve: c.curve.map(([i, t]: number[]) => [i, r1(t)]), snaps: c.snaps.map((q: any) => ({ it: q.i, order: q.order })) }, swaps: { base: r1(base), worse: sw.slice(-6), better: sw.slice(0, 6) }, air: { zones: air('zones') },
}));
console.log(c.curve.length, c.snaps.length, Object.keys(c.snaps[0]), sw.slice(0, 5), sw.slice(-5), b.experiment);
