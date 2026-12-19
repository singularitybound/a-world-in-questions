/**
 * Lane check: node scripts/lane-check.ts <seedFrom> <seedTo> [json parameter overrides] [scenario open|wall]
 * Takes perpendicular cross-sections at 30%, 50% and 70% along the nest→food line and counts contiguous runs with pheromone > threshold (gaps < 3 cells are merged),
 * outputs, for each time point, the max run count over the three sections (1 = one trail, 2 = two separate lanes) and the total trail width on the section (world units).
 */
import { foraging, defaultForaging, type ForagingParams, type ForagingState } from '../engine/models/foraging.ts';
import { sample } from '../engine/core/field.ts';

export function laneProfile(s: ForagingState, th = 0.5) {
  const { nest } = s.p;
  const food = s.p.foods[0];
  const dx = food.x - nest.x, dy = food.y - nest.y;
  const L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, px = -uy, py = ux;
  let lanes = 0, width = 0;
  for (const f of [0.3, 0.5, 0.7]) {
    const cx = nest.x + dx * f, cy = nest.y + dy * f;
    const runs: [number, number][] = [];
    for (let o = -400; o <= 400; o += 3) {
      const on = sample(s.trail, cx + px * o, cy + py * o) > th;
      if (!on) continue;
      const last = runs[runs.length - 1];
      if (last && o - last[1] <= 9) last[1] = o; else runs.push([o, o]);
    }
    lanes = Math.max(lanes, runs.length);
    width = Math.max(width, runs.length ? runs[runs.length - 1][1] - runs[0][0] : 0);
  }
  return { lanes, width };
}

if (import.meta.main ?? process.argv[1]?.endsWith('lane-check.ts')) {
  const [a0, a1, over, scen] = process.argv.slice(2);
  const WALL = { kind: 'rect' as const, x: 900, y: 120, w: 40, h: 580 };
  const base: ForagingParams = { ...defaultForaging, ...(scen === 'wall' ? { obstacles: [WALL] } : {}), ...(over ? JSON.parse(over) : {}) };
  for (let seed = Number(a0); seed <= Number(a1); seed++) {
    const s = foraging.init(base, seed);
    const out: string[] = [];
    for (let k = 1; k <= Math.round(240 / base.dt); k++) {
      foraging.step(s);
      const t = k * base.dt;
      if (Math.abs(t / 60 - Math.round(t / 60)) < 1e-6) { const p = laneProfile(s); out.push(`${Math.round(t)}s:${p.lanes}/${p.width}`); }
    }
    console.log(seed, out.join(' '), 'deliv', s.delivered);
  }
}
