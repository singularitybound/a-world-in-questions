/**
 * EP001 chapter 5 "why" diagram shots (C23, C24). Pure diagrams, not simulation: no speed tag, and cyan means only "scent".
 *   Ep001C23 -- P30–P32: chapter title Why does this work? → positive feedback loop (words appear with the narration, spins faster and brighter at "snowballs") → forgetting (an unused trail fades unevenly)
 *   Ep001C24 -- P33–P35: thought experiment with two ants. Short route 1500, long route 2.5×, same speed, same start; on the right, two counters for "scent at the fork".
 *     When the short-route ant returns to the fork (18.8 s) the long-route ant hasn't reached the food yet; the next ant probes at the fork (one probe point on each side) and takes the short route;
 *     the long-route ant only returns at 33 s. After that a train of ants all take the short route ("Positive feedback does the rest").
 * Cuts follow the narration (P30 0 s, P31 6.70 s, P32 16.76 s; P33 0 s, P34 19.78 s, P35 30.96 s, seconds within the shot).
 * Long route is 2.5× rather than 2×: at 2× the long-route ant gets back to the fork during "for a while, the short route has been marked twice", and the picture contradicts the narration.
 */
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { ChapterTitle } from '../../components/Overlays.tsx';
import { LoopDiagram, AntGlyph } from '../../components/LoopDiagram.tsx';
import { Grain, Vignette } from '../../components/Frame.tsx';
import { hash } from '../../draw/common.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { shotFrames } from './timing.ts';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const ease = (u: number) => u * u * (3 - 2 * u);

function Heading({ text, opacity, color = C.ink }: { text: string; opacity: number; color?: string }) {
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', opacity, transform: `translateY(${(1 - opacity) * 24}px)`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 120, letterSpacing: -1, color }}>
      {text}
    </div>
  );
}

