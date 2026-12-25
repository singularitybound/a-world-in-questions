/**
 * Promotion model (episode 4). The skeleton follows Pluchino, Rapisarda & Garofalo 2010 (Physica A 389: 467–472, arXiv:0907.0455):
 * 160 jobs on 6 floors (81/41/21/11/5/1), with more responsibility the higher you go; one step = one year.
 *
 * Rules:
 *   1. Everyone gets a year older. Whoever reaches retirement age, or scores below the firing line, leaves, and the seat opens.
 *   2. Seats are filled from the top down: each one promotes somebody from the floor below; the bottom floor hires new people.
 *   3. strategy decides who goes up: the best, the worst, a random person, or whoever has the most skill for the next job (potential).
 *   4. A new floor is a different job. Everyone's skill on every floor is fixed on the day they are hired (they cannot see it);
 *      transfer decides how alike the skills on two neighbouring floors are:
 *        corr  correlation rho: 0 = the paper's Peter hypothesis (a completely fresh draw), 1 = skill carries up unchanged
 *        delta the paper's "common sense" hypothesis: old skill ± delta (uniform)
 *        two   two skills: fixing (bottom floor) and leading (all floors above). rho = correlation between fixing and leading;
 *              carry = correlation of leading skill from one floor to the next: 1 = once a good boss, always a good boss, 0 = redrawn on every floor
 *
 * One difference from the paper: it draws the new skill at the moment of promotion, we draw it on hiring. The distribution is the same;
 * the gain is that for a given seed the k-th hire is the same person under every promotion rule, and "promote by potential" can be computed.
 */
import { makeRng, normal, rand, range, cloneRng, type Rng } from '../core/rng.ts';
import type { Model } from '../core/cursor.ts';

export type Strategy = 'best' | 'worst' | 'random' | 'potential';
export interface PromotionParams {
  /** number of jobs on each floor, from the top (0) to the bottom */
  sizes: number[];
  /** responsibility weight of each floor (used for efficiency) */
  weights: number[];
  strategy: Strategy;
  transfer: { kind: 'corr'; rho: number } | { kind: 'delta'; delta: number } | { kind: 'two'; rho: number; carry: number };
  skillMean: number;
  skillSd: number;
  /** values outside 1–10: clip pushes them to the edge; resample draws again */
  bounds: 'clip' | 'resample';
  ageMean: number;
  ageSd: number;
  retireAge: number;
  /** anyone scoring below this leaves; 0 = nobody is ever fired */
  fireBelow: number;
  /** how badly the judges see: score seen when choosing = true score + N(0, this value). Used by best / worst / potential */
  judgeNoise: number;
  /** yearly chance that anyone leaves for some other reason (not in the paper, default 0) */
  quit?: number;
  /** choose only among this many randomly drawn people (like promoting within one team); omitted = the whole floor */
  pool?: number;
  /** a point the paper leaves unclear: true = work floor by floor, so people who should leave the floor below have not left yet and may still be promoted (closest to the paper's numbers);
   *  default false = everyone who has to leave leaves first, then the seats are filled */
  leaveByFloor?: boolean;
}
export const defaultPromotion: PromotionParams = {
  sizes: [1, 5, 11, 21, 41, 81],
  weights: [1, 0.9, 0.8, 0.6, 0.4, 0.2],
  strategy: 'best',
  transfer: { kind: 'corr', rho: 0 },
  skillMean: 7, skillSd: 2, bounds: 'clip',
  ageMean: 25, ageSd: 5, retireAge: 60, fireBelow: 4, judgeNoise: 0,
};

export interface Person {
  id: number;
  age: number;
  /** current floor, 0 = top */
  level: number;
  /** skill on every floor, skill[level]; 1–10 */
  skill: Float64Array;
  /** year they took the current seat */
  since: number;
  /** number of promotions so far */
  ups: number;
}
export type PromotionEvent =
  | { kind: 'retire' | 'fire' | 'quit'; id: number; level: number; seat: number }
  | { kind: 'promote'; id: number; from: number; fromSeat: number; to: number; toSeat: number; before: number; after: number }
  | { kind: 'hire'; id: number; level: number; seat: number };
export interface PromotionState {
  p: PromotionParams;
  seed: number;
  rng: Rng;
  year: number;
  nextId: number;
  /** seats[level][seat] */
  seats: Person[][];
  /** what happened this year (used by the animation), cleared on every step */
  events: PromotionEvent[];
}

const LO = 1, HI = 10;
const clip = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** The id-th person hired. Depends only on the seed and the id, never on the promotion rule. */
function makePerson(p: PromotionParams, seed: number, id: number, level: number, year: number): Person {
  const r = makeRng((Math.imul(seed, 0x9e3779b1) ^ Math.imul(id + 1, 0x85ebca6b)) >>> 0);
  const age = Math.round(clip(p.ageMean + p.ageSd * normal(r), 18, p.retireAge));
  const n = p.sizes.length;
  const skill = new Float64Array(n);
  const inRange = (z: number) => { const x = p.skillMean + p.skillSd * z; return x >= LO && x <= HI; };
  let z = normal(r);
  if (p.bounds === 'resample') while (!inRange(z)) z = normal(r);
  skill[level] = clip(p.skillMean + p.skillSd * z, LO, HI);
  const tr = p.transfer;
  for (let l = level - 1; l >= 0; l--) {
    const e = normal(r), u = rand(r); // both hypotheses draw once each, so the number of draws is fixed
    if (tr.kind !== 'delta') {
      const c = tr.kind === 'corr' || l === n - 2 ? tr.rho : tr.carry;
      let next = c * z + Math.sqrt(1 - c * c) * e;
      if (p.bounds === 'resample') while (!inRange(next)) next = c * z + Math.sqrt(1 - c * c) * normal(r);
      z = next;
      skill[l] = clip(p.skillMean + p.skillSd * z, LO, HI);
    } else skill[l] = clip(skill[l + 1] + tr.delta * (2 * u - 1), LO, HI);
  }
  return { id, age, level, skill, since: year, ups: 0 };
}

