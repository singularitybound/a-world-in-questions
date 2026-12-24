/** Chapter 3 Building a lake (C09–C12): the model's three rules and "100%".
 *  Frame 0 of each shot = start of that paragraph of the final narration; length = actual paragraph length + 0.7 s between paragraphs (1.5 s at a chapter change); beats follow Whisper word times.
 *  Curves and numbers come from the model itself (growth, costRatio, invest in engine/models/commons.ts, parameters from defaultCommons), not drawn by hand.
 *  The last frame of C12 = frame 0 of C13 (ChA): early morning, full lake, boats at the dock, no crates, standard camera position. */
import { useContext } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T, Svg, io, mix, clamp } from '../../ep002c/kit.tsx';
import { Badge, Drift, Local } from '../ui.tsx';
import { slot } from '../timeline.ts';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import { boatPose, projector, CRATE_AT, DOCK, RX, RZ, type Cam, type LakeState } from '../lake.ts';
import { growth, defaultCommons as P0 } from '../../../../engine/models/commons.ts';
import { LEFT_CAM } from './Guess.tsx';
import { CHA_CAM } from './ChapterA.tsx';

const FPS = 30, K = P0.K;
const camMix = (a: Cam, b: Cam, u: number): Cam => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), yaw: mix(a.yaw, b.yaw, u), pitch: mix(a.pitch, b.pitch, u), dist: mix(a.dist, b.dist, u), fov: 24 });

/** Rule card at top left: Rule n + one sentence */
function RuleHead({ n, text, o }: { n: number; text: string; o: number }) {
  // top-down dark gradient (the C11 title sat over white fish and the dock and was hard to read; added to C09–C11 alike)
  return <><div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 330, opacity: o, background: 'linear-gradient(to bottom, rgba(10,13,18,.84) 0%, rgba(10,13,18,.68) 45%, rgba(10,13,18,0) 100%)' }} />
  <div style={{ position: 'absolute', left: 96, top: 92, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, fontFamily: SANS, color: C.ink, textShadow: '0 2px 16px rgba(10,13,18,.8)', display: 'flex', alignItems: 'baseline', gap: 26 }}>
    <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 40, color: C.muted }}>Rule {n}</span><span style={{ fontWeight: 800, fontSize: 60, letterSpacing: -1 }}>{text}</span></div></>;
}
const baseLake = (s: number, tone: 'dawn' | 'day' = 'day'): LakeState => ({ ...lakeAt('A', 1, tone, s), crates: 0 });

// ── C09 Rule 1: the fish grow back (P09, 15.1 s) ───────────────────────────
/** "Rule 1. The fish grow back" 0–1.8, "A full lake holds 10,000 fish" 2.4–4.5, "half full grows back fastest" 5.1–6.7,
 *  "plenty of parents" 7.9–8.7, "plenty of room" 9.0–9.4, "below 5%" 10.5–10.9, "too few to find each other" 11.6–13.5, "can't recover at all" 13.9–14.7 */
