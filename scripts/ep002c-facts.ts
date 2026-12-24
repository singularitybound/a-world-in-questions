/** Run every simulation result of the episode with the final parameters (200 seeds) and write build/data/sim.json. Every number in the narration and on screen comes from here. */
import { writeFileSync } from 'node:fs';
import { board, boardTime, defaultBoarding as D, makeOrder, scramble, stowTimes, stowingAt, seatId, type BoardingParams, type Method, type Seat } from '../engine/models/boarding.ts';
import { makeRng, rand } from '../engine/core/rng.ts';
import { parentsFirst } from './ep002c-exp-lib.ts';
import { climb } from './ep002c-climb.ts';
const N = 200, seeds = Array.from({ length: N }, (_, i) => i + 1);
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const stat = (a: number[]) => ({ mean: +mean(a).toFixed(1), min: +Math.min(...a).toFixed(1), max: +Math.max(...a).toFixed(1), mmss: `${Math.floor(Math.round(mean(a)) / 60)}:${String(Math.round(mean(a)) % 60).padStart(2, '0')}` });
const part = process.argv[2];
const out: any = {};
if (part === 'a') {
  out.bagMinutes = stat(seeds.map((s) => stowTimes(D, s).reduce((a, b) => a + b, 0)));
  for (const m of ['rowfront', 'frontzones', 'rowback', 'zones', 'random', 'wilma', 'pyramid', 'steffen'] as Method[]) {
    const rs = seeds.map((s) => board(D, makeOrder(m, 30, s), stowTimes(D, s)));
    let le1 = 0, tot = 0, lucky = 0, sumk = 0, peak: number[] = [];
    for (const r of rs) { let pk = 0; for (let t = 0.5; t < r.total; t++) { const k = stowingAt(r, t); if (k <= 1) le1++; sumk += k; tot++; pk = Math.max(pk, k); } peak.push(pk); for (let i = 1; i < 180; i++) if (r.order[i - 1].row >= r.order[i].row + 2) lucky++; }
    out[m] = { time: stat(rs.map((r) => r.total)), chain: stat(rs.map((r) => r.chain.length)), bagsUpMean: +(sumk / tot).toFixed(2), shareAtMostOneBag: +(le1 / tot).toFixed(3), peakBags: stat(peak), luckyPairs: +(lucky / 179 / N).toFixed(3) };
  }
  const cmp = (a: Method, b: Method) => seeds.filter((s) => boardTime(D, makeOrder(a, 30, s), stowTimes(D, s)) < boardTime(D, makeOrder(b, 30, s), stowTimes(D, s))).length;
  out.wins = { randomBeatsZones: cmp('random', 'zones'), wilmaBeatsRandom: cmp('wilma', 'random'), steffenBeatsWilma: cmp('steffen', 'wilma') };
}
if (part === 'b') {
  const T = (f: (s: number) => number) => stat(seeds.map(f));
  out.zonesSweep = Object.fromEntries([1, 2, 3, 5, 6, 10, 15, 30].map((z) => [z, T((s) => boardTime(D, makeOrder('zones', 30, s, z), stowTimes(D, s)))]));
  out.scramble = Object.fromEntries((['steffen', 'wilma', 'zones'] as Method[]).map((m) => [m, Object.fromEntries([0, .05, .1, .2, .3, .5, 1].map((f) => [f, T((s) => boardTime(D, scramble(makeOrder(m, 30, s), f, s), stowTimes(D, s)))]))]));
  out.bagSweep = Object.fromEntries([0, 4, 8, 12, 18].map((b) => [b, Object.fromEntries((['zones', 'random', 'wilma', 'steffen'] as Method[]).map((m) => [m, T((s) => boardTime({ ...D, stowMean: b }, makeOrder(m, 30, s), stowTimes({ ...D, stowMean: b }, s)))]))]));
  out.priority = Object.fromEntries([0, 4].map((k) => [k, T((s) => { const o = makeOrder('wilma', 30, s); return boardTime(D, [...o.filter((x) => x.row < k), ...o.filter((x) => x.row >= k)], stowTimes(D, s)); })]));
  out.variants = Object.fromEntries(Object.entries({ noElbow: { elbow: false }, thin: { gapCells: 2 }, fat: { gapCells: 4 }, react1: { react: 1 }, noShuffle: { shuffle: 0 }, sameBags: { stowSigma: 0 } }).map(([k, o]) => [k, Object.fromEntries((['zones', 'random', 'wilma', 'steffen'] as Method[]).map((m) => [m, T((s) => boardTime({ ...D, ...o }, makeOrder(m, 30, s), stowTimes({ ...D, ...o }, s)))]))]));
  const E: BoardingParams = { ...D, rows: 12, stowMean: 5, shuffle: 2, walk: 1 };
  out.experiment = Object.fromEntries((['rowback', 'blocks', 'wilma', 'steffen', 'random'] as Method[]).map((m) => [m, T((s) => boardTime(E, parentsFirst(makeOrder(m, 12, s), s, 12), stowTimes(E, s)))]));
}
if (part === 'c') { // remove bags off the chain: 20 seeds x every person off the chain; total unchanged to the second
  for (const m of ['zones', 'random', 'wilma', 'steffen'] as Method[]) { let worst = 0, tried = 0, worstAll = 0; const on: number[] = [];
    for (const s of seeds.slice(0, 50)) { const o = makeOrder(m, 30, s), st = stowTimes(D, s), r = board(D, o, st), ids = new Set(r.chain.map((l) => l.n)); const all = st.slice();
      for (let n = 0; n < 180; n++) { const q = st.slice(); q[seatId(o[n])] = 1e-9; const d = r.total - boardTime(D, o, q); if (ids.has(n)) on.push(d); else { worst = Math.max(worst, Math.abs(d)); tried++; all[seatId(o[n])] = 1e-9; } }
      worstAll = Math.max(worstAll, Math.abs(r.total - boardTime(D, o, all))); }
    out[m] = { tried, worstChange: worst, allOffChainAtOnce: worstAll, onChainMeanSaving: +mean(on).toFixed(1) }; }
}
if (part?.startsWith('d')) { const k = +part[1]; out.runs = seeds.slice(0, 50).filter((s) => s % 5 === k).map((s) => { const c = climb(s, 10000); const at = (n: number) => { let v = 0; for (const [i, t] of c.curve) if (i <= n) v = t; return v; }; const g = board(D, c.o, c.st); let lucky = 0; for (let i = 1; i < 180; i++) if (c.o[i - 1].row >= c.o[i].row + 2) lucky++; const gaps = new Array(59).fill(0); for (let i = 1; i < 180; i++) gaps[c.o[i - 1].row - c.o[i].row + 29]++; return { s, t0: at(0), t1k: at(1000), t10k: at(10000), chain: g.chain.length, lucky: lucky / 179, gaps }; }); }
writeFileSync(process.argv[3], JSON.stringify(out, null, 1)); console.log(JSON.stringify(part?.startsWith('d') ? { n: out.runs.length, t1k: mean(out.runs.map((r: any) => r.t1k)) / 60, t10k: mean(out.runs.map((r: any) => r.t10k)) / 60, chain: mean(out.runs.map((r: any) => r.chain)), lucky: mean(out.runs.map((r: any) => r.lucky)) } : out));
