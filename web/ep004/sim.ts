/** The model part of the page, no drawing. Rules and opening state are the same as in the video: 150 years of lottery first, then the chosen rule */
import { defaultPromotion as D, promotion, skillNow, type Person, type PromotionParams, type PromotionState } from '../../engine/models/promotion.ts';
export type Rule = 'best' | 'random' | 'worst' | 'tryout';
export type Shape = 'two' | 'three' | 'five';
export type Stairs = 'redraw' | 'keep';
export const RULES: Rule[] = ['best', 'random', 'worst', 'tryout'];
const SHAPES: Record<Shape, Partial<PromotionParams>> = { two: {}, three: { sizes: [1, 4, 12, 36, 107], weights: [1, 0.8, 0.6, 0.4, 0.2] }, five: { sizes: [1, 5, 25, 125], weights: [1, 0.73, 0.47, 0.2] } };
const RULE: Record<Rule, Partial<PromotionParams>> = { best: { strategy: 'best', judgeNoise: 0 }, random: { strategy: 'random', judgeNoise: 0 }, worst: { strategy: 'worst', judgeNoise: 0 }, tryout: { strategy: 'potential', judgeNoise: 2 * Math.sqrt(1 / 0.42 ** 2 - 1) } };
const STAIRS: Record<Stairs, Partial<PromotionParams>> = { redraw: { transfer: { kind: 'corr', rho: 0 } }, keep: { transfer: { kind: 'two', rho: 0, carry: 1 } } };
export const GOOD = 8, POOR = 6;
export function open(shape: Shape, stairs: Stairs, seed: number, rule: Rule): PromotionState {
  const s = promotion.init({ ...D, ...SHAPES[shape], ...STAIRS[stairs], strategy: 'random' }, seed); for (let y = 0; y < 150; y++) promotion.step(s); setRule(s, rule); return s;
}
export function setRule(s: PromotionState, rule: Rule) { s.p = { ...s.p, ...RULE[rule] }; }
/** the direct bosses' floor (just above the ground floor) */
export const bossFloor = (s: PromotionState) => s.seats.length - 2;
export const step = (s: PromotionState) => promotion.step(s);
export { skillNow, type Person, type PromotionState };
/** In 41 years (a whole career at one workbench), how many have a good boss in the chair above? Counted the same way as the wall of strips in the video: seeds 1–50, one building each, 150 years of lottery, then 41 years after the rule change, good = a displayed score (one decimal) of at least 8; averaged over the fifty buildings and every chair on that floor */
export const CAREER = 41, BUILDINGS = 50;
const memo = new Map<string, Record<Rule, number>>();
/** one building at a time: yields after each one, so that the page can work in batches and a phone does not freeze */
export function* goodYearsBy(shape: Shape, stairs: Stairs): Generator<undefined, Record<Rule, number>> {
  const key = `${shape}-${stairs}`, had = memo.get(key); if (had) return had;
  const sum = { best: 0, random: 0, worst: 0, tryout: 0 } as Record<Rule, number>; let chairs = 0;
  for (let seed = 1; seed <= BUILDINGS; seed++) { const s0 = open(shape, stairs, seed, 'random'), B = bossFloor(s0); chairs += s0.seats[B].length;
    for (const r of RULES) { const s = promotion.clone(s0); setRule(s, r); for (let y = 0; y < CAREER; y++) { for (const x of s.seats[B]) if (Math.round(skillNow(x) * 10) / 10 >= GOOD) sum[r]++; promotion.step(s); } } yield; }
  for (const r of RULES) sum[r] /= chairs; memo.set(key, sum); return sum;
}
export function goodYears(shape: Shape, stairs: Stairs): Record<Rule, number> { const g = goodYearsBy(shape, stairs); for (;;) { const r = g.next(); if (r.done) return r.value; } }
