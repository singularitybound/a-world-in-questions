/**
 * SIM-bridge (C33, C34): node scripts/bridge-runs.ts <runs> [out.json]
 * Scored as in the paper (share of short-branch choices among junction choices 501–1000) in 5 bins; r = 2 and r = 1 each run runs times (seeds 1..runs).
 * Also records each r = 2 seed's "short-branch share curve" (every 20 s, trailing 60 s window), for picking shots:
 *   heroCandidates = seeds whose share in the first 90 s is 0.35–0.65 (both branches about even at first), final ≥ 0.85, and first exceeds 0.8 between 150 and 300 s.
 */
import { writeFileSync } from 'node:fs';
import { bridge, defaultBridge, scoreCrossings, shortShare } from '../engine/models/bridge.ts';
import { bridgeGoss } from '../episodes/ep001-ants/build/config/bridge-goss.ts';

const runs = Number(process.argv[2] ?? 1000);
const out = process.argv[3];
function bins(ratio: number, keepCurves: boolean) {
  const b = [0, 0, 0, 0, 0];
  const curves: { seed: number; t1000: number; curve: number[]; score: number }[] = [];
  for (let seed = 1; seed <= runs; seed++) {
    const s = bridge.init({ ...bridgeGoss, ratio }, seed);
    const curve: number[] = [];
    while (s.crossings.length < 1000) {
      bridge.step(s);
      if (keepCurves && Math.abs(s.t / 20 - Math.round(s.t / 20)) < 1e-6 && s.t > 0) curve.push(Math.round(shortShare(s, 60).share * 1000) / 1000);
    }
    const score = scoreCrossings(s, 500, 1000);
    b[Math.min(4, Math.floor(score * 5))]++;
    if (keepCurves) curves.push({ seed, t1000: Math.round(s.t), curve, score: Math.round(score * 1000) / 1000 });
  }
  return { bins: b.map((x) => x / runs), curves };
}
const r2 = bins(2, true);
const r1 = bins(1, false);
const heroCandidates = r2.curves
  .filter((c) => {
    const early = c.curve.slice(0, 4).filter((x) => !Number.isNaN(x));
    const first80 = c.curve.findIndex((x) => x >= 0.8) * 20 + 20;
    return early.length && early.every((x) => x >= 0.3 && x <= 0.7) && c.score >= 0.85 && first80 >= 150 && first80 <= 300;
  })
  .map((c) => c.seed);
const res = { model: 'Goss 1989 (k=20, n=2, Phi=0.5, both ends, no evaporation)', runs, scoring: 'crossings 501-1000', r2: r2.bins, r1: r1.bins, t1000: r2.curves.map((c) => c.t1000).sort((a, b) => a - b)[Math.floor(runs / 2)], heroCandidates: heroCandidates.slice(0, 20), curves: Object.fromEntries(r2.curves.filter((c) => heroCandidates.slice(0, 20).includes(c.seed)).map((c) => [c.seed, c.curve])) };
console.log(JSON.stringify({ ...res, curves: undefined }));
if (out) writeFileSync(out, JSON.stringify(res));
void defaultBridge;
