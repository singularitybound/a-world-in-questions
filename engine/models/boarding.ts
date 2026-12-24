/**
 * Airplane boarding model (written from scratch for episode 2).
 *
 * One aisle and no passing, so boarding is a "who waits for whom" dependency graph: each event time = the max of its predecessor event times + a fixed duration.
 * Computed in one pass (no time stepping), so results are exact; and we can trace back from the last person seated to get the "waiting chain" that sets the total time.
 *
 * Rules:
 *   1. Enter in queue order and walk down the aisle without passing anyone; each person takes gap cells of aisle, and starts moving react seconds after the person in front moves.
 *   2. At your row, stop in the aisle to stow your bag (stow seconds, different for everyone); nobody behind can get past.
 *      Stowing needs room to turn and lift: if someone in the row just ahead is still stowing, wait until they finish (elbow).
 *   3. Inner seats blocked by seated people: each person in the way adds shuffle seconds in the aisle.
 */
import { makeRng, normal, rand, type Rng } from '../core/rng.ts';

export const CPR = 4; // each row of aisle is split into 4 cells
export interface BoardingParams {
  rows: number;
  /** seconds to walk one row */
  walk: number;
  /** aisle cells each person occupies (4 cells = one row) */
  gapCells: number;
  /** delay before moving after the person in front clears */
  react: number;
  /** mean seconds to stow a bag; 0 = nobody has bags */
  stowMean: number;
  /** spread of stow times (log-normal sigma) */
  stowSigma: number;
  /** extra aisle seconds for each seated person you have to get past */
  shuffle: number;
  /** whether stowing needs elbow room */
  elbow: boolean;
}
export const defaultBoarding: BoardingParams = { rows: 30, walk: 1, gapCells: 3, react: 0.5, stowMean: 12, stowSigma: 0.45, shuffle: 4, elbow: true };

/** Seat: row from 0 (0 = row 1, by the door); col 0–5 = A B C | D E F; A and F are windows, C and D aisles */
export interface Seat { row: number; col: number }
export const seatId = (s: Seat) => s.row * 6 + s.col;
export const seatName = (s: Seat) => `${s.row + 1}${'ABCDEF'[s.col]}`;
/** 0 = window, 1 = middle, 2 = aisle */
export const depth = (col: number) => (col < 3 ? col : 5 - col);

export type Ev = { n: number; kind: 'walk' | 'stow' | 'leave' | 'start'; cell: number; t: number };
export interface ChainLink { n: number; from: number; to: number; row: number; stow: number; shuffle: number }
export interface BoardingRun {
  p: BoardingParams;
  order: Seat[];
  stow: Float64Array; // in queue order
  blockers: Uint8Array;
  startCell: Int32Array; // starting cell in the queue (negative = outside the door)
  pass: Float64Array[]; // pass[n][c - startCell[n]] = time of reaching cell c
  arrive: Float64Array; // reaches own row
  stowAt: Float64Array; // starts stowing
  leave: Float64Array; // leaves the aisle
  total: number; // last person leaves the aisle
  last: number;
  /** The waiting chain from the first person to the last: each link is one person's time stowing and getting seated in the aisle */
  chain: ChainLink[];
  /** everyone the chain passes through (including people who were only blocked, not stowing) */
  path: { n: number; cell: number; t: number }[];
}

/** Stow time per seat: depends only on seed and seat, so the same person carries the same bag in every boarding order */
export function stowTimes(p: BoardingParams, seed: number): Float64Array {
  const r = makeRng(seed * 7919 + 17);
  const out = new Float64Array(p.rows * 6);
  const mu = -0.5 * p.stowSigma * p.stowSigma;
  for (let i = 0; i < out.length; i++) {
    const z = Math.max(-2.2, Math.min(2.2, normal(r)));
    out[i] = p.stowMean * Math.exp(mu + p.stowSigma * z);
  }
  return out;
}

