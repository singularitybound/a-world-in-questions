/** Second half of chapter 4: C17 ShareSplit (+1 to yourself, −1 split twenty ways), C18 two lakes side by side (fleet does not grow / grows 5% a year), C19 cost-of-going-out slider.
 *  The numbers in C18 and C19 come from data.json (hero.AfixedFleet, hero.Aslow, costA; SIM-A3, SIM-A4). */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { SpeedTag } from '../../components/Frame.tsx';
import { Half, Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import type { Cam } from '../lake.ts';
import { sec, slot } from '../timeline.ts';

const FPS = 30;
const CAM: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: 36, dist: 35, fov: 24 };

// ── C17 ShareSplit ─────────────────────────────────────────────
const LAKE = { cx: 960, cy: 600, rx: 520, ry: 250 };
const HUT = (i: number) => { const a = Math.PI * (1.08 + (i / 19) * 0.84); return { x: LAKE.cx + Math.cos(a) * (LAKE.rx + 90), y: LAKE.cy + Math.sin(a) * (LAKE.ry + 80) }; };
const BOAT = { x: 760, y: 640 };
/** Beats (by the words of P17): "Look at it from one boat" 1.6 circles this boat; "a bigger net" 3.7 the boat gets longer; "the extra fish" 4.9 a fish jumps into the boat, +1;
 *  "The cost" 5.7 a piece of the lake disappears (−1); "split 20 ways" 7.8 it splits into twenty pieces that fly to each house; 3% slow push-in at "Hardin made exactly this point" */
