/**
 * Real-experiment illustration (warm line art): the double bridge of Goss et al. 1989. A drawing style kept strictly apart from the simulation:
 * outlines only (food color #F5B841), no fill, no pheromone cyan; ants are warm-white dots moving along a predefined "probability of choosing the short branch" curve,
 * **not a simulation** - the picture only illustrates the experiment's result; the numbers come from the counter and the source badge.
 * Geometry reuses bridgeLayout (long branch = 2× short branch, 30° junction), the same shape as the simulated bridge, so viewers can match them.
 * Line width: 6 px at 4K (the 2 px default is for 1080p; at 390 px phone width 6 px stays visible, 4 px disappears).
 */
import { Polyline } from '../../../engine/core/geom.ts';
import { bridgeLayout } from '../../../engine/models/bridge.ts';
import { hash } from '../draw/common.ts';
import { C } from '../lib/theme.ts';

const S = 2; // world → 4K
const DECK = 30; // bridge deck width (world units)
const LINE = 6; // stroke width (4K pixels)
const ANT = '#F7E7C6';

export interface RealBridgeProps {
  t: number; // seconds
  ratio?: number;
  /** Probability that an ant leaving (or returning) at a given time picks the short branch; by default rises smoothly from 50% to 97% */
  pShort?: (t: number) => number;
  /** How strongly the short branch glows, 0–1 (warm glow); follows pShort by default */
  glow?: (t: number) => number;
  showShort?: boolean; // C04: the short branch is not drawn before it is "inserted"
  shortAlpha?: number; // short-branch opacity (fades in when inserted in C04)
  newOutline?: boolean;
  lineW?: number; // stroke width (4K pixels), default 6; thicker when shrunk to a small card (C07 uses 16) // dashed frame around the short branch ("newly added", same dash as LockSplit)
  layout?: { ax: number; bx: number; nestX: number; foodX: number; y: number };
  ants?: number;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const defaultPShort = (t: number) => 0.5 + 0.47 * smooth(1.2, 5, t);

export function RealBridge({ t, ratio = 2, pShort = defaultPShort, glow, showShort = true, shortAlpha = 1, newOutline = false, layout, ants = 40, lineW = LINE }: RealBridgeProps) {
  const L = bridgeLayout(ratio, layout ?? { ax: 760, bx: 1240, nestX: 400, foodX: 1560, y: 600 });
  const [shortB, longB] = L.branches;
  const paths = [L.stem1, L.stem2, longB];
  const d = (pl: Polyline) => pl.pts.map((p, i) => `${i ? 'L' : 'M'}${p.x * S},${p.y * S}`).join(' ');
  const g = glow ? glow(t) : smooth(0.5, 0.97, pShort(t));

  // Ants: each loops nest→bridge→food→bridge→nest at its own phase; at each junction it picks a branch from pShort(at that time) and a fixed random number
  const speed = 240; // world units / second (schematic, faster than real ants, so the long branch visibly empties within the shot)
  const dots: { x: number; y: number }[] = [];
  for (let id = 0; id < ants; id++) {
    let clock = -hash(id * 17 + 3) * 9; // start times staggered into negative time: on the first frame (hard cut) ants are already spread over both branches
    let leg = 0;
    let p = { x: L.nest.x, y: L.nest.y };
    for (let guard = 0; guard < 200; guard++) {
      const out = leg % 2 === 0;
      const useShort = showShort && hash(id * 131 + leg * 7 + 1) < pShort(Math.max(0, clock));
      const br = useShort ? shortB : longB;
      const segs: [Polyline, boolean][] = out ? [[L.stem1, false], [br, false], [L.stem2, false]] : [[L.stem2, true], [br, true], [L.stem1, true]];
      const total = segs.reduce((a, [pl]) => a + pl.length, 0) / speed + 0.6; // 0.6 s pause at the food / nest
      if (clock + total < t) { clock += total; leg++; continue; }
      let dt = t - clock;
      for (const [pl, rev] of segs) {
        const dur = pl.length / speed;
        if (dt <= dur) { p = pl.at(rev ? 1 - dt / dur : dt / dur); break; }
        dt -= dur;
        p = out ? L.food : L.nest;
      }
      break;
    }
    const side = ((id * 7919) % 11) / 10 - 0.5;
    dots.push({ x: p.x + side * 10, y: p.y + side * 6 });
  }

  return (
    <svg width={3840} height={2160} viewBox="0 0 3840 2160" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <filter id="rbGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      {/* Short branch glow: warm halo (food color is used only in the line art, kept apart from the simulation cyan) */}
      {showShort && g > 0 && (
        <path d={d(shortB)} fill="none" stroke={C.food} strokeOpacity={0.55 * g} strokeWidth={DECK * S * 1.6} strokeLinejoin="round" strokeLinecap="round" filter="url(#rbGlow)" />
      )}
      {/* Bridge deck: draw a wide warm stroke, then cut it out with the background color, leaving two edge lines (no fill) */}
      {paths.map((pl, i) => <path key={`o${i}`} d={d(pl)} fill="none" stroke={C.food} strokeWidth={DECK * S + lineW * 2} strokeLinejoin="round" strokeLinecap="butt" />)}
      {paths.map((pl, i) => <path key={`i${i}`} d={d(pl)} fill="none" stroke={C.bg} strokeWidth={DECK * S} strokeLinejoin="round" strokeLinecap="butt" />)}
      {showShort && shortAlpha > 0 && (
        <g opacity={shortAlpha}>
          <path d={d(shortB)} fill="none" stroke={C.food} strokeWidth={DECK * S + lineW * 2} strokeLinejoin="round" strokeLinecap="butt" />
          <path d={d(shortB)} fill="none" stroke={C.bg} strokeWidth={DECK * S} strokeLinejoin="round" strokeLinecap="butt" />
          {newOutline && <path d={d(shortB)} fill="none" stroke={C.muted} strokeWidth={DECK * S + 80} strokeOpacity={0.9} strokeDasharray="26 20" strokeLinejoin="round" strokeLinecap="butt" style={{ mixBlendMode: 'normal' }} />}
          {newOutline && <path d={d(shortB)} fill="none" stroke={C.bg} strokeWidth={DECK * S + 64} strokeLinejoin="round" strokeLinecap="butt" />}
          {newOutline && <path d={d(shortB)} fill="none" stroke={C.food} strokeWidth={DECK * S + lineW * 2} strokeLinejoin="round" strokeLinecap="butt" />}
          {newOutline && <path d={d(shortB)} fill="none" stroke={C.bg} strokeWidth={DECK * S} strokeLinejoin="round" strokeLinecap="butt" />}
        </g>
      )}
      {/* Nest: a circle with a few short arcs; food site: a square with a few grains */}
      <circle cx={L.nest.x * S} cy={L.nest.y * S} r={46 * S} fill={C.bg} stroke={C.food} strokeWidth={lineW} />
      {[0.2, 0.9, 1.6, 2.4, 3.3, 4.2, 5.1].map((a, i) => (
        <path key={i} d={`M${(L.nest.x + Math.cos(a) * 26) * S},${(L.nest.y + Math.sin(a) * 26) * S} a${12 * S},${12 * S} 0 0 1 ${Math.cos(a + 1.2) * 14 * S},${Math.sin(a + 1.2) * 14 * S}`} fill="none" stroke={C.food} strokeOpacity={0.6} strokeWidth={lineW * 0.7} strokeLinecap="round" />
      ))}
      <rect x={(L.food.x - 4) * S} y={(L.food.y - 70) * S} width={150 * S} height={140 * S} rx={10} fill={C.bg} stroke={C.food} strokeWidth={lineW} />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={(L.food.x + 30 + hash(i * 3 + 1) * 100) * S} cy={(L.food.y - 45 + hash(i * 3 + 2) * 90) * S} r={5 * S} fill="none" stroke={C.food} strokeOpacity={0.8} strokeWidth={lineW * 0.6} />
      ))}
      {dots.map((p, i) => <circle key={i} cx={p.x * S} cy={p.y * S} r={7} fill={ANT} />)}
    </svg>
  );
}
