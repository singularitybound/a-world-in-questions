/**
 * Statistics for the foraging model (shared by the sweep scripts and the live charts in shots, so the narration's numbers and the picture use the same algorithm).
 * mainTrailFrac: share of ants on the largest trail. Trail cells = cells with pheromone > th, 8-connected, taking the connected component with the most ants.
 */
import type { ForagingState } from './foraging.ts';

export function mainTrailFrac(s: ForagingState, th = 0.5): number {
  const f = s.trail, W = f.w, H = f.h;
  const label = new Int32Array(W * H).fill(-1);
  let n = 0;
  const stack: number[] = [];
  for (let c = 0; c < W * H; c++) {
    if (label[c] !== -1 || f.v[c] <= th) continue;
    label[c] = n;
    stack.push(c);
    while (stack.length) {
      const k = stack.pop()!, x = k % W, y = (k - x) / W;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const q = yy * W + xx;
        if (label[q] === -1 && f.v[q] > th) { label[q] = n; stack.push(q); }
      }
    }
    n++;
  }
  const counts = new Array<number>(n).fill(0);
  for (let i = 0; i < s.n; i++) {
    const cx = Math.min(W - 1, Math.max(0, Math.floor(s.x[i] / f.cell)));
    const cy = Math.min(H - 1, Math.max(0, Math.floor(s.y[i] / f.cell)));
    const l = label[cy * W + cx];
    if (l >= 0) counts[l]++;
  }
  return s.n ? Math.max(0, ...counts) / s.n : 0;
}