// ---------------------------------------------------------------------------
// C23 (P30–P32, 23.1 s). Within P31: labels ants +2.0 ("More ants" 9.00 s), scent +3.49 ("more scent" 10.13 s);
// from "A small, random head start snowballs into a highway" (12.32 s), +5.62→+8.62 spins faster and brighter. Within P32: "Scent fades" fades out from +1.74,
// "nobody walks here" +3.27 (the "trail" in "A trail that nobody uses", 20.03 s)
// ---------------------------------------------------------------------------
const P31 = 6.7, P32 = 16.76;
export const C23_FRAMES = shotFrames('C23');
// The trail in the forgetting diagram: a gentle curve from nest to food
const FADE_PTS = Array.from({ length: 61 }, (_, i) => {
  const u = i / 60;
  return { x: 900 + 2040 * u, y: 1200 + Math.sin(u * Math.PI * 2.2 + 0.4) * 110 * Math.sin(u * Math.PI) };
});
export function Ep001C23() {
  const f = useCurrentFrame();
  const v = f / FPS;
  // Loop diagram
  const loopIn = ramp(v, P31 + 0.3, P31 + 1.0) * (1 - ramp(v, P32 - 0.3, P32 + 0.3));
  const energy = 0.12 + 0.88 * ease(ramp(v, P31 + 5.62, P31 + 8.62)); // "A small, random head start snowballs into a highway"
  let spin = 0;
  for (let k = 0; k < f; k++) {
    const vk = k / FPS;
    spin += (0.5 + 3.2 * (0.12 + 0.88 * ease(ramp(vk, P31 + 5.62, P31 + 8.62)))) / FPS;
  }
  // Forgetting diagram: at the start of P32 the whole trail is lit; from "Scent fades" (+1.74 s) each segment fades at its own pace, all gone by the end of "disappears"
  const fadeIn = ramp(v, P32 + 0.2, P32 + 0.8);
  const T0 = P32 + 1.74;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <ChapterTitle kicker="Why it works" title="Why does this work?" start={0} end={Math.round((P31 - 0.4) * FPS)} />
      <Heading text="1 · positive feedback" opacity={ramp(v, P31 + 0.1, P31 + 0.6) * (1 - ramp(v, P32 - 0.3, P32))} />
      <Heading text="2 · forgetting" opacity={ramp(v, P32 + 0.1, P32 + 0.6)} />
      {loopIn > 0 && (
        <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: loopIn }}>
          <LoopDiagram cx={1920} cy={1160} r={470} spin={spin} energy={energy} labels={[ramp(v, P31 + 2.0, P31 + 2.5), ramp(v, P31 + 3.49, P31 + 3.99)]} />
        </svg>
      )}
      {fadeIn > 0 && (
        <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: fadeIn }}>
          <defs>
            <filter id="c23glow" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
          </defs>
          {FADE_PTS.slice(1).map((p, i) => {
            const q = FADE_PTS[i];
            const a = 1 - ramp(v, T0 + hash(i * 13 + 5) * 1.6, T0 + 1.4 + hash(i * 13 + 5) * 1.6 + 0.4);
            if (a <= 0) return null;
            return (
              <g key={i} opacity={a}>
                <line x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke={C.trail} strokeWidth={90} strokeLinecap="round" opacity={0.35} filter="url(#c23glow)" />
                <line x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke={C.trail} strokeWidth={26} strokeLinecap="round" />
              </g>
            );
          })}
          {/* Wisps drifting upward as it fades */}
          {Array.from({ length: 26 }, (_, k) => {
            const i = Math.floor(hash(k * 7 + 1) * 60);
            const t0 = T0 + hash(i * 13 + 5) * 1.6 + hash(k * 3 + 2) * 1.2;
            const u = ramp(v, t0, t0 + 1.6);
            if (u <= 0 || u >= 1) return null;
            const p = FADE_PTS[i];
            return <circle key={`w${k}`} cx={p.x + (hash(k * 5 + 3) - 0.5) * 60} cy={p.y - 40 - u * 220} r={10 + 10 * u} fill={C.trail} opacity={0.5 * (1 - u)} />;
          })}
          <circle cx={820} cy={FADE_PTS[0].y} r={70} fill={C.nest} stroke={C.muted} strokeWidth={6} />
          <circle cx={3020} cy={FADE_PTS[60].y} r={70} fill="none" stroke={C.food} strokeWidth={8} />
          <text x={820} y={FADE_PTS[0].y + 190} textAnchor="middle" fontFamily={FONT.mono} fontWeight={600} fontSize={76} fill={C.muted}>nest</text>
          <text x={3020} y={FADE_PTS[60].y + 190} textAnchor="middle" fontFamily={FONT.mono} fontWeight={600} fontSize={76} fill={C.muted}>food</text>
          <text x={1920} y={1640} textAnchor="middle" fontFamily={FONT.mono} fontWeight={600} fontSize={76} fill={C.muted} opacity={ramp(v, P32 + 3.27, P32 + 3.77)}>nobody walks here</text>
        </svg>
      )}
      <Vignette strength={0.4} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C24 (P33–P35, 36.1 s). Ants move on a "diagram clock" τ (all ants share one speed at any moment; τ only paces the diagram, it is not a simulation, so no speed tag):
//   video 4.35 s ("leaving at the same moment") = τ 5.6, both ants leave together;
//   the short-route ant returns to the fork at 13.02 s ("first, marking the short root") (τ 18.8), count becomes 2; from 2 s before to 2 s after, the τ rate eases via smoothstep from TAU_A to TAU_B,
//   so the long-route ant stays out throughout P34 (So for a while … the long route only once, 19.78–24.16 s) and only returns at 28.54 s (after the white ant has made its choice);
//   the next (white) ant reaches the fork at 25.22 s ("arrive sees a slightly stronger smell") (NEXT_START is derived from this), probes (one probe point on each side),
//   and leaves the fork on the short route at 28.06 s ("end:sees a slightly stronger smell on the short side");
//   from "Positive feedback does the rest" (28.51 s) a train of ants all take the short route.
//   Fork spotlight: from "the short route has been marked twice" (20.93 s), closing before "Positive feedback";
//   end caption: "The comparison happens in the scent itself" (32.73 s)
// ---------------------------------------------------------------------------
const P35 = 30.96;
export const C24_FRAMES = shotFrames('C24');
const TAU_A = 1.5388, TAU_B = 0.87; // TAU_B: the long-route ant gets back to the fork only at 28.54 s, after the white ant leaves at 28.06 s, so the count never shows 2 : 2
/** Diagram clock: video seconds → τ (τ unused before 4.35 s; between 12 and 14 s the rate eases from TAU_A to TAU_B via smoothstep) */
export function c24Tau(v: number) {
  const S = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u ** 3 - u ** 4 / 2; };
  return 5.6 + TAU_A * (v - 4.35) + (TAU_B - TAU_A) * (v <= 14 ? 2 * S((v - 12) / 2) : v - 13);
}

