/** Chapter 5 Rules from outside (B): an outside agency sets quotas and sends inspection boats to spot-check.
 *  C20 the agency building rises and twenty quota slips fly to twenty boats; C21 one fisher's balance scale and conscience slider;
 *  C22 inspecting 1 in 10 (Bweak, seed 43); C23 inspecting 3 in 10 (B, seed 43); C24 the more inspections, the less income (sweep-B, the 3x fine row).
 *  Who gets inspected and who poaches: the IDs the model records each year (YearStat.inspected / cheatIds), not picked by the visuals. */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { SpeedTag } from '../../components/Frame.tsx';
import { Half, Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import { AGENCY, CRATE_AT, boatPose, projector, type Cam, type LakeState } from '../lake.ts';
import { Gauge } from './ChapterA.tsx';
import { sec, slot } from '../timeline.ts';

const FPS = 30;
/** Camera shifted a little right of A's position so the agency building on the right shore comes into view */
export const B_CAM: Cam = { x: 1.2, y: -0.2, z: -1.0, yaw: 0, pitch: 36, dist: 37, fov: 24 };
const PAPER = '#D8DCE3';
type Yr = { y: number; stock: number; catch: number; cheaters: number; caught: number; inspected: number[]; cheatIds: number[] };
const yrs = (run: string) => DATA.hero[run].years as Yr[];

/** Readout panel on the right edge (two lines at x 1640–1896, y 600–890: outside the middle 70% of the width, above the subtitle area, and clear of the agency building on the shore) */
const PY = 600;
function Panel({ rows, o }: { rows: { label: string; value: string; color: string }[]; o: number }) {
  return <>
    <Svg><rect x={1560} y={PY} width={256} height={70 + rows.length * 110} rx={16} fill="rgba(18,22,29,.9)" opacity={o} /></Svg>
    {rows.map((r, i) => <div key={i}>
      <T x={1584} y={PY + 48 + i * 110} size={28} color={C.muted} anchor="start" o={o}>{r.label}</T>
      <T x={1584} y={PY + 104 + i * 110} size={46} mono w={600} color={r.color} anchor="start" o={o}>{r.value}</T></div>)}
  </>;
}
/** Income readout next to the crates on the dock: placed to the left of the crates, clear of the title */
function Income({ v, o, cam = B_CAM }: { v: number; o: number; cam?: Cam }) {
  const top = projector(cam)(CRATE_AT.x - 0.8, 5 * 0.35 + 0.9, CRATE_AT.z), x = top.x - 70, y = top.y + 90;
  // a semi-transparent dark panel underneath: the text sits over the 3D houses
  return <><div style={{ position: 'absolute', left: x - 214, top: y - 36, width: 230, height: 96, borderRadius: 10, background: 'rgba(18,22,29,.72)', opacity: o }} />
    <T x={x} y={y} size={38} mono w={600} color={C.amber} anchor="end" o={o}>{Math.round(v * 100)}%</T>
    <T x={x} y={y + 36} size={28} color={C.amber} anchor="end" o={o}>of best income</T></>;
}

/** Inspection boats: next to each boat inspected this year, an inspection boat slowly appears mid-year and slowly fades (a year lasts only 0.67 s, so sailing over would be too fast and would flicker) */
function inspectorsFor(y: Yr | undefined, u: number) {
  if (!y) return [];
  return y.inspected.map((i) => ({ i, u: 1, a: Math.min(io(u, 0.1, 0.35), 1 - io(u, 0.7, 0.95)) }));
}

/** One stretch of lake: year t of the run; the agency on the shore; poaching boats have a pink ring; inspection boats go out by the IDs the model recorded */
function useBLake(run: string, t: number, s: number) {
  const L = lakeAt(run, t, 'day', s), ys = yrs(run), i = Math.max(0, Math.min(ys.length - 1, Math.floor(t - 1))), y = ys[i], u = t - 1 - i, nx = ys[Math.min(ys.length - 1, i + 1)];
  // pink ring = boats that decided to overfish this year; it changes slowly only when the list changes (last 20% of the year), instead of flashing every year
  const on = (yy: Yr, k: number) => (yy.catch > 0.5 && yy.cheatIds.includes(k) ? 1 : 0);
  const cheat = Array.from({ length: 20 }, (_, k) => mix(on(y, k), on(nx, k), io(u, 0.8, 1)) * io(t, 1.3, 1.6));
  return { L, y, u, st: { ...L, agency: 1, crates: 0, cheat, inspectors: inspectorsFor(y, u) } as LakeState };
}

/* ---------------- C20 ---------------- */
/** Beats (by the words of P20): "An agency" 0.8 the building rises; "sets a total catch" 3.5 second line of text; "Each boat gets an equal share" 5.8 quota slips fly to twenty boats and the boats head out; 3% slow push-in throughout */
export const C20_FRAMES = slot('P20');
const W20 = { agency: sec('P20', 'P20', 'agency'), sets: sec('P20', 'P20', 'sets'), each: sec('P20', 'P20', 'each') };
export function AgencyIntro() {
  const f = useCurrentFrame(), s = f / FPS, L = lakeAt('B', 1, 'day', s), E = W20.each - 0.2;
  const cam: Cam = { ...B_CAM, dist: B_CAM.dist * (1 - 0.03 * lin(s, 0, C20_FRAMES / FPS)) }, p = projector(cam);
  const out = L.out.map((_, i) => io(s, E + 1.8 + i * 0.02, E + 2.4 + i * 0.02));
  const st: LakeState = { ...L, out, crates: 0, agency: io(s, W20.agency - 0.2, W20.agency + 0.9) };
  const src = p(AGENCY.x, 1.2, AGENCY.z);
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={st} />
    <Svg>
      {Array.from({ length: 20 }, (_, i) => { const a = E + i * 0.04, v = io(s, a, a + 1.1), b = boatPose(i, { ...st, out: Array(20).fill(0) }), d = p(b.x, 0.3, b.z);
        const x = mix(src.x, d.x, v), y = mix(src.y, d.y, v) - 120 * Math.sin(Math.PI * v), o = io(s, a, a + 0.15) * (1 - io(s, E + 1.7, E + 2.1));
        return <g key={i} opacity={o} transform={`translate(${x},${y}) rotate(${mix(-20, 8, v)})`}>
          <rect x={-17} y={-12} width={34} height={24} rx={3} fill={PAPER} /><line x1={-10} x2={10} y1={-3} y2={-3} stroke="#5A5F68" strokeWidth={2} /><line x1={-10} x2={4} y1={4} y2={4} stroke="#5A5F68" strokeWidth={2} /></g>; })}
    </Svg>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W20.agency, W20.agency + 0.8) * (1 - io(s, W20.sets - 0.1, W20.sets + 0.5))}>An agency counts the fish once a year</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W20.sets - 0.1, W20.sets + 0.5)}>a safe total catch, split 20 ways</T>
    <Badge kind="model" text="Our model · B: quota and inspections" />
  </AbsoluteFill>;
}

