/** Timetable for variable-speed shots: [video s, sim s] knots, monotonically increasing. Shots use piecewise for the current sim time; speedAt drives the speed tag */
/** Piecewise linear: video seconds → sim seconds (a table of [video s, sim s] knots, monotonically increasing) */
export function piecewise(knots: [number, number][], x: number) {
  if (x <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) {
    const [x0, y0] = knots[i - 1], [x1, y1] = knots[i];
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return knots[knots.length - 1][1];
}
/** Speed of the current segment (sim s / video s): integers below 7.5, rounded to multiples of 5 above; returns 0 for freeze segments */
export function speedAt(knots: [number, number][], x: number) {
  for (let i = 1; i < knots.length; i++) {
    const [x0, y0] = knots[i - 1], [x1, y1] = knots[i];
    if (x <= x1) {
      const r = (y1 - y0) / (x1 - x0);
      if (r === 0) return 0;
      return r < 7.5 ? Math.max(1, Math.round(r)) : Math.round(r / 5) * 5;
    }
  }
  return 0;
}


// ---------------------------------------------------------------------------
// The speed tag must show the true speed. clock() turns a knot table written against cue points into a real, displayable clock:
//   1. knot video seconds snap to frames (1/30 s), sim seconds snap to sim steps (1/30 s);
//   2. each segment's speed must be one the tag can show (0, 1–7, 10, 15, 20…). If not, the segment is split into two sub-segments at adjacent showable speeds;
//      the segment's end sim time follows the split result (within one step of the original), and the next segment continues from there.
// This way every frame advances a whole number of steps (no stutter), and speedAt() gives the true speed of that frame.
// ---------------------------------------------------------------------------
const MIN_SEG = 12;
/** Speeds the tag can show: 0, 1–7, multiples of 5 from 10; perFrame = sim steps per frame = r / (fps × step) must be an integer */
function showable(r: number, unit: number) {
  const okTag = r === 0 || (Number.isInteger(r) && r >= 1 && r <= 7) || (r >= 10 && r % 5 === 0);
  const per = r * unit;
  return okTag && Math.abs(per - Math.round(per)) < 1e-9;
}
function neighbours(r: number, unit: number): [number, number] {
  const list: number[] = [0];
  for (let k = 1; k <= Math.max(10, r * 2 + 30); k++) if (showable(k, unit)) list.push(k);
  let lo = 0, hi = list[list.length - 1];
  for (const v of list) {
    if (v <= r) lo = v;
    if (v >= r) { hi = v; break; }
  }
  return [lo, hi];
}
export type Knots = [number, number][];
/**
 * knots: [video s, sim s]; step: sim seconds per model step (foraging 1/30, double bridge 0.1, harvester 1).
 * Returns a knot table snapped to frames, with every segment at a showable speed and a whole number of steps per frame.
 */
export function trueKnots(knots: Knots, step = 1 / 30, fps = 30): Knots {
  const unit = 1 / (fps * step); // at speed r each frame advances r × unit steps
  const F = knots.map(([x]) => Math.round(x * fps));
  const S = knots.map(([, y]) => Math.round(y / step)); // in steps
  const out: [number, number][] = [[F[0], S[0]]];
  let y = S[0], prev = -1;
  for (let i = 1; i < knots.length; i++) {
    const n = F[i] - F[i - 1];
    if (n <= 0) continue;
    const need = Math.max(0, S[i] - y);
    const r = need / n / unit; // speed this segment needs
    if (showable(r, unit)) {
      y += r * unit * n;
      out.push([F[i], y]);
      prev = r;
      continue;
    }
    const [r1, r2] = neighbours(r, unit);
    // a frames at r1, the rest at r2: a·r1 + (n − a)·r2 = r·n
    let a = Math.max(0, Math.min(n, Math.round(((r2 - r) * n) / (r2 - r1))));
    if (Math.min(a, n - a) < MIN_SEG) a = a < n - a ? 0 : n; // a split sub-segment shorter than 0.4 s: use the majority speed for the whole segment (so the tag doesn't flicker)
    const first: [number, number] = prev < 0 || Math.abs(prev - r1) <= Math.abs(prev - r2) ? [r1, a] : [r2, n - a];
    const second: [number, number] = first[0] === r1 ? [r2, n - a] : [r1, a];
    for (const [rate, len] of [first, second]) {
      if (len <= 0) continue;
      y += rate * unit * len;
      out.push([out[out.length - 1][0] + len, y]);
      prev = rate;
    }
  }
  return out.map(([f, st]) => [f / fps, st * step]);
}
/** Shot sim clock: sim(v) sim seconds, step(v) sim step (integer), speed(v) speed shown on the tag */
export function clock(knots: Knots, step = 1 / 30) {
  const k = trueKnots(knots, step);
  return {
    knots: k,
    /** Sim seconds */
    sim: (v: number) => piecewise(k, v),
    /** Sim step (integer, in units of step) */
    step: (v: number) => Math.round(piecewise(k, v) / step),
    /** Speed shown on the tag */
    speed: (v: number) => speedAt(k, v),
  };
}
