/**
 * EP001 chapter 8 "What this model can't tell you" (C41–C45).
 *   C41 -- P60 signature card → P61 shortcut-experiment line drawing (long branch only at first, the timer ring fills at "Thirty minutes later", short branch inserted with a dashed box) → P61a prediction pause What kept them there?
 *   C42 -- P62 left: real 2 / 18 switched (warm line art); right: "Our model gets stuck too", our double bridge (no evaporation, short branch opens at second 1000), 0 / 1000 switched (SIM-shortcut)
 *   C43 -- P63 option B: double-bridge simulation (lifetime 30 minutes, short branch opens at minute 30) → at "remember that missing evaporation" two scent gauges appear on the right (LockGauges, same as the style frame)
 *   C44 -- P64 four limitations appear one by one, each with a small icon; the source tag changes with each item
 *   C45 —— P65 can ≠ does
 * Times are seconds within the shot on the narration timeline; a cue = the moment that sentence starts.
 */
import type { ReactNode } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { RealBridge } from '../../components/RealBridge.tsx';
import { Counter } from '../../components/Counter.tsx';
import { SignatureCard } from '../../components/SignatureCard.tsx';
import { SourceTag, Vignette, SpeedTag, Grain } from '../../components/Frame.tsx';
import { PredictPause } from '../../components/Cards.tsx';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { drawBridge } from '../../draw/bridge.ts';
import { simAt } from '../../lib/useSim.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { shotFrames } from './timing.ts';
import { bridge, bridgeLayout, type BridgeParams } from '../../../../engine/models/bridge.ts';
import { bridgeGoss } from '../../../../episodes/ep001-ants/build/config/bridge-goss.ts';
import { LockGauges, LOCK_BRIDGE, LOCK_LAYOUT } from './Keyframes.tsx';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const REAL = 'REAL EXPERIMENT · Goss et al. 1989';

function Words({ children, top, opacity, size = 110, color = C.ink, left = 0, width = 3840, weight = 800, mono = false, align = 'center' }: { children: ReactNode; top: number; opacity: number; size?: number; color?: string; left?: number; width?: number; weight?: number; mono?: boolean; align?: 'center' | 'left' }) {
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left, width, top, textAlign: align, opacity, transform: `translateY(${(1 - opacity) * 24}px)`, fontFamily: mono ? FONT.mono : FONT.sans, fontWeight: weight, fontSize: size, letterSpacing: mono ? 1 : -1, color }}>
      {children}
    </div>
  );
}

/** Line drawing of the shortcut experiment: clock 0–1 is the timer ring (30 minutes), insert 0–1 is the short-branch fade-in (with dashed box). Ants almost all take the long branch (pShort 0.04) */
/** captionOut: fades out the "short branch added" line at the bottom (makes room when the C41 prediction-pause question appears, so the two don't overlap) */
/** When drawn scaled down (C42 left panel, scale 0.5): showClock=false hides the timer ring, textK=2 scales the caption up so it stays ≥ 56 px on screen */
function ShortcutArt({ t, clock, insert, captionOut = 0, showClock = true, textK = 1 }: { t: number; clock: number; insert: number; captionOut?: number; showClock?: boolean; textK?: number }) {
  const R = 125, cx = 560, cy = 640;
  const a = -Math.PI / 2 + clock * Math.PI * 2 * 0.9999;
  return (
    <>
      <RealBridge t={t} pShort={() => 0.04} glow={() => 0} showShort={insert > 0} shortAlpha={insert} newOutline />
      {showClock && <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.grid} strokeWidth={10} />
        {clock > 0 && <path d={`M${cx},${cy - R} A${R},${R} 0 ${clock > 0.5 ? 1 : 0} 1 ${cx + R * Math.cos(a)},${cy + R * Math.sin(a)}`} fill="none" stroke={C.food} strokeWidth={10} strokeLinecap="round" />}
        <text x={cx} y={cy + 20} textAnchor="middle" fontFamily={FONT.mono} fontWeight={600} fontSize={56} fill={C.ink}>{Math.round(clock * 30)} min</text>
      </svg>}
      {insert > 0 && <div style={{ position: 'absolute', left: 1920 - 420 * textK, top: 1610, width: 840 * textK, textAlign: 'center', opacity: insert * (1 - captionOut), fontFamily: FONT.mono, fontSize: 60 * textK, fontWeight: 600, color: C.muted }}>short branch added</div>}
    </>
  );
}

