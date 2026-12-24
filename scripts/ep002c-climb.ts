/** Steffen 2008's method redone in our own model: swap two random people, keep the swap if boarding is not slower */
import { writeFileSync } from 'node:fs';
import { board, boardTime, defaultBoarding as D, makeOrder, stowTimes, seatId, type Seat } from '../engine/models/boarding.ts';
import { makeRng, rand } from '../engine/core/rng.ts';
export function climb(seed: number, iters: number) {
  const st = stowTimes(D, seed); let o = makeOrder('random', 30, seed); let best = boardTime(D, o, st); const r = makeRng(seed * 13 + 4);
  const curve = [[0, best]], snaps: { i: number; order: number[] }[] = [{ i: 0, order: o.map(seatId) }]; const marks = new Set([100, 300, 1000, 3000, 10000, 20000, 30000]);
  for (let k = 1; k <= iters; k++) { const i = Math.floor(rand(r) * 180), j = Math.floor(rand(r) * 180); [o[i], o[j]] = [o[j], o[i]]; const t = boardTime(D, o, st); if (t <= best) { if (t < best) curve.push([k, t]); best = t; } else [o[i], o[j]] = [o[j], o[i]]; if (marks.has(k)) snaps.push({ i: k, order: o.map(seatId) }); }
  return { curve, snaps, best, o, st };
}
if (process.argv[1].endsWith('ep002c-climb.ts')) {
  const iters = +(process.argv[3] ?? 10000);
  for (const s of process.argv[2].split(',').map(Number)) { const c = climb(s, iters); const g = board(D, c.o, c.st);
    const at = (k: number) => { let v = 0; for (const [i, t] of c.curve) if (i <= k) v = t; return (v / 60).toFixed(1); };
    const h = new Array(60).fill(0); for (let i = 1; i < 180; i++) h[c.o[i - 1].row - c.o[i].row + 29]++;
    console.log('seed', s, 'start', at(0), '1k', at(1000), '3k', at(3000), '10k', at(10000), 'end', (c.best / 60).toFixed(2), 'steffen', (board(D, makeOrder('steffen', 30, s), c.st).total / 60).toFixed(2), 'chain', g.chain.length, 'gaps(prev row - next row) -3..8', h.slice(26, 38).join(' '));
    if (process.argv[4]) writeFileSync(process.argv[4], JSON.stringify({ seed: s, iters, curve: c.curve, snaps: c.snaps })); }
}