export const C09_FRAMES = 475;
const G = { x0: 1190, x1: 1800, y0: 700, y1: 330 }, GMAX = 1300;
const gx = (B: number) => mix(G.x0, G.x1, B / K), gy = (g: number) => G.y0 - (g / GMAX) * (G.y0 - G.y1);
const CURVE = Array.from({ length: 201 }, (_, i) => { const B = (K * i) / 200; return `${gx(B).toFixed(1)},${gy(growth(P0, B)).toFixed(1)}`; });
const stockC09 = (s: number) => {
  if (s < 5.0) return mix(0.06 * K, K, io(s, 1.0, 4.4));
  if (s < 10.4) return mix(K, 0.5 * K, io(s, 5.1, 6.4));
  if (s < 11.5) return mix(0.5 * K, 0.045 * K, io(s, 10.5, 11.3));
  return mix(0.045 * K, 0, io(s, 11.6, 14.7));
};
export function RuleGrow() {
  const f = useCurrentFrame(), s = f / FPS, B = stockC09(s), g = growth(P0, B);
  const st = { ...baseLake(s), stock: B, out: Array(20).fill(0) };
  const ax = io(s, 0.6, 1.4), low = io(s, 10.5, 11.0), peak = io(s, 6.4, 7.0) * (1 - io(s, 10.2, 10.6));
  const A5 = gx(P0.allee * K);
  return <AbsoluteFill style={{ background: C.bg }}>
    {/* once the lake is empty the camera slowly pushes in, so the last 4 seconds don't freeze */}
    <LakeStage cam={{ ...LEFT_CAM, dist: mix(LEFT_CAM.dist, 44, io(s, 11.0, 15.8)), pitch: mix(LEFT_CAM.pitch, 42, io(s, 11.0, 15.8)) }} st={st} />
    <RuleHead n={1} text="The fish grow back" o={io(s, 0, 0.5)} />
    <Svg o={ax}>
      <rect x={G.x0 - 80} y={G.y1 - 90} width={G.x1 - G.x0 + 130} height={G.y0 - G.y1 + 210} rx={18} fill="rgba(18,22,29,.88)" stroke={C.line} strokeWidth={2} />
      {/* below 5%: the stock shrinks on its own (pink = loss) */}
      <rect x={G.x0} y={G.y1 - 20} width={A5 - G.x0} height={G.y0 - G.y1 + 46} fill={C.coral} opacity={0.28 * low} />
      <line x1={G.x0} x2={G.x1} y1={G.y0} y2={G.y0} stroke={C.muted} strokeWidth={3} />
      <line x1={G.x0} x2={G.x0} y1={G.y1 - 20} y2={G.y0 + 26} stroke={C.muted} strokeWidth={3} />
      <polyline points={CURVE.slice(0, Math.max(2, Math.round(200 * io(s, 0.8, 2.2)))).join(' ')} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <line x1={gx(K / 2)} x2={gx(K / 2)} y1={gy(growth(P0, K / 2))} y2={G.y0} stroke={C.ink} strokeWidth={2} strokeDasharray="6 8" opacity={peak} />
      <circle cx={gx(B)} cy={gy(g)} r={13} fill={B < P0.allee * K ? C.coral : C.ink} stroke={C.bg} strokeWidth={4} opacity={io(s, 1.0, 1.4)} />
    </Svg>
    <T x={G.x0 - 50} y={G.y1 - 58} size={30} color={C.muted} o={ax}>fish born each year</T>
    <T x={(G.x0 + G.x1) / 2} y={G.y0 + 94} size={30} color={C.muted} anchor="middle" o={ax}>fish in the lake</T>
    <T x={G.x0} y={G.y0 + 48} size={28} mono color={C.muted} anchor="middle" o={ax}>0</T>
    <T x={G.x1 + 24} y={G.y0 + 48} size={28} mono color={C.ink} anchor="end" o={ax}>10,000</T>
    <Svg o={io(s, 3.6, 4.2) * (1 - io(s, 10.2, 10.6))}><line x1={G.x1} x2={G.x1} y1={G.y1 + 56} y2={G.y0 - 16} stroke={C.ink} strokeWidth={2} strokeDasharray="4 6" /></Svg>
    <T x={G.x1} y={G.y1 + 36} size={30} w={700} anchor="end" o={io(s, 3.6, 4.2) * (1 - io(s, 10.2, 10.6))}>a full lake</T>
    <T x={gx(K / 2)} y={G.y1 - 4} size={32} w={700} anchor="middle" o={peak}>fastest at half full</T>
    <T x={gx(K / 2) - 30} y={G.y0 - 50} size={28} color={C.muted} anchor="end" o={io(s, 7.9, 8.4) * (1 - io(s, 10.2, 10.6))}>plenty of parents</T>
    <T x={gx(K / 2) + 30} y={G.y0 - 50} size={28} color={C.muted} o={io(s, 9.0, 9.5) * (1 - io(s, 10.2, 10.6))}>plenty of room</T>
    <T x={A5 + 16} y={G.y0 + 48} size={28} mono w={700} color={C.coral} o={low * (1 - io(s, 11.6, 12.0))}>5%</T>
    <T x={A5 + 16} y={G.y0 + 48} size={30} w={700} color={C.coral} o={io(s, 11.6, 12.0)}>below 5%: too few to recover</T>
    <Badge kind="model" text="Our model · Rule 1" />
  </AbsoluteFill>;
}

// ── C10 Rule 2: boats catch fish (P10, 14.5 s) ─────────────────────────────
/** "Rule 2. Boats catch fish" 0–1.7, "The more fish in the lake, the more each trip brings back" 2.3–4.9, "Every trip costs fuel and time" 5.5–7.1,
 *  "As long as the catch is worth more than the trip, it pays to go out" 7.7–10.6, "until the lake is down to its last 4%" 11.0–13.5 */