/* ---------------- C21 ---------------- */
/** One fisher's account once the quota is used up: left pan = profit of one extra fish × (1 − conscience), right pan = chance of being caught × fine (here 1/10 × 3 = 0.3, the C22 case)
 *  Placed one by one following the words of P21:
 *    "should you keep going?" 1.9 the question; "What's one extra fish worth?" 6.0 amber block on the left pan; "the odds of getting caught" 7.7 half on the right pan;
 *    "how big is the fine?" 9.3 right pan filled (× fine), the scale gives its verdict; "everyone has a conscience" 10.8 the conscience slider appears and sweeps once, the scale tipping with it;
 *    "Some bigger than others" 12.8 the twenty fishers' consciences (seed 43) drop onto the slider one by one: with each one the scale sways gently by that person's account, finally settling in the middle. */
export const C21_FRAMES = slot('P21');
const W21 = { keep: sec('P21', 'P21', 'should'), worth: sec('P21', 'P21', 'one'), odds: sec('P21', 'P21', 'odds'), fine: sec('P21', 'P21', 'fine'), consc: sec('P21', 'P21', 'conscience'), some: sec('P21', 'P21', 'some') };
const tiltOf = (gain: number, pen: number) => clamp((gain - pen) * 30, -9, 9); // degrees; left heavier = left lower
export function Scales() {
  const f = useCurrentFrame(), s = f / FPS, D = DATA.decide as { moral: number[]; margin1: number }, pen = 0.1 * 3;
  const oL = io(s, W21.worth, W21.worth + 0.6), oR = io(s, W21.odds - 0.1, W21.odds + 0.5), oF = io(s, W21.fine - 0.1, W21.fine + 0.5);
  const sweep = io(s, W21.consc - 0.6, W21.some - 0.3), m = mix(0.12, 0.85, sweep), gain = D.margin1 * (1 - m);
  const gv = gain * oL, pv = pen * oR * mix(0.5, 1, oF); // weight visible in the pans: what hasn't been placed doesn't count
  // twenty dots: dot i drops at a(i) s; with each drop the scale swings toward that person's account and back (a damped swing), settling in the middle once all have dropped
  // method: each dropped dot sets the scale's target angle to 0.4x "that person's account", back to 0 after the last dot; the angle chases the target as an underdamped spring (step responses summed, no frame-by-frame integration, so any frame can be computed directly)
  const a = (i: number) => W21.some + 0.15 + i * 0.08, settle = io(s, W21.some - 0.3, W21.some + 0.2);
  const tg = D.moral.map((v) => 0.4 * tiltOf(D.margin1 * (1 - v), pen)), steps = tg.map((g, i) => [a(i), g - (i ? tg[i - 1] : 0)]).concat([[a(tg.length - 1) + 0.12, -tg[tg.length - 1]]]);
  const Z = 0.45, Wn = 13, Wd = Wn * Math.sqrt(1 - Z * Z), resp = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-Z * Wn * x) * (Math.cos(Wd * x) + (Z / Math.sqrt(1 - Z * Z)) * Math.sin(Wd * x)));
  const sway = steps.reduce((acc, [t0, d]) => acc + d * resp(s - t0), 0);
  const tilt = tiltOf(gv, pv) * (1 - settle) + clamp(sway, -5, 5) * settle;
  const cx = 960, cy = 400, arm = 330, rad = (tilt * Math.PI) / 180, lx = cx - arm * Math.cos(rad), ly = cy + arm * Math.sin(rad), rx = cx + arm * Math.cos(rad), ry = cy - arm * Math.sin(rad);
  const SX0 = 560, SX1 = 1360, SY = 800, cheat = gain > pen, o1 = io(s, 0.4, 1.2), oS = io(s, W21.consc - 0.2, W21.consc + 0.5);
  const oV = io(s, W21.fine + 0.4, W21.fine + 0.9) * (1 - io(s, W21.some - 0.3, W21.some + 0.1));
  return <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ transform: `scale(${1 + 0.03 * lin(s, 0, C21_FRAMES / FPS)})`, transformOrigin: '960px 150px' }}>{/* slow push-in centered on the title line: the title stays put, and the label sits outside the push layer so it stays put too */}
    <Svg>
      <g opacity={o1}>
        <line x1={cx} y1={cy} x2={cx} y2={cy + 230} stroke={C.line} strokeWidth={8} /><path d={`M${cx - 90},${cy + 240}L${cx + 90},${cy + 240}`} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={C.ink} strokeWidth={8} strokeLinecap="round" /><circle cx={cx} cy={cy} r={12} fill={C.ink} />
        {[[lx, ly], [rx, ry]].map(([x, y], k) => <g key={k}><line x1={x} y1={y} x2={x} y2={y + 90} stroke={C.muted} strokeWidth={3} /><path d={`M${x - 110},${y + 90}Q${x},${y + 150} ${x + 110},${y + 90}Z`} fill="#2A303A" stroke={C.muted} strokeWidth={3} /></g>)}
        {/* left pan: an amber block, height = what this fish is worth to them */}
        <rect x={lx - 50} y={ly + 90 - 110 * gain} width={100} height={110 * gain} rx={8} fill={C.amber} opacity={oL} />
        {/* right pan: a pink block, height = chance of being caught × fine (first the "chance" half, filled up when the fine is mentioned) */}
        <rect x={rx - 50} y={ry + 90 - 110 * pen * mix(0.5, 1, oF)} width={100} height={110 * pen * mix(0.5, 1, oF)} rx={8} fill={C.coral} opacity={oR} />
      </g>
      {/* conscience slider */}
      <g opacity={oS}>
        <line x1={SX0} x2={SX1} y1={SY} y2={SY} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
        {D.moral.map((v, i) => <circle key={i} cx={mix(SX0, SX1, v)} cy={SY - 26} r={9} fill={C.muted} opacity={io(s, a(i), a(i) + 0.25)} />)}
        <circle cx={mix(SX0, SX1, m)} cy={SY} r={18} fill={C.ink} opacity={1 - io(s, W21.some - 0.3, W21.some + 0.1)} />
      </g>
    </Svg>
    <T x={cx - arm} y={cy - 150} size={36} w={700} color={C.amber} anchor="middle" o={oL}>one extra fish</T>
    <T x={cx - arm} y={cy - 106} size={28} color={C.muted} anchor="middle" o={oS}>minus conscience</T>
    <T x={cx + arm} y={cy - 150} size={36} w={700} color={C.coral} anchor="middle" o={oR}>chance of being caught</T>
    <T x={cx + arm} y={cy - 106} size={36} w={700} color={C.coral} anchor="middle" o={oF}>× fine</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W21.keep - 0.2, W21.keep + 0.5) * (1 - io(s, W21.some - 0.3, W21.some + 0.2))}>Quota used up. Keep fishing?</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W21.some, W21.some + 0.5)}>Everyone's conscience is different</T>
    <T x={960} y={cy + 320} size={40} w={700} anchor="middle" o={oV}>{cheat ? 'keep fishing' : 'stop at the quota'}</T>
    <T x={SX0} y={SY + 56} size={28} color={C.muted} anchor="start" o={oS}>no conscience</T>
    <T x={SX1} y={SY + 56} size={28} color={C.muted} anchor="end" o={oS}>never cheats</T>
    </AbsoluteFill>
    <Badge kind="model" text="Our model · how a fisher decides" />
  </AbsoluteFill>;
}

