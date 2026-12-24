/** Second half of chapter 7: C33 outside boats (left C: Cout5, right B: Bout5, sharing one year badge) and C34 the rules recognized from outside (CoutRec20).
 *  Frame 0 of each shot = start of that paragraph of the final narration; length = actual paragraph length + 0.7 s between paragraphs (1.5 s at a chapter change); beats follow Whisper word times.
 *  The lake numbers come from hero seed 43 in data.json (hero.Cout5 / Bout5 / CoutRec20); the result numbers come from 50 runs (seeds50; fact table SIM-C5, SIM-C6).
 *  Outside boats have a darker hull and no lamp; their effort is the same as the villagers' (hero's gear is the total for all boats, split evenly here by total boat count). */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { SpeedTag } from '../../components/Frame.tsx';
import { Half, Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import { outPose, projector, MEETING, type Cam, type LakeState } from '../lake.ts';

const FPS = 30;
const SPLIT_CAM: Cam = { x: 0, y: -0.2, z: -0.6, yaw: 0, pitch: 36, dist: 25, fov: 24 };
type Y = { y: number; stock: number; cheaters: number; gear: number };
const yearsOf = (run: string) => DATA.hero[run].years as Y[];
/** The lake at year t of a run with outside boats: effort split evenly by total boat count */
function lakeN(run: string, t: number, n: number, tone: 'day' | 'dusk', clk: number) {
  const L = lakeAt(run, t, tone, clk), k = 20 / n;
  return { ...L, gear: L.gear.map((g) => g * k), meanGear: (L.gear.reduce((a, b) => a + b, 0) / 20) * k, out: Array(20).fill(1) };
}

// ── C33 five outside boats (P33, 15.9 s) ─────────────────────────────────
/** "The second thing is outsiders" 0–1.1, "Let five boats from somewhere else onto the lake" 2.1–4.5, "They never join the meeting" 4.9–5.8,
 *  "no power to find them" 6.3–7.9, "Every lake collapses, around year 21" 8.3–10.2, "Under B, the inspector can find anyone" 11.2–13.0,
 *  "the same five boats barely matter" 13.7–15.2 */
export const C33_FRAMES = 499;
const RUN = { t0: 3.3, rate: 3, tEnd: 21.75 }; // 3 years / s, stopping in year 21 where the stock drops below 10%
function Panel({ x, st, title, cam = SPLIT_CAM, children }: { x: number; st: LakeState; title: string; cam?: Cam; children?: any }) {
  return <>
    <div style={{ position: 'absolute', left: x, top: 270, width: 1920, height: 1080, transform: 'scale(.5)', transformOrigin: '0 0', overflow: 'hidden', borderRadius: 24 }}>
      <LakeStage cam={cam} st={st} />
      {children}
    </div>
    <T x={x + 480} y={240} size={40} w={700} anchor="middle">{title}</T>
  </>;
}
export function Outsiders() {
  const f = useCurrentFrame(), s = f / FPS, t = clamp(1 + (s - RUN.t0) * RUN.rate, 1, RUN.tEnd), running = s > RUN.t0 && t < RUN.tEnd, yr = Math.floor(t);
  const enter = (k: number) => io(s, 2.1 + k * 0.3, 4.2 + k * 0.3);
  // left: C, five outside boats that the village lamps never reach (pink ring = overfishing, nobody fines them)
  const Lc = lakeN('Cout5', t, 25, 'day', s), unpun = io(s, 6.3, 6.9);
  const lampsC = Lc.out.map((_, i) => ((i + yr) % 4 === 0 ? 0.9 : 0) * io(s, 4.9, 5.4));
  const stC: LakeState = { ...Lc, crates: 0, meeting: 0.85, lamps: lampsC, outsiders: [0, 1, 2, 3, 4].map((k) => ({ u: enter(k), gear: Lc.meanGear, cheat: unpun })) };
  // right: B, the same five; inspection boats also pull up beside outside boats ("can find anyone")
  const Lb = lakeN('Bout5', t, 25, 'day', s), find = (k: number) => io(s, 11.2 + k * 0.35, 12.2 + k * 0.35);
  const insB = [{ i: 3, u: 0.0 }, { i: 12, u: 0.0 }].map((x, k) => ({ ...x, o: k * 2, u: find(k) * (1 - io(s, 14.6, 15.4)) }));
  const stB: LakeState = { ...Lb, crates: 0, agency: 1, inspectors: insB, outsiders: [0, 1, 2, 3, 4].map((k) => ({ u: enter(k), gear: Lb.meanGear, cheat: unpun * (1 - find(Math.floor(k / 2))) })) };
  const camB = { ...SPLIT_CAM, x: 1.6, dist: 28 };
  // small text above the outside boats: uses the position of outside boat 2 on the left lake (coordinates in the half-size panel)
  const pc = projector(SPLIT_CAM), o2 = outPose(2, stC), q = pc(o2.x, 0.4, o2.z), qx = q.x / 2, qy = 270 + q.y / 2;
  const s50 = DATA.seeds50;
  return <AbsoluteFill style={{ background: C.bg }}>
    <Panel x={0} st={stC} title="C · the neighbours" />
    <Panel x={960} st={stB} title="B · an inspector" cam={camB} />
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.2, 0.9)}>The second thing: outsiders</T>
    <T x={qx} y={qy - 60} size={30} w={700} anchor="middle" o={io(s, 4.9, 5.4) * (1 - io(s, 8.0, 8.4))} style={{ background: 'rgba(18,22,29,.78)', padding: '4px 14px', borderRadius: 8 }}>{s < 6.3 ? 'not in the meeting' : 'no one can fine them'}</T>
    <T x={480} y={846} size={44} mono w={700} color={C.coral} anchor="middle" o={io(s, 9.8, 10.4)}>{`${s50.Cout5.alive} / 50 lakes last`}</T>
    <T x={480} y={892} size={28} color={C.muted} anchor="middle" o={io(s, 10.0, 10.6)}>{`collapse around year ${Math.floor(s50.Cout5.collapseYear)}`}</T>
    <T x={1440} y={846} size={44} mono w={700} color={C.amber} anchor="middle" o={io(s, 13.7, 14.3)}>{`${s50.Bout5.alive} / 50 lakes last`}</T>
    <T x={1440} y={892} size={28} color={C.muted} anchor="middle" o={io(s, 13.9, 14.5)}>{`${Math.round(s50.Bout5.longRent * 100)}% of best · ${Math.round(s50.B.longRent * 100)}% without them`}</T>
    <Half up><SpeedTag text={running ? `${RUN.rate} years / s · YEAR ${yr}` : `YEAR ${yr}`} paused={!running} /></Half>
    <Badge kind="model" text="Our model · 5 outside boats" />
  </AbsoluteFill>;
}

