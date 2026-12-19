/**
 * C12 (P13a): split screen, follow on at left, follow off at right. Same open field as C16 (with rocks), same seed, differing only in rule 3.
 * 50 seeds (scripts/sim-scenarios.ts follow 1 50):
 *   on : share on the same trail 0.69 at 120 s, 0.78 at 140 s, 0.94 at 240 s; 1,979 delivered by 240 s (1,662–2,121)
 *   off: ≤ 0.12 at all times, mean 0.085 at 240 s; 185 delivered by 240 s (164–218), about 1/11 of on
 * Shot is 7 s at ×20 = 0–140 s.
 */
import { openHero } from './open-hero.ts';

export const followOn = { params: openHero.params, seed: openHero.seed };
export const followOff = { params: { ...openHero.params, rules: { ...openHero.params.rules, follow: false } }, seed: openHero.seed };
