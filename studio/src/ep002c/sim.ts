/** Every boarding the film uses (the same people and bags, seed 58), computed once. */
import { board, defaultBoarding as D, makeOrder, scramble, stowTimes, type BoardingRun, type Method, type Seat } from '../../../engine/models/boarding.ts';
export const SEED = 58;
export const STOW = stowTimes(D, SEED);
const NOBAG = new Float64Array(180);
const cache = new Map<string, BoardingRun>();
const memo = (k: string, f: () => BoardingRun) => { let r = cache.get(k); if (!r) { r = f(); cache.set(k, r); } return r; };
export const run = (m: Method, zones = 5) => memo(`${m}${zones}`, () => board(D, makeOrder(m, 30, SEED, zones), STOW));
export const runNoBags = (m: Method) => memo(`nobag-${m}`, () => board({ ...D, stowMean: 0 }, makeOrder(m, 30, SEED), NOBAG));
export const runScrambled = (m: Method, f: number) => memo(`scr-${m}${f}`, () => board(D, scramble(makeOrder(m, 30, SEED), f, SEED), STOW));
export const runPriority = () => memo('priority', () => { const o = makeOrder('wilma', 30, SEED); return board(D, [...o.filter((s) => s.row < 4), ...o.filter((s) => s.row >= 4)], STOW); });
/** Everyone off the chain carries no bag */
export const runOffChainEmpty = (m: Method) => memo(`empty-${m}`, () => {
  const r = run(m), on = new Set(r.chain.map((c) => c.n)), s = new Float64Array(STOW);
  r.order.forEach((q, n) => { if (!on.has(n)) s[q.row * 6 + q.col] = 0; });
  return board(D, r.order, s);
});
/** Small demos with a few people: given seats and stow times */
export const runFew = (key: string, order: Seat[], stow: number[], rows = 30) => memo(key, () => {
  const s = new Float64Array(rows * 6); order.forEach((q, i) => { s[q.row * 6 + q.col] = stow[i]; });
  return board({ ...D, rows }, order, s);
});
export const seatIndex = (row: number, colLetter: string) => row * 6 + 'ABCDEF'.indexOf(colLetter); // row from 0
export const whoSits = (r: BoardingRun, row: number, col: number) => r.order.findIndex((s) => s.row === row && s.col === col);
export const clock = (s: number) => { const x = Math.max(0, Math.floor(s + 1e-6)); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
export type { BoardingRun, Method, Seat };
