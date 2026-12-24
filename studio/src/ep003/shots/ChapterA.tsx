/** Chapter 4 No rules (A).
 *  ChA = C13–C15 as one continuous shot: hero seed 43 under A, year 1 slow, years 2–12 fast, a pause at year 12, then a bit slower from year 13 to year 17, then it holds on the empty lake.
 *  Fifty = C16: thin stock lines from 50 runs + a grid of 20 parameter combinations. All numbers come from data.json. */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { SpeedTag } from '../../components/Frame.tsx';
import { Half, Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import { CRATE_AT, projector, type Cam } from '../lake.ts';
import { sec, slot } from '../timeline.ts';

const FPS = 30;
/** Vignette for the pull-out transition from C15 to C16: r = ellipse radius (%), the smaller r, the more only the lake center remains; over the last 2 s of C15 it shrinks from 300 to 90, and C16 opens by continuing from 90 to 38 */
const vig = (r: number) => `radial-gradient(ellipse ${r}% ${r * 1.1}% at 50% 44%, #000 30%, transparent 100%)`;
export const CHA_CAM: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: 36, dist: 35, fov: 24 };
const YS = DATA.hero.A.years as { y: number; stock: number; catch: number; rentPerFisher: number; gear: number }[];
const STOP = YS.find((y) => y.catch <= 0.5)!.y; // the year the boats stop and return to the dock (year 16)
/** Timetable (seconds, frame 0 = start of P13; timed to the words of the final narration, no stretching):
 *  - year 1 at 1 year / 10 s: all of P13 "the first year is wonderful … everyone makes money" stays in year 1;
 *  - years 2–12 at 2 years / s: boats start growing at P14 "So everyone adds a bit to their boat", reaching year 12 exactly on "year" in "By year 12";
 *  - hold at year 12 (badge shows paused): while the narration says "the fleet is three times as big … less than half as much", so viewers can take in the fleet and the catch;
 *  - from year 13 at 1 year / 2 s (resuming from the pause, entering year 13 on "In year 13"): the stock drops through 10% on "falls below 10%" (year 13.6), the boats return to the dock on "the boats stay home" (year 16), and it stops at year 17;
 *  - then the empty lake: after the narration finishes "too few fish left to recover", text and badge fade, and the last 2 s pull out into C16. The empty lake is left still on purpose, with no slow push-in. */
const R1 = 10, R2 = 0.5, R3 = 2; // seconds / year
const y12 = sec('P13', 'P14', 'year'), c14 = y12 - 10 * R2, y13 = sec('P13', 'P15'); // start of year 2 = 5 s before "By year 12" (P14 "adds a bit to their boat")
const S = { c14, y12, go: y13 - R3, y13, hush: sec('P13', 'P15', 'recover', 1, 'end') + 0.2, end: slot('P13', 'P15') / FPS };
const S1 = c14 - R1, S3 = y13 + 4 * R3; // S1 = second when year 1 starts; S.go = second when it resumes from year 12 (2 s before year 13); S3 = second when it stops at year 17
const tAt = (s: number) => (s < S.c14 ? 1 + Math.max(0, s - S1) / R1 : s < S.y12 ? 2 + (s - S.c14) / R2 : s < S.go ? 12 : Math.min(17, 13 + (s - S.y13) / R3));
const rate = (s: number) => (s < S.c14 ? `1 year / ${R1} s` : s < S.y12 ? `${1 / R2} years / s` : `1 year / ${R3} s`);

/** Stock gauge: a vertical bar on the left, off-white fill = fish in the lake as a share of a full lake; a dashed line at 10%, turning pink when the stock drops through it */
export function Gauge({ stock, o }: { stock: number; o: number }) {
  const x = 150, top = 300, bot = 800, h = bot - top, v = clamp(stock / DATA.K), below = v < 0.1, y10 = bot - 0.1 * h;
  return <g opacity={o}>
    <rect x={x - 26} y={top} width={52} height={h} rx={10} fill="rgba(18,22,29,.72)" stroke={C.line} strokeWidth={3} />
    <rect x={x - 18} y={bot - 8 - v * (h - 16)} width={36} height={v * (h - 16)} rx={6} fill={C.ink} />
    <line x1={x - 44} x2={x + 44} y1={y10} y2={y10} stroke={below ? C.coral : C.muted} strokeWidth={below ? 5 : 3} strokeDasharray="10 8" />
  </g>;
}

