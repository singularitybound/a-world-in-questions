/** Episode 3: year-by-year numbers for the hero seed (43, the seed closest to the median of 50 seeds under all three regimes) + the 50-seed means used in the video. Writes build/data/sim-hero.json. */
import { writeFileSync } from 'node:fs';
import { simulate, outcome, maxRent, commons, defaultCommons as D, type CommonsParams } from '../engine/models/commons.ts';
const HERO = 43;
// In the video, B and C each run at their best strength on the default lake:
//   B = inspect 30%, fine 3x (the best setting in sweep-common at 8 person-weeks); C = everyone spends 0.2% of their time watching (best in sweep-common at 0.05 person-weeks, re-checked by watchScan below).
const CW = 0.002;
const C0 = { regime: 'self' as const, watchShare: CW };
const cfg: Record<string, Partial<CommonsParams>> = {
  A: { regime: 'open' }, Bweak: { regime: 'state', inspect: 0.1, fineState: 3 }, B: { regime: 'state', inspect: 0.3, fineState: 3 }, C: C0,
  CnoFine: { ...C0, fines: [0], banAfter: 0 }, CwatchMore: { regime: 'self', watchShare: 0.05 }, CwatchMoreNoFine: { regime: 'self', watchShare: 0.05, fines: [0], banAfter: 0 },
  CharshFirst: { ...C0, fines: [3, 3] }, Cblind: { regime: 'self', visibility: 0.1, watchShare: 0.02 },
  Cout1: { ...C0, outsiders: 1 }, Cout5: { ...C0, outsiders: 5 }, CoutRec5: { ...C0, outsiders: 5, recognized: true }, CoutRec20: { ...C0, outsiders: 20, recognized: true },
  Bout5: { regime: 'state', inspect: 0.3, fineState: 3, outsiders: 5 }, Bout20: { regime: 'state', inspect: 0.3, fineState: 3, outsiders: 20 },
  AfixedFleet: { regime: 'open', invest: 0 }, Aslow: { regime: 'open', invest: 0.05 },
  // C19: where the lake settles and how big the fleet gets when going out is expensive (the three cells of SIM-A3, regrowth at the default 0.5)
  Acost15: { regime: 'open', costRatio: 0.15 }, Acost20: { regime: 'open', costRatio: 0.2 }, Acost30: { regime: 'open', costRatio: 0.3 },
};
const best = maxRent(D);
const out: any = { hero: HERO, maxRent: best, K: D.K };
for (const [k, o] of Object.entries(cfg)) {
  const p = { ...D, ...o } as CommonsParams;
  const ys = simulate(p, HERO);
  const all = Array.from({ length: 50 }, (_, i) => outcome(p, simulate(p, i + 1)));
  const peak = ys.reduce((a, y) => (y.catch > a.catch ? y : a));
  out[k] = {
    hero: { outcome: outcome(p, ys), peakYear: peak.year, peakCatch: Math.round(peak.catch), peakGear: +peak.gear.toFixed(1),
      years: ys.map((y) => ({ y: y.year, stock: Math.round(y.stock), catch: Math.round(y.catch), rentPerFisher: Math.round(y.rent / p.fishers), cheaters: y.cheaters, caught: y.caught, banned: y.banned, gear: +y.gear.toFixed(1), ...(k === 'B' || k === 'Bweak' ? { inspected: y.inspected, cheatIds: y.cheatIds } : {}), ...(k === 'C' || k === 'CnoFine' ? { cheatIds: y.cheatIds, caughtIds: y.caughtIds, fillWeeks: y.fillWeeks, quota: Math.round(y.quota) } : {}) })),
      totalCaught: ys.reduce((a, y) => a + y.caught, 0), totalBanned: ys.reduce((a, y) => a + y.banned, 0) },
    seeds50: { alive: all.filter((x) => x.alive).length, collapsed: all.filter((x) => x.collapsed).length, longRent: +(all.reduce((a, x) => a + x.longRent, 0) / 50).toFixed(3),
      collapseYear: all.filter((x) => x.collapsed).length ? +(all.filter((x) => x.collapsed).reduce((a, x) => a + x.collapseYear, 0) / all.filter((x) => x.collapsed).length).toFixed(1) : null },
  };
}
// Re-check C's best strength: try each watching time on the default lake
out.watchScan = [0.0005, 0.001, 0.0015, 0.002, 0.003, 0.005, 0.01, 0.02, 0.05].map((watchShare) => {
  const p = { ...D, regime: 'self', watchShare } as CommonsParams;
  const all = Array.from({ length: 50 }, (_, i) => outcome(p, simulate(p, i + 1)));
  return { watchShare, alive: all.filter((x) => x.alive).length, longRent: +(all.reduce((a, x) => a + x.longRent, 0) / 50).toFixed(3) };
});
// Across C's 50 seeds: how often people are caught and how often fishing is suspended
{ const p = { ...D, ...C0 } as CommonsParams; const per = Array.from({ length: 50 }, (_, i) => simulate(p, i + 1));
  out.C.seeds50.meanCaught = +(per.reduce((a, ys) => a + ys.reduce((b, y) => b + y.caught, 0), 0) / 50).toFixed(1);
  out.C.seeds50.meanBanned = +(per.reduce((a, ys) => a + ys.reduce((b, y) => b + y.banned, 0), 0) / 50).toFixed(1); }
// The C21 scale: each fisher's conscience in seed 43 (0...1), and the profit from one extra fish at the start of year 1 as a share of the fish price
{ const st = commons.init({ ...D, regime: 'state', inspect: 0.1, fineState: 3 } as CommonsParams, HERO) as any;
  out.decide = { moral: Array.from(st.moral as Float64Array).map((m) => +m.toFixed(3)), margin1: +(1 - st.c / (st.q * st.B)).toFixed(3) }; }
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log('watchScan', JSON.stringify(out.watchScan));
for (const k of Object.keys(cfg)) { const h = out[k].hero; console.log(k, 'peak', h.peakYear, h.peakCatch, 'gear', h.peakGear, 'collapse', h.outcome.collapseYear, 'long', h.outcome.longRent.toFixed(3), 'caught', h.totalCaught, 'banned', h.totalBanned, '| 50:', JSON.stringify(out[k].seeds50)); }
console.log('MSY-ish yield', best.yield, 'rent', best.rent);
