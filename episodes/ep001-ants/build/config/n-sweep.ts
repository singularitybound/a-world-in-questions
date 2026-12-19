/**
 * C26 (P42): three panels n = 1 / 2 / 4, same seed 49. Data from scripts/sim-scenarios.ts nsweep.
 */
import { defaultForaging, type ForagingParams, type FoodSpec } from '../../../../engine/models/foraging.ts';

/**
 * followK = 8 (0.5 in every other shot). Reason: k is "attraction with no scent"; the choice function (k+L)^n
 * only lets n matter when trail concentration is of the same order as k. At k = 0.5, trail concentration (95th percentile ≈ 120) is over 200× k and the function saturates: n = 1, 2, 4, 8 all lock onto the first trail;
 * only n < 1 spreads out (trial runs: nearShare ≤ 0.012 for n = 1/2/4/8).
 * At k = 8, trail concentration is about 10× k, comparable to the Deneubourg 1990 model (k = 20, tens to hundreds of passes on a trail), so the effect of n shows.
 */
export const NSWEEP = {
  nearAt: 90,
  total: 360,
  followK: 8,
  ns: [1, 2, 4, 6],
  A: { id: 'A', x: 1560, y: 360, r: 46, amount: 1e9 } as FoodSpec, // far: about 1210
  B: { id: 'B', x: 780, y: 820, r: 46, amount: 1e9 } as FoodSpec, // near: about 505
};
export function nSweepParams(n: number): ForagingParams {
  return {
    ...defaultForaging,
    followN: n,
    followK: NSWEEP.followK,
    foods: [NSWEEP.A],
    events: [{ at: Math.round(NSWEEP.nearAt / defaultForaging.dt), type: 'addFood', food: NSWEEP.B }],
  };
}

export const NSWEEP_SEED = 49;
