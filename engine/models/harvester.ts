/**
 * Harvester ant foraging regulation model (Prabhakar, Dektar & Gordon 2012, PLoS Comput Biol 8(8): e1002670).
 *
 * Harvester ants (Pogonomyrmex barbatus) do not use pheromone trails. Each forager goes out alone to find a seed and returns once it has one.
 * Ants waiting near the nest entrance "sense" only one thing: how often nestmates come back carrying food.
 *
 * The nest-entrance part is the paper's model: time advances in 1 s bins,
 *   D_n ~ Poisson(α_n)                       (ants departing this second, capped at the number waiting in the nest)
 *   α_n = max(α_{n−1} − q·D_{n−1} + c·A_n − d, α_min)
 *   A_n is the number returning with food this second. Paper: q = 0.05, d = 0, α_min = 0.01 ants/s, c fitted per trial (0.01–0.25).
 *   The paper sets no upper bound; alphaMax only guards against numerical blow-up, and its default is high enough never to be reached.
 *
 * Field part (a simplification for the visuals): departing ants walk to the foraging area;
 * the time to find a seed ~ exponential (mean searchMean / foodLevel seconds), then they walk back to the nest.
 * foodLevel can be changed via events (e.g. fewer seeds in the afternoon) to show how the departure rate follows.
 * Ants that find no seed within giveUp seconds return empty-handed (no increase in α).
 */
import { type Rng, makeRng, rand, cloneRng } from '../core/rng.ts';
import type { Model } from '../core/cursor.ts';

export interface HarvesterEvent {
  at: number; // step
  type: 'food';
  value: number;
}

export interface HarvesterParams {
  dt: number;
  foragers: number; // total foragers available
  c: number; // how much α increases per forager returning with food
  q: number; // how much α decreases per departing ant
  d: number; // fixed decay per second
  alphaMin: number;
  alphaMax: number;
  alpha0: number;
  travel: number; // mean one-way travel time (seconds)
  searchMean: number; // mean time to find a seed when foodLevel = 1 (seconds)
  giveUp: number; // time limit before giving up and returning home (seconds)
  foodLevel: number; // seed abundance, 1 = normal
  initialOut: number; // foragers already outside at the start (the paper measured colonies already foraging, so start from steady state)
  events: HarvesterEvent[];
}

export const defaultHarvester: HarvesterParams = {
  dt: 1,
  foragers: 600,
  c: 0.052,
  q: 0.05,
  d: 0,
  alphaMin: 0.01,
  alphaMax: 5,
  alpha0: 0.6,
  travel: 150,
  searchMean: 300,
  giveUp: 1200,
  foodLevel: 1,
  initialOut: 300,
  events: [],
};

export const H_NEST = 0;
export const H_OUT = 1; // outbound
export const H_SEARCH = 2;
export const H_BACK = 3; // return trip (found says whether food is carried)

export interface Forager {
  phase: number;
  timer: number; // seconds left in the current phase
  found: boolean;
  dir: number; // for drawing: departure direction (radians)
  reach: number; // for drawing: distance of the foraging spot from the nest, as a fraction 0–1
  id: number;
}

export interface HarvesterState {
  p: HarvesterParams;
  step: number;
  t: number;
  rng: Rng;
  alpha: number;
  foodLevel: number;
  ants: Forager[];
  departures: number[]; // departures per step (exported for plotting)
  returnsFood: number[]; // returns with food per step
  returnsEmpty: number[];
  alphaLog: number[];
}

function expo(r: Rng, mean: number): number {
  return -Math.log(1 - rand(r)) * mean;
}

export function initHarvester(params: HarvesterParams, seed: number): HarvesterState {
  const p = structuredClone(params);
  const rng = makeRng(seed);
  const ants: Forager[] = [];
  for (let i = 0; i < p.foragers; i++) {
    const a: Forager = { phase: H_NEST, timer: 0, found: false, dir: 0, reach: 0, id: i };
    if (i < p.initialOut) {
      // Start each ant at a random phase of a foraging trip
      a.dir = -Math.PI / 2 + (rand(rng) - 0.5) * Math.PI * 0.95;
      a.reach = 0.45 + 0.55 * rand(rng);
      const u = rand(rng);
      a.phase = u < 0.3 ? H_OUT : u < 0.7 ? H_SEARCH : H_BACK;
      a.found = true;
      a.timer = rand(rng) * (a.phase === H_SEARCH ? p.searchMean : p.travel * a.reach);
    }
    ants.push(a);
  }
  return { p, step: 0, t: 0, rng, alpha: p.alpha0, foodLevel: p.foodLevel, ants, departures: [], returnsFood: [], returnsEmpty: [], alphaLog: [] };
}

