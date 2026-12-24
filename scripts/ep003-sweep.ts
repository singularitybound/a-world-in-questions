/**
 * Episode 3, the commons: parameter sweeps. 50 seeds per cell, JSON output (per cell: survivors, how many collapsed, mean collapse year, final stock, long-run net income share, poaching share).
 * Usage: node scripts/ep003-sweep.ts <part> <out.json> [seeds=50]
 *   part: A | B | Binfo | C | Csanction | outsiders | duel | duelEqual | best | bestEqual | common | commonEqual | robust
 * Every simulated number in the narration and on screen comes from these outputs.
 */
import { writeFileSync } from 'node:fs';
import { simulate, outcome, defaultCommons as D, type CommonsParams, type Regime } from '../engine/models/commons.ts';

const part = process.argv[2];
const outPath = process.argv[3];
const NS = +(process.argv[4] ?? 50);
const seeds = Array.from({ length: NS }, (_, i) => i + 1);
const r3 = (x: number) => Math.round(x * 1000) / 1000;

function cell(over: Partial<CommonsParams>) {
  const p = { ...D, ...over } as CommonsParams;
  const os = seeds.map((s) => outcome(p, simulate(p, s)));
  const mean = (f: (o: (typeof os)[number]) => number) => r3(os.reduce((a, o) => a + f(o), 0) / os.length);
  const cy = os.filter((o) => o.collapsed).map((o) => o.collapseYear);
  return {
    alive: os.filter((o) => o.alive).length,
    collapsed: cy.length,
    collapseYear: cy.length ? r3(cy.reduce((a, b) => a + b, 0) / cy.length) : null,
    finalStock: mean((o) => o.finalStock),
    minStock: mean((o) => o.minStock),
    rent50: mean((o) => o.rentShare),
    longRent: mean((o) => o.longRent),
    meanCatch: mean((o) => o.meanCatch),
    cheat: mean((o) => o.cheatShare),
    n: NS,
  };
}

const out: Record<string, unknown> = { part, seeds: NS, defaults: D };
const grid: Record<string, unknown>[] = [];
const add = (over: Partial<CommonsParams>) => { grid.push({ ...over, ...cell(over) }); };

const regimes: Regime[] = ['open', 'state', 'self'];

