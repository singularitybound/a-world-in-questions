/**
 * EP001 chapter 6 "Real world 1: the double-bridge experiment" (C27–C35).
 * Color rules: real experiment = warm line art (RealBridge) + source badge "REAL EXPERIMENT · Goss et al. 1989";
 * the researchers' equation = warm text + "RESEARCHERS' MODEL"; our model = cyan + "OUR MODEL". The three are distinguishable at a glance.
 *   C27 — P43 chapter card
 *   C28 — P44–P45 line art drawn left to right, "twice as long" marked 1× / 2×; P45 pushes in on the fork, each branch marked 30°
 *   C29 — P46–P47 ant flow on the line art (illustrative, not a simulation): half and half at first, then "quite abruptly" the short branch wins; P47 counter 14 / 14
 *   C30 — P47a branches become equal length + prediction pause
 *   C31 — P48 left: equal length, 26 runs, no bias; right: under red light r = 2, 11 / 14 runs over 80% on the short branch
 *   C32 — P49 the researchers' equation (k and n labeled), dissolving into our double-bridge model
 *   C33 — P50 our double-bridge model (paper's parameters, seed 25) running + "share on the short branch" curve on the right, evaporation: none in the corner
 *   C34 — P51 histogram of 1000 runs (build/data/bridge-hist.json)
 *   C35 — P52 comparison: model 62%, real ants 14/14
 * Cut points are constants taken from the narration timeline (P43–P52).
 */
import type { ReactNode } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { RealBridge } from '../../components/RealBridge.tsx';
import { Counter } from '../../components/Counter.tsx';
import { ChapterTitle, Param } from '../../components/Overlays.tsx';
import { SourceTag, Vignette, SpeedTag, Grain } from '../../components/Frame.tsx';
import { PredictPause } from '../../components/Cards.tsx';
import { LiveChart, type Series } from '../../components/LiveChart.tsx';
import { Histogram } from '../../components/Histogram.tsx';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { drawBridge } from '../../draw/bridge.ts';
import { simAt } from '../../lib/useSim.ts';
import { clock } from '../../lib/timeline.ts';
import { shotFrames } from './timing.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { bridge, bridgeLayout, shortShare } from '../../../../engine/models/bridge.ts';
import { bridgeGoss, BRIDGE_SEED } from '../../../../episodes/ep001-ants/build/config/bridge-goss.ts';
import hist from '../../../../episodes/ep001-ants/build/data/bridge-hist.json';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const ease = (u: number) => u * u * (3 - 2 * u);
const REAL = 'REAL EXPERIMENT · Goss et al. 1989';
const RL = { ax: 760, bx: 1240, nestX: 400, foodX: 1560, y: 600 }; // RealBridge default layout (world coordinates, ×2 = 4K)
const L2 = bridgeLayout(2, RL);
const A4 = { x: L2.A.x * 2, y: L2.A.y * 2 }; // the fork (4K)