export const C10_FRAMES = 455;
/** The boat we push in on: the one whose fishing spot is nearest the front-left of center (-3, 2.5), not blocked by the dock or other boats in this view */
const HERO = (() => { const st: LakeState = { stock: K, gear: Array(20).fill(1), out: Array(20).fill(1), crates: 0, clk: 0 }; let best = 0, bd = 1e9;
  for (let i = 0; i < 20; i++) { const b = boatPose(i, st), d = Math.hypot(b.x + 3, b.z - 2.5); if (d < bd) { bd = d; best = i; } } return best; })();
const heroCam = (st: LakeState): Cam => { const bp = boatPose(HERO, { ...st, out: Array(20).fill(1), clk: 0 }); return { x: bp.x + 3.2, y: 0, z: bp.z - 0.4, yaw: 0, pitch: 40, dist: 17, fov: 24 }; };
/** Small triangle pointing at that boat */
const Marker = ({ x, y, o }: { x: number; y: number; o: number }) => <path opacity={o} d={`M${x - 14},${y - 22} L${x + 14},${y - 22} L${x},${y} Z`} fill={C.ink} />;
const stockC10 = (s: number) => s < 3.5 ? mix(K, 0.3 * K, io(s, 2.3, 3.4)) : s < 10.8 ? mix(0.3 * K, 0.9 * K, io(s, 3.6, 4.8)) : mix(0.9 * K, P0.costRatio * K, io(s, 11.0, 13.4));
export function RuleCatch() {
  const f = useCurrentFrame(), s = f / FPS, B = stockC10(s), home = io(s, 13.6, 14.9);
  const st: LakeState = { ...baseLake(s), stock: B, out: Array(20).fill(1).map((_, i) => (i === HERO ? 1 - home : 1)) };
  const push = io(s, 0.3, 2.4), cam = camMix(LEFT_CAM, heroCam(st), push), p = projector(cam), q = boatPose(HERO, st), b = p(q.x, 0.3, q.z);
  // ledger: fish brought back by one trip (off-white, follows the stock in the lake), cost of one trip (pink, fixed = 4% of one net on a full lake), net profit (amber)
  const W = 440, catchW = (B / K) * W, costW = P0.costRatio * W, profit = Math.max(0, catchW - costW), led = io(s, 2.3, 2.9), cost = io(s, 5.5, 6.1), net = io(s, 7.7, 8.3), zero = io(s, 12.9, 13.5);
  const L0 = { x: 1290, y: 360 };
  const hop = (k: number) => { const t0 = 2.6 + k * 1.1; if (s < t0 || s > 13.4) return null; const u = ((s - t0) % 3.3) / 0.7; if (u > 1) return null;
    const n = Math.max(1, Math.round((B / K) * 6)); return Array.from({ length: n }, (_, j) => { const a = p(q.x + 1.2 - j * 0.18, 0, q.z + 0.9), x = mix(a.x, b.x, u), y = mix(a.y, b.y, u) - Math.sin(u * Math.PI) * 60; return <circle key={`${k}-${j}`} cx={x} cy={y} r={7} fill={C.ink} opacity={1 - u * 0.3} />; }); };
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={st} />
    <Svg>{[0, 1, 2].map(hop)}
      <Marker x={b.x} y={b.y - 34} o={io(s, 1.6, 2.2) * (1 - home)} />
      <line x1={b.x + 30} y1={b.y - 10} x2={L0.x - 50} y2={L0.y + 120} stroke={C.ink} strokeWidth={2} strokeDasharray="5 7" opacity={0.6 * led * (1 - home)} />
    </Svg>
    <RuleHead n={2} text="Boats catch fish" o={io(s, 0, 0.5)} />
    <div style={{ position: 'absolute', inset: 0, opacity: led }}>
      <div style={{ position: 'absolute', left: L0.x - 50, top: L0.y - 70, width: W + 140, height: 420, borderRadius: 18, background: 'rgba(18,22,29,.9)', border: `2px solid ${C.line}` }} />
      <T x={L0.x} y={L0.y - 22} size={30} color={C.muted}>one trip</T>
      <T x={L0.x + W + 40} y={L0.y - 22} size={30} mono color={C.muted} anchor="end">{`lake ${Math.round((B / K) * 100)}%`}</T>
      <T x={L0.x} y={L0.y + 40} size={32} w={700}>fish brought back</T>
      <div style={{ position: 'absolute', left: L0.x, top: L0.y + 70, width: catchW, height: 30, borderRadius: 6, background: C.ink, opacity: mix(1, 0.4, zero) }} />
      <div style={{ opacity: cost }}><T x={L0.x} y={L0.y + 150} size={32} w={700} color={C.coral}>fuel and time</T>
        <div style={{ position: 'absolute', left: L0.x, top: L0.y + 180, width: Math.max(8, costW), height: 30, borderRadius: 6, background: C.coral }} /></div>
      <div style={{ opacity: net }}><T x={L0.x} y={L0.y + 260} size={32} w={700} color={zero > 0.5 ? C.muted : C.amber}>{zero > 0.5 ? 'nothing left over' : 'left over: it pays to go out'}</T>
        <div style={{ position: 'absolute', left: L0.x, top: L0.y + 290, width: profit, height: 30, borderRadius: 6, background: C.amber, opacity: 1 - zero * 0.6 }} /></div>
    </div>
    <T x={b.x} y={b.y - 84} size={34} w={700} mono color={C.ink} anchor="middle" o={io(s, 12.9, 13.5) * (1 - home)}>4%</T>
    <Badge kind="model" text="Our model · Rule 2" />
  </AbsoluteFill>;
}

