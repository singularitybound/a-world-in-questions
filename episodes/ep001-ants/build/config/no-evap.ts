/**
 * C25 (P36–P41): split screen, evaporation on left, off on right. Open field (no rocks). Data: SIM-no-evap (50 seeds, scripts/sim-scenarios.ts noevap).
 * Food A is top right and is emptied at 150 s, when food B appears bottom right. The shot uses seed 3 (candidates 3, 26, 11).
 */
import { defaultForaging, type ForagingParams, type FoodSpec } from '../../../../engine/models/foraging.ts';

export const NOEVAP = {
  switchAt: 150, // seconds
  after: 300,
  A: { id: 'A', x: 1500, y: 300, r: 46, amount: 1e9 } as FoodSpec,
  B: { id: 'B', x: 1500, y: 800, r: 46, amount: 1e9 } as FoodSpec,
};
export function noEvapParams(evaporate: boolean): ForagingParams {
  const at = Math.round(NOEVAP.switchAt / defaultForaging.dt);
  return {
    ...defaultForaging,
    foods: [NOEVAP.A],
    rules: { ...defaultForaging.rules, evaporate },
    events: [
      { at, type: 'removeFood', id: 'A' },
      { at, type: 'addFood', food: NOEVAP.B },
    ],
  };
}

export const NOEVAP_SEED = 3;
