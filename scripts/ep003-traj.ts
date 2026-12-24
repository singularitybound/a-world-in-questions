/** Episode 3: typical yearly trajectories of the three regimes (stock per year for seeds 1-50, used to pick the hero seed). Usage: node scripts/ep003-traj.ts <out.json> [override params JSON] */
import { writeFileSync } from 'node:fs';
import { simulate, defaultCommons as D, type CommonsParams, type Regime } from '../engine/models/commons.ts';
const over = JSON.parse(process.argv[3] ?? '{}') as Partial<CommonsParams>;
const runs: Record<string, number[][]> = {};
const rent: Record<string, number[][]> = {};
for (const [name, o] of Object.entries({ A: { regime: 'open' }, B: { regime: 'state', inspect: 0.3, fineState: 3 }, Bweak: { regime: 'state', inspect: 0.1, fineState: 3 }, C: { regime: 'self', watchShare: 0.002 }, CnoFine: { regime: 'self', watchShare: 0.002, fines: [0], banAfter: 0 }, CwatchMoreNoFine: { regime: 'self', watchShare: 0.05, fines: [0], banAfter: 0 } }) as [string, Partial<CommonsParams>][]) {
  runs[name] = []; rent[name] = [];
  for (let s = 1; s <= 50; s++) { const ys = simulate({ ...D, ...over, ...o } as CommonsParams, s); runs[name].push([1, ...ys.map((y) => +(y.stock / D.K).toFixed(4))]); rent[name].push(ys.map((y) => Math.round(y.rent))); }
}
writeFileSync(process.argv[2], JSON.stringify({ over, regimes: { A: 'open', B: 'state inspect 0.3 fine 3', Bweak: 'state inspect 0.1 fine 3', C: 'self watchShare 0.002', CnoFine: 'self watchShare 0.002, no fines', CwatchMoreNoFine: 'self watchShare 0.05, no fines' }, stock: runs, rent }));