type Pt = { x: number; y: number };
class Path {
  pts: Pt[];
  cum: number[];
  length: number;
  constructor(pts: Pt[]) {
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    this.length = this.cum[this.cum.length - 1];
  }
  at(s: number): Pt & { a: number } {
    s = Math.max(0, Math.min(this.length, s));
    let i = 1;
    while (i < this.cum.length - 1 && this.cum[i] < s) i++;
    const p = this.pts[i - 1], q = this.pts[i];
    const u = (s - this.cum[i - 1]) / Math.max(1e-6, this.cum[i] - this.cum[i - 1]);
    return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, a: Math.atan2(q.y - p.y, q.x - p.x) };
  }
  /** SVG path for the arc-length segment [s0, s1] */
  d(s0: number, s1: number): string {
    if (s1 <= s0) return '';
    const out: Pt[] = [this.at(s0)];
    for (let i = 0; i < this.pts.length; i++) if (this.cum[i] > s0 && this.cum[i] < s1) out.push(this.pts[i]);
    out.push(this.at(s1));
    return out.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }
}
/** Polyline with rounded corners (corners sampled as arcs) */
function rounded(corners: Pt[], r: number): Pt[] {
  const out: Pt[] = [corners[0]];
  for (let i = 1; i < corners.length - 1; i++) {
    const p = corners[i - 1], c = corners[i], n = corners[i + 1];
    const d1 = Math.hypot(c.x - p.x, c.y - p.y), d2 = Math.hypot(n.x - c.x, n.y - c.y);
    const a = { x: c.x + ((p.x - c.x) / d1) * r, y: c.y + ((p.y - c.y) / d1) * r };
    const b = { x: c.x + ((n.x - c.x) / d2) * r, y: c.y + ((n.y - c.y) / d2) * r };
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      out.push({ x: (1 - u) ** 2 * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, y: (1 - u) ** 2 * a.y + 2 * (1 - u) * u * c.y + u * u * b.y });
    }
  }
  out.push(corners[corners.length - 1]);
  return out;
}

const N: Pt = { x: 470, y: 1500 }, F: Pt = { x: 810, y: 1500 }, J: Pt = { x: 2310, y: 1500 }, D: Pt = { x: 2610, y: 1500 };
const STEM_N = new Path([N, F]);
const STEM_D = new Path([J, D]);
const SHORT = new Path([F, J]);
const LONG = new Path(rounded([F, { x: F.x, y: 380 }, { x: J.x, y: 380 }, J], 170)); // about 2.5 × SHORT
const ROUTES = [SHORT, LONG];
const SPEED = 310; // pixels / τ second: the short-route ant returns to the fork at τ 18.8
const TURN = 0.5; // brief stop at the food

interface Ant { start: number; route: 0 | 1; legs: number /* 1 = to the food only, 2 = there and back to the fork, 3 = back to the nest */ }
// 0: short route; 1: long route; 2: the next ant (stops PROBE_STOP τ seconds at the fork to probe); then a train of ants all on the short route (start values are in τ)
const PROBE_STOP = 2.471; // reaches the fork at 25.22 s → leaves at 28.06 s
const NEXT_START = 28.445; // = τ(25.22) − travel time of the stretch before the fork
const TRAIN0 = 32.404; // = τ(28.51): "Positive feedback does the rest"
const ANTS: Ant[] = [
  { start: 5.6, route: 0, legs: 3 },
  { start: 5.6, route: 1, legs: 3 },
  { start: NEXT_START, route: 0, legs: 1 },
  ...Array.from({ length: 16 }, (_, k): Ant => ({ start: TRAIN0 + k * 0.5, route: 0, legs: 1 })),
];

/** For verification (scripts solve back for the event times) */
export const C24_DEBUG = () => ({ ANTS, antState, STEM_N_LEN: STEM_N.length, SPEED });

