/**
 * Chapter 3 "Building the world" (C08–C15): rules switched on one at a time. Same open arena (with stones) as the C16 climax; this is where viewers first meet this world.
 * rules-0: nothing on (C08 uses only step 0: nest, food, stones, ants not yet out)
 * rules-1: wander only (C09: spreading like an ink drop, now and then touching the food and walking off)
 * rules-2: wander + carry + deposit (C10–C11: find food, carry it home, leave scent along the way; no follow and no evaporation yet)
 * rules-3: all four on = openHero (C11 SensorProbe close-up, footage after C13)
 * rules-4-fade: all four on until a trail forms at 150 s, then deposit is switched off and only evaporation remains (C14: the trail slowly fades)
 */
import { openHero } from './open-hero.ts';
import type { ForagingParams, Rules } from '../../../../engine/models/foraging.ts';

const R = (r: Partial<Rules>): ForagingParams => ({
  ...openHero.params,
  rules: { wander: false, carry: false, deposit: false, follow: false, evaporate: false, ...r },
});

export const RULES_SEED = openHero.seed;
export const rules0 = R({});
export const rules1 = R({ wander: true });
export const rules2 = R({ wander: true, carry: true, deposit: true });
export const rules3 = openHero.params;
export const FADE_AT = 150; // seconds
export const rules4Fade: ForagingParams = {
  ...openHero.params,
  events: [{ at: Math.round(FADE_AT / openHero.params.dt), type: 'rules', rules: { deposit: false } }],
};