/** Catch panel: against the right edge, vertically centered (clear of the subtitle area at the bottom and the middle 70% of the width: x ≥ 1640, y 386–604) */
const CL = { x0: 1664, x1: 1850, y0: 580, y1: 450 }; // backing panel x 1640–1874 (≥ 1632, outside the middle 70% of the width)
/** Thin line of yearly catch (off-white = fish), growing rightward year by year */
function CatchLine({ t, o }: { t: number; o: number }) {
  const x0 = CL.x0, x1 = CL.x1, y0 = CL.y0, y1 = CL.y1, maxC = 2400, N = 17;
  const pts: string[] = []; for (let i = 0; i < YS.length && i + 1 <= t; i++) pts.push(`${mix(x0, x1, i / (N - 1)).toFixed(1)},${(y0 - (YS[i].catch / maxC) * (y0 - y1)).toFixed(1)}`);
  return <g opacity={o}>
    <rect x={x0 - 24} y={y1 - 64} width={x1 - x0 + 48} height={y0 - y1 + 88} rx={16} fill="rgba(18,22,29,.9)" />
    <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={C.line} strokeWidth={2} />
    {pts.length > 1 ? <path d={'M' + pts.join('L')} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" /> : null}
    {pts.length ? <circle cx={+pts[pts.length - 1].split(',')[0]} cy={+pts[pts.length - 1].split(',')[1]} r={7} fill={C.ink} /> : null}
  </g>;
}

export function ChA() {
  const f = useCurrentFrame(), s = f / FPS, t = tAt(s), L = lakeAt('A', t, 'dawn', s);
  // boats: head out one by one at 0.5–2.5 s; in the year fishing stops they return to the dock one by one
  const out = L.out.map((_, i) => Math.min(io(s, 0.5 + i * 0.08, 1.7 + i * 0.08), clamp((STOP - t) / 0.5 + i * 0.03)));
  // crates: income for each year; over the last 25% of the year they move to next year's height, no jump
  const i = Math.min(YS.length - 1, Math.floor(t - 1)), u = t - 1 - i, share = (k: number) => (YS[Math.max(0, Math.min(YS.length - 1, k))].rentPerFisher * 20) / DATA.maxRent;
  const crates = 10 * Math.max(0, mix(share(i), share(i + 1), io(u, 0.75, 1))) * io(s, 1.2, 3.2);
  const p = projector(CHA_CAM), top = p(CRATE_AT.x - 0.8, 5 * 0.35 + 0.9, CRATE_AT.z); // fixed above the tallest stack, so it doesn't jump around
  const hush = 1 - lin(s, S.hush - 0.6, S.hush), runOn = s < S3 && !(s >= S.y12 && s < S.go);
  const below = L.stock < 0.1 * DATA.K;
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', inset: 0, WebkitMaskImage: vig(mix(300, 80, io(s, S.end - 2, S.end))), maskImage: vig(mix(300, 80, io(s, S.end - 2, S.end))) }}>
      <LakeStage cam={{ ...CHA_CAM, dist: mix(35, 62, io(s, S.end - 2, S.end)), pitch: mix(36, 48, io(s, S.end - 2, S.end)) }} st={{ ...L, out, crates }} /></div>
    <Svg o={hush}><Gauge stock={L.stock} o={io(s, 1, 2)} /><CatchLine t={t} o={io(s, 2.5, 3.5)} /></Svg>
    <T x={150} y={262} size={30} mono w={600} color={C.ink} anchor="middle" o={hush * io(s, 1, 2)}>fish</T>
    <T x={204} y={800 - 0.1 * 500} size={30} mono w={600} color={below ? C.coral : C.muted} anchor="start" o={hush * io(s, 1, 2)}>10%</T>
    {/* the 5% in C09 is the no-recovery line; the 10% here is the film's definition of "collapse", spelled out the first time it appears */}
    <T x={204} y={800 - 0.1 * 500 + 34} size={28} color={below ? C.coral : C.muted} anchor="start" o={hush * io(s, 1, 2)}>= collapsed</T>
    <T x={CL.x0} y={CL.y1 - 34} size={28} color={C.muted} anchor="start" o={hush * io(s, 2.5, 3.5)}>catch per year</T>
    <T x={top.x} y={top.y} size={38} mono w={600} color={C.amber} anchor="middle" o={hush * io(s, 2.4, 3.4) * (crates > 0.05 ? 1 : 0)}>{Math.round(L.rentShare * 100)}%</T>
    <T x={top.x} y={top.y + 36} size={28} color={C.amber} anchor="middle" o={hush * io(s, 2.4, 3.4) * (crates > 0.05 ? 1 : 0)}>of best income</T>
    <div style={{ opacity: hush }}><Half up><SpeedTag text={runOn ? `${rate(s)} · YEAR ${L.year}` : `YEAR ${L.year}`} paused={!runOn} /></Half></div>
    <div style={{ opacity: hush }}><Badge kind="model" text="Our model · no rules · run 43" /></div>
  </AbsoluteFill>;
}
export const CHA_FRAMES = slot('P13', 'P15');

/** C16: 50 thin lines (cyan = our model) stacked; each adds one to the count when it hits bottom; the 20 cells on the right turn pink one after another, showing the collapse year */
const RUNS = DATA.traj.stock.A as number[][];
const GRID = DATA.gridA as { r: number; cost: number; collapsed: number; n: number; year: number }[];
const PX0 = 230, PX1 = 1090, PY0 = 820, PY1 = 300, YMAX = 25;
const px = (y: number) => mix(PX0, PX1, y / YMAX), py = (v: number) => mix(PY0, PY1, v);
const INTRO = 1.2; // pull-out transition from C15 to C16 (seconds)
export const FIFTY_FRAMES = slot('P16');
/** Beats (shot seconds, frame 0 = start of P16): "We ran this lake 50 times" 0–3.2; the 50 lines finish before "collapsed" (4.6) in "50 out of 50 collapsed";
 *  the 20 cells appear at "Faster-growing fish…" 5.5; they turn pink one by one during "and the lake collapsed in every one" 10.4–12.6; the year range appears at "between year 9 and year 17" */
const W16 = { last: sec('P16', 'P16', 'collapsed') - 0.2, grid: sec('P16', 'P16', 'faster') - 0.1, every: sec('P16', 'P16', 'collapsed', 2), timing: sec('P16', 'P16', 'timing') };
export function Fifty() {
  const f = useCurrentFrame(), s = f / FPS - INTRO; // s starts at −1.2: the chart has not started during the transition
  const g = f / FPS, Lk = lakeAt('A', 17, 'dawn', g); // continues from year 17 where ChA stopped
  const g0 = INTRO + 0.2, dk = (W16.last - 0.9 - g0) / 49; // run k starts drawing at g0 + k·dk s, 0.9 s per line; the last one finishes before "collapsed"
  const st = (k: number) => g0 - INTRO + k * dk, nyOf = (k: number) => mix(0, YMAX, lin(s, st(k), st(k) + 0.9)); // which year run k has been drawn up to
  const gs = W16.grid - INTRO, cell = (k: number) => io(s, W16.every - INTRO + k * 0.1, W16.every - INTRO + 0.4 + k * 0.1);
  const hit = RUNS.map((r) => r.findIndex((v) => v < 0.1)), n = hit.filter((h, k) => h >= 0 && h <= nyOf(k)).length;
  const rs = [...new Set(GRID.map((g) => g.r))].sort((a, b) => b - a), cs = [...new Set(GRID.map((g) => g.cost))].sort((a, b) => a - b);
  const GX = 1300, GY = 380, CW = 96, CH = 84;
  const pull = io(g, 0, INTRO), lakeO = 1 - io(g, 0.5, INTRO), z = 1 + 0.045 * lin(g, INTRO, FIFTY_FRAMES / FPS); // after the pull-out, a steady 4.5% slow push-in (little changes on screen between the lines and cells appearing and turning pink, while the narration lists parameters)
  return <AbsoluteFill style={{ background: C.bg }}>
    {lakeO > 0 ? <div style={{ position: 'absolute', inset: 0, opacity: lakeO, transform: `scale(${mix(1, 0.35, pull)})`, transformOrigin: '50% 50%', WebkitMaskImage: vig(mix(80, 30, pull)), maskImage: vig(mix(80, 30, pull)) }}>
      <LakeStage cam={{ ...CHA_CAM, dist: mix(62, 90, pull), pitch: mix(48, 60, pull) }} st={{ ...Lk, out: Array(20).fill(0), crates: 0 }} /></div> : null}
    <AbsoluteFill style={{ opacity: io(g, 0.6, INTRO + 0.3), transform: `scale(${z})` }}>
    <Svg>
      <line x1={PX0} x2={PX1} y1={PY0} y2={PY0} stroke={C.muted} strokeWidth={3} />
      <line x1={PX0} x2={PX0} y1={PY0} y2={PY1 - 20} stroke={C.muted} strokeWidth={3} />
      <line x1={PX0} x2={PX1} y1={py(0.1)} y2={py(0.1)} stroke={C.dim} strokeWidth={2} strokeDasharray="8 10" />
      {RUNS.map((r, k) => { const ny = nyOf(k), drawing = ny > 0 && ny < YMAX; if (ny <= 0) return null; const pts: string[] = []; for (let y = 0; y < r.length && y <= ny; y++) pts.push(`${px(y).toFixed(1)},${py(r[y]).toFixed(1)}`);
        const fr = ny - Math.floor(ny), yi = Math.floor(ny); if (yi + 1 < r.length && fr > 0) pts.push(`${px(ny).toFixed(1)},${py(mix(r[yi], r[yi + 1], fr)).toFixed(1)}`);
        const head = pts[pts.length - 1].split(',').map(Number);
        return <g key={k}><path d={'M' + pts.join('L')} fill="none" stroke={C.teal} strokeWidth={drawing ? 4 : 2.2} opacity={drawing ? 1 : 0.3} />{drawing ? <circle cx={head[0]} cy={head[1]} r={8} fill={C.teal} /> : null}</g>; })}
      {/* 20 cells: rows = how fast the fish grow back, columns = cost of going out; they turn pink one by one */}
      {GRID.map((g) => { const r = rs.indexOf(g.r), c = cs.indexOf(g.cost), k = r * cs.length + c, on = cell(k);
        return <g key={k}><rect x={GX + c * CW} y={GY + r * CH} width={CW - 10} height={CH - 10} rx={10} fill={C.coral} opacity={(0.12 + 0.6 * on) * io(s, gs, gs + 0.6)} stroke={C.line} strokeWidth={2} /></g>; })}
    </Svg>
    {[0, 5, 10, 15, 20, 25].map((y) => <T key={y} x={px(y)} y={PY0 + 40} size={28} mono color={C.muted} anchor="middle">{y}</T>)}
    <T x={PX1} y={PY0 + 80} size={28} color={C.muted} anchor="end">year</T>
    <T x={PX0 - 20} y={py(1)} size={28} mono color={C.muted} anchor="end">full</T>
    <T x={PX0 - 20} y={py(0.1)} size={28} mono color={C.muted} anchor="end">10%</T>
    <T x={PX0} y={220} size={40} w={800} anchor="start">fish in the lake · 50 runs</T>
    <T x={PX1} y={300} size={64} mono w={600} color={n ? C.coral : C.ink} anchor="end" o={io(s, 0.6, 1.2)}>{n} / 50</T>
    <T x={PX1} y={364} size={28} color={C.muted} anchor="end" o={io(s, 0.6, 1.2)}>collapsed</T>
    <T x={GX} y={GY - 70} size={34} w={700} anchor="start" o={io(s, gs, gs + 0.6)}>20 other lakes</T>
    <T x={GX} y={GY - 30} size={28} color={C.muted} anchor="start" o={io(s, gs, gs + 0.6)}>fishing cost 1% → 8%</T>
    <T x={GX - 18} y={GY - 30} size={28} color={C.muted} anchor="end" o={io(s, gs, gs + 0.6)}>regrowth</T>
    {rs.map((r, i) => <T key={r} x={GX - 18} y={GY + i * CH + (CH - 10) / 2} size={28} mono color={C.muted} anchor="end" o={io(s, gs, gs + 0.6)}>{i === 0 ? 'fast' : i === rs.length - 1 ? 'slow' : ''}</T>)}
    {GRID.map((g) => { const r = rs.indexOf(g.r), c = cs.indexOf(g.cost), k = r * cs.length + c, on = cell(k);
      return <T key={k} x={GX + c * CW + (CW - 10) / 2} y={GY + r * CH + (CH - 10) / 2} size={30} mono w={600} color={C.ink} anchor="middle" o={on}>{Math.round(g.year)}</T>; })}
    <T x={GX} y={GY + rs.length * CH + 30} size={28} color={C.muted} anchor="start" o={io(s, W16.timing - INTRO, W16.timing - INTRO + 0.8)}>year each one collapsed: 9 to 17</T>
    </AbsoluteFill>
    {/* labels sit outside the push-in layer: after a 4.5% push they are still ≥ 4% from the frame edge */}
    <Badge kind="model" text="Our model · 50 runs per lake" o={io(g, 0.6, INTRO + 0.3)} />
  </AbsoluteFill>;
}