/* ---------------- C22 / C23 ---------------- */
/** Both segments run at 2 years / s (an inspection boat gets 0.5 s per year, still easy to see).
 *  C22: finishes year 17 before the narration says "All 50 lakes collapse", and the result appears with that line;
 *  C23: starts at 0.6 s, the result appears at "All 50 lakes survive", the crates and 82% appear at "earning 82%" (the lake is still running: the result is the mean of 50 runs and doesn't wait for this one to finish). */
const RATE = 2;
export const C22_FRAMES = slot('P22'), C23_FRAMES = slot('P23');
const W22 = { all: sec('P22', 'P22', 'all'), barely: sec('P22', 'P22', 'barely') };
const W23 = { all: sec('P23', 'P23', 'all'), earning: sec('P23', 'P23', 'earning'), line: sec('P23', 'P23', 'line') };
function Enforced({ run, years, title, verdict, good, t0, vAt, iAt, frames }: { run: string; years: number; title: string; verdict: string; good: boolean; t0: number; vAt: number; iAt?: number; frames: number }) {
  const f = useCurrentFrame(), s = f / FPS, T0 = t0, tEnd = 1 + years, t = Math.min(tEnd, 1 + Math.max(0, s - T0) * RATE), runOn = t < tEnd, sEnd = T0 + years / RATE;
  const { L, y, st } = useBLake(run, Math.min(t, tEnd - 0.001), s); // stops at the end of the last year, and the badge shows that year
  const s50 = DATA.seeds50[run], hold = io(s, vAt, vAt + 0.6), panelOff = io(s, Math.max(vAt, sEnd) + 0.3, Math.max(vAt, sEnd) + 1);
  const long = Math.max(0, s50.longRent), crates = good && iAt !== undefined ? 10 * long * io(s, iAt - 0.2, iAt + 1.2) : 0;
  const z = 1 + 0.03 * io(s, Math.max(vAt, sEnd) + 1, frames / FPS); // once the run is done and the result is shown, the picture stops changing: 3% slow push-in
  // once the lake collapses, boats return to the dock one by one (same as A), and no more pink rings are drawn
  const home = good ? 0 : 1;
  const out = st.out.map((v, i) => v * (1 - home * io(s, sEnd + 0.1 + i * 0.05, sEnd + 1.2 + i * 0.05)));
  const cheat = (st.cheat ?? []).map((v) => v * (1 - home * io(s, sEnd - 0.2, sEnd + 0.2)));
  return <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ transform: `scale(${z})` }}><LakeStage cam={B_CAM} st={{ ...st, out, cheat, crates }} /></AbsoluteFill>
    <Svg><Gauge stock={L.stock} o={io(s, 0.3, 1)} /></Svg>
    <Panel o={io(s, 0.3, 1) * (1 - panelOff)} rows={[{ label: 'over quota', value: `${L.catchY > 0.5 ? y.cheaters : 0} / 20`, color: C.coral }, { label: 'checked', value: `${y.inspected.length}`, color: C.ink }]} />
    <T x={150} y={262} size={30} mono w={600} color={C.ink} anchor="middle" o={io(s, 0.3, 1)}>fish</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.2, 0.8)}>{title}</T>
    <T x={960} y={862} size={44} w={800} color={good ? C.ink : C.coral} anchor="middle" o={hold}>{verdict}</T>
    {good && iAt !== undefined ? <Income v={long} o={io(s, iAt, iAt + 0.6)} /> : null}
    <Half up><SpeedTag text={runOn ? `${RATE} years / s · YEAR ${L.year}` : `YEAR ${L.year}`} paused={!runOn} /></Half>
    <Badge kind="model" text={`Our model · ${good ? '3' : '1'} in 10 checked, fine ×3`} />
  </AbsoluteFill>;
}
export const Weak = () => <Enforced run="Bweak" years={17} t0={W22.all - 0.4 - 17 / RATE} vAt={W22.all} frames={C22_FRAMES} title="Check 1 boat in 10 · fine × 3" verdict={`all 50 lakes collapse · year ${Math.round(DATA.seeds50.Bweak.collapseYear)}`} good={false} />;
export const Strong = () => <Enforced run="B" years={14} t0={0.6} vAt={W23.all} iAt={W23.earning} frames={C23_FRAMES} title="Check 3 boats in 10 · fine × 3" verdict={`${DATA.seeds50.B.alive} / 50 lakes survive`} good />;