export const skillNow = (x: Person) => x.skill[x.level];

/** choose one person from pool to go up to floor level-1; returns the index */
function choose(s: PromotionState, pool: Person[]): number {
  const { strategy, judgeNoise } = s.p;
  if (strategy === 'random') return Math.floor(rand(s.rng) * pool.length);
  let at = 0, top = -Infinity;
  let idx: number[] | null = null;
  if (s.p.pool && s.p.pool < pool.length) {
    idx = pool.map((_, i) => i);
    for (let i = 0; i < s.p.pool; i++) { const j = i + Math.floor(rand(s.rng) * (idx.length - i)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    idx.length = s.p.pool;
  }
  for (let k = 0; k < (idx ? idx.length : pool.length); k++) {
    const i = idx ? idx[k] : k, x = pool[i];
    const seen = (strategy === 'potential' ? x.skill[x.level - 1] : skillNow(x)) + (judgeNoise > 0 ? judgeNoise * normal(s.rng) : 0);
    const v = strategy === 'worst' ? -seen : seen;
    if (v > top) { top = v; at = i; }
  }
  return at;
}

export const promotion: Model<PromotionParams, PromotionState> = {
  id: 'promotion',
  init(p, seed) {
    if (p.sizes.length !== p.weights.length) throw new Error('sizes and weights have different numbers of floors');
    let id = 0;
    const seats = p.sizes.map((n, l) => Array.from({ length: n }, () => makePerson(p, seed, id++, l, 0)));
    return { p, seed, rng: makeRng((seed ^ 0x5bd1e995) >>> 0), year: 0, nextId: id, seats, events: [] };
  },
  step(s) {
    const { p, seats } = s;
    s.year++;
    s.events = [];
    const bottom = seats.length - 1;
    const empty = seats.map((row, l) => row.map((x, i) => {
      x.age++;
      const fire = skillNow(x) < p.fireBelow;
      const quit = p.quit ? rand(s.rng) < p.quit : false;
      const gone = fire || quit || x.age >= p.retireAge;
      if (gone) s.events.push({ kind: x.age >= p.retireAge ? 'retire' : fire ? 'fire' : 'quit', id: x.id, level: l, seat: i });
      return gone;
    }));
    const taken = new Set<Person>();
    for (let l = 0; l <= bottom; l++) {
      for (let i = 0; i < seats[l].length; i++) {
        if (!empty[l][i]) continue;
        const from: number[] = [];
        if (l < bottom) for (let j = 0; j < seats[l + 1].length; j++) if (!empty[l + 1][j] || (p.leaveByFloor && !taken.has(seats[l + 1][j]))) from.push(j);
        if (from.length === 0) {
          // the bottom floor hires new people; also hire from outside if the floor below happens to be empty
          const x = makePerson(p, s.seed, s.nextId++, l, s.year);
          seats[l][i] = x;
          s.events.push({ kind: 'hire', id: x.id, level: l, seat: i });
        } else {
          const j = from[choose(s, from.map((k) => seats[l + 1][k]))];
          const x = seats[l + 1][j];
          const before = skillNow(x);
          taken.add(x);
          x.level = l; x.since = s.year; x.ups++;
          seats[l][i] = x;
          empty[l + 1][j] = true;
          s.events.push({ kind: 'promote', id: x.id, from: l + 1, fromSeat: j, to: l, toSeat: i, before, after: skillNow(x) });
        }
        empty[l][i] = false;
      }
    }
  },
  clone(s) {
    return { ...s, rng: cloneRng(s.rng), seats: s.seats.map((r) => r.map((x) => ({ ...x }))), events: s.events.slice() };
  },
};

/** the paper's global efficiency: the skills on each floor weighted by responsibility, divided by the value if everyone scored full marks, in percent */
export function efficiency(s: PromotionState): number {
  let e = 0, max = 0;
  s.seats.forEach((row, l) => { for (const x of row) { e += s.p.weights[l] * skillNow(x); max += s.p.weights[l] * HI; } });
  return (100 * e) / max;
}
/** mean skill per floor, 0 = top */
export const levelMeans = (s: PromotionState) => s.seats.map((r) => r.reduce((a, x) => a + skillNow(x), 0) / r.length);
/** share of the bosses (everyone above the bottom floor) who meet a condition */
export function bossShare(s: PromotionState, f: (x: Person) => boolean): number {
  const b = s.seats.slice(0, -1).flat();
  return b.filter(f).length / b.length;
}
