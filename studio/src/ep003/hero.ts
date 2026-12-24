/** Hero seed's yearly numbers → the lake's state at a given moment (interpolated within the year). All numbers come from data.json. */
import D from './data.json';
import type { LakeState, Tone } from './lake.ts';
export const DATA = D as any;
export type Run = keyof typeof D.hero;
/** t = years (1 = start of year 1, 2 = end of year 1 / start of year 2) */
export function lakeAt(run: string, t: number, tone: Tone = 'day', clk = 0): LakeState & { year: number; catchY: number; rentShare: number } {
  const ys = DATA.hero[run].years as { y: number; stock: number; catch: number; rentPerFisher: number; gear: number }[];
  const i = Math.max(0, Math.min(ys.length - 1, Math.floor(t - 1))), u = Math.max(0, Math.min(1, t - 1 - i));
  const s0 = i === 0 ? DATA.K : ys[i - 1].stock, s1 = ys[i].stock;
  const g0 = i === 0 ? 20 : ys[i - 1].gear, g1 = ys[i].gear, g = (g0 + (g1 - g0) * u) / 20;
  const y = ys[i], rentShare = (y.rentPerFisher * 20) / DATA.maxRent, fishing = y.catch > 0.5;
  return { stock: s0 + (s1 - s0) * u, gear: Array.from({ length: 20 }, (_, k) => g * (0.9 + 0.2 * ((k * 7) % 10) / 9)), out: Array(20).fill(fishing ? 1 : 0),
    crates: Math.max(0, rentShare * 10), tone, clk, year: y.y, catchY: y.catch, rentShare };
}