/** Poisson sampling (inverse transform; always consumes exactly 1 random number, for reproducibility) */
function poisson(u: number, lambda: number): number {
  let k = 0;
  let p = Math.exp(-lambda);
  let cdf = p;
  while (u > cdf && k < 1000) {
    k++;
    p *= lambda / k;
    cdf += p;
  }
  return k;
}

export function stepHarvester(s: HarvesterState): void {
  const p = s.p;
  for (const e of p.events) if (e.at === s.step && e.type === 'food') s.foodLevel = e.value;
  const dt = p.dt;

  // Nest entrance: how many ants depart in this bin
  const inNest = s.ants.filter((a) => a.phase === H_NEST);
  const want = poisson(rand(s.rng), s.alpha * dt);
  const dep = Math.min(want, inNest.length);
  let back = 0;
  let empty = 0;
  for (let k = 0; k < dep; k++) {
    const a = inNest[k];
    a.phase = H_OUT;
    a.found = false;
  }
  for (const a of s.ants) {
    // Each ant consumes exactly 3 random numbers per step
    const u1 = rand(s.rng);
    const u2 = rand(s.rng);
    const u3 = rand(s.rng);
    if (a.phase === H_NEST) continue;
    if (a.phase === H_OUT && a.timer === 0) {
      // Just departed: pick direction, distance, and outbound travel time
      a.dir = -Math.PI / 2 + (u3 - 0.5) * Math.PI * 0.95;
      a.reach = 0.45 + 0.55 * u2;
      a.timer = p.travel * a.reach;
      continue;
    }
    a.timer -= dt;
    if (a.timer > 0) continue;
    if (a.phase === H_OUT) {
      a.phase = H_SEARCH;
      const tFind = -Math.log(1 - u1) * (p.searchMean / Math.max(1e-6, s.foodLevel));
      a.found = tFind < p.giveUp;
      a.timer = Math.min(tFind, p.giveUp);
    } else if (a.phase === H_SEARCH) {
      a.phase = H_BACK;
      a.timer = p.travel * a.reach;
    } else if (a.phase === H_BACK) {
      a.phase = H_NEST;
      a.timer = 0;
      if (a.found) back++;
      else empty++;
    }
  }
  const prevDep = s.departures.length ? s.departures[s.departures.length - 1] : 0;
  s.alpha = Math.max(p.alphaMin, Math.min(p.alphaMax, s.alpha - p.q * prevDep + p.c * back - p.d));
  s.departures.push(dep);
  s.returnsFood.push(back);
  s.returnsEmpty.push(empty);
  s.alphaLog.push(s.alpha);
  s.step++;
  s.t = s.step * dt;
}

export function cloneHarvester(s: HarvesterState): HarvesterState {
  return {
    ...s,
    rng: cloneRng(s.rng),
    ants: s.ants.map((a) => ({ ...a })),
    departures: s.departures.slice(),
    returnsFood: s.returnsFood.slice(),
    returnsEmpty: s.returnsEmpty.slice(),
    alphaLog: s.alphaLog.slice(),
  };
}

export const harvester: Model<HarvesterParams, HarvesterState> = {
  id: 'harvester',
  init: initHarvester,
  step: stepHarvester,
  clone: cloneHarvester,
};

/** Departure rate and food-return rate over the last window seconds (per minute) */
export function rates(s: HarvesterState, window: number, atStep = s.step) {
  const n = Math.max(1, Math.round(window / s.p.dt));
  const from = Math.max(0, atStep - n);
  let d = 0;
  let r = 0;
  for (let i = from; i < atStep; i++) {
    d += s.departures[i] ?? 0;
    r += s.returnsFood[i] ?? 0;
  }
  const minutes = ((atStep - from) * s.p.dt) / 60 || 1;
  return { out: d / minutes, back: r / minutes };
}
