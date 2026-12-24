/** Chapter 6 Rules from inside (C): villagers set their own total, keep an eye on each other, and fines rise with each offence.
 *  C25 meeting hut and blackboard; C26 second half of year 2 for seed 43: boats that used up their quota return to the dock, those still netting are lit by a neighbor's lamp, fined, and sent back to the dock;
 *  C27 three steps; C28 C runs 50 years, then the fines are taken away (all 50 runs collapse), then a village that watches 25x as hard with no fines.
 *  Who poaches, who is caught in which week, who uses up the quota in which week: the IDs the model records each year (YearStat.cheatIds / caughtIds / fillWeeks). */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { SpeedTag } from '../../components/Frame.tsx';
import { Half, Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import { CRATE_AT, MEETING, boatPose, projector, type Cam, type LakeState } from '../lake.ts';
import { Gauge } from './ChapterA.tsx';
import { sec, slot } from '../timeline.ts';

const FPS = 30;
export const C_CAM: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: 36, dist: 35, fov: 24 };
const LAMP = '#FFE9B8';
type Catch = { i: number; week: number; strike: number };
type Yr = { y: number; stock: number; catch: number; rentPerFisher: number; cheaters: number; caught: number; cheatIds: number[]; caughtIds: Catch[]; fillWeeks: number[]; quota: number };
const CY = DATA.hero.C.years as Yr[];

/** Readout panel on the right edge (x 1640–1896, from y 600: outside the middle 70% of the width, above the subtitle area) */
function Panel({ rows, o, y0 = 600 }: { rows: { label: string; value: string; color: string }[]; o: number; y0?: number }) {
  return <>
    <Svg><rect x={1640} y={y0} width={256} height={70 + rows.length * 110} rx={16} fill="rgba(18,22,29,.9)" opacity={o} /></Svg>
    {rows.map((r, i) => <div key={i}>
      <T x={1664} y={y0 + 48 + i * 110} size={28} color={C.muted} anchor="start" o={o}>{r.label}</T>
      <T x={1664} y={y0 + 104 + i * 110} size={46} mono w={600} color={r.color} anchor="start" o={o}>{r.value}</T></div>)}
  </>;
}

/* ---------------- C25 ---------------- */
/** Evening, the meeting hut by the dock lights up; the camera pushes in on the hut, with a blackboard beside it showing this year's total (seed 43's year-1 quota, same formula as the agency) */
/** Beats (by the words of P25): "The fishers meet" 1.7 the hut lights up; "set the yearly total" 2.3 blackboard and number; "same formula as the agency" 4.5 small text;
 *  "They're on the water every day" 6.1 boats head out one by one, and the camera keeps slowly pushing in 3% (so the picture never sits still) */
export const C25_FRAMES = slot('P25');
const W25 = { meet: sec('P25', 'P25', 'meet'), set: sec('P25', 'P25', 'set'), total: sec('P25', 'P25', 'total'), same: sec('P25', 'P25', 'same'), water: sec('P25', 'P25', "they're") };
export function MeetingHut() {
  const f = useCurrentFrame(), s = f / FPS, L = lakeAt('C', 1, 'dusk', s), push = io(s, 0.8, 4.5), creep = 1 - 0.03 * io(s, 4.5, C25_FRAMES / FPS);
  const cam: Cam = { ...C_CAM, x: mix(0, MEETING.x + 1.6, push), z: mix(-1.0, MEETING.z + 0.6, push), dist: mix(35, 15, push) * creep, pitch: mix(36, 32, push) };
  const p = projector(cam), hut = p(MEETING.x + 0.9, 1.1, MEETING.z), q = CY[0].quota;
  const board = io(s, W25.set - 0.1, W25.set + 0.6), BX = Math.max(1000, hut.x + 140), BY = clamp(hut.y - 120, 300, 600);
  const out = L.out.map((_, i) => io(s, W25.water + 0.2 + i * 0.06, W25.water + 1.2 + i * 0.06));
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={{ ...L, out, crates: 0, meeting: io(s, W25.meet - 0.2, W25.meet + 0.6) }} />
    <Svg><g opacity={board}>
      <rect x={BX} y={BY} width={460} height={226} rx={10} fill="#1F2A24" stroke="#6B5A48" strokeWidth={10} />
      <line x1={hut.x + 4} y1={hut.y - 6} x2={BX} y2={BY + 105} stroke={C.muted} strokeWidth={2} strokeDasharray="4 8" />
    </g></Svg>
    <T x={BX + 30} y={BY + 62} size={30} color="#D9DED6" anchor="start" o={board}>this year, all of us:</T>
    <T x={BX + 30} y={BY + 140} size={56} mono w={600} color="#F2F3EE" anchor="start" o={io(s, W25.total - 0.1, W25.total + 0.6)}>{q.toLocaleString('en-US')} fish</T>
    <T x={BX + 30} y={BY + 200} size={28} color="#B9C0B6" anchor="start" o={io(s, W25.same - 0.1, W25.same + 0.7)}>same formula as the agency</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.6, 1.4)}>C · the fishers set the total themselves</T>
    <Badge kind="model" text="Our model · C: rules from inside" />
  </AbsoluteFill>;
}

