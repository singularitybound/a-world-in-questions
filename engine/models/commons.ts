/**
 * Common-pool resource model (EP003, written from scratch).
 *
 * A lake that grows back by itself, N fishers (default 20), stepped weekly (52 steps a year). Three regimes:
 *   A 'open'   no rules: anyone fishes who wants to, and they go out whenever it pays.
 *   B 'state'  an outside agency sets quotas: each year a total based on the survey estimate of the stock, split equally among the fishers; at year end random inspections, and any excess is fined (the same every time).
 *   C 'self'   fishers set their own quotas: from the stock they see on the lake every day (small error, no lag);
 *              everyone takes turns spending a little time watching each other (catching a little less); overfishing spotted mid-season is fined at once, fines rise with each offence, and the third means a one-year ban.
 *
 * Fish: logistic regrowth r·B·(1−B/K), times a "too few to recover" factor (strong Allee effect: net decline below allee·K).
 * Fishing: Schaefer, weekly catch = q·effort·B, with lognormal noise; weekly cost = c·effort. Fish price = 1.
 *   costRatio = c/(q·K): once the stock falls below this fraction of K, going out loses money (the "zero-profit" stock of open access, Gordon 1954).
 * Investment: each year, fishers who made money add invest to their effort (capped at gearMax times), and those who lost money cut it by divest. Same rule in all three regimes.
 * Poaching: each fisher has a "conscience cost" m ∈ [0,1) (uniform, drawn once at the start, the same in all three regimes).
 *   Computed once at the start of each year: profit per extra fish × (1−m) > chance of being caught × fine → keep fishing after this year's quota is used up.
 * Outside boats (outsiders): not part of this village. Under A and C they fish anyway (the village has no power to fine them); under B they get no quota and face the same inspections and fines.
 *   C plus recognized: the village's rules are recognized from outside (Ostrom's principle 7); outside boats get no quota either, and when peers spot them they are fined on the same rising scale.
 *
 * Rules: random numbers come only from sfc32; each fisher uses exactly 3 random numbers per week (2 for catch noise, 1 for being spotted), and each year uses exactly 2 + total boats.
 */
import { type Rng, makeRng, rand, normal, cloneRng } from '../core/rng.ts';
import type { Model } from '../core/cursor.ts';

export type Regime = 'open' | 'state' | 'self';
export const WEEKS = 52;

export interface CommonsParams {
  regime: Regime;
  years: number;
  fishers: number; // fishers in the village
  outsiders: number; // outside boats
  K: number; // fish the lake can support (count)
  r: number; // maximum regrowth rate per year
  allee: number; // below allee·K the stock shrinks on its own
  B0: number; // starting stock (fraction of K)
  costRatio: number; // c/(qK)
  harvest0: number; // fraction taken in a year at the start with every boat at full effort (ignoring the stock shrinking)
  invest: number; // effort increase in a year that made money
  divest: number; // effort decrease in a year that lost money
  gearMax: number; // effort cap (multiple of starting effort)
  catchNoise: number; // lognormal sigma of the weekly catch
  moralMax: number; // cap on conscience cost (m ~ U(0, moralMax))
  // quotas (shared by B and C)
  quotaRate: number; // harvest rate used to set quotas, relative to r/2 (1 = the rate for maximum sustainable yield)
  // B: outside agency
  estErrState: number; // lognormal error of the survey estimate
  estLagState: number; // survey lag in years
  inspect: number; // chance per year that each boat is inspected
  fineState: number; // fine = value of the excess fish × this multiple
  inspectCost: number; // cost of each inspection (person-weeks × wage), shared out through the fishers' licence fees
  // C: self-governing fishers
  estErrSelf: number;
  estLagSelf: number;
  watchShare: number; // share of each fisher's working time spent watching others (cost = watchShare × 52 weeks × wage, per person per year)
  visibility: number; // watching efficiency: weekly chance of spotting a boat that is overfishing = 1 − exp(−visibility·watchShare)
  wage: number; // what one fisher-week is worth in fish (used for both watching and inspection costs)
  fines: number[]; // rising fines: 1st, 2nd... offence (multiple of the excess value); past the end of the list, the last one applies
  banAfter: number; // after which offence a fisher is banned for the next year (0 = no ban)
  recognized: boolean; // C: the village's rules are recognized from outside, so outside boats must follow them too (no quota; fined and banned when peers spot them)
}

