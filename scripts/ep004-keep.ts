/** People for the second setup (skills climb with you). Writes studio/src/ep004/keep.json:
 *  y100.<best|random|worst> = [id, age, score] in the 160 chairs after 300 years of promotions (floors from the top down); sw = a lottery building switching to promoting its best, one snapshot a year for years 0–20.
 *  The seed is not picked by taste: among 1–50 we take the one whose floor averages are closest to the mean of all 50, so that the picture agrees with the averages in the narration.
 *  Usage: node scripts/ep004-keep.ts (from the repository root) */
import { readFileSync, writeFileSync } from 'node:fs';
import { promotion, efficiency, levelMeans, defaultPromotion as D, skillNow, type Strategy } from '../engine/models/promotion.ts';
const N = JSON.parse(readFileSync('studio/src/ep004/data.json', 'utf8')).numbers, r1 = (v: number) => Math.round(v * 10) / 10;
const run = (strategy: Strategy, seed: number, years: number) => { const s = promotion.init({ ...D, transfer: { kind: 'two', rho: 0, carry: 1 }, strategy }, seed); for (let y = 0; y < years; y++) promotion.step(s); return s; };
const snap = (s: ReturnType<typeof run>) => s.seats.map((r) => r.map((x) => [x.id, x.age, r1(skillNow(x))])), flat = Array(6).fill(7.17);
const pick = (st: Strategy, want: number[], eff: number, top = 0) => Array.from({ length: 50 }, (_, k) => { const s = run(st, k + 1, 300), m = levelMeans(s); return { seed: k + 1, s, m, e: efficiency(s), d: Math.abs(m[4] - want[4]) * 3 + Math.abs(m[3] - want[3]) + Math.abs(m[0] - want[0]) * top + Math.abs(efficiency(s) - eff) * .5 }; }).sort((a, b) => a.d - b.d)[0];
const y100: Record<string, number[][][]> = {}; for (const [i, st, want] of [[0, 'best', N.keepLevels.best], [1, 'random', flat], [2, 'worst', N.keepLevels.worst]] as const) { const p = pick(st, want as number[], N.grade.keep[i], .5); y100[st] = snap(p.s); console.log(st, 'seed', p.seed, 'building', p.e.toFixed(1), 'floors', p.m.map((v) => v.toFixed(1)).join(' ')); }
// changing the rule: 300 years of lottery, then 20 years of promoting the best
let best: { d: number; seed: number; shots: number[][][][]; boss: number[]; eff: number[] } | null = null;
for (let k = 1; k <= 50; k++) { const s = run('random', k, 300), shots = [snap(s)], boss = [levelMeans(s)[4]], eff = [efficiency(s)]; s.p = { ...s.p, strategy: 'best' }; for (let y = 1; y <= 20; y++) { promotion.step(s); shots.push(snap(s)); boss.push(levelMeans(s)[4]); eff.push(efficiency(s)); }
  const d = [0, 5, 10, 15, 20].reduce((q, y) => q + Math.abs(boss[y] - N.switchKeep.boss[y]) + .3 * Math.abs(eff[y] - N.switchKeep.eff[y]), 0); if (!best || d < best.d) best = { d, seed: k, shots, boss, eff }; }
console.log('rule change, seed', best!.seed, 'second floor', best!.boss.map((v) => v.toFixed(1)).join(' '), 'building', best!.eff.map((v) => v.toFixed(0)).join(' '));
writeFileSync('studio/src/ep004/keep.json', JSON.stringify({ y100, sw: best!.shots }));