/* ---------------- C26 ---------------- */
/** Seed 43, year 2, weeks 28–52, 2 weeks / s. Honest boats that used up their quota return to the dock; poaching boats (pink ring) stay on the lake;
 *  in the week one is caught, the lamps on the three nearest boats light up and a cyan line of sight connects them; it pays a fine and returns to the dock. */
/** 3 weeks / s, starting at 0.6 s; the honest boats return to the dock at "On a small lake like this one" (weeks 33–37),
 *  the ten catches fall within "still fishing after its quota is easy to spot, so it doesn't take much" (weeks 39–51); the run ends before "half a day a year", then a 3% slow push-in */
const W0 = 28, W1 = 52, WPS = 3, S0 = 0.6;
export const C26_FRAMES = slot('P26');
const W26 = { each: sec('P26', 'P26', 'each') };
export function Watching() {
  const f = useCurrentFrame(), s = f / FPS, wk = Math.min(W1, W0 + Math.max(0, s - S0) * WPS), runOn = wk < W1, y = CY[1];
  const L = lakeAt('C', 2 + Math.min(wk, 51.98) / 52, 'day', s); // stops at the end of year 2 without crossing into year 3 (the fish dots reshuffle at the year change)
  const caughtAt = (i: number) => y.caughtIds.find((c) => c.i === i)?.week ?? 99;
  const cheats = (i: number) => y.cheatIds.includes(i);
  // boats: once the quota is used up (honest) or after being caught, they sail back to the dock over 0.75 weeks
  const home = (i: number) => (cheats(i) ? caughtAt(i) + 0.4 : y.fillWeeks[i] >= 0 ? y.fillWeeks[i] : 99);
  const out = L.out.map((_, i) => 1 - clamp((wk - home(i)) / 1.5));
  const cheat = L.out.map((_, i) => (cheats(i) ? clamp((wk - y.fillWeeks[i]) / 0.8) * (1 - clamp((wk - caughtAt(i)) / 0.6)) : 0));
  const st0: LakeState = { ...L, out, cheat, crates: 0, meeting: 0.3 };
  // around the week of a catch: the three nearest boats (still on the lake) light up and draw lines of sight
  const events = y.caughtIds.map((c) => ({ ...c, v: Math.min(io(wk, c.week - 0.9, c.week), 1 - io(wk, c.week + 1.5, c.week + 2.4)) })).filter((e) => e.v > 0); // at 3 weeks / s: on for 0.3 s, hold 0.5 s, off 0.3 s, no flicker
  // the three boats that see it: chosen from boats still on the lake in the week of the catch and fixed after that (otherwise the line of sight would jump to another boat when one returns to the dock)
  const outAt = (j: number, w: number) => 1 - clamp((w - home(j)) / 1.5);
  const near = (i: number, w: number) => { const a = boatPose(i, st0); return L.out.map((_, j) => j).filter((j) => j !== i && outAt(j, w) > 0.5).sort((m, n) => { const pm = boatPose(m, st0), pn = boatPose(n, st0); return Math.hypot(pm.x - a.x, pm.z - a.z) - Math.hypot(pn.x - a.x, pn.z - a.z); }).slice(0, 3); };
  const lamps = Array(20).fill(0); const lines: { a: number; b: number; v: number }[] = [];
  for (const e of events) for (const j of near(e.i, e.week)) { lamps[j] = Math.max(lamps[j], e.v); lines.push({ a: j, b: e.i, v: e.v }); }
  const p = projector(C_CAM), pt = (i: number) => { const b = boatPose(i, st0); return p(b.x, 0.42, b.z); };
  const caughtSoFar = y.caughtIds.filter((c) => c.week <= wk).length, overNow = y.cheatIds.filter((i) => wk >= y.fillWeeks[i] && wk < caughtAt(i)).length;
  const z = 1 + 0.03 * io(s, S0 + (W1 - W0) / WPS, C26_FRAMES / FPS);
  return <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
    <LakeStage cam={C_CAM} st={{ ...st0, lamps }} />
    <Svg>{lines.map((l, k) => { const a = pt(l.a), b = pt(l.b); return <line key={k} x1={a.x} y1={a.y} x2={mix(a.x, b.x, io(l.v, 0, 0.6))} y2={mix(a.y, b.y, io(l.v, 0, 0.6))} stroke={C.teal} strokeWidth={3} opacity={l.v} />; })}</Svg>
    </AbsoluteFill>
    <Panel o={io(s, 0.3, 1)} rows={[{ label: 'over quota', value: `${overNow}`, color: C.coral }, { label: 'caught', value: `${caughtSoFar}`, color: C.ink }]} />
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.3, 1) * (1 - io(s, W26.each - 0.2, W26.each + 0.3))}>Quota filled: honest boats go home</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, W26.each - 0.2, W26.each + 0.4)}>Each fisher watches about half a day a year</T>
    <Half up><SpeedTag text={runOn ? `${WPS} weeks / s · YEAR 2 · WEEK ${Math.floor(wk)}` : 'YEAR 2 · WEEK 52'} paused={!runOn} /></Half>
    <Badge kind="model" text="Our model · C · run 43" />
  </AbsoluteFill>;
}

