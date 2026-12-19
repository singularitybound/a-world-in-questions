/**
 * Foraging model parameter sweep: node scripts/sweep-foraging.ts <scenario: open|wall> <seedFrom> <seedTo> [json parameter overrides]
 * Prints one JSON line per seed (so several processes can run in parallel and be merged).
 * open: every 30 s for t = 30…240 s, records onTrailFrac, the share "on a trail", and mainTrailFrac, the share "on the largest trail"
 *       (trail cells = cells with pheromone > threshold, 8-connected, taking the connected component with the most ants),
 *       plus lanes: number of separate trail segments on cross-sections at 30/50/70% along the nest→food line (1 = one trail; a connected component counts a "lens" as one piece, so this is checked separately).
 *       If the open field has circular obstacles (rocks), also records which side of the largest rock food-carrying ants pass in 180–240 s (rockShortShare =
 *       share of passes on the "near side" - the side where the rock deviates less from the line; same method as wall's bottomShare).
 * wall: wall at x = 900–940, y = 120–700. Records how many times food-carrying ants in 180–240 s cross the wall's x range below it (y > 700, short side)
 *       and above it (y < 120, long side), and outputs bottomShare.
 */
import { laneProfile } from './lane-check.ts';
import { mainTrailFrac } from '../engine/models/foraging-metrics.ts';
import { foraging, defaultForaging, foragingStats, type ForagingParams, type ForagingState } from '../engine/models/foraging.ts';

const [scenario, a0, a1, over] = process.argv.slice(2);
const WALL = { kind: 'rect' as const, x: 900, y: 120, w: 40, h: 580 };
const base: ForagingParams = { ...defaultForaging, ...(scenario === 'wall' ? { obstacles: [WALL] } : {}), ...(over ? JSON.parse(over) : {}) };
const TH = 0.5;


for (let seed = Number(a0); seed <= Number(a1); seed++) {
  const s = foraging.init(base, seed);
  const steps = Math.round(240 / base.dt);
  const out: Record<string, unknown> = { seed };
  const trail: number[] = [], main: number[] = [], lanes: number[] = [];
  let bottom = 0, top = 0;
  const prevX = new Float32Array(base.ants);
  // The largest rock in the open field: coordinate u along the nest→food direction, offset o perpendicular to it
  const { nest } = base; const food = base.foods[0];
  const L = Math.hypot(food.x - nest.x, food.y - nest.y), ux = (food.x - nest.x) / L, uy = (food.y - nest.y) / L;
  const rocks = scenario === 'wall' ? [] : base.obstacles.filter((o) => o.kind === 'circle').sort((a, b) => (b as { r: number }).r - (a as { r: number }).r);
  const rock = rocks[0] as { x: number; y: number; r: number } | undefined;
  const rockU = rock ? (rock.x - nest.x) * ux + (rock.y - nest.y) * uy : 0;
  const rockO = rock ? -(rock.x - nest.x) * uy + (rock.y - nest.y) * ux : 0;
  let nearSide = 0, farSide = 0;
  const prevU = new Float32Array(base.ants);
  for (let k = 1; k <= steps; k++) {
    if (scenario === 'wall') prevX.set(s.x.subarray(0, s.n));
    if (rock) for (let i = 0; i < s.n; i++) prevU[i] = (s.x[i] - nest.x) * ux + (s.y[i] - nest.y) * uy;
    foraging.step(s);
    const t = k * base.dt;
    if (rock && t >= 180) {
      for (let i = 0; i < s.n; i++) {
        if (s.mode[i] !== 1) continue;
        const u = (s.x[i] - nest.x) * ux + (s.y[i] - nest.y) * uy;
        if (!(prevU[i] >= rockU && u < rockU)) continue;
        const o = -(s.x[i] - nest.x) * uy + (s.y[i] - nest.y) * ux - rockO; // relative to the rock center
        if (Math.abs(o) > rock.r + 250) continue;
        if (Math.sign(o) === -Math.sign(rockO || 1)) nearSide++; else farSide++;
      }
    }
    if (scenario === 'wall' && t >= 180) {
      for (let i = 0; i < s.n; i++) {
        if (s.mode[i] !== 1) continue;
        if (prevX[i] >= 920 && s.x[i] < 920) { if (s.y[i] > 700) bottom++; else if (s.y[i] < 120) top++; }
      }
    }
    if (Math.abs(t / 30 - Math.round(t / 30)) < 1e-6) {
      trail.push(+foragingStats(s, TH).onTrailFrac.toFixed(3));
      main.push(+mainTrailFrac(s).toFixed(3));
      if (scenario !== 'wall') lanes.push(laneProfile(s, TH).lanes);
    }
  }
  out.onTrail = trail; out.mainTrail = main; if (lanes.length) out.lanes = lanes; out.delivered = s.delivered;
  if (rock) { out.near = nearSide; out.far = farSide; out.rockShortShare = +(nearSide / Math.max(1, nearSide + farSide)).toFixed(3); }
  if (scenario === 'wall') { out.bottom = bottom; out.top = top; out.bottomShare = +(bottom / Math.max(1, bottom + top)).toFixed(3); }
  console.log(JSON.stringify(out));
}
