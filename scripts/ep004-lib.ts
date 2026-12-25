/** Shared by the episode 4 sweeps: runs one parameter set over many seeds and returns the mean and range of the steady-state average */
import { promotion, efficiency, levelMeans, bossShare, skillNow, defaultPromotion, type PromotionParams } from '../engine/models/promotion.ts';
export const YEARS = 1000, TAIL = 400, SEEDS = 50;
export interface Cell { mean: number; sd: number; lo: number; hi: number; levels: number[]; worse: number; below: number; init: number; perSeed: number[] }
export function runSeed(p: PromotionParams, seed: number, years = YEARS, tail = TAIL) {
  const s = promotion.init(p, seed);
  const init = efficiency(s);
  let e = 0, w = 0, b = 0;
  const lv = p.sizes.map(() => 0);
  for (let t = 1; t <= years; t++) {
    promotion.step(s);
    if (t <= years - tail) continue;
    e += efficiency(s); levelMeans(s).forEach((m, l) => (lv[l] += m));
    w += bossShare(s, (x) => x.ups > 0 && skillNow(x) < x.skill[x.level + 1]);
    b += bossShare(s, (x) => skillNow(x) < p.skillMean);
  }
  return { init, e: e / tail, levels: lv.map((x) => x / tail), worse: w / tail, below: b / tail };
}
export function cell(over: Partial<PromotionParams>, seeds = SEEDS, years = YEARS, tail = TAIL): Cell {
  const r = Array.from({ length: seeds }, (_, i) => runSeed({ ...defaultPromotion, ...over }, i + 1, years, tail));
  const xs = r.map((x) => x.e), n = xs.length, avg = (a: number[]) => a.reduce((p, q) => p + q, 0) / a.length;
  const mean = avg(xs), sd = Math.sqrt(xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1));
  return { mean, sd, lo: Math.min(...xs), hi: Math.max(...xs), levels: r[0].levels.map((_, l) => avg(r.map((x) => x.levels[l]))), worse: avg(r.map((x) => x.worse)), below: avg(r.map((x) => x.below)), init: avg(r.map((x) => x.init)), perSeed: xs };
}