// ---------------------------------------------------------------------------
// C41 (P60–P61a + 2.5 s prediction pause, 25.2 s)
// P61 (from 4.70 s) line drawing; "30 minutes later" (10.95 s) timer ring fills (until 13.2 s); "they added the short one" (13.32 s) short branch inserted
// P61a "What kept them there?" (20.76 s) question; when the question ends (21.62 s) the progress bar runs for 2.5 s
// ---------------------------------------------------------------------------
const P61 = 4.7, P61A = 20.76;
export const C41_FRAMES = shotFrames('C41');
export function Ep001C41() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const art = ramp(v, P61 + 0.2, P61 + 1.0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SignatureCard start={0} end={Math.round((P61 - 0.1) * FPS)} />
      {art > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: art }}>
          <ShortcutArt t={v} clock={ramp(v, 10.95, 13.2)} insert={ramp(v, 13.32, 14.12)} captionOut={ramp(v, P61A - 0.4, P61A)} />
          <SourceTag text={REAL} kind="real" />
          <SpeedTag text="sped up" />
        </div>
      )}
      <PredictPause start={Math.round(P61A * FPS)} barAt={Math.round(21.62 * FPS)} dur={75} question="What kept them there?" barY={1900} questionY={1600} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C42 (P62, 8.5 s): "In only two of eighteen tries" (0 s) left counter counts up to 2 over 1.4–2.7 s; "Our model gets stuck too" (4.16 s) our double bridge appears on the right;