// ── C34 rules recognized from outside: C, backed by B (P34, 15.4 s + 1.5 s chapter change) ─────────
/** "But there's a fix" 0–0.5, "Suppose the government simply recognizes the village's rules" 1.0–3.6, "so they apply to everyone who fishes here" 4.0–6.0,
 *  "Now, even 20 outside boats can't break it" 6.5–8.9, "The lake does just as well as before" 9.2–10.6, "The best answer here isn't B or C" 11.1–13.0,
 *  "It's C, backed by B" 13.6–15.0.
 *  First 6 s push in on the meeting hut (stamp, quota slips handed out); from 6.3 s pull out as another 15 outside boats sail in; from 8.0 s run at 5 years / s to year 21. */
export const C34_FRAMES = 508;
const REC = { t0: 8.0, rate: 5, tEnd: 21 };
const CAM34: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: 38, dist: 33, fov: 24 };
const HUT_CAM: Cam = { x: MEETING.x - 0.5, y: 0.4, z: MEETING.z + 1.6, yaw: -6, pitch: 32, dist: 17, fov: 24 };
const STAMP = '#8FA3C0'; // the government's stamp: neutral gray-blue (same family as B's flag), not one of the meaningful colors
const mixCam = (a: Cam, b: Cam, u: number): Cam => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), yaw: mix(a.yaw, b.yaw, u), pitch: mix(a.pitch, b.pitch, u), dist: mix(a.dist, b.dist, u), fov: 24 });
const Center = ({ o, children, k = 1 }: { o: number; children: any; k?: number }) => o <= 0 ? null : <div style={{ position: 'absolute', left: 960, top: 520, transform: `translate(-50%, -50%) scale(${k})`, opacity: o, padding: '22px 48px', borderRadius: 22, background: 'rgba(18,22,29,.88)', border: `2px solid ${C.line}`, fontFamily: SANS, color: C.ink, whiteSpace: 'nowrap', textAlign: 'center' }}>{children}</div>;
export function Recognised() {
  const f = useCurrentFrame(), s = f / FPS, t = clamp(1 + (s - REC.t0) * REC.rate, 1, REC.tEnd), running = s > REC.t0 && t < REC.tEnd, yr = Math.floor(t);
  const L = lakeN('CoutRec20', t, 40, 'day', s), ys = yearsOf('CoutRec20');
  // outside boats still netting: their quota is 0, so any netting counts as overfishing; this year's overfisher count (the model records at most 15) is scaled to a number out of 20, and the rest sail out through the inlet
  const cheatY = (tt: number) => { const i = Math.max(0, Math.min(ys.length - 1, Math.floor(tt - 1))), u = tt - 1 - i, a = ys[i].cheaters, b = ys[Math.min(ys.length - 1, i + 1)].cheaters; return mix(a, b, clamp(u)); };
  const fishing = s < REC.t0 ? 20 : 20 * Math.min(1, cheatY(t) / 15);
  const arrive = (k: number) => k < 5 ? 1 : io(s, 6.4 + (k - 5) * 0.07, 7.8 + (k - 5) * 0.07);
  const stay = (k: number) => clamp(fishing - (19 - k)); // higher numbers leave first
  const ring = io(s, 4.4, 5.0);
  const outs = Array.from({ length: 20 }, (_, k) => { const st = stay(k); return { u: arrive(k) * st, gear: L.meanGear, cheat: st * ring * clamp((arrive(k) - 0.3) / 0.2), lamp: 0 }; }); // the pink ring appears only once the boat is on the lake
  const lamps = L.out.map((_, i) => ((i + yr) % 4 === 0 ? 0.9 : 0));
  const st: LakeState = { ...L, crates: 10 * DATA.seeds50.CoutRec20.longRent * io(s, 9.2, 10.4), meeting: 0.9, lamps, outsiders: outs };
  const cam = mixCam(HUT_CAM, CAM34, io(s, 6.2, 7.6)), p = projector(cam), hut = p(MEETING.x, 1.1, MEETING.z), stamp = io(s, 2.2, 2.5), drop = 1 - io(s, 2.2, 2.5);
  // quota slips: fly from the meeting hut to the first five outside boats, each reading 0
  const slip = (k: number) => { const v = io(s, 4.0 + k * 0.12, 5.0 + k * 0.12), op = outPose(k, st), d = p(op.x, 0.4, op.z), x = mix(hut.x, d.x, v), y = mix(hut.y, d.y, v) - 110 * Math.sin(Math.PI * v);
    const o = io(s, 4.0 + k * 0.12, 4.15 + k * 0.12) * (1 - io(s, 5.8, 6.2)); return <g key={k} opacity={o} transform={`translate(${x},${y})`}><rect x={-26} y={-18} width={52} height={36} rx={5} fill="#D8DCE3" /><text x={0} y={11} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill="#1E2228">0</text></g>; };
  const stats = io(s, 9.4, 10.0) * (1 - io(s, 10.8, 11.2)), notBC = io(s, 11.1, 11.6) * (1 - io(s, 13.3, 13.6)), verdict = io(s, 13.6, 14.2);
  const strike = { textDecoration: 'line-through', textDecorationColor: C.coral, textDecorationThickness: 5 } as const;
  const S50 = DATA.seeds50;
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={st} />
    <Svg>
      {/* the government's stamp: on the shore right of the meeting hut, clear of the title and caption */}
      <g opacity={stamp * (1 - io(s, 6.0, 6.5))} transform={`translate(${hut.x + 330},${hut.y + 70}) scale(${1 + drop * 0.6}) rotate(-8)`}>
        <rect x={-160} y={-40} width={320} height={80} rx={10} fill="rgba(18,22,29,.55)" stroke={STAMP} strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={38} letterSpacing={3} fill={STAMP}>RECOGNISED</text></g>
      {[0, 1, 2, 3, 4].map(slip)}
    </Svg>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 1.0, 1.6) * (1 - io(s, 6.0, 6.4))}>The government recognises the village's rules</T>
    <T x={960} y={210} size={34} color={C.muted} anchor="middle" o={io(s, 4.0, 4.6) * (1 - io(s, 6.0, 6.4))}>outsiders get a quota of 0, and the same fines</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 6.6, 7.2) * (1 - io(s, 10.8, 11.2))}>Now, 20 outside boats</T>
    <Center o={stats}><div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 48, color: C.amber }}>{`${S50.CoutRec20.alive} / 50 lakes last`}</div>
      <div style={{ marginTop: 8, fontSize: 32, color: C.muted }}>{`${Math.round(S50.CoutRec20.longRent * 100)}% of best · ${Math.round(S50.C.longRent * 100)}% with no outsiders`}</div>
      <div style={{ marginTop: 6, fontSize: 28, color: C.muted }}>the outsiders' fines go to the village</div></Center>
    <Center o={notBC}><div style={{ display: 'flex', gap: 48, fontWeight: 750, fontSize: 56 }}><span style={strike}>B alone</span><span style={strike}>C alone</span></div></Center>
    <Center o={verdict} k={mix(0.94, 1, verdict)}><div style={{ fontWeight: 800, fontSize: 72, letterSpacing: -1 }}>C, backed by B.</div></Center>
    <div style={{ opacity: io(s, 7.6, 8.0) * (1 - io(s, 12.6, 13.2)) }}><Half up><SpeedTag text={running ? `${REC.rate} years / s · YEAR ${yr}` : `YEAR ${yr}`} paused={!running} /></Half></div>
    <Badge kind="model" text="Our model · rules recognised" />
  </AbsoluteFill>;
}
void lin;