/* ---------------- C27 ---------------- */
/** Three steps: 1×, 3×, SIT OUT / A YEAR (line break at ' / '; on one line it ran into the box edge); a boat caught for the first time steps onto the first step */
const STEP_X = 520, STEP_W = 300, STEP_H = 110, BASE_Y = 780;
export function Steps({ o = 1, struck = 0, lit = [1, 0, 0], boat = 0, scale = 1, x0 = 0, y0 = 0, labels }: { o?: number; struck?: number; lit?: number[]; boat?: number; scale?: number; x0?: number; y0?: number; labels?: string[] }) {
  const lab = labels ?? ['1×', '3×', 'SIT OUT / A YEAR'], sub = ['first time', 'second time', 'third time'];
  const bx = STEP_X - 140 + boat * (STEP_W * 0.5 + 140), by = BASE_Y - STEP_H * boat - 4;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translate(${x0}px, ${y0}px) scale(${scale})`, transformOrigin: '0 0' }}>
    <Svg>
      {[0, 1, 2].map((k) => <rect key={k} x={STEP_X + k * STEP_W} y={BASE_Y - STEP_H * (k + 1)} width={STEP_W - 8} height={STEP_H * (k + 1)} rx={8} fill={lit[k] ? '#3A2630' : '#222833'} stroke={lit[k] ? C.coral : C.line} strokeWidth={4} />)}
      <path d={`M${bx - 70},${by - 26}L${bx + 60},${by - 26}L${bx + 80},${by - 46}L${bx - 80},${by - 46}Z`} fill="#8E9BAE" opacity={boat > 0 ? 1 : 0} />
      <line x1={STEP_X - 20} y1={BASE_Y - 200} x2={STEP_X + 3 * STEP_W} y2={BASE_Y - 160} stroke={C.coral} strokeWidth={10} strokeLinecap="round" opacity={struck} strokeDasharray={`${struck * 1000} 2000`} />
    </Svg>
    {[0, 1, 2].map((k) => <div key={k}>
      {lab[k].split(' / ').map((ln, i, all) => <T key={i} x={STEP_X + k * STEP_W + (STEP_W - 8) / 2} y={BASE_Y - STEP_H * (k + 1) + (all.length > 1 ? 58 + i * 42 : 72)} size={all.length > 1 ? 34 : 56} mono w={700} color={C.coral} anchor="middle">{ln}</T>)}
      <T x={STEP_X + k * STEP_W + (STEP_W - 8) / 2} y={BASE_Y + 46} size={30} color={C.muted} anchor="middle">{sub[k]}</T></div>)}
  </div>;
}
/** Beats (by the words of P27): "The first time" 1.7 first step lights up and the boat steps on; "you pay for what you took" 3.0 small text; "The second time" 4.3 second step lights up; "The third time" 6.6 third step lights up; 3% slow push-in at the end */
export const C27_FRAMES = slot('P27');
const W27 = { first: sec('P27', 'P27', 'first'), pay: sec('P27', 'P27', 'pay'), second: sec('P27', 'P27', 'second'), third: sec('P27', 'P27', 'third') };
export function StepsShot() {
  const f = useCurrentFrame(), s = f / FPS, z = 1 + 0.03 * io(s, W27.second, C27_FRAMES / FPS);
  return <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
    <Steps o={io(s, 0.2, 0.8)} lit={[io(s, W27.first + 0.2, W27.first + 0.7), io(s, W27.second + 0.2, W27.second + 0.7), io(s, W27.third + 0.2, W27.third + 0.7)]} boat={io(s, W27.first + 0.4, W27.first + 1.4)} />
    <T x={960} y={190} size={44} w={800} anchor="middle" o={io(s, 0.2, 0.8)}>Caught again? The fine grows</T>
    <T x={960} y={268} size={30} color={C.muted} anchor="middle" o={io(s, W27.pay - 0.1, W27.pay + 0.5)}>a fine of 1× means you pay for what you took</T>
    </AbsoluteFill>
    <Badge kind="model" text="Our model · C's fines" />
  </AbsoluteFill>;
}

/* ---------------- C28 ---------------- */
/** 0–13.4 s: seed 43 under C runs 50 years (5 years / s), then holds on the result; catches add up; only the first step ever lights up.
 *  From 13.4 s, "take the fines away": the steps are crossed out, the lake shrinks away, and two small charts: no fines (all 50 stock lines drop to the bottom) / no fines but 25x the watching (survives, income 78%). */
/** Beats (by the words of P28):
 *  "All 50 lakes survive, at 96%" 0–3.9: the result and crates (96%) appear right as it starts (it is the mean of 50 runs); seed 43 runs 50 years at 5 years / s from 1.5 s, finishing before "take the fines away";
 *  "But take the fines away" 12.1: the lake leaves, the steps appear and are crossed out; "keep the same light watching, and every lake collapses" 13.5–16.2: the first small chart is drawn and shows 0 / 50;
 *  "A village with no fines can survive" 16.6: second small chart; "and it earns less" 21.5: income appears; during the last sentence the picture stops changing, 3% slow push-in on both small charts. */
const RATE = 5, T0 = 1.5, YRS = 50, SEND = T0 + YRS / RATE; // 11.5 s
export const C28_FRAMES = slot('P28');
const W28 = { n96: sec('P28', 'P28', '96'), take: sec('P28', 'P28', 'take'), keep: sec('P28', 'P28', 'keep'), coll: sec('P28', 'P28', 'collapses', 1, 'end'), vil: sec('P28', 'P28', 'a', 2), earns: sec('P28', 'P28', 'earns'), fines: sec('P28', 'P28', 'fines', 3) };
const PX0 = 0, PX1 = 560, PH = 330; // small-chart internal coordinates
function Mini({ x, y, run, prog, title, verdict, good, rent, o, ro = 1 }: { x: number; y: number; run: string; prog: number; title: string; verdict: string; good: boolean; rent?: number; o: number; ro?: number }) {
  const R = DATA.traj.stock[run] as number[][], n = Math.floor(prog * 50), yrs = 50;
  const px = (t: number) => x + PX0 + (t / yrs) * (PX1 - PX0), py = (v: number) => y + PH - v * PH;
  return <>
    <Svg><g opacity={o}>
      <line x1={px(0)} x2={px(yrs)} y1={py(0)} y2={py(0)} stroke={C.muted} strokeWidth={3} />
      <line x1={px(0)} x2={px(0)} y1={py(0)} y2={py(1)} stroke={C.muted} strokeWidth={3} />
      <line x1={px(0)} x2={px(yrs)} y1={py(0.1)} y2={py(0.1)} stroke={C.dim} strokeWidth={2} strokeDasharray="8 10" />
      {R.slice(0, Math.max(1, Math.ceil(prog * 50))).map((r, k) => { const part = k < n ? 1 : prog * 50 - n; const m = Math.max(2, Math.ceil(part * r.length));
        return <path key={k} d={'M' + r.slice(0, m).map((v, t) => `${px(t).toFixed(1)},${py(v).toFixed(1)}`).join('L')} fill="none" stroke={C.teal} strokeWidth={2.5} opacity={0.35} />; })}
    </g></Svg>
    <T x={x} y={y - 70} size={38} w={700} anchor="start" o={o}>{title}</T>
    <T x={px(0) - 14} y={py(1) + 10} size={28} mono color={C.muted} anchor="end" o={o}>full</T>
    <T x={px(0) - 14} y={py(0.1) + 10} size={28} mono color={C.muted} anchor="end" o={o}>10%</T>
    <T x={px(yrs)} y={py(0) + 44} size={28} mono color={C.muted} anchor="end" o={o}>50 years</T>
    <T x={x} y={py(0) + 110} size={44} w={800} color={good ? C.ink : C.coral} anchor="start" o={o * io(prog, 0.95, 1)}>{verdict}</T>
    {rent !== undefined ? <><T x={x} y={py(0) + 170} size={44} mono w={700} color={C.amber} anchor="start" o={o * io(prog, 0.95, 1) * ro}>{Math.round(rent * 100)}%</T>
      <T x={x + 110} y={py(0) + 170} size={30} color={C.amber} anchor="start" o={o * io(prog, 0.95, 1) * ro}>of best income</T></> : null}
  </>;
}
export function FinesAway() {
  const f = useCurrentFrame(), s = f / FPS, t = Math.min(1 + YRS - 0.001, 1 + Math.max(0, s - T0) * RATE), runOn = s < SEND;
  const L = lakeAt('C', t, 'day', s), yr = L.year, s50 = DATA.seeds50;
  const caught = CY.filter((y) => y.y < yr || (y.y === yr && t - yr >= 0.8)).reduce((a, y) => a + y.caught, 0);
  const crates = 10 * s50.C.longRent * io(s, W28.n96 - 0.2, W28.n96 + 1.0);
  const TK = W28.take, away = io(s, TK, TK + 1.0), txt = 1 - io(s, TK - 0.25, TK + 0.05), // txt: the small text fades before the lake shrinks (font-size check: while shrinking, 28 px text would fall below 56 px at 4K)
    struck = io(s, TK + 0.6, TK + 1.3), stepsOff = io(s, W28.keep + 0.1, W28.keep + 0.6);
  const m1 = W28.keep + 0.1, m2 = W28.vil, z = 1 + 0.03 * io(s, m2 + 2.0, C28_FRAMES / FPS); // steady 3% slow push-in after the second small chart is drawn
  const pt = projector(C_CAM)(CRATE_AT.x - 0.8, 5 * 0.35 + 0.9, CRATE_AT.z);
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - away, transform: `scale(${mix(1, 0.85, away)})` }}>
      <LakeStage cam={C_CAM} st={{ ...L, crates, meeting: 0.3 }} />
      <Svg><Gauge stock={L.stock} o={io(s, 0.3, 1)} /></Svg>
      <T x={150} y={262} size={30} mono w={600} color={C.ink} anchor="middle" o={io(s, 0.3, 1) * txt}>fish</T>
      <Panel o={io(s, 0.3, 1) * txt} y0={380} rows={[{ label: 'times caught', value: `${caught}`, color: C.ink }, { label: 'third strikes', value: '0', color: C.ink }]} />
      <T x={pt.x - 70} y={pt.y + 90} size={38} mono w={600} color={C.amber} anchor="end" o={io(s, W28.n96 - 0.2, W28.n96 + 0.5)}>{Math.round(s50.C.longRent * 100)}%</T>
      <T x={pt.x - 70} y={pt.y + 126} size={28} color={C.amber} anchor="end" o={io(s, W28.n96 - 0.2, W28.n96 + 0.5) * txt}>of best income</T>
      <T x={960} y={862} size={44} w={800} anchor="middle" o={io(s, 0.2, 0.9)}>{s50.C.alive} / 50 lakes survive</T>
      <Half up><SpeedTag text={runOn ? `${RATE} years / s · YEAR ${yr}` : `YEAR ${yr}`} paused={!runOn} /></Half>
    </div>
    {/* steps: small, top right; crossed out = fines taken away */}
    <Steps o={io(s, TK + 0.2, TK + 0.7) * (1 - stepsOff)} struck={struck} lit={[1, 0, 0]} />
    <T x={960} y={190} size={44} w={800} anchor="middle" o={io(s, TK + 0.1, TK + 0.7) * (1 - stepsOff)}>Take the fines away</T>
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})` }}>
    <Mini x={250} y={380} run="CnoFine" prog={lin(s, m1 + 0.3, W28.coll - 0.2)} title="same light watching, no fines" verdict={`${s50.CnoFine.alive} / 50 survive`} good={false} o={io(s, m1, m1 + 0.6)} />
    <Mini x={1080} y={380} run="CwatchMoreNoFine" prog={lin(s, m2 + 0.3, m2 + 2.0)} title="watch 25× as hard, no fines" verdict={`${s50.CwatchMoreNoFine.alive} / 50 survive`} good rent={s50.CwatchMoreNoFine.longRent} o={io(s, m2, m2 + 0.6)} ro={io(s, W28.earns - 0.2, W28.earns + 0.5)} />
    </div>
    <Badge kind="model" text="Our model · C · 50 runs" />
  </AbsoluteFill>;
}