// ── C11 Rule 3: when it pays, make the boat bigger (P11, 8.9 s) ──────────────────────
/** "Rule 3. When fishing pays, people invest" 0–2.6, "Any year a fisher makes money" 3.3–4.7, "they add 10% to their boat" 5.3–6.5,
 *  "Bigger nets" 7.0–7.4, "a better engine" 7.9–8.3. Same boat, same camera position (as after the C10 push-in), full lake; the boat grows +10% each year. */
export const C11_FRAMES = 287;
export function RuleInvest() {
  const f = useCurrentFrame(), s = f / FPS, steps = [5.3, 7.0, 7.9], g = steps.reduce((a, t) => a * (1 + P0.invest * io(s, t, t + 0.4)), 1);
  const L = baseLake(s), gear = L.gear.map((x, i) => (i === HERO ? g : x)), st: LakeState = { ...L, gear, out: Array(20).fill(1) };
  const cam = heroCam(st), p = projector(cam), q = boatPose(HERO, st), b = p(q.x, 0.3, q.z);
  const money = io(s, 3.3, 3.8), P = { x: 1290, y: 400 }, W = 420;
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={st} />
    <Svg><Marker x={b.x} y={b.y - 34} o={io(s, 0.6, 1.2)} /></Svg>
    <RuleHead n={3} text="When fishing pays, people invest" o={io(s, 0, 0.5)} />
    {/* text sits above and to the right of the marker (directly above at 80 px it covered the boat at top left) */}
    <T x={b.x + 30} y={b.y - 180} size={36} w={700} color={C.amber} anchor="middle" o={money * (1 - io(s, 5.0, 5.3))}>made money this year</T>
    {steps.map((t, k) => { const u = io(s, t, t + 0.9); return <T key={k} x={b.x + 30} y={b.y - 180 - u * 40} size={52} mono w={700} color={C.amber} anchor="middle" o={io(s, t, t + 0.2) * (1 - io(s, t + 0.7, t + 1.1))}>+10%</T>; })}
    <div style={{ position: 'absolute', inset: 0, opacity: io(s, 5.0, 5.5) }}>
      <div style={{ position: 'absolute', left: P.x - 50, top: P.y - 70, width: W + 140, height: 300, borderRadius: 18, background: 'rgba(18,22,29,.9)', border: `2px solid ${C.line}` }} />
      <T x={P.x} y={P.y - 22} size={30} color={C.muted}>size of this boat</T>
      <div style={{ position: 'absolute', left: P.x, top: P.y + 20, width: (W * g) / 1.4, height: 30, borderRadius: 6, background: C.ink }} />
      <div style={{ position: 'absolute', left: P.x + W / 1.4, top: P.y + 10, width: 3, height: 50, background: C.muted }} />
      <T x={P.x} y={P.y + 100} size={44} mono w={700}>{`× ${g.toFixed(2)}`}</T>
      <T x={P.x} y={P.y + 160} size={30} color={C.muted} o={io(s, 7.0, 7.4)}>{s < 7.9 ? 'bigger nets' : 'bigger nets, a better engine'}</T>
    </div>
    <Badge kind="model" text="Our model · Rule 3" />
  </AbsoluteFill>;
}

// ── C12 three rules + 100% (P12, 11.0 s + 1.5 s chapter change) ────────────────────
/** "That's the whole world" 0–0.8, "One more thing" 1.6–2.2, "a best possible income this lake can pay forever" 2.7–5.1,
 *  "about when it's half full" 5.8–6.8, "We'll call that 100%" 7.2–8.5, "score every village against it" 9.3–10.5.
 *  At 100% the camera pushes in on the dock as the crates stack up to 10, and at the end pulls back to C13's camera position as the fish fill in and the crates are cleared. */