export const defaultCommons: CommonsParams = {
  regime: 'open',
  years: 50,
  fishers: 20,
  outsiders: 0,
  K: 10000,
  r: 0.5,
  allee: 0.05,
  B0: 1,
  costRatio: 0.04,
  harvest0: 0.25,
  invest: 0.1,
  divest: 0.15,
  gearMax: 4,
  catchNoise: 0.2,
  moralMax: 1,
  quotaRate: 1,
  estErrState: 0.3,
  estLagState: 1,
  inspect: 0.2,
  fineState: 2,
  inspectCost: 8,
  estErrSelf: 0.1,
  estLagSelf: 0,
  watchShare: 0.05,
  visibility: 20,
  wage: 2.5,
  fines: [1, 3],
  banAfter: 3,
  recognized: false,
};

export interface YearStat {
  year: number;
  stock: number; // stock at year end
  catch: number; // catch for the year (including outside boats)
  rent: number; // fishers' total net income for the year: fish sold − fishing costs − enforcement costs (fines are transfers, not counted)
  fines: number; // total fines
  cheaters: number; // villagers who decided to poach this year
  caught: number; // times caught this year
  banned: number; // fishers banned this year
  quota: number; // total quota this year (0 under A)
  gear: number; // total effort (fishers + outsiders at the start)
  // for the visuals only, not used in any result: villagers inspected this year (B), villagers who decided to poach this year
  inspected: number[];
  cheatIds: number[];
  caughtIds: { i: number; week: number; strike: number }[];
  fillWeeks: number[]; // week each villager used up this year's quota (−1 = not used up)
}