function Words({ children, top, opacity, size = 110, color = C.ink, left = 0, width = 3840, weight = 800, mono = false }: { children: ReactNode; top: number; opacity: number; size?: number; color?: string; left?: number; width?: number; weight?: number; mono?: boolean }) {
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left, width, top, textAlign: 'center', opacity, transform: `translateY(${(1 - opacity) * 24}px)`, fontFamily: mono ? FONT.mono : FONT.sans, fontWeight: weight, fontSize: size, letterSpacing: mono ? 1 : -1, color }}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// C27 (P43, 11.3 s): two source lines fade in one after another at 6.06 s ("four researchers at the Free University of Brussels") and 6.56 s
// ---------------------------------------------------------------------------
export const C27_FRAMES = shotFrames('C27');
export function Ep001C27() {
  const f = useCurrentFrame();
  const v = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <ChapterTitle kicker="Real world" title="The double bridge, 1989" start={6} />
      <Words top={1330} opacity={ramp(v, 6.06, 6.66)} size={64} weight={600} color={C.food} mono>
        Goss, Aron, Deneubourg &amp; Pasteels · Université Libre de Bruxelles
      </Words>
      <Words top={1440} opacity={ramp(v, 6.56, 7.16)} size={56} weight={400} color={C.muted} mono>
        Naturwissenschaften 76: 579–581
      </Words>
      <Vignette strength={0.4} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C28 (P44–P45, 18.7 s)
// P44: "a bridge to a food source" line art drawn left to right (0.3–2.9 s); "split into two branches" (4.91 s) both branches flash; "twice as long" (7.25 s) marks 1× / 2×
// P45 (from 9.58 s): push in on the fork (9.58–10.78 s), a 30° arc drawn on each branch ("left the fork" (10.2 s) / "exactly the same angle" (11.08 s)),
// "no way to tell" (15.75 s) a question mark appears at the fork
// ---------------------------------------------------------------------------
const P45 = 9.58;
export const C28_FRAMES = shotFrames('C28');
export function Ep001C28() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const reveal = ease(ramp(v, 0.3, 2.9));
  const z = 1 + 1.3 * ease(ramp(v, P45, P45 + 1.2));
  const split = ramp(v, 4.91, 5.31) * (1 - ramp(v, 6.6, 7.2));
  const times = ramp(v, 7.25, 7.75) * (1 - ramp(v, P45 - 0.3, P45));
  const [sb, lb] = L2.branches;
  const sMid = sb.at(0.5), lTop = lb.at(0.5);
  const arc = (dir: 1 | -1, u: number) => {
    const R = 300, a = (dir * Math.PI) / 6 * u;
    return `M${A4.x + R},${A4.y} A${R},${R} 0 0 ${dir === 1 ? 1 : 0} ${A4.x + R * Math.cos(a)},${A4.y + R * Math.sin(a)}`;
  };
  const a1 = ramp(v, 10.2, 10.9), a2 = ramp(v, 11.08, 11.78);
  const q = ramp(v, 15.75, 16.25);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${A4.x + 300}px ${A4.y}px` }}>
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)` }}>
          <RealBridge t={0} ants={0} glow={() => 0} />
        </div>
        <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
          {split > 0 && [sb, lb].map((pl, i) => (
            <path key={i} d={pl.pts.map((p, k) => `${k ? 'L' : 'M'}${p.x * 2},${p.y * 2}`).join(' ')} fill="none" stroke={C.food} strokeOpacity={0.5 * split} strokeWidth={90} strokeLinejoin="round" style={{ filter: 'blur(18px)' }} />
          ))}
          {times > 0 && (
            <g opacity={times} fontFamily={FONT.mono} fontWeight={600} fontSize={100} fill={C.food} textAnchor="middle">
              <text x={sMid.x * 2} y={sMid.y * 2 + 170}>1×</text>
              <text x={lTop.x * 2} y={lTop.y * 2 - 70}>2×</text>
            </g>
          )}
          {a1 > 0 && (
            <g>
              <line x1={A4.x - 40} y1={A4.y} x2={A4.x + 420} y2={A4.y} stroke={C.ink} strokeWidth={4 / z * 1.3} strokeDasharray="16 12" opacity={a1} />
              <path d={arc(-1, a1)} fill="none" stroke={C.ink} strokeWidth={5} />
              <text x={A4.x + 330} y={A4.y - 110} fontFamily={FONT.mono} fontWeight={600} fontSize={60} fill={C.ink} opacity={a1}>30°</text>
            </g>
          )}
          {a2 > 0 && (
            <g>
              <path d={arc(1, a2)} fill="none" stroke={C.ink} strokeWidth={5} />
              <text x={A4.x + 330} y={A4.y + 150} fontFamily={FONT.mono} fontWeight={600} fontSize={60} fill={C.ink} opacity={a2}>30°</text>
            </g>
          )}
          {q > 0 && <text x={A4.x - 30} y={A4.y - 90} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={110} fill={C.ink} opacity={q}>?</text>}
        </svg>
      </div>
      <SourceTag text={REAL} kind="real" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C29 (P46–P47, 20.2 s): illustrative animation (not a simulation); pShort is a pre-written curve:
// "At first, ants used both branches about equally" (4.25 s) half and half (pShort = 0.5 until 7.27 s); from "Then, quite abruptly" (7.27 s) it rises to 97% over 2.5 s ("one branch took over" 9.06 s).
// P47 "They ran this 14 times" (11.02 s) counter fades in and starts ticking, reaches 14 / 14 at 13.2 s, then a 1 s reveal pause ("That's the number from the start" 14.19 s)
// ---------------------------------------------------------------------------
const P47 = 11.02;
export const C29_FRAMES = shotFrames('C29');
const c29p = (t: number) => 0.5 + 0.47 * ease(ramp(t, 7.27, 9.77));
export function Ep001C29() {
  const f = useCurrentFrame();
  const v = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <RealBridge t={v} pShort={c29p} />
      <Words top={250} opacity={ramp(v, 0.3, 0.8) * (1 - ramp(v, 6.9, 7.4))} size={64} weight={600} color={C.muted} mono>first explorers find the food after 5–10 min</Words>
      <div style={{ opacity: ramp(v, P47, P47 + 0.4) }}>
        <Counter value={interpolate(v, [P47, 13.2], [0, 14], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} total={14} x={3480} y={1500} caption="colonies chose the short branch" />
      </div>
      <SourceTag text={REAL} kind="real" />
      <SpeedTag text="sped up" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C30 (P47a 2.3 s + 2.5 s prediction pause, 5.8 s): the r = 2 line art dissolves to equal length over 0–0.8 s; the question appears at 0.5 s,
// once the question ends ("But what if both branches are the same length?" ends at 2.30 s) the progress bar runs for 2.5 s
// ---------------------------------------------------------------------------
export const C30_FRAMES = shotFrames('C30');
export function Ep001C30() {
  const f = useCurrentFrame();
  const u = ramp(f / FPS, 0, 0.8);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - u }}><RealBridge t={30 + f / FPS} pShort={() => 0.97} /></div>
      <div style={{ position: 'absolute', inset: 0, opacity: u }}><RealBridge t={30 + f / FPS} ratio={1} pShort={() => 0.5} glow={() => 0} /></div>
      <PredictPause start={15} barAt={Math.round(2.3 * FPS)} dur={75} question="What if both branches are the same length?" barY={1820} />
      <SourceTag text={REAL} kind="real" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C31 (P48, 10.5 s): two conditions side by side, line art scaled to half.
//   Left (0 s): equal length, "picked one at random" (0.71 s) 26 runs, "left about as often as right" (1.94 s) no bias
//   (F05: 12 of 26 runs at r = 1 - which branch the paper's 12 refers to is unverified, so the screen does not show 12)
//   Right ("under red light" (4.78 s)): r = 2, whole panel tinted dark red; "ants can't see" (5.90 s); "it still worked" (6.96 s) counter 11 / 14
//   (F07: over 80% of traffic on the short branch); "This wasn't about vision" (8.11 s)
// ---------------------------------------------------------------------------
export const C31_FRAMES = shotFrames('C31');
function Half({ dx, children, style }: { dx: number; children: ReactNode; style?: React.CSSProperties }) {
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 3840, height: 2160, transform: `translate(${dx}px, 420px) scale(0.5)`, transformOrigin: '0 0', ...style }}>{children}</div>;
}
export function Ep001C31() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const right = ramp(v, 4.78, 5.38);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Half dx={40}><RealBridge t={20 + v} ratio={1} pShort={() => 0.5} glow={() => 0} /></Half>
      <Words left={0} width={1920} top={330} opacity={ramp(v, 0.2, 0.7)} size={84} weight={600} color={C.food} mono>equal branches</Words>
      <Words left={0} width={1920} top={1330} opacity={ramp(v, 0.71, 1.21)} size={84} weight={600} mono>26 runs</Words>
      <Words left={0} width={1920} top={1450} opacity={ramp(v, 1.94, 2.44)} size={64} weight={400} color={C.muted} mono>no side preferred</Words>
      {right > 0 && (
        <div style={{ opacity: right }}>
          <Half dx={1960} style={{ filter: 'sepia(1) saturate(5) hue-rotate(-38deg) brightness(0.8)' }}><RealBridge t={40 + v} /></Half>
          <div style={{ position: 'absolute', left: 1920, top: 0, width: 1920, height: 2160, background: 'radial-gradient(ellipse at 50% 45%, rgba(120,16,12,0.28) 0%, rgba(60,8,6,0.0) 70%)' }} />
          <Words left={1920} width={1920} top={330} opacity={1} size={84} weight={600} color="#D9614F" mono>under red light</Words>
          <Words left={1920} width={1920} top={440} opacity={ramp(v, 5.9, 6.4)} size={60} weight={400} color={C.muted} mono>(ants can't see it)</Words>
          <div style={{ opacity: ramp(v, 6.76, 7.16) }}>
            <Counter value={interpolate(v, [6.96, 8.26], [0, 11], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} total={14} x={2880} y={1290} align="left" caption="runs > 80% on the short branch" />
          </div>
          <Words left={1920} width={1920} top={1700} opacity={ramp(v, 8.11, 8.61)} size={84} weight={600} mono>not about vision</Words>
        </div>
      )}
      <div style={{ position: 'absolute', left: 1918, top: 300, width: 4, height: 1500, background: C.grid }} />
      <SourceTag text={REAL} kind="real" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C32 (P49, 14.5 s): the researchers' equation. "They wrote down a model" (2.15 s) it is written out; "probability that grows with the scent already on it" (5.81 s) labels S, L;
// "same rule as our rule three" (8.87 s) the two 20s labeled k, the exponent 2 labeled n; "So let's build their bridge in our code" (10.37 s) dissolves into our double bridge (cyan, t = 0)
// ---------------------------------------------------------------------------
export const C32_FRAMES = shotFrames('C32');
const BL = bridgeLayout(2); // our double bridge: default layout (world coordinates); the shot places it in the left 60% of the frame
const BCAM = { x: 1207, y: 445, zoom: 0.85 };
// Brightness: linear (gamma 1), normalization floor trailScale × cell = 20 (both branches still faint for the first few tens of seconds). Seed 25: long branch is 0.62 of the short at 120 s, 0.42 at 300 s, 0.15 at 890 s
const BLOOK = { scale: 2, trailScale: 40, antRadius: 2.6, showShort: true, labels: false, camera: BCAM, gamma: 1 };
export function Ep001C32() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const eq = ramp(v, 2.15, 2.85);
  const sl = ramp(v, 5.81, 6.31);
  const kn = ramp(v, 8.87, 9.37);
  const out = ramp(v, 10.37, 11.87);
  const hi = (txt: string, on: number) => <span style={{ color: on > 0 ? C.trail : C.food, textShadow: on > 0 ? `0 0 30px rgba(63,193,201,${0.8 * on})` : 'none' }}>{txt}</span>;
  const s = simAt('c32', bridge, bridgeGoss, BRIDGE_SEED, 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {out > 0 && <div style={{ position: 'absolute', inset: 0, opacity: out }}><SimCanvas draw={(ctx) => drawBridge(ctx, s, BL, { ...BLOOK, pulse: f / 30 })} /></div>}
      <div style={{ position: 'absolute', inset: 0, opacity: eq * (1 - out), fontFamily: FONT.mono, fontWeight: 600, color: C.food }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, fontSize: 130 }}>
          <span>P(short) =</span>
          <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
            <span>({hi('20', kn)} + {hi('S', sl * (1 - kn))}){hi('²', kn)}</span>
            <span style={{ width: '100%', height: 10, background: C.food, margin: '24px 0' }} />
            <span>({hi('20', kn)} + S){hi('²', kn)} + ({hi('20', kn)} + {hi('L', sl * (1 - kn))}){hi('²', kn)}</span>
          </span>
        </div>
        <Words top={1240} opacity={sl * (1 - kn)} size={70} weight={600} color={C.ink} mono>S, L = scent already on the short and long branch</Words>
        <Words top={1240} opacity={kn} size={70} weight={600} color={C.ink} mono>
          <span style={{ color: C.trail }}>20</span> = k   ·   <span style={{ color: C.trail }}>2</span> = n   ·   same kind of rule as rule 3: follow the scent
        </Words>
      </div>
      {out < 1 && <div style={{ opacity: 1 - out }}><SourceTag text="RESEARCHERS' MODEL · Goss et al. 1989" kind="real" /></div>}
      {out > 0 && <div style={{ opacity: out }}><SourceTag text="OUR MODEL · their numbers" kind="model" /></div>}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C33 (P50, 18.0 s): our double bridge (paper's parameters, seed 25). ×6 so "every fork, both directions" is visible; from 6.43 s it speeds up to 974 s (just over 16 minutes),
// average ×81, split by clock() into ×75 / ×90 segments (one model step = 0.1 s, 2 / 25 / 30 steps per frame; the tag shows the true speed-up).
// "the scent never fades at all" (6.43 s) shows evaporation: none; "Remember that missing evaporation" (14.17 s) flashes it again.
// Right-hand curve: share of fork choices in the last 60 s that took the short branch (whole curve precomputed, drawn up to the current sim time).
// ---------------------------------------------------------------------------
export const C33_FRAMES = shotFrames('C33');
export const C33_CLOCK = clock([[0, 0], [6.43, 38.6], [C33_FRAMES / FPS, 974]], bridgeGoss.dt);
const C33_TMAX = 980;
let c33Curve: Series | null = null;
function c33Series(): Series {
  if (c33Curve) return c33Curve;
  const s = bridge.init(bridgeGoss, BRIDGE_SEED);
  const t: number[] = [], mean: number[] = [];
  const every = Math.round(5 / bridgeGoss.dt);
  for (let k = 1; k <= Math.round(C33_TMAX / bridgeGoss.dt); k++) {
    bridge.step(s);
    if (k % every === 0 && s.t >= 30) {
      t.push(s.t);
      mean.push(shortShare(s, 60).share);
    }
  }
  c33Curve = { t, mean };
  return c33Curve;
}
export function Ep001C33() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const simT = C33_CLOCK.sim(v);
  const s = simAt('c33', bridge, bridgeGoss, BRIDGE_SEED, C33_CLOCK.step(v));
  const pulse = 1 - ramp(v, 14.17, 15.17);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawBridge(ctx, s, BL, { ...BLOOK, pulse: f / 30 })} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to right, rgba(18,22,29,0) 58%, ${C.bg} 66%)` }} />
      <LiveChart
        x={2620}
        y={640}
        w={1040}
        h={780}
        data={c33Series()}
        tNow={simT}
        tMax={C33_TMAX}
        xTicks={[{ t: 0, label: '0' }, { t: 300, label: '5 min' }, { t: 600, label: '10' }, { t: 900, label: '15' }]}
        label="on the short branch"
        caption="share of fork choices, last 60 s"
      />
      {v >= 6.43 && (
        <div style={{ position: 'absolute', left: 140, top: 270, transform: `scale(${1.8 * (1 + 0.15 * (v < 15.17 && v >= 14.17 ? pulse : 0))})`, transformOrigin: '0 0' }}> {/* Param is about 40 px at native size; scaled 1.8× to be readable on a phone */}
          <Param name="evaporation" value="none" x={0} y={0} delay={Math.round(6.43 * FPS)} />
        </div>
      )}
      <Vignette strength={0.35} />
      <SpeedTag x={C33_CLOCK.speed(v)} time={simT} />
      <SourceTag text="OUR MODEL · Goss et al. 1989 parameters" kind="model" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C34 (P51, 17.2 s): 1000 runs, scored as in the paper (share of fork choices 501–1000 on the short branch), in 5 bins.
// "In about six runs out of ten" (1.83 s) bars grow one by one; "six runs out of ten … at least eighty percent" (4.66 s) 80–100% turns cyan, shows 62%;
// "one in six … wrong way" (7.80 s) 0–20% turns pink (loss), shows 16%; then a 1.5 s reveal pause;
// "the researchers' own computer model predicted" (14.01 s) dashed line ≈ 64% (F12, approximate value read off the paper's figure).
// The dashed line's label sits below the line, left of the bars, at least one text height clear of the 62% on top of the bar (Histogram labelBelow)
// ---------------------------------------------------------------------------
export const C34_FRAMES = shotFrames('C34');
export function Ep001C34() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const at = (s: number) => Math.round(s * FPS);
  const r2 = hist.r2 as number[];
  const labels = ['0–20%', '20–40', '40–60', '60–80', '80–100%'];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Words top={250} opacity={ramp(v, 0.3, 0.9)} size={110}>1,000 runs of our model</Words>
      <Histogram
        x={1000}
        y={640}
        w={1900}
        h={980}
        yMax={0.7}
        bars={r2.map((value, i) => ({
          label: labels[i],
          value,
          at: at(1.83 + i * 0.3),
          color: i === 4 && v >= 4.66 ? C.trail : i === 0 && v >= 7.8 ? C.accent : C.bgRaise,
          showValue: i === 4 ? at(4.86) : i === 0 ? at(8.0) : undefined,
        }))}
        xTitle="traffic on the short branch"
        yTitle="share of runs"
        refLine={{ bar: 4, value: 0.64, label: "researchers' model ≈ 64%", at: at(14.01), labelBelow: true }}
      />
      <SourceTag text="OUR MODEL · 1,000 runs" kind="model" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C35 (P52, 16.1 s): left our model 62% (cyan, matches the C34 bar; not "about two thirds", since SIM-bridge is 61.5%), right real ants 14 / 14 (warm).
// "the real ants did better than the model" (1.30 s) right side appears; "Fourteen out of fourteen" (3.84 s) number ticks up;
// "explains most … but probably not all" (6.83 s) a line of text; "Real ants have tricks our model leaves out" (10.41 s) turns into a question
// ---------------------------------------------------------------------------
export const C35_FRAMES = shotFrames('C35');
export function Ep001C35() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const L = ramp(v, 0.2, 0.7), R = ramp(v, 1.3, 1.8);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Words left={0} width={1920} top={420} opacity={L} size={84} weight={600} color={C.trail} mono>our model</Words>
      <Words left={0} width={1920} top={600} opacity={L} size={300} weight={600} color={C.trail} mono>62%</Words>
      <Words left={0} width={1920} top={1000} opacity={L} size={60} weight={400} color={C.muted} mono>of runs put ≥ 80% on the short branch</Words>
      <Words left={1920} width={1920} top={420} opacity={R} size={84} weight={600} color={C.food} mono>real ants</Words>
      {R > 0 && (
        <div style={{ opacity: R }}>
          <Counter value={interpolate(v, [3.84, 5.04], [0, 14], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} total={14} x={2250} y={600} align="left" size={300} />
        </div>
      )}
      <Words left={1920} width={1920} top={1000} opacity={R} size={60} weight={400} color={C.muted} mono>colonies chose the short branch</Words>
      <div style={{ position: 'absolute', left: 1918, top: 380, width: 4, height: 760, background: C.grid }} />
      <Words top={1420} opacity={ramp(v, 6.83, 7.33) * (1 - ramp(v, 10.01, 10.41))} size={100}>A simple rule explains most of it. Not all.</Words>
      <Words top={1420} opacity={ramp(v, 10.41, 10.91)} size={100}>What does our model leave out?</Words>
      {/* Each side has its own label (as in C42): badges go inside each half's container, absolutely positioned relative to that half */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 2160, opacity: L }}>
        <SourceTag text="OUR MODEL · 1,000 runs" />
      </div>
      <div style={{ position: 'absolute', left: 1920, top: 0, width: 1920, height: 2160, opacity: R }}>
        <SourceTag text="REAL EXPERIMENT · Goss et al. 1989" />
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