export const C12_FRAMES = 376;
const CRATE_CAM: Cam = { x: CRATE_AT.x - 0.6, y: 0.5, z: CRATE_AT.z + 1.2, yaw: 12, pitch: 26, dist: 15, fov: 24 };
export function Hundred() {
  const f = useCurrentFrame(), s = f / FPS;
  const half = io(s, 5.8, 6.8) * (1 - io(s, 10.6, 12.0)), crates = 10 * io(s, 7.4, 8.6) * (1 - io(s, 10.7, 11.6));
  // clk lines up with C13: the fish dots and boat bobbing on the last frame = frame 0 of C13. P12 gained a 0.5 s pause in the latest timing: clk follows the real seconds elapsed in the shot (Local), so the lake keeps moving during the pause and the last frame still matches
  const amb = useContext(Local);
  const st: LakeState = { ...baseLake(amb - slot('P12') / FPS + 1 / FPS, 'dawn'), stock: mix(K, 0.5 * K, half), out: Array(20).fill(0), crates };
  // the opening camera move uses real seconds (P12's pause falls right in the middle of this move; with v2 seconds it would stop for half a second and then continue)
  const wide = camMix({ ...LEFT_CAM, pitch: 36 }, CHA_CAM, io(amb, 0.2, 2.4)), close = io(s, 6.9, 8.0) * (1 - io(s, 10.5, 12.1));
  const cam = camMix(wide, CRATE_CAM, close), p = projector(cam), top = p(CRATE_AT.x - 0.8, 5 * 0.35 + 0.5, CRATE_AT.z);
  const chips: [string, number][] = [['1 · fish grow back', 0], ['2 · boats catch fish', 1], ['3 · profit → bigger boats', 2]];
  const gauge = io(s, 2.7, 3.3) * (1 - io(s, 10.6, 11.4)), gv = st.stock / K;
  const Gx = 150, Gt = 300, Gb = 800, Gh = Gb - Gt, gHalf = Gb - 8 - 0.5 * (Gh - 16);
  const words = 1 - io(s, 10.8, 11.6);
  return <AbsoluteFill style={{ background: C.bg }}>
    <Drift.Provider value={0}><LakeStage cam={cam} st={st} /></Drift.Provider>
    {chips.map(([t, k]) => { const o = io(s, 0.1 + k * 0.15, 0.6 + k * 0.15) * words; return <div key={t} style={{ position: 'absolute', left: 560 + k * 400, top: 92, transform: 'translate(-50%, -50%)', opacity: o, border: `2px solid ${C.teal}`, color: C.ink, borderRadius: 999, padding: '8px 24px', fontFamily: SANS, fontWeight: 650, fontSize: 30, whiteSpace: 'nowrap', background: 'rgba(18,22,29,.7)' }}>{t}</div>; })}
    <Svg o={gauge}>
      <rect x={Gx - 26} y={Gt} width={52} height={Gh} rx={10} fill="rgba(18,22,29,.72)" stroke={C.line} strokeWidth={3} />
      <rect x={Gx - 18} y={Gb - 8 - gv * (Gh - 16)} width={36} height={gv * (Gh - 16)} rx={6} fill={C.ink} />
      <line x1={Gx - 44} x2={Gx + 44} y1={gHalf} y2={gHalf} stroke={C.amber} strokeWidth={4} opacity={io(s, 5.8, 6.3)} />
    </Svg>
    <T x={Gx + 64} y={gHalf} size={32} w={700} color={C.amber} o={io(s, 5.9, 6.4) * gauge}>half full</T>
    <T x={Gx} y={Gt - 40} size={28} color={C.muted} anchor="middle" o={gauge}>fish</T>
    <T x={960} y={180} size={42} w={700} anchor="middle" o={io(s, 2.7, 3.3) * (1 - io(s, 6.8, 7.3))}>The best income this lake can pay, forever</T>
    <T x={top.x + 210} y={top.y + 150} size={80} mono w={700} color={C.amber} anchor="start" o={io(s, 7.6, 8.2) * (1 - io(s, 10.4, 10.9))}>100%</T>{/* placed to the right of the crate stack (above it, it covered the small rule card at the top) */}
    <T x={960} y={180} size={42} w={700} anchor="middle" o={io(s, 9.3, 9.9) * words}>Every village is scored against it</T>
    <Badge kind="model" text="Our model" />
  </AbsoluteFill>;
}
void clamp; void RX; void RZ;