/** Position of an ant at time t, plus every segment it has marked so far ([route, s0, s1, time]) */
function antState(ant: Ant, idx: number, t: number) {
  const R = ROUTES[ant.route];
  const segs: { path: Path; s0: number; s1: number; tEnd: number }[] = [];
  const marksAtFork: number[] = []; // times it passed the fork (leaving or returning)
  let clock = ant.start;
  const stop = idx === 2 ? PROBE_STOP : 0;
  const plan: { path: Path; rev: boolean; mark: boolean; waitAfter?: number; forkAtStart?: boolean; forkAtEnd?: boolean }[] = [
    { path: STEM_N, rev: false, mark: false, waitAfter: stop },
    { path: R, rev: false, mark: true, forkAtStart: true },
    { path: STEM_D, rev: false, mark: false, waitAfter: TURN },
  ];
  if (ant.legs >= 2) plan.push({ path: STEM_D, rev: true, mark: false }, { path: R, rev: true, mark: true, forkAtEnd: true });
  if (ant.legs >= 3) plan.push({ path: STEM_N, rev: true, mark: false });
  if (t < clock) return { pos: null as null | (Pt & { a: number }), segs, marksAtFork, probing: false, done: false };
  for (const leg of plan) {
    const dur = leg.path.length / SPEED;
    const dt = t - clock;
    if (leg.forkAtStart) marksAtFork.push(clock);
    if (dt < dur) {
      const s = dt * SPEED;
      const p = leg.path.at(leg.rev ? leg.path.length - s : s);
      if (leg.mark) segs.push(leg.rev ? { path: leg.path, s0: leg.path.length - s, s1: leg.path.length, tEnd: t } : { path: leg.path, s0: 0, s1: s, tEnd: t });
      return { pos: { ...p, a: p.a + (leg.rev ? Math.PI : 0) }, segs, marksAtFork, probing: false, done: false };
    }
    if (leg.mark) segs.push({ path: leg.path, s0: 0, s1: leg.path.length, tEnd: clock + dur });
    if (leg.forkAtEnd) marksAtFork.push(clock + dur);
    clock += dur;
    const w = leg.waitAfter ?? 0;
    if (t < clock + w) {
      const end = leg.path.at(leg.rev ? 0 : leg.path.length);
      return { pos: { ...end, a: end.a + (leg.rev ? Math.PI : 0) }, segs, marksAtFork, probing: idx === 2 && leg.path === STEM_N, done: false };
    }
    clock += w;
  }
  return { pos: null, segs, marksAtFork, probing: false, done: true };
}

