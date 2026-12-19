/**
 * Basis for P63: add evaporation with a "mean pheromone lifetime of about 30 minutes" (λ = 1/1800 per second) to the double-bridge model,
 * open the short branch only at minute 30, check whether the colony still locks onto the long branch, and measure the "top-up rate / decay rate" of the long-branch scent at the fork.
 * Usage: node scripts/check-shortcut-evap.ts [runs=200] [lambda=1/1800]
 * Output: distribution of the fraction choosing the short branch 20–30 minutes after it opens (the paper's counting window); long-branch scent top-up / decay ratio at opening time.
 */
import { bridge, defaultBridge, scoreCrossings } from '../engine/models/bridge.ts';

const runs = Number(process.argv[2] ?? 200);
const lambda = Number(process.argv[3] ?? 1 / 1800);
const dt = defaultBridge.dt;
const open = Math.round(1800 / dt);
const bins = [0, 0, 0, 0, 0];
const ratios: number[] = [];
for (let seed = 1; seed <= runs; seed++) {
  const s = bridge.init({ ...defaultBridge, ratio: 2, shortOpen: false, evaporation: lambda, events: [{ at: open, type: 'openShort' }] }, seed);
  let step = 0, before = 0, markBefore = 0, n20 = 0, n30 = 0;
  const minute = Math.round(60 / dt);
  while (step < open + Math.round(1800 / dt)) {
    if (step === open - minute) { before = s.crossings.length; markBefore = s.marks[1][0] + s.marks[1][1]; }
    if (step === open) {
      // Last minute: top-up on the long branch at both forks = deposit per passage; decay ≈ λ × scent amount × 60 s
      const added = (s.crossings.length - before) * 2 * defaultBridge.deposit;
      const level = (markBefore + s.marks[1][0] + s.marks[1][1]) / 2;
      ratios.push(added / (lambda * level * 60));
    }
    if (step === open + Math.round(1200 / dt)) n20 = s.crossings.length;
    bridge.step(s); step++;
  }
  n30 = s.crossings.length;
  bins[Math.min(4, Math.floor(scoreCrossings(s, n20, n30) * 5))]++;
}
ratios.sort((a, b) => a - b);
console.log(JSON.stringify({ runs, lambda, shortShareBins: bins.map((b) => b / runs), refillOverDecay: { min: +ratios[0].toFixed(2), median: +ratios[runs >> 1].toFixed(2), max: +ratios[runs - 1].toFixed(2) } }));