/* ---------------- C24 ---------------- */
/** Inspection rate 30% → 100% → 30%: inspection boats are added one by one next to every boat, and the crates on the dock move down to the long-run income from sweep-B (3x fine) and back up */
/** Beats (by the words of P24): "The village pays for them" 1.7 text appears; "Check every boat, every year" 4.1 inspection boats start being added one by one, and by "drops to 59%" the income lands exactly on 59%;
 *  "Three boats in 10" 10.2 back to three; during the last sentence the picture stops changing, 3% slow push-in */
export const C24_FRAMES = slot('P24');
const W24 = { pays: sec('P24', 'P24', 'pays') - 0.2, check: sec('P24', 'P24', 'check'), n59: sec('P24', 'P24', '59'), three: sec('P24', 'P24', 'three') };
export function CostOfChecks() {
  const f = useCurrentFrame(), s = f / FPS, IN = (DATA.inspB as { inspect: number; longRent: number }[]).filter((x) => x.inspect >= 0.3);
  const k = io(s, W24.check, W24.n59 - 0.2) * (1 - io(s, W24.three, W24.three + 1.4)), share = mix(0.3, 1, k);
  const cam: Cam = { ...B_CAM, dist: B_CAM.dist * (1 - 0.03 * io(s, W24.three + 1.4, C24_FRAMES / FPS)) };
  let j = 0; while (j < IN.length - 2 && IN[j + 1].inspect < share) j++;
  const a = IN[j], b = IN[j + 1], rent = mix(a.longRent, b.longRent, clamp((share - a.inspect) / (b.inspect - a.inspect)));
  const L = lakeAt('B', 24, 'day', s);
  // inspection boats sit alongside boats 0…n−1; a newly added one sails over from the agency dock
  const inspectors = Array.from({ length: 20 }, (_, i) => ({ i, u: clamp(share * 20 - i) })).filter((x) => x.u > 0);
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={{ ...L, agency: 1, inspectors, crates: 10 * rent }} />
    <Panel o={io(s, 0.3, 1)} rows={[{ label: 'checked', value: `${Math.round(share * 10)} in 10`, color: C.ink }, { label: 'income', value: `${Math.round(rent * 100)}%`, color: C.amber }]} />
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W24.pays, W24.pays + 0.7)}>Inspectors are paid from licence fees</T>
    <Income v={rent} o={io(s, 0.3, 1)} cam={cam} />
    <Badge kind="model" text="Our model · 50 runs per setting" />
  </AbsoluteFill>;
}
