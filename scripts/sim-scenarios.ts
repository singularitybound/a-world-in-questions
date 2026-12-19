/**
 * The two simulation sets for EP001 chapter 5: node scripts/sim-scenarios.ts <noevap|nsweep|follow> <seedFrom> <seedTo> [json overrides]
 * Prints one JSON line per seed. The scenario definitions are also imported by build/config/no-evap.ts and n-sweep.ts (one source for the numbers).
 *
 * noevap (SIM-no-evap, C25): open field, food A at upper right; at second SWITCH, A is emptied (removeFood) and food B appears at lower right.
 *   Left and right use the same seed and differ only in evaporation on / off. Recorded over the 300 s after the switch:
 *   deliveredB = food delivered from B; oldSite = share of ants within 150 of A's old site at the end;
 *   trailA / trailB = pheromone near A's old site and near B at the end (whether it is still lit).
 * nsweep (SIM-n-sweep, C26): distant food A is there from the start; at second nearAt, food B is placed nearby (less than half as far from the nest).
 *   One run each for n = 1, 2, 4 (plus 6 to see the trend), differing only in n. followK = 8 (see the NSWEEP comment). Recorded:
 *   main = share of ants on the same trail, every 60 s; onTrail = share on a trail (pheromone > 0.5) at the end;
 *   p95 = 95th percentile of trail-cell pheromone at the end (how bright the trail is); nearShare = share delivered from nearby B in the last 120 s;
 *   deliveredLast120 / delivered = food delivered in the last 120 s / over the whole run.
 */
import { mainTrailFrac } from '../engine/models/foraging-metrics.ts';
import { openHero } from '../episodes/ep001-ants/build/config/open-hero.ts';
import { NOEVAP, noEvapParams } from '../episodes/ep001-ants/build/config/no-evap.ts';
import { NSWEEP, nSweepParams } from '../episodes/ep001-ants/build/config/n-sweep.ts';
import { foraging, type ForagingState } from '../engine/models/foraging.ts';
import { sample } from '../engine/core/field.ts';

/** Mean pheromone near a point (radius r) */
function trailNear(s: ForagingState, x: number, y: number, r = 60) {
  let sum = 0, k = 0;
  for (let dy = -r; dy <= r; dy += 6) for (let dx = -r; dx <= r; dx += 6) { if (dx * dx + dy * dy > r * r) continue; sum += sample(s.trail, x + dx, y + dy); k++; }
  return sum / k;
}

function runSteps(s: ForagingState, sec: number, each?: (t: number) => void) {
  const steps = Math.round(sec / s.p.dt);
  for (let k = 0; k < steps; k++) { foraging.step(s); each?.(s.t); }
}

if (process.argv[1]?.endsWith('sim-scenarios.ts')) {
  const [scen, a0, a1, over] = process.argv.slice(2);
  const ov = over ? JSON.parse(over) : {};
  for (let seed = Number(a0); seed <= Number(a1); seed++) {
    const out: Record<string, unknown> = { seed };
    if (scen === 'noevap') {
      for (const ev of [true, false]) {
        const s = foraging.init({ ...noEvapParams(ev), ...ov }, seed);
        runSteps(s, NOEVAP.switchAt);
        const mainBefore = mainTrailFrac(s);
        const b0 = s.deliveredBy.B ?? 0;
        const series: number[] = [];
        runSteps(s, NOEVAP.after, (t) => { if (Math.abs(((t - NOEVAP.switchAt) / 60) % 1) < 1e-6 || Math.abs(((t - NOEVAP.switchAt) / 60) % 1 - 1) < 1e-6) series.push((s.deliveredBy.B ?? 0) - b0); });
        let old = 0;
        for (let i = 0; i < s.n; i++) if (Math.hypot(s.x[i] - NOEVAP.A.x, s.y[i] - NOEVAP.A.y) < 150) old++;
        out[ev ? 'on' : 'off'] = {
          mainBefore: +mainBefore.toFixed(3),
          deliveredB: (s.deliveredBy.B ?? 0) - b0,
          deliveredBPerMin: series,
          oldSite: +(old / s.n).toFixed(3),
          trailA: +trailNear(s, NOEVAP.A.x, NOEVAP.A.y).toFixed(2),
          trailB: +trailNear(s, NOEVAP.B.x, NOEVAP.B.y).toFixed(2),
          mainEnd: +mainTrailFrac(s).toFixed(3),
        };
      }
    } else if (scen === 'follow') {
      // SIM-follow-off (C12): open field (same scene as C16, with rocks), differing only in rule 3 on / off
      for (const follow of [true, false]) {
        const p = { ...openHero.params, rules: { ...openHero.params.rules, follow }, ...ov };
        const s = foraging.init(p, seed);
        const mains: number[] = [], ons: number[] = [], del: number[] = [];
        runSteps(s, 240, (t) => {
          if (Math.abs(t / 60 - Math.round(t / 60)) < 1e-6 || Math.abs(t - 140) < 1e-6) {
            mains.push(+mainTrailFrac(s).toFixed(3));
            let on = 0;
            for (let i = 0; i < s.n; i++) if (sample(s.trail, s.x[i], s.y[i]) > 0.5) on++;
            ons.push(+(on / s.n).toFixed(3));
            del.push(s.delivered);
          }
        });
        out[follow ? 'on' : 'off'] = { t: [60, 120, 140, 180, 240], main: mains, onTrail: ons, delivered: del };
      }
    } else if (scen === 'nsweep') {
      for (const n of NSWEEP.ns) {
        const s = foraging.init({ ...nSweepParams(n), ...ov }, seed);
        let a0c = 0, b0c = 0;
        const mains: number[] = [];
        runSteps(s, NSWEEP.total, (t) => {
          if (Math.abs(t - (NSWEEP.total - 120)) < 1e-6) { a0c = s.deliveredBy.A ?? 0; b0c = s.deliveredBy.B ?? 0; }
          if (Math.abs(t / 60 - Math.round(t / 60)) < 1e-6) mains.push(+mainTrailFrac(s).toFixed(3));
        });
        const a = (s.deliveredBy.A ?? 0) - a0c, b = (s.deliveredBy.B ?? 0) - b0c;
        const v = Array.from(s.trail.v).filter((x) => x > 0.5).sort((x, y) => x - y);
        let on = 0;
        for (let i = 0; i < s.n; i++) if (sample(s.trail, s.x[i], s.y[i]) > 0.5) on++;
        out['n' + n] = {
          main: mains,
          onTrail: +(on / s.n).toFixed(3),
          p95: v.length ? +v[Math.floor(v.length * 0.95)].toFixed(1) : 0,
          nearShare: +(b / Math.max(1, a + b)).toFixed(3),
          deliveredLast120: a + b,
          delivered: s.delivered,
        };
      }
    }
    console.log(JSON.stringify(out));
  }
}