// "Every single time" (6.06 s) 0 / 1000 (SIM-shortcut: all 1000 runs stay on the long branch)
// ---------------------------------------------------------------------------
export const C42_FRAMES = shotFrames('C42');
const SHORTCUT_MODEL: BridgeParams = { ...bridgeGoss, shortOpen: false, events: [{ at: 10000, type: 'openShort' }] };
const BL = bridgeLayout(2);
export function Ep001C42() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const right = ramp(v, 4.16, 4.66);
  const s = simAt('c42', bridge, SHORTCUT_MODEL, 1, 10600 + f * 5); // from 60 s after the short branch opens, ×15
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {right > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: right }}>
          <SimCanvas draw={(ctx) => drawBridge(ctx, s, BL, { scale: 2, trailScale: 40, gamma: 1, antRadius: 2.6, showShort: true, outlineShort: true, labels: false, camera: { x: 303, y: 472, zoom: 0.73 }, pulse: f / 30 })} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1940, height: 2160, background: C.bg }} />
          <Words left={1920} width={1920} top={330} opacity={1} size={84} weight={600} color={C.trail} mono>our model</Words>
          <div style={{ opacity: ramp(v, 6.06, 6.46) }}>
            <Counter value={0} total={1000} x={2420} y={1420} align="left" color={C.trail} caption="runs switched (SIM-shortcut)" />
          </div>
          {/* Right half's own speed tag and source tag: placed inside the right-half container so SpeedTag / SourceTag absolute positioning is relative to the right half */}
          <div style={{ position: 'absolute', left: 1920, top: 0, width: 1920, height: 2160 }}>
            <SpeedTag x={15} />
            <SourceTag text="OUR MODEL · 1,000 runs" kind="model" />
          </div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 3840, height: 2160, transform: 'translate(40px, 420px) scale(0.5)', transformOrigin: '0 0' }}>
        <ShortcutArt t={20 + v} clock={1} insert={1} showClock={false} textK={2} />
      </div>
      <Words left={0} width={1920} top={330} opacity={1} size={84} weight={600} color={C.food} mono>real ants</Words>
      <Counter value={interpolate(v, [1.4, 2.7], [0, 2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} total={18} x={560} y={1420} align="left" caption="colonies switched" />
      <div style={{ position: 'absolute', left: 1918, top: 300, width: 4, height: 1500, background: C.grid }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 2160 }}>
        <SpeedTag text="sped up" />
        <SourceTag text="REAL EXPERIMENT · Goss et al. 1989" />
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C43 (P63, 29.0 s) option B. Our double bridge (lifetime 30 minutes, short branch opens at minute 30, seed 3), ×1 from minute 5 after opening.
// 0–10.5 s full frame: long branch lit, new short branch dark (dashed box). "the same positive feedback … locks the colony" (5.02 s) adds a "locked in" line on the long branch.
// "And remember that missing evaporation" (10.50 s) the picture slides left and two gauges fade in on the right (LockGauges);
// "lasts around half an hour" (14.24 s) labels the pink-particle side fades: ~30 min; "topping up its scent faster than it fades" (18.83 s) labels the falling side topped up;
// "A brand-new branch starts with no scent at all" (23.08 s) the NEW SHORT gauge flashes
// ---------------------------------------------------------------------------
export const C43_FRAMES = shotFrames('C43');
export function Ep001C43() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const step = Math.round(2100 / bridgeGoss.dt) + Math.round(v / bridgeGoss.dt);
  const s = simAt('c43', bridge, LOCK_BRIDGE, 3, step);
  const g = ramp(v, 10.5, 11.5);
  const camX = 1110 - 0 * g, zoom = 1.15;
  const shift = 900 * (1 - g); // before the gauges appear, the simulation is centered (shifted right by 900 px)
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${shift}px)` }}>
        <SimCanvas draw={(ctx) => drawBridge(ctx, s, LOCK_LAYOUT, { scale: 2, trailScale: 3, antRadius: 2.6, showShort: true, outlineShort: true, labels: false, camera: { x: camX, y: 560, zoom }, pulse: f / 30 })} />
      </div>
      {g > 0 && <div style={{ position: 'absolute', inset: 0, opacity: g, background: `linear-gradient(to right, rgba(18,22,29,0) 52%, ${C.bg} 62%)` }} />}
      <Words left={shift + 300} width={1800} top={300} opacity={ramp(v, 5.02, 5.52) * (1 - g)} size={84} weight={600} mono>positive feedback → locked in</Words>
      <Vignette strength={0.45} />
      {g > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: g }}>
          <LockGauges gx={2560} gap={600} f={f} />
          {/* Both labels sit to the left of the LONG gauge (the source tag and falling particles are above) */}
          <div style={{ position: 'absolute', right: 3840 - 2500, top: 420, textAlign: 'right', fontFamily: FONT.mono, fontWeight: 600, fontSize: 64, lineHeight: 1.6 }}>
            <div style={{ color: C.ink, opacity: ramp(v, 18.83, 19.33) }}>topped up ↓</div>
            <div style={{ color: C.accent, opacity: ramp(v, 14.24, 14.74) }}>fades ↑ ~30 min</div>
          </div>
          <div style={{ position: 'absolute', left: 3160, top: 470, width: 250, height: 960, borderRadius: 30, boxShadow: `0 0 80px rgba(138,147,163,${0.6 * (1 - ramp(v, 23.08, 25.08)) * ramp(v, 23.08, 23.38)})` }} />
        </div>
      )}
      <SpeedTag x={1} time={s.t} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C44 (P64, 25.5 s): four limitations, one per row (icon + one sentence + one line of small text).
// "several different pheromones … 'don't go this way'" (3.36 s) item 1; "landmarks and memory" (7.82 s) item 2;
// "speed, scent strength and evaporation rate are chosen" (10.96 s) item 3; "even the choice rule is still debated" (17.07 s) item 4
// ---------------------------------------------------------------------------
export const C44_FRAMES = shotFrames('C44');
function IconScents() {
  return <g>{[[0, C.trail], [70, C.lilac], [140, C.accent]].map(([dx, col], i) => <circle key={i} cx={60 + (dx as number)} cy={70} r={34} fill="none" stroke={col as string} strokeWidth={10} />)}</g>;
}
function IconLandmark() {
  return <g fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"><path d="M40,130 L40,20 L140,45 L40,70" /><circle cx={170} cy={110} r={24} /></g>;
}
function IconSlider() {
  return <g stroke={C.ink} strokeWidth={10} strokeLinecap="round">{[30, 70, 110].map((y, i) => <g key={i}><line x1={20} y1={y} x2={200} y2={y} /><circle cx={[70, 150, 100][i]} cy={y} r={18} fill={C.bg} /></g>)}</g>;
}
function IconCurves() {
  return <g fill="none" strokeWidth={10} strokeLinecap="round"><path d="M20,130 C100,130 120,10 200,10" stroke={C.trail} /><path d="M20,130 L200,10" stroke={C.ink} strokeDasharray="16 14" /></g>;
}
const LIMITS = [
  { at: 3.36, icon: <IconScents />, head: 'One scent here. Real ants use several.', sub: "including a \"don't go this way\" signal", src: 'REAL EXPERIMENT · Robinson et al. 2008' },
  { at: 7.82, icon: <IconLandmark />, head: 'No landmarks, no memory.', sub: 'real ants use both', src: 'REAL EXPERIMENT · Evison et al. 2008' },
  { at: 10.96, icon: <IconSlider />, head: 'Our numbers are chosen, not measured.', sub: 'speed, scent strength, fading: picked to make the pattern visible', src: 'OUR MODEL · free foraging' },
  { at: 17.07, icon: <IconCurves />, head: 'Even the rule is debated.', sub: 'one study finds a simpler response to scent', src: 'REAL EXPERIMENT · Perna et al. 2012' },
];
export function Ep001C44() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const cur = LIMITS.filter((l) => v >= l.at).pop();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Words left={540} width={3000} align="left" top={330} opacity={ramp(v, 0.3, 0.8)} size={110}>Our ants are far simpler than real ones</Words>
      {LIMITS.map((l, i) => {
        const a = ramp(v, l.at, l.at + 0.5);
        if (a <= 0) return null;
        const y = 520 + i * 330;
        const isCur = l === cur;
        return (
          <div key={i} style={{ position: 'absolute', left: 520, top: y, width: 2900, height: 280, opacity: a * (isCur ? 1 : 0.55), transform: `translateX(${(1 - a) * 40}px)` }}>
            <svg width={240} height={160} style={{ position: 'absolute', left: 0, top: 30 }}>{l.icon}</svg>
            <div style={{ position: 'absolute', left: 320, top: 10, fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, letterSpacing: -1, color: C.ink, whiteSpace: 'nowrap' }}>{l.head}</div>
            <div style={{ position: 'absolute', left: 320, top: 140, fontFamily: FONT.mono, fontSize: 60, color: C.muted, whiteSpace: 'nowrap' }}>{l.sub}</div>
          </div>
        );
      })}
      {cur && <SourceTag text={cur.src} />}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C45 (P65, 13.3 s): "a simulation can show" (1.15 s) can; "simple rules are enough" (2.45 s) small text; "It can't prove" (5.22 s) ≠ does;
// "For that, you need experiments" (8.60 s) second line below
// ---------------------------------------------------------------------------
export const C45_FRAMES = shotFrames('C45');
export function Ep001C45() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const a = ramp(v, 1.15, 1.65), b = ramp(v, 5.22, 5.72), c = ramp(v, 5.72, 6.22);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 110, fontFamily: FONT.mono, fontWeight: 600, fontSize: 320, letterSpacing: -4 }}>
        <span style={{ color: C.trail, opacity: a }}>can</span>
        <span style={{ color: C.muted, opacity: b }}>≠</span>
        <span style={{ color: C.food, opacity: c }}>does</span>
      </div>
      <Words top={1220} opacity={ramp(v, 2.45, 2.95)} size={70} weight={600} color={C.trail} mono>a simulation shows what's possible</Words>
      <Words top={1340} opacity={ramp(v, 8.6, 9.1)} size={70} weight={600} color={C.food} mono>experiments show what's real</Words>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