if (part === 'A') {
  // No rules: regrowth rate x "the stock where fishing stops paying"
  for (const r of [0.2, 0.35, 0.5, 0.8]) for (const costRatio of [0.01, 0.02, 0.04, 0.06, 0.08, 0.1, 0.15, 0.2, 0.3]) add({ regime: 'open', r, costRatio });
  for (const invest of [0, 0.05, 0.1, 0.2]) for (const harvest0 of [0.1, 0.25, 0.5]) add({ regime: 'open', invest, harvest0 });
  for (const allee of [0, 0.02, 0.05, 0.1]) add({ regime: 'open', allee });
  for (const fishers of [5, 10, 20, 50, 100]) add({ regime: 'open', fishers });
}
if (part === 'B') {
  // Outside quota: inspection probability x fine multiple
  for (const inspect of [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1]) for (const fineState of [1, 2, 3, 5, 10]) add({ regime: 'state', inspect, fineState });
}
if (part === 'Binfo') {
  // The outside agency's information: survey error x delay (with strong enforcement, to see information on its own)
  for (const estErrState of [0, 0.1, 0.2, 0.3, 0.5]) for (const estLagState of [0, 1, 2, 3]) add({ regime: 'state', inspect: 0.5, fineState: 3, estErrState, estLagState });
}
if (part === 'C') {
  // Self-governance: how well people can watch x time spent watching
  for (const visibility of [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50]) for (const watchShare of [0.005, 0.01, 0.02, 0.05, 0.1, 0.2]) add({ regime: 'self', visibility, watchShare });
}
if (part === 'Csanction') {
  // Penalties: graduated vs always light vs always heavy; on a lake that is not watched closely (about 10-40% weekly detection)
  const rules: [string, number[], number][] = [['graduated', [1, 3], 3], ['flatLight', [1], 0], ['flatHeavy', [5], 0], ['noFine', [0], 0], ['banOnly', [0], 1]];
  for (const visibility of [2, 5, 10]) for (const [name, fines, banAfter] of rules) grid.push({ rule: name, visibility, ...cell({ regime: 'self', visibility, fines, banAfter }) });
}
if (part === 'outsiders') {
  for (const outsiders of [0, 1, 2, 5, 10, 20]) {
    for (const regime of regimes) add({ regime, outsiders, inspect: 0.5, fineState: 3 });
    grid.push({ regime: 'self', recognized: true, outsiders, ...cell({ regime: 'self', recognized: true, outsiders }) });
  }
}
if (part === 'duel' || part === 'duelEqual') {
  // B vs C: x axis = how well C can watch, y axis = B's inspection probability (fine 3x). duelEqual: both sides have the same information (error 0.2, no delay), only enforcement differs
  const info = part === 'duelEqual' ? { estErrState: 0.2, estLagState: 0, estErrSelf: 0.2, estLagSelf: 0 } : {};
  for (const visibility of [0.5, 1, 2, 5, 10, 20, 50]) grid.push({ regime: 'self', visibility, ...cell({ ...info, regime: 'self', visibility }) });
  for (const inspect of [0.05, 0.1, 0.2, 0.3, 0.5, 0.75, 1]) grid.push({ regime: 'state', inspect, ...cell({ ...info, regime: 'state', inspect, fineState: 3 }) });
}
if (part === 'best' || part === 'bestEqual') {
  // bestEqual: both sides have the same information (error 0.2, no delay), only enforcement differs
  const info: Partial<CommonsParams> = part === 'bestEqual' ? { estErrState: 0.2, estLagState: 0, estErrSelf: 0.2, estLagSelf: 0 } : {};
  // Each at its best: C picks the best watching time for each watching efficiency; B picks the best inspection probability and fine for each cost per inspection (fine at most 3x)
  const vis = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
  const shares = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2];
  const C = vis.map((visibility) => {
    const cs = shares.map((watchShare) => ({ watchShare, ...cell({ ...info, regime: 'self', visibility, watchShare }) }));
    const b = cs.reduce((a, x) => (x.longRent > a.longRent ? x : a));
    return { visibility, best: b, all: cs.map((x) => ({ watchShare: x.watchShare, longRent: x.longRent, alive: x.alive })) };
  });
  const costs = [1, 2, 4, 8, 16, 32];
  const B = costs.map((inspectCost) => {
    const bs: any[] = [];
    for (const inspect of [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1]) for (const fineState of [1, 2, 3]) bs.push({ inspect, fineState, ...cell({ ...info, regime: 'state', inspectCost, inspect, fineState }) });
    const b = bs.reduce((a, x) => (x.longRent > a.longRent ? x : a));
    return { inspectCost, best: b };
  });
  out.C = C;
  out.B = B;
}
if (part === 'common' || part === 'commonEqual') {
  // One ruler for both: "how many person-weeks, on average, to catch someone who is poaching".
  //   C: weekly detection probability ~ visibility x watchShare, costing watchShare person-weeks per boat -> about 1/visibility person-weeks per catch.
  //   B: each inspection costs inspectCost person-weeks and always catches a poacher it lands on -> inspectCost person-weeks per catch.
  //   Both sides also divide by "the share of people poaching" (honest people get checked too); that term is the same on both sides, so it stays off the axis.
  const info: Partial<CommonsParams> = part === 'commonEqual' ? { estErrState: 0.2, estLagState: 0, estErrSelf: 0.2, estLagSelf: 0 } : {};
  const costs = [0.05, 0.1, 0.2, 0.5, 1, 2, 4, 8, 16, 32];
  const rows: any[] = [];
  for (const c of costs) {
    const cs = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3].map((watchShare) => ({ watchShare, ...cell({ ...info, regime: 'self', visibility: 1 / c, watchShare }) }));
    const bc = cs.reduce((a, x) => (x.longRent > a.longRent ? x : a));
    const bs: any[] = [];
    for (const inspect of [0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1]) for (const fineState of [1, 2, 3]) bs.push({ inspect, fineState, ...cell({ ...info, regime: 'state', inspectCost: c, inspect, fineState }) });
    const bb = bs.reduce((a, x) => (x.longRent > a.longRent ? x : a));
    rows.push({ costPerCatch: c, C: bc, B: bb });
    console.error(c, 'C', bc.watchShare, bc.longRent, bc.alive, '| B', bb.inspect, bb.fineState, bb.longRent, bb.alive);
  }
  out.rows = rows;
}
if (part === 'robust') {
  // Do the key results hold under other parameters (three regimes, B at inspect 0.5, fine 3x)
  const base = { inspect: 0.5, fineState: 3 };
  const vars: Record<string, Partial<CommonsParams>> = {
    default: {}, r02: { r: 0.2 }, r035: { r: 0.35 }, r08: { r: 0.8 }, noAllee: { allee: 0 }, allee10: { allee: 0.1 },
    fishers5: { fishers: 5 }, fishers50: { fishers: 50 }, fishers100: { fishers: 100 },
    lessHonest: { moralMax: 0.5 }, moreHonest: { moralMax: 2 }, noInvest: { invest: 0 }, fastInvest: { invest: 0.2 },
    noisy: { catchNoise: 0.5 }, cheap: { costRatio: 0.01 }, dear: { costRatio: 0.15 }, quota08: { quotaRate: 0.8 }, quota12: { quotaRate: 1.2 },
  };
  for (const [name, v] of Object.entries(vars)) for (const regime of regimes) grid.push({ variant: name, regime, ...cell({ ...base, ...v, regime }) });
}

out.grid = grid;
writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log(part, grid.length, 'cells');