function Count({ label, n, y, lead, pulse }: { label: string; n: number; y: number; lead: boolean; pulse: number }) {
  return (
    <div style={{ position: 'absolute', left: 2900, top: y, width: 760, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', fontFamily: FONT.mono, fontWeight: 600 }}>
      <span style={{ fontSize: 80, color: C.muted }}>{label}</span>
      <span style={{ fontSize: 150, color: lead ? C.trail : C.ink, transform: `scale(${1 + 0.25 * pulse})`, transformOrigin: 'right bottom', textShadow: lead ? `0 0 40px ${C.trail}` : 'none' }}>{n}</span>
    </div>
  );
}

export function Ep001C24() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const tau = c24Tau(v);
  const states = ANTS.map((a, i) => antState(a, i, tau));
  const count = [0, 0];
  const lastMark = [-99, -99];
  states.forEach((s, i) => s.marksAtFork.forEach((tm) => { count[ANTS[i].route]++; lastMark[ANTS[i].route] = Math.max(lastMark[ANTS[i].route], tm); }));
  const layout = ramp(v, 1.4, 2.2); // "Imagine two routes to the same food"
  const panel = ramp(v, 4.0, 4.6);
  const probe = states[2].probing ? ramp(tau, NEXT_START + STEM_N.length / SPEED, NEXT_START + STEM_N.length / SPEED + 0.4) : 0;
  const scentAt = (r: number) => Math.min(1, count[r] / 3);
  const caption = ramp(v, 32.73, 33.33);
  const focus = ramp(v, 20.93, 21.53) * (1 - ramp(v, 27.63, 28.43));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="c24glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18" /></filter>
          <radialGradient id="forkMask" gradientUnits="userSpaceOnUse" cx={F.x + 120} cy={F.y - 80} r={760}>
            <stop offset="0.45" stopColor={C.bg} stopOpacity={0} />
            <stop offset="1" stopColor={C.bg} stopOpacity={0.78} />
          </radialGradient>
        </defs>
        <g opacity={layout}>
          {/* Route underlay: thin grey lines */}
          {[STEM_N, SHORT, LONG, STEM_D].map((p, i) => <path key={i} d={p.d(0, p.length)} stroke={C.grid} strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
          {/* Each marking adds one cyan layer, blended with plus-lighter (brightness adds): places walked twice are twice as bright.
              No fade-out: tried τ = 25 s, and the long route, marked later, ended up brighter than the short one, contradicting "the comparison happens at the fork". The comparison relies on the P34 fork spotlight + probe points */}
          {states.flatMap((s, i) => s.segs.map((g, k) => {
            const a = 1;
            return (
              <g key={`${i}-${k}`} style={{ mixBlendMode: 'plus-lighter' }}>
                <path d={g.path.d(g.s0, g.s1)} stroke={C.trail} strokeWidth={80} opacity={0.16 * a} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#c24glow)" />
                <path d={g.path.d(g.s0, g.s1)} stroke={C.trail} strokeWidth={22} opacity={0.45 * a} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          }))}
          <circle cx={N.x} cy={N.y} r={64} fill={C.nest} stroke={C.muted} strokeWidth={6} />
          <circle cx={D.x} cy={D.y} r={64} fill="none" stroke={C.food} strokeWidth={8} />
          <circle cx={F.x} cy={F.y} r={18} fill={C.ink} />
          <g fontFamily={FONT.mono} fontWeight={600} fontSize={76} fill={C.muted} textAnchor="middle" opacity={1 - caption}>
            <text x={N.x} y={N.y + 170}>nest</text>
            <text x={D.x} y={D.y + 170}>food</text>
            <text x={F.x + 40} y={F.y + 170}>fork</text>
            <text x={(F.x + J.x) / 2} y={F.y + 150}>short route</text>
            <text x={(F.x + J.x) / 2} y={290}>long route</text>
          </g>
          {/* Fork probe points: the next ant stops to "smell" both sides (same rendering as C11: brighter = stronger scent, the stronger side gets a white ring) */}
          {probe > 0 && [0, 1].map((r) => {
            const p = ROUTES[r].at(150);
            const b = scentAt(r);
            return (
              <g key={r} opacity={probe}>
                <circle cx={p.x} cy={p.y} r={46} fill={C.trail} opacity={0.15 + 0.75 * b} />
                {r === 0 && <circle cx={p.x} cy={p.y} r={66} fill="none" stroke="#FFFFFF" strokeWidth={6} />}
              </g>
            );
          })}
          {/* P34: fork spotlight, everything else dimmed (from "for a while, the short route has been marked twice" to "sees a slightly stronger smell") */}
          {focus > 0 && <rect x={0} y={0} width={3840} height={2160} fill="url(#forkMask)" opacity={focus} />}
          {states.map((s, i) => s.pos && <AntGlyph key={i} x={s.pos.x} y={s.pos.y} a={s.pos.a} len={120} color={i === 2 ? '#FFFFFF' : C.ant} />)}
        </g>
      </svg>
      {panel > 0 && (
        <div style={{ opacity: panel }}>
          <div style={{ position: 'absolute', left: 2900, top: 820, width: 760, fontFamily: FONT.mono, fontWeight: 600, fontSize: 64, color: C.trail, letterSpacing: 2 }}>marks at the fork</div>
          <Count label="short" n={count[0]} y={930} lead={count[0] > count[1]} pulse={1 - ramp(tau, lastMark[0], lastMark[0] + 0.5)} />
          <Count label="long" n={count[1]} y={1130} lead={count[1] > count[0]} pulse={1 - ramp(tau, lastMark[1], lastMark[1] + 0.5)} />
        </div>
      )}
      {caption > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1720, textAlign: 'center', opacity: caption, transform: `translateY(${(1 - caption) * 24}px)`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 110, letterSpacing: -1, color: C.ink }}>
          The comparison happens in the scent.
        </div>
      )}
      <Vignette strength={0.4} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