export function board(p: BoardingParams, order: Seat[], stowBySeat: Float64Array): BoardingRun {
  const N = order.length;
  const cw = p.walk / CPR;
  const gap = p.gapCells;
  const back = N * gap;
  const top = p.rows * CPR + gap + 2;
  const size = back + top + 1; // index = cell + back
  const F = new Float64Array(size).fill(-1e9); // last time this cell was cleared
  const Fn = new Int32Array(size).fill(-1); // who cleared it
  const lastLeaveRow = new Float64Array(p.rows + 1).fill(-1e9);
  const lastLeaveWho = new Int32Array(p.rows + 1).fill(-1);
  const stow = new Float64Array(N), blockers = new Uint8Array(N), startCell = new Int32Array(N);
  const arrive = new Float64Array(N), stowAt = new Float64Array(N), leave = new Float64Array(N);
  const pass: Float64Array[] = [];
  // predecessors: predN[n][i] = who held n up before reaching cell i (-1 = walked freely)
  const held: Int32Array[] = [];
  const stowHeld = new Int32Array(N).fill(-1);
  const seated = new Map<number, number[]>(); // half-row -> depths already seated
  for (let n = 0; n < N; n++) {
    const s = order[n];
    const target = s.row * CPR + 2; // stand at the middle of own row
    const c0 = -n * gap;
    startCell[n] = c0;
    const len = target - c0 + 1;
    const T = new Float64Array(len), H = new Int32Array(len).fill(-1);
    T[0] = 0;
    for (let i = 1; i < len; i++) {
      const c = c0 + i;
      let t = T[i - 1] + cw;
      const k = Math.min(c + gap - 1, top) + back; // to enter cell c, wait for the person in front to leave c + gap - 1
      const f = F[k] + p.react;
      if (Fn[k] >= 0 && f > t + 1e-9) { t = f; H[i] = Fn[k]; }
      T[i] = t;
    }
    arrive[n] = T[len - 1];
    stow[n] = stowBySeat[seatId(s)];
    const half = s.row * 2 + (s.col < 3 ? 0 : 1);
    const list = seated.get(half) ?? [];
    blockers[n] = list.filter((d) => d > depth(s.col)).length;
    list.push(depth(s.col));
    seated.set(half, list);
    let t0 = arrive[n];
    if (p.elbow && stow[n] > 0 && s.row + 1 < p.rows && lastLeaveRow[s.row + 1] > t0 + 1e-9) { t0 = lastLeaveRow[s.row + 1]; stowHeld[n] = lastLeaveWho[s.row + 1]; }
    stowAt[n] = t0;
    leave[n] = t0 + stow[n] + blockers[n] * p.shuffle;
    if (leave[n] > lastLeaveRow[s.row]) { lastLeaveRow[s.row] = leave[n]; lastLeaveWho[s.row] = n; }
    // update each cell's cleared time: leaving cell c = reaching cell c+1
    for (let i = 0; i < len - 1; i++) { F[c0 + i + back] = T[i + 1]; Fn[c0 + i + back] = n; }
    for (let c = target; c <= top; c++) if (leave[n] > F[c + back]) { F[c + back] = leave[n]; Fn[c + back] = n; }
    pass.push(T);
    held.push(H);
  }
  let last = 0;
  for (let n = 1; n < N; n++) if (leave[n] > leave[last]) last = n;
  // trace back from the last person
  const chain: ChainLink[] = [];
  const path: { n: number; cell: number; t: number }[] = [];
  let n = last;
  let mode: 'leave' | 'pass' = 'leave';
  let c = 0; // when mode = pass, we are tracing "when n reached cell c"
  for (let guard = 0; guard < 1e6; guard++) {
    const target = order[n].row * CPR + 2;
    if (mode === 'leave') {
      chain.push({ n, from: stowAt[n], to: leave[n], row: order[n].row, stow: stow[n], shuffle: blockers[n] * p.shuffle });
      path.push({ n, cell: target, t: leave[n] }, { n, cell: target, t: stowAt[n] });
      if (stowHeld[n] >= 0) { n = stowHeld[n]; continue; }
      c = target;
      mode = 'pass';
    }
    let i = c - startCell[n];
    while (i > 0 && held[n][i] < 0) i--;
    path.push({ n, cell: startCell[n] + i, t: pass[n][i] });
    if (i === 0) break;
    const m = held[n][i];
    const k = startCell[n] + i + gap - 1; // waiting for m to leave cell k
    const mt = order[m].row * CPR + 2;
    n = m;
    if (k >= mt) mode = 'leave';
    else { c = k + 1; mode = 'pass'; path.push({ n, cell: c, t: pass[n][c - startCell[n]] }); }
  }
  chain.reverse();
  path.reverse();
  return { p, order, stow, blockers, startCell, pass, arrive, stowAt, leave, total: leave[last], last, chain, path };
}