export const C17_FRAMES = slot('P17');
const W17 = { look: sec('P17', 'P17', 'look'), bigger: sec('P17', 'P17', 'bigger'), extra: sec('P17', 'P17', 'extra'), cost: sec('P17', 'P17', 'cost'), split: sec('P17', 'P17', 'split'), hardin: sec('P17', 'P17', 'hardin') };
export function ShareSplit() {
  const f = useCurrentFrame(), s = f / FPS, X = W17.extra, K = W17.cost, P = W17.split;
  const grow = io(s, W17.bigger - 0.2, W17.bigger + 0.9), fish = io(s, X - 0.2, X + 0.8), split = io(s, P, P + 0.8), fly = io(s, P + 0.4, P + 1.6);
  const len = mix(120, 190, grow), ring = io(s, W17.look, W17.look + 0.6) * (1 - io(s, X + 0.6, X + 1.2));
  return <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * lin(s, 0.8, C17_FRAMES / FPS)})` }}>
    <Svg o={io(s, 0, 0.8)}>
      <ellipse cx={LAKE.cx} cy={LAKE.cy} rx={LAKE.rx} ry={LAKE.ry} fill="#1C3446" stroke="#3A4038" strokeWidth={18} />
      {Array.from({ length: 20 }, (_, i) => { const h = HUT(i); return <g key={i} transform={`translate(${h.x},${h.y})`}><rect x={-18} y={-10} width={36} height={26} fill="#5A5F6B" /><path d="M-24,-10 L0,-30 L24,-10 Z" fill="#7D6A5A" /></g>; })}
      {/* "from one boat": a thin amber circle around this one boat */}
      <ellipse cx={BOAT.x + 10} cy={BOAT.y} rx={150} ry={62} fill="none" stroke={C.amber} strokeWidth={3} strokeDasharray="10 8" opacity={0.8 * ring} />
      {/* this boat: a bigger net (longer hull) */}
      <g transform={`translate(${BOAT.x},${BOAT.y})`}><path d={`M${-len / 2},-20 L${len / 2 - 30},-20 Q${len / 2},-14 ${len / 2 + 6},0 Q${len / 2},14 ${len / 2 - 30},20 L${-len / 2},20 Z`} fill="#8E9BAE" stroke="#151B22" strokeWidth={4} /></g>
      {/* the extra fish: jumps from the lake into the boat */}
      {fish > 0 && fish < 1 ? <circle cx={mix(1000, BOAT.x, fish)} cy={mix(560, BOAT.y, fish) - Math.sin(fish * Math.PI) * 120} r={12} fill={C.ink} /> : null}
      {/* the share the lake loses (pink = loss): first one piece, then split into twenty that fly to each house */}
      {s > K - 0.1 && split < 1 ? <rect x={1080 - 60 * (1 - split)} y={560} width={120 * (1 - split) + 6} height={60} rx={8} fill={C.coral} opacity={io(s, K - 0.1, K + 0.3)} /> : null}
      {split > 0 ? Array.from({ length: 20 }, (_, i) => { const h = HUT(i), x0 = 1080 - 57 + i * 6, x = mix(x0, h.x, fly), y = mix(590, h.y - 40, fly) - Math.sin(fly * Math.PI) * 60;
        return <rect key={i} x={x - 3} y={y - 22} width={6} height={44} rx={2} fill={C.coral} opacity={split} />; }) : null}
    </Svg>
    <T x={BOAT.x} y={BOAT.y - 60} size={64} mono w={600} color={C.amber} anchor="middle" o={io(s, X + 0.5, X + 1.0)}>+1</T>
    <T x={BOAT.x} y={BOAT.y + 70} size={30} color={C.amber} anchor="middle" o={io(s, X + 0.7, X + 1.2)}>all yours</T>
    <T x={1160} y={500} size={56} mono w={600} color={C.coral} anchor="start" o={io(s, K - 0.1, K + 0.3) * (1 - split)}>−1</T>
    <T x={1250} y={620} size={56} mono w={600} color={C.coral} anchor="middle" o={io(s, P + 1.0, P + 1.6)}>−1/20 each</T>
    <T x={1250} y={680} size={30} color={C.muted} anchor="middle" o={io(s, P + 1.2, P + 1.8)}>for all twenty households</T>
    </AbsoluteFill>
  </AbsoluteFill>;
}

// ── C18 two lakes side by side: left = fleet does not grow, right = grows 5% a year; same speed (1.5 years / s) ─────────
/** Both run together; the right one reaches year 21 on "21" when the narration says "it collapses in year 21" (the start is worked back from this, about 2.0 s);
 *  the left one's result appears at "survives all 50 years". No stop before the shot ends (year 23); the badge keeps running */
export const SPLIT_FRAMES = slot('P18');
const W18 = { surv: sec('P18', 'P18', 'survives'), y21: sec('P18', 'P18', '21') };
const SPLIT = { t0: W18.y21 - 20 / 1.5, rate: 1.5, yEnd: 25 };
function Panel({ run, x, t, s, title, verdict, vo }: { run: string; x: number; t: number; s: number; title: string; verdict: string; vo: number }) {
  const L = lakeAt(run, t, 'day', s), ys = DATA.hero[run].years as { y: number; catch: number }[], stop = ys.find((y) => y.catch <= 0.5)?.y ?? 99;
  const out = L.out.map((_, i) => clamp((stop - t) / 0.5 + i * 0.03)); // in the year fishing stops, boats return to the dock one by one, no jump
  return <>
    <div style={{ position: 'absolute', left: x, top: 270, width: 1920, height: 1080, transform: 'scale(.5)', transformOrigin: '0 0', overflow: 'hidden', borderRadius: 24 }}>
      <LakeStage cam={{ ...CAM, dist: 25, z: -0.6 }} st={{ ...L, out, crates: 0 }} />
    </div>
    <T x={x + 480} y={230} size={40} w={700} anchor="middle">{title}</T>
    <T x={x + 480} y={862} size={40} w={700} color={run === 'Aslow' ? C.coral : C.ink} anchor="middle" o={vo}>{verdict}</T>
  </>;
}
export function SplitLakes() {
  const f = useCurrentFrame(), s = f / FPS, t = clamp(1 + (s - SPLIT.t0) * SPLIT.rate, 1, SPLIT.yEnd), running = s > SPLIT.t0 && t < SPLIT.yEnd;
  const yr = Math.min(50, Math.floor(t));
  const fixedSurv = DATA.seeds50.AfixedFleet.alive, slowY = Math.round(DATA.hero.Aslow.collapseYear);
  return <AbsoluteFill style={{ background: C.bg }}>
    <Panel run="AfixedFleet" x={0} t={t} s={s} title="boats never grow" verdict={`${fixedSurv} / 50 lakes survive`} vo={io(s, W18.surv, W18.surv + 0.6)} />
    <Panel run="Aslow" x={960} t={t} s={s} title="boats grow 5% a year" verdict={`collapses in year ${slowY}`} vo={io(s, SPLIT.t0 + (slowY - 1) / SPLIT.rate, SPLIT.t0 + (slowY - 1) / SPLIT.rate + 0.6)} />
    <Half up><SpeedTag text={running ? `${SPLIT.rate} years / s · YEAR ${yr}` : `YEAR ${yr}`} paused={!running} /></Half>
    <Badge kind="model" text="Our model · no rules" />
  </AbsoluteFill>;
}

// ── C19 cost-of-going-out slider: cost 15% / 20% / 30% → stock settles at 15% / 20% / 30%, income always about 0 ─────
const COST = DATA.costA as { cost: number; stock: number; alive: number; longRent: number }[];
const CH = DATA.costHero as { cost: number; stock: number; gear: number }[]; // seed 43's mean effort over years 21–50 (total, 20 boats)
/** The slider moves to 20% at "when fishing is expensive" and to 30% at "sits at the point where nobody makes any money";
 *  from "Economists worked that out in 1954" the picture stops changing, 3% slow push-in */
export const C19_FRAMES = slot('P19');
const W19 = { exp: sec('P19', 'P19', 'expensive'), sits: sec('P19', 'P19', 'sits'), econ: sec('P19', 'P19', 'economists') };
export function CostSlider() {
  const f = useCurrentFrame(), s = f / FPS;
  const k = clamp(io(s, W19.exp - 0.2, W19.exp + 1.0) + io(s, W19.sits - 0.2, W19.sits + 1.4), 0, 2), i = Math.min(1, Math.floor(k)), u = k - i;
  const stock = mix(COST[i].stock, COST[Math.min(2, i + 1)].stock, u) * DATA.K, cost = mix(COST[i].cost, COST[Math.min(2, i + 1)].cost, u);
  const g = mix(CH[i].gear, CH[Math.min(2, i + 1)].gear, u) / 20; // mean effort per boat (1 = starting size)
  const st = { ...lakeAt('A', 1, 'day', s), stock, gear: Array.from({ length: 20 }, (_, k) => g * (0.9 + 0.2 * ((k * 7) % 10) / 9)), out: Array(20).fill(1), crates: 0 };
  const X0 = 560, X1 = 1360, cx = (c: number) => mix(X0, X1, (c - 0.1) / 0.25), maxRent = Math.max(...COST.map((c) => c.longRent));
  return <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ transform: `scale(${1 + 0.03 * io(s, W19.sits + 1.4, C19_FRAMES / FPS)})` }}><LakeStage cam={CAM} st={st} /></AbsoluteFill>
    <Svg>
      <rect x={X0 - 60} y={150} width={X1 - X0 + 120} height={150} rx={20} fill="rgba(18,22,29,.88)" />
      <rect x={1656} y={400} width={224} height={250} rx={16} fill="rgba(18,22,29,.9)" />
      <line x1={X0} x2={X1} y1={222} y2={222} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      {COST.map((c) => <line key={c.cost} x1={cx(c.cost)} x2={cx(c.cost)} y1={206} y2={238} stroke={C.muted} strokeWidth={3} />)}
      <circle cx={cx(cost)} cy={222} r={20} fill={C.ink} />
    </Svg>
    <T x={X0} y={188} size={30} color={C.muted} anchor="start">cost of fishing</T>
    {COST.map((c) => <T key={c.cost} x={cx(c.cost)} y={278} size={28} mono color={C.muted} anchor="middle">{Math.round(c.cost * 100)}%</T>)}
    <T x={1684} y={440} size={28} color={C.muted} anchor="start">fish</T>
    <T x={1684} y={500} size={56} mono w={600} color={C.ink} anchor="start">{Math.round((stock / DATA.K) * 100)}%</T>
    <T x={1684} y={560} size={28} color={C.muted} anchor="start">income</T>
    <T x={1684} y={620} size={56} mono w={600} color={C.amber} anchor="start">{maxRent < 0.01 ? '<1%' : `${Math.round(maxRent * 100)}%`}</T>
    <Badge kind="model" text="Our model · 50 runs each" />
  </AbsoluteFill>;
}
