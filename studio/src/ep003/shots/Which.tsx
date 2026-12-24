/** Start of chapter 7: C29 B's and C's lakes side by side (evening), each with its long-run income at its best setting (mean of 50 runs);
 *  C30 pulls out: the lake is actually small, and all twenty boats can see each other (cyan lines of sight = each boat to its three nearest boats), "That was our choice." */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, T, Svg, io, mix } from '../../ep002c/kit.tsx';
import { Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import { boatPose, projector, type Cam, type LakeState } from '../lake.ts';
import { sec, slot } from '../timeline.ts';

const FPS = 30;
const SPLIT_CAM: Cam = { x: 0, y: -0.2, z: -0.6, yaw: 0, pitch: 36, dist: 25, fov: 24 };

function Half({ x, st, title, value, sub, o, cam = SPLIT_CAM }: { x: number; st: LakeState; title: string; value: number; sub: string; o: number; cam?: Cam }) {
  return <>
    <div style={{ position: 'absolute', left: x, top: 270, width: 1920, height: 1080, transform: 'scale(.5)', transformOrigin: '0 0', overflow: 'hidden', borderRadius: 24 }}>
      <LakeStage cam={cam} st={st} />
    </div>
    <T x={x + 480} y={240} size={40} w={700} anchor="middle">{title}</T>
    <T x={x + 480} y={866} size={56} mono w={700} color={C.amber} anchor="middle" o={o}>{Math.round(value * 100)}%</T>
    <T x={x + 480} y={918} size={28} color={C.amber} anchor="middle" o={o}>{sub}</T>
  </>;
}
/** Beats (by the words of P29): "each run at its own best setting" 2.7 crates stack up, finished before "C wins clearly" 4.8; "96% against 82%" 6.1 numbers appear;
 *  "It depends" 10.4 title changes; once the numbers are up the picture stops changing, 3% slow push-in on both lakes */
export const C29_FRAMES = slot('P29');
const W29 = { each: sec('P29', 'P29', 'each'), wins: sec('P29', 'P29', 'wins'), n96: sec('P29', 'P29', '96'), dep: sec('P29', 'P29', 'depends') };
export function TwoLakes() {
  const f = useCurrentFrame(), s = f / FPS, s50 = DATA.seeds50, cr = io(s, W29.each - 0.6, W29.wins - 0.1), z = 1 + 0.03 * io(s, W29.n96, C29_FRAMES / FPS);
  const B = lakeAt('B', 30, 'dusk', s), Cl = lakeAt('C', 30, 'dusk', s);
  const insp = [2, 7, 11, 16, 19, 4].map((i) => ({ i, u: 1 })); // what inspecting 1 boat in 3 looks like (illustration; the numbers come from the mean of 50 runs)
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})` }}>
    <Half x={0} st={{ ...B, agency: 1, inspectors: insp, crates: 10 * s50.B.longRent * cr }} cam={{ ...SPLIT_CAM, x: 1.6, dist: 28 }} title="B · an inspector" value={s50.B.longRent} sub="of best income" o={io(s, W29.n96 - 0.2, W29.n96 + 0.5)} />
    <Half x={960} st={{ ...Cl, meeting: 0.8, crates: 10 * s50.C.longRent * cr }} title="C · the neighbours" value={s50.C.longRent} sub="of best income" o={io(s, W29.n96 - 0.2, W29.n96 + 0.5)} />
    </div>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={1 - io(s, W29.dep - 0.2, W29.dep + 0.3)}>On this lake, each at its best setting</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W29.dep - 0.1, W29.dep + 0.5)}>It depends on two things you can see</T>
    <Badge kind="model" text="Our model · 50 runs each" />
  </AbsoluteFill>;
}

/** C30: pulls back and up from the standard camera position; lines of sight from each boat to its three nearest boats connect one by one */
/** Beats (by the words of P30): "We built this lake small" 1.3 text appears; "every boat is in plain sight" 3.1 lines of sight connect one by one; "That was our choice." 5.0;
 *  after that it keeps slowly pulling out 3% ("It's not what every fishery looks like") */
export const C30_FRAMES = slot('P30');
const W30 = { built: sec('P30', 'P30', 'built'), every: sec('P30', 'P30', 'every'), choice: sec('P30', 'P30', 'that') };
export function SmallLake() {
  const f = useCurrentFrame(), s = f / FPS, pull = io(s, 0.3, W30.choice - 0.2), creep = 1 + 0.03 * io(s, W30.choice - 0.2, C30_FRAMES / FPS);
  const cam: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: mix(36, 62, pull), dist: mix(35, 58, pull) * creep, fov: 24 };
  const L = lakeAt('C', 30, 'day', s), st: LakeState = { ...L, crates: 0, meeting: 0.3 }, p = projector(cam);
  const pos = L.out.map((_, i) => boatPose(i, st)), sc = L.out.map((_, i) => p(pos[i].x, 0.3, pos[i].z));
  const links: [number, number][] = [];
  pos.forEach((a, i) => pos.map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.z - b.z) })).filter((x) => x.j !== i).sort((m, n) => m.d - n.d).slice(0, 3).forEach(({ j }) => { if (!links.some(([u, v]) => (u === j && v === i))) links.push([i, j]); }));
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={st} />
    <Svg>{links.map(([i, j], k) => { const v = io(s, W30.every - 0.1 + k * 0.035, W30.every + 0.3 + k * 0.035); return <line key={k} x1={sc[i].x} y1={sc[i].y} x2={mix(sc[i].x, sc[j].x, v)} y2={mix(sc[i].y, sc[j].y, v)} stroke={C.teal} strokeWidth={2.5} opacity={0.7 * v} />; })}</Svg>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W30.built - 0.1, W30.built + 0.6)}>This lake is small, and everyone can see everyone.</T>
    <T x={960} y={214} size={40} w={700} color={C.muted} anchor="middle" o={io(s, W30.choice - 0.1, W30.choice + 0.5)}>That was our choice.</T>
    <Badge kind="model" text="Our model · a choice we made" />
  </AbsoluteFill>;
}