export interface CommonsState {
  p: CommonsParams;
  rng: Rng;
  step: number;
  B: number;
  q: number;
  c: number;
  n: number; // total boats = fishers + outsiders; indices < fishers are villagers
  gear: Float64Array;
  moral: Float64Array;
  offences: Int32Array;
  banned: Uint8Array; // banned this year
  banNext: Uint8Array;
  cheating: Uint8Array; // decided to poach this year
  stopped: Uint8Array; // stopped poaching this year after being caught
  quota: Float64Array; // individual quota this year (Infinity = no quota)
  yCatch: Float64Array; // individual catch this year
  yProfit: Float64Array; // individual profit this year (fish sold − fishing cost)
  fillWeek: Int32Array; // week this year's quota was used up (−1 = not used up)
  lastFill: Int32Array;
  // this week (for the visuals)
  wFish: Uint8Array; // went out this week
  wCatch: Float64Array;
  wOver: Uint8Array; // fishing over quota this week
  wCaught: Uint8Array; // caught this week
  // running totals for this year
  yFines: number;
  yFinesMembers: number; // fines paid by villagers (transfers, added back when computing net income)
  yCaught: number;
  yCaughtIds: { i: number; week: number; strike: number }[]; // for the visuals only: who was caught this year, in which week, and which offence it was
  stockHist: number[]; // stock at the end of each year (index 0 = start)
  years: YearStat[];
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** Net growth of the fish in one year (fish/year), not counting fishing */
export function growth(p: CommonsParams, B: number): number {
  const A = p.allee * p.K;
  const dep = A > 0 ? clamp((B - A) / A, -1, 1) : 1;
  return p.r * B * (1 - B / p.K) * dep;
}

/** The single long-run maximum net income (one year): over all constant stock levels, the maximum of growth × (1 − cost per fish). Used for "what percent of the maximum". */
export function maxRent(p: CommonsParams): { rent: number; stock: number; yield: number } {
  let best = { rent: 0, stock: 0, yield: 0 };
  for (let i = 1; i <= 2000; i++) {
    const B = (p.K * i) / 2000;
    const g = growth(p, B);
    const margin = 1 - (p.costRatio * p.K) / B;
    const rent = g * margin;
    if (rent > best.rent) best = { rent, stock: B, yield: g };
  }
  return best;
}

function estimate(s: CommonsState, err: number, lag: number): number {
  const h = s.stockHist;
  const B = h[Math.max(0, h.length - 1 - lag)];
  const z = normal(s.rng); // uses exactly 2 random numbers each year
  return B * Math.exp(err * z - 0.5 * err * err);
}

/** Start of year: set quotas, decide whether to poach this year */
function startYear(s: CommonsState): void {
  const p = s.p;
  const reg = p.regime;
  let est = 0;
  if (reg === 'state') est = estimate(s, p.estErrState, p.estLagState);
  else if (reg === 'self') est = estimate(s, p.estErrSelf, p.estLagSelf);
  else normal(s.rng);
  const tac = reg === 'open' ? 0 : Math.max(0, p.quotaRate * (p.r / 2) * est);
  // profit of one extra fish at last year's stock (everyone can roughly see how much is left in the lake)
  const B = s.B;
  const margin = Math.max(0, 1 - (s.c / (s.q * Math.max(B, 1e-9))));
  const weekly = 1 - Math.exp(-p.visibility * p.watchShare);
  for (let i = 0; i < s.n; i++) {
    const member = i < p.fishers;
    s.yCatch[i] = 0;
    s.yProfit[i] = 0;
    s.lastFill[i] = s.fillWeek[i];
    s.fillWeek[i] = -1;
    s.stopped[i] = 0;
    s.banned[i] = s.banNext[i];
    s.banNext[i] = 0;
    if (reg === 'open' || (reg === 'self' && !member && !p.recognized)) {
      s.quota[i] = Infinity;
      s.cheating[i] = 0;
      continue;
    }
    s.quota[i] = member ? tac / p.fishers : 0;
    const gain = margin * (1 - s.moral[i]); // how much each excess fish is "worth it"
    let penalty: number;
    if (reg === 'state') penalty = p.inspect * p.fineState;
    else {
      // weeks of poaching, estimated from the weeks left after last year's quota ran out (at least 4)
      const w = Math.max(4, s.lastFill[i] < 0 ? 4 : WEEKS - s.lastFill[i]);
      const pd = 1 - Math.pow(1 - weekly, w);
      const k = s.offences[i];
      const fine = p.fines[Math.min(k, p.fines.length - 1)];
      // ban: next year's quota profit, spread over each excess fish (excess ≈ weekly catch × weeks × half)
      let ban = 0;
      if (p.banAfter > 0 && k + 1 >= p.banAfter) {
        const over = Math.max(1e-9, s.q * s.gear[i] * B * w * 0.5);
        ban = (s.quota[i] * margin) / over;
      }
      penalty = pd * (fine + ban);
    }
    s.cheating[i] = !s.banned[i] && gain > penalty ? 1 : 0;
  }
}

/** End of year: inspections, investment, accounts */
function endYear(s: CommonsState): void {
  const p = s.p;
  const reg = p.regime;
  const inspected: number[] = [], cheatIds: number[] = [];
  for (let i = 0; i < s.n; i++) {
    const u = rand(s.rng); // exactly 1 per boat per year
    if (reg === 'state' && u < p.inspect && i < p.fishers) inspected.push(i);
    if (i < p.fishers && s.cheating[i]) cheatIds.push(i);
    if (reg === 'state' && u < p.inspect) {
      const over = s.yCatch[i] - s.quota[i];
      if (over > 1e-6) {
        s.yFines += over * p.fineState;
        if (i < p.fishers) s.yFinesMembers += over * p.fineState;
        s.yProfit[i] -= over * p.fineState;
        s.offences[i]++;
        s.yCaught++;
        s.yCaughtIds.push({ i, week: WEEKS, strike: s.offences[i] });
      }
    }
  }
  // enforcement cost: under B, licence fees share the inspection cost (expected value); under C, the time each villager spends watching
  const fee = reg === 'state' ? (p.inspectCost * p.wage * p.inspect * s.n) / p.fishers : reg === 'self' ? p.watchShare * WEEKS * p.wage : 0;
  for (let i = 0; i < p.fishers; i++) s.yProfit[i] -= fee;
  let rent = 0, totCatch = 0, cheaters = 0, banned = 0, gear = 0, quota = 0;
  for (let i = 0; i < s.n; i++) {
    totCatch += s.yCatch[i];
    if (i < p.fishers) {
      cheaters += s.cheating[i];
      banned += s.banned[i];
      if (Number.isFinite(s.quota[i])) quota += s.quota[i];
    }
    // investment looks only at fish sold − fishing cost (fines also come out of it, which makes B's fishers cut boats; that is real too, so it stays in)
    if (s.yProfit[i] > 0) s.gear[i] = Math.min(p.gearMax, s.gear[i] * (1 + p.invest));
    else if (s.yProfit[i] < 0) s.gear[i] = Math.max(0.05, s.gear[i] * (1 - p.divest));
    gear += s.gear[i];
  }
  // net income = fish sold − fishing cost − enforcement cost (villagers only; outside boats are not counted)
  for (let i = 0; i < p.fishers; i++) rent += s.yProfit[i];
  // yProfit has the fines taken out (transfers, so they are added back); enforcement cost stays out
  rent += s.yFinesMembers;
  s.years.push({ year: s.years.length + 1, stock: s.B, catch: totCatch, rent, fines: s.yFines, cheaters, caught: s.yCaught, banned, quota, gear, inspected, cheatIds, caughtIds: s.yCaughtIds, fillWeeks: Array.from(s.fillWeek.slice(0, p.fishers)) });
  s.stockHist.push(s.B);
  s.yFines = 0;
  s.yFinesMembers = 0;
  s.yCaught = 0;
  s.yCaughtIds = [];
}

function stepWeek(s: CommonsState): void {
  const p = s.p;
  const reg = p.regime;
  const week = s.step % WEEKS;
  if (week === 0) startYear(s);
  const B = s.B;
  const profitable = s.q * B > s.c;
  const weekly = 1 - Math.exp(-p.visibility * p.watchShare);
  let total = 0;
  for (let i = 0; i < s.n; i++) {
    const z = normal(s.rng);
    const u = rand(s.rng);
    s.wFish[i] = 0;
    s.wCatch[i] = 0;
    s.wOver[i] = 0;
    s.wCaught[i] = 0;
    if (s.banned[i] || !profitable) continue;
    const member = i < p.fishers;
    const left = s.quota[i] - s.yCatch[i];
    const e = 1;
    const over = left <= 1e-9;
    if (over && !(s.cheating[i] && !s.stopped[i])) continue;
    let x = s.q * s.gear[i] * e * B * Math.exp(p.catchNoise * z - 0.5 * p.catchNoise * p.catchNoise);
    const legal = s.cheating[i] && !s.stopped[i] ? Infinity : left;
    x = Math.min(x, legal);
    s.wFish[i] = 1;
    s.wCatch[i] = x;
    s.wOver[i] = over ? 1 : 0;
    s.yCatch[i] += x;
    s.yProfit[i] += x - s.c * s.gear[i] * e;
    total += x;
    if (s.fillWeek[i] < 0 && Number.isFinite(s.quota[i]) && s.yCatch[i] >= s.quota[i] - 1e-9) s.fillWeek[i] = week;
    // C: spotted by peers mid-season
    if (reg === 'self' && (member || p.recognized) && over && u < weekly) {
      const k = s.offences[i];
      const fine = p.fines[Math.min(k, p.fines.length - 1)] * (s.yCatch[i] - s.quota[i]); // excess so far this year
      s.yProfit[i] -= fine;
      s.yFines += fine;
      s.yFinesMembers += fine;
      s.offences[i]++;
      s.yCaught++;
      s.yCaughtIds.push({ i, week, strike: s.offences[i] });
      s.stopped[i] = 1;
      s.wCaught[i] = 1;
      if (p.banAfter > 0 && s.offences[i] >= p.banAfter) s.banNext[i] = 1;
    }
  }
  if (total > B) total = B;
  s.B = Math.max(0, B - total + growth(p, B - total) / WEEKS);
  s.step++;
  if (s.step % WEEKS === 0) endYear(s);
}

function init(p: CommonsParams, seed: number): CommonsState {
  const rng = makeRng(seed * 104729 + 3);
  const n = p.fishers + p.outsiders;
  const q = p.harvest0 / (WEEKS * p.fishers); // starting effort of one boat = 1
  const c = p.costRatio * q * p.K;
  const moral = new Float64Array(n);
  for (let i = 0; i < n; i++) moral[i] = rand(rng) * p.moralMax;
  const s: CommonsState = {
    p, rng, step: 0, B: p.B0 * p.K, q, c, n,
    gear: new Float64Array(n).fill(1), moral,
    offences: new Int32Array(n), banned: new Uint8Array(n), banNext: new Uint8Array(n),
    cheating: new Uint8Array(n), stopped: new Uint8Array(n),
    quota: new Float64Array(n).fill(Infinity), yCatch: new Float64Array(n), yProfit: new Float64Array(n),
    fillWeek: new Int32Array(n).fill(-1), lastFill: new Int32Array(n).fill(-1),
    wFish: new Uint8Array(n), wCatch: new Float64Array(n), wOver: new Uint8Array(n), wCaught: new Uint8Array(n),
    yFines: 0, yFinesMembers: 0, yCaught: 0, yCaughtIds: [],
    stockHist: [p.B0 * p.K], years: [],
  };
  return s;
}

function clone(s: CommonsState): CommonsState {
  return {
    ...s,
    rng: cloneRng(s.rng),
    gear: s.gear.slice(), moral: s.moral.slice(), offences: s.offences.slice(), banned: s.banned.slice(), banNext: s.banNext.slice(),
    cheating: s.cheating.slice(), stopped: s.stopped.slice(), quota: s.quota.slice(), yCatch: s.yCatch.slice(), yProfit: s.yProfit.slice(),
    fillWeek: s.fillWeek.slice(), lastFill: s.lastFill.slice(),
    wFish: s.wFish.slice(), wCatch: s.wCatch.slice(), wOver: s.wOver.slice(), wCaught: s.wCaught.slice(),
    stockHist: s.stockHist.slice(), years: s.years.slice(), yCaughtIds: s.yCaughtIds.slice(),
  };
}

export const commons: Model<CommonsParams, CommonsState> = { id: 'commons', init, step: stepWeek, clone };

/** One full run; returns the stats for each year */
export function simulate(p: CommonsParams, seed: number): YearStat[] {
  const s = init(p, seed);
  for (let t = 0; t < p.years * WEEKS; t++) stepWeek(s);
  return s.years;
}

export interface Outcome {
  alive: boolean; // stock ≥ 10% K at the end of the final year
  collapsed: boolean; // stock < 10% K at the end of any year
  collapseYear: number; // first year below 10% K (none = 0)
  finalStock: number; // as a fraction of K
  minStock: number;
  meanCatch: number; // mean catch per year (fish)
  meanRent: number; // mean total net income per year
  rentShare: number; // 50-year mean net income as a fraction of the long-run maximum (the lake starts full, so this can be slightly above 1)
  longRent: number; // mean net income in years 21–50 as a fraction of the long-run maximum ("income that lasts")
  cheatShare: number; // mean share of villagers poaching each year
}

export function outcome(p: CommonsParams, ys: YearStat[]): Outcome {
  const K = p.K;
  let collapseYear = 0, min = Infinity, c = 0, r = 0, ch = 0, lr = 0, ln = 0;
  for (const y of ys) {
    if (y.year > 20) { lr += y.rent; ln++; }
    if (!collapseYear && y.stock < 0.1 * K) collapseYear = y.year;
    min = Math.min(min, y.stock);
    c += y.catch;
    r += y.rent;
    ch += y.cheaters;
  }
  const n = ys.length;
  const best = maxRent(p).rent;
  return {
    alive: ys[n - 1].stock >= 0.1 * K,
    collapsed: collapseYear > 0,
    collapseYear,
    finalStock: ys[n - 1].stock / K,
    minStock: min / K,
    meanCatch: c / n,
    meanRent: r / n,
    rentShare: r / n / best,
    longRent: ln ? lr / ln / best : 0,
    cheatShare: ch / n / p.fishers,
  };
}
