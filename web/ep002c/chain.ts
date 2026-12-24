import { CPR, PITCH, TS, projector, type Cam } from '../../studio/src/ep002c/world.ts';
import type { BoardingRun } from '../../engine/models/boarding.ts';
export function towerChainPoints(r: BoardingRun, cam: Cam, t1: number) {
  const P = projector(cam), out: { x: number; y: number }[] = [], path = r.path.filter((q) => q.cell > -2);
  for (let i = 0; i < path.length; i++) { const b = path[i]; if (b.t > t1) { const a = path[i - 1]; if (a) { const u = (t1 - a.t) / (b.t - a.t || 1e-9); out.push(P(((a.cell + (b.cell - a.cell) * u) / CPR) * PITCH, t1 * TS, 0.8)); } break; } out.push(P((b.cell / CPR) * PITCH, b.t * TS, 0.8)); }
  return out;
}