/** how many people are stowing at a given time */
export function stowingAt(r: BoardingRun, t: number): number {
  let k = 0;
  for (let n = 0; n < r.order.length; n++) if (t >= r.stowAt[n] && t < r.stowAt[n] + r.stow[n]) k++;
  return k;
}
/** position of person n at time t (cells, continuous); stays at own row after leaving the aisle */
export function cellAt(r: BoardingRun, n: number, t: number): number {
  const T = r.pass[n], c0 = r.startCell[n];
  if (t <= 0) return c0;
  if (t >= T[T.length - 1]) return c0 + T.length - 1;
  let lo = 0, hi = T.length - 1; // find the last T[i] <= t
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (T[m] <= t) lo = m; else hi = m - 1; }
  const cw = r.p.walk / CPR;
  const t1 = T[lo + 1];
  // moving into the next cell takes the last cw seconds
  const f = Math.max(0, Math.min(1, (t - (t1 - cw)) / cw));
  return c0 + lo + f;
}

// ---------------------------------------------------------------- boarding orders
export type Method = 'random' | 'zones' | 'frontzones' | 'rowback' | 'blocks' | 'wilma' | 'steffen' | 'pyramid' | 'rowfront';
function shuffleInPlace<T>(a: T[], r: Rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(r) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function makeOrder(method: Method, rows: number, seed: number, zones = 5): Seat[] {
  const r = makeRng(seed * 104729 + 5);
  const seats: Seat[] = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < 6; col++) seats.push({ row, col });
  shuffleInPlace(seats, r); // random within each group
  const per = rows / zones;
  const key = (s: Seat): number => {
    const z = Math.floor(s.row / per);
    switch (method) {
      case 'random': return 0;
      case 'zones': return -z;
      case 'frontzones': return z;
      case 'blocks': return [1, 2, 0][Math.floor(s.row / (rows / 3))]; // 2012 experiment: back third, then front, then middle
      case 'wilma': return depth(s.col);
      case 'pyramid': return depth(s.col) * 2 + (s.row >= rows / 2 ? 0 : 1) * 1.5; // outside seats and back rows first (approximation)
      case 'rowback': return (rows - 1 - s.row) * 6 + depth(s.col) * 2 + (s.col < 3 ? 0 : 1);
      case 'rowfront': return s.row;
      case 'steffen': {
        const side = s.col < 3 ? 0 : 1, k = rows - 1 - s.row;
        return depth(s.col) * 1000 + (k % 2) * 500 + side * 250 + k / 2;
      }
    }
  };
  return seats.map((s, i) => ({ s, i, k: key(s) })).sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.s);
}
/** swap a random fraction frac of people (passengers who ignore the call) */
export function scramble(order: Seat[], frac: number, seed: number): Seat[] {
  const r = makeRng(seed * 31337 + 3);
  const idx = shuffleInPlace(order.map((_, i) => i), r).slice(0, Math.round(order.length * frac));
  const vals = shuffleInPlace(idx.map((i) => order[i]), r);
  const out = order.slice();
  idx.forEach((i, k) => { out[i] = vals[k]; });
  return out;
}

/** Fast version that only computes the total (for the swap search); matches board().total within 1e-9 s (tested) */
export function boardTime(p: BoardingParams, order: Seat[], stowBySeat: Float64Array): number {
  const N = order.length, cw = p.walk / CPR, gap = p.gapCells, back = N * gap, top = p.rows * CPR + gap + 2;
  const F = new Float64Array(back + top + 1).fill(-1e9), lr = new Float64Array(p.rows + 1).fill(-1e9), half = new Uint8Array(p.rows * 2);
  let total = 0;
  for (let n = 0; n < N; n++) {
    const s = order[n], target = s.row * CPR + 2, c0 = -n * gap;
    let t = 0;
    for (let c = c0 + 1; c <= target; c++) {
      const f = F[Math.min(c + gap - 1, top) + back] + p.react;
      let u = t + cw;
      if (f > u + 1e-9) u = f;
      F[c - 1 + back] = u;
      t = u;
    }
    const h = s.row * 2 + (s.col < 3 ? 0 : 1), d = depth(s.col), st = stowBySeat[seatId(s)];
    let b = 0;
    for (let k = d + 1; k < 3; k++) if (half[h] & (1 << k)) b++;
    half[h] |= 1 << d;
    if (p.elbow && st > 0 && s.row + 1 < p.rows && lr[s.row + 1] > t + 1e-9) t = lr[s.row + 1];
    t += st + b * p.shuffle;
    if (t > lr[s.row]) lr[s.row] = t;
    for (let c = target; c <= top; c++) if (t > F[c + back]) F[c + back] = t;
    if (t > total) total = t;
  }
  return total;
}
