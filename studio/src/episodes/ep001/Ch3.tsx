/**
 * EP001 chapter 3 "Building the world" (C08–C15): one open arena (the same scene as the C16 climax), with the rules switched on one by one.
 *   Ep001C08 -- P07: empty scene, labels for nest, food, 400 ants; three lines of grey text no map / no knowledge of others / no one in charge
 *   Ep001C09 -- P08–P09: RULE 1 · Wander. Only wander on, ×4, spreading like an ink drop; the food flashes when an ant steps on it
 *   Ep001C10 -- P10–P11: RULE 2. Wide shot first, then push in on the first ant to get food (240) and follow it home;
 *                        P11 switches to the next one (127), an arrow above it pointing to the nest + path integration
 *   Ep001C11 -- P13: RULE 3 · Follow the scent. Close-up of one ant (310) in the seconds it steps onto a faint trail; three sensor points ahead light up by concentration
 *   Ep001C13 -- P14: choice-function diagram (n = 1 / 2 / 4, n = 2 highlighted), source Deneubourg et al. 1990
 *   Ep001C14 -- P15: RULE 4 · Scent fades. Once the trail forms, deposit is switched off, ×10, the trail slowly fades
 *   Ep001C15 -- P16–P17: four rule cards side by side light up in turn, then one line of grey text
 * Cut points sit at the pauses between sentences in the narration; the constants below hold them.
 * Picking ants: scripts/find-ants.ts (pickups rules2 / joins hero).
 */
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { foraging, type ForagingState } from '../../../../engine/models/foraging.ts';
import { sample } from '../../../../engine/core/field.ts';
import { rules0, rules1, rules2, rules3, rules4Fade, RULES_SEED, FADE_AT } from '../../../../episodes/ep001-ants/build/config/rules.ts';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { Vignette, SpeedTag, Grain, SourceTag } from '../../components/Frame.tsx';
import { ChoiceCurve } from '../../components/ChoiceCurve.tsx';
import { RuleCard } from '../../components/Overlays.tsx';
import { drawForaging, defaultLook, worldToScreen, blendCam, type Camera } from '../../draw/foraging.ts';
import { simAt } from '../../lib/useSim.ts';
import { clock } from '../../lib/timeline.ts';
import { shotFrames } from './timing.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';

const W = 3840, H = 2160;
const WIDE: Camera = { x: 960, y: 540, zoom: 1 };
const LOOK = { ...defaultLook, trailScale: 7 }; // same scale as the C16 climax
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const toScreen = (cam: Camera, x: number, y: number) => worldToScreen(cam, 1920, W, H, x, y);

/** A line of text that fades in (spring, rising 30 px) */
function Line({ at, children, style }: { at: number; children: React.ReactNode; style?: React.CSSProperties }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: f - at, fps, config: { damping: 200 }, durationInFrames: 18 });
  return <div style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)`, ...style }}>{children}</div>;
}

/** A small label at a point in the world: a thin ring + one word (white, no accent color) */
function Spot({ cam, x, y, r, label, at, side = 'below' }: { cam: Camera; x: number; y: number; r: number; label: string; at: number; side?: 'below' | 'above' }) {
  const f = useCurrentFrame();
  const k = ramp(f, at, at + 12);
  const [sx, sy] = toScreen(cam, x, y);
  const R = r * cam.zoom * 2;
  return (
    <div style={{ opacity: k }}>
      <div style={{ position: 'absolute', left: sx - R, top: sy - R, width: 2 * R, height: 2 * R, borderRadius: '50%', border: `5px solid ${C.ink}`, opacity: 0.8, transform: `scale(${0.85 + 0.15 * k})` }} />
      <div style={{ position: 'absolute', left: sx - 400, width: 800, top: side === 'below' ? sy + R + 24 : sy - R - 110, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 72, color: C.ink }}>{label}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// C08 (P07, 13.8 s): A nest 1.20 · A pile of food 2.08 · 400 ants 3.67 · No ant has a map 8.00 · no ant knows… 9.31 · and no ant is in charge 11.17
// (narration word times) The ants are still in the nest: the frame is step 0; at "400 ants" a ring of off-white dots appears at the nest entrance (all 400 crowded inside, schematic)
// ---------------------------------------------------------------------------
export const C08_FRAMES = shotFrames('C08');
export function Ep001C08() {
  const f = useCurrentFrame();
  const s = simAt('c08', foraging, rules0, RULES_SEED, 0);
  const ants = ramp(f, 3.67 * FPS, 4.27 * FPS);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas
        draw={(ctx) => {
          drawForaging(ctx, s, WIDE, { ...LOOK, pulse: f / 30 });
          if (ants > 0) {
            // A ring of small dots at the nest entrance (screen coords), showing that all 400 are inside
            const [nx, ny] = toScreen(WIDE, s.p.nest.x, s.p.nest.y);
            ctx.fillStyle = C.ant;
            for (let i = 0; i < 90; i++) {
              const a = i * 2.39996, r = 74 + 26 * Math.sqrt((i % 30) / 30);
              ctx.globalAlpha = ants * 0.85;
              ctx.beginPath();
              ctx.arc(nx + r * Math.cos(a), ny + r * Math.sin(a), 5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
        }}
      />
      <Vignette strength={0.45} />
      <Spot cam={WIDE} x={s.p.nest.x} y={s.p.nest.y} r={70} label="nest" at={1.2 * FPS} />
      <Spot cam={WIDE} x={s.p.foods[0].x} y={s.p.foods[0].y} r={70} label="food" at={2.08 * FPS} />
      <Line at={3.67 * FPS} style={{ position: 'absolute', left: 320, width: 800, textAlign: 'center', top: 850, fontFamily: FONT.mono, fontSize: 72, fontWeight: 600, color: C.ink }}>400 ants</Line>
      <div style={{ position: 'absolute', left: 2380, top: 1240, fontFamily: FONT.sans, fontWeight: 700, fontSize: 84, color: C.muted, lineHeight: 1.35 }}>
        <Line at={8.0 * FPS}>no map</Line>
        <Line at={9.31 * FPS}>no knowledge of others</Line>
        <Line at={11.17 * FPS}>no one in charge</Line>
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C09 (P08–P09, 16.9 s): only wander on, ×4. The food flashes when an ant is on it: the first ant reaches it at sim 26.6 s (video 6.7 s), then on and off;
// at P09 "stumbles onto the food" (12.58 s) the sim is at 50.3 s, just as another ant arrives (50.5 s)
// ---------------------------------------------------------------------------
export const C09_FRAMES = shotFrames('C09');
const C09_SPEED = 4;
export function Ep001C09() {
  const f = useCurrentFrame();
  const s = simAt('c09', foraging, rules1, RULES_SEED, f * C09_SPEED);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas
        draw={(ctx) => {
          drawForaging(ctx, s, WIDE, { ...LOOK, pulse: f / 30 });
          // Stepping on food: count the ants inside the food radius right now and draw a bright ring
          const food = s.foods[0];
          let n = 0;
          for (let i = 0; i < s.n; i++) if ((s.x[i] - food.x) ** 2 + (s.y[i] - food.y) ** 2 <= (food.r + 4) ** 2) n++;
          if (n > 0) {
            const [fx, fy] = toScreen(WIDE, food.x, food.y);
            ctx.strokeStyle = C.food;
            ctx.lineWidth = 7;
            ctx.globalAlpha = Math.min(1, 0.55 + 0.2 * n);
            ctx.beginPath();
            ctx.arc(fx, fy, food.r * 2 + 34, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }}
      />
      <Vignette strength={0.45} />
      <RuleCard n={1} text="Wander" />
      <SpeedTag x={C09_SPEED} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C10 (P10–P11, 26.0 s)
//   0–6 s: wide shot ×4 (sim 0→24 s); 6–9 s ×1; 9–14.4 s ×2; from 14.4 s ×1 (sim = video + 25.2).
//   Ant 240 picks up food at sim 26.7 s (video 8.7 s, during the fourth sentence of P10), then carries it home
//   4.3–6.8 s: push in on 240 (zoom 3); 14.6–16.4 s: pull out and push in again onto 127 (picks up food at sim 39.7 s = video 14.5 s)
//   from 16.87 s (P11 "Many ants keep a running tally…"): an arrow above 127 pointing to the nest + path integration
// ---------------------------------------------------------------------------
export const C10_FRAMES = shotFrames('C10');
const C10_HERO_A = 240, C10_HERO_B = 127;
const C10_ZOOM = 3;
export const C10_CLOCK = clock([[0, 0], [6, 24], [9, 27], [14.4, 37.8], [C10_FRAMES / FPS, 37.8 + C10_FRAMES / FPS - 14.4]]);
export function Ep001C10() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const s = simAt('c10', foraging, rules2, RULES_SEED, C10_CLOCK.step(v));
  const camOn = (id: number): Camera => ({ x: s.x[id], y: s.y[id], zoom: C10_ZOOM });
  let cam: Camera;
  if (v < 4.3) cam = WIDE;
  else if (v < 6.8) cam = blendCam(WIDE, camOn(C10_HERO_A), ramp(v, 4.3, 6.8));
  else if (v < 14.6) cam = camOn(C10_HERO_A);
  else if (v < 16.4) cam = blendCam(camOn(C10_HERO_A), camOn(C10_HERO_B), ramp(v, 14.6, 16.4), 2.2);
  else cam = camOn(C10_HERO_B);
  const hero = v < 15.5 ? C10_HERO_A : C10_HERO_B;
  const arrow = ramp(v, 16.87, 17.57);
  // Arrow: starts at the ant and points to the nest, 300 px long on screen, starting 70 px from the ant
  const [ax, ay] = toScreen(cam, s.x[C10_HERO_B], s.y[C10_HERO_B]);
  const [nx, ny] = toScreen(cam, s.p.nest.x, s.p.nest.y);
  const ang = Math.atan2(ny - ay, nx - ax);
  const p0 = [ax + 70 * Math.cos(ang), ay + 70 * Math.sin(ang)], p1 = [ax + 370 * Math.cos(ang), ay + 370 * Math.sin(ang)];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas
        draw={(ctx) => {
          drawForaging(ctx, s, cam, { ...LOOK, pulse: f / 30, highlight: v >= 4.3 ? [hero] : undefined, dimOthers: 1 });
          if (arrow > 0) {
            ctx.save();
            ctx.globalAlpha = arrow;
            ctx.strokeStyle = C.ink;
            ctx.fillStyle = C.ink;
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.setLineDash([22, 16]);
            ctx.beginPath();
            ctx.moveTo(p0[0], p0[1]);
            ctx.lineTo(p1[0], p1[1]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(p1[0] + 34 * Math.cos(ang), p1[1] + 34 * Math.sin(ang));
            ctx.lineTo(p1[0] + 22 * Math.cos(ang + 2.2), p1[1] + 22 * Math.sin(ang + 2.2));
            ctx.lineTo(p1[0] + 22 * Math.cos(ang - 2.2), p1[1] + 22 * Math.sin(ang - 2.2));
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }}
      />
      <Vignette strength={0.45} />
      {arrow > 0 && (
        <div style={{ position: 'absolute', left: p1[0] - 400, width: 800, top: p1[1] + (Math.sin(ang) > 0 ? 40 : -120), textAlign: 'center', opacity: ramp(v, 17.37, 18.17), fontFamily: FONT.mono, fontSize: 72, fontWeight: 600, color: C.ink }}>
          path integration
        </div>
      )}
      <RuleCard n={2} text="Carry food home, mark the way" />
      <SpeedTag x={C10_CLOCK.speed(v)} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C11 (P13, 13.6 s): all four rules on (rules-3). Ant 310 steps onto a faint trail at sim 47.7 s (concentration ~0.9) and reaches the food at 53.6 s.
// Video 0→13.6 s maps to sim 41→54.6 s (×1), camera locked on it at zoom 7 (anatomical drawing):
// steps onto the faint trail at 6.7 s, is following the trail at "turn toward the stronger smell" (8.69 s), reaches the food at 12.6 s ("end:just more often than not").
// Three sensor points ahead (left / center / right, same distance and angle as the model): dot brightness = sensed concentration; shown from "smells the ground a little way ahead" (3.00 s)
// ---------------------------------------------------------------------------
export const C11_FRAMES = shotFrames('C11');
const C11_HERO = 310, C11_T0 = 41, C11_ZOOM = 7;
export function Ep001C11() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const s = simAt('c11', foraging, rules3, RULES_SEED, Math.round((C11_T0 + v) * 30));
  const id = C11_HERO;
  const cam: Camera = blendCam({ x: s.x[id], y: s.y[id], zoom: 2.5 }, { x: s.x[id], y: s.y[id], zoom: C11_ZOOM }, ramp(v, 0, 2.5));
  const probes = ramp(v, 3.0, 3.5);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas
        draw={(ctx) => {
          drawForaging(ctx, s, cam, { ...LOOK, pulse: f / 30, highlight: [id], dimOthers: 0.6 });
          if (probes > 0) drawProbes(ctx, s, id, cam, probes);
        }}
      />
      <Vignette strength={0.5} />
      <RuleCard n={3} text="Follow the scent" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

/** Three sensor points: thin lines to the head, dots from dark to bright by concentration (c / (c + 2)), the strongest one gets a ring */
export function drawProbes(ctx: CanvasRenderingContext2D, s: ForagingState, id: number, cam: Camera, k: number) {
  const p = s.p;
  const a = s.a[id];
  const pts = [-1, 0, 1].map((side) => {
    const b = a + side * p.sensorAngle;
    const wx = s.x[id] + p.sensorDist * Math.cos(b), wy = s.y[id] + p.sensorDist * Math.sin(b);
    return { side, wx, wy, c: sample(s.trail, wx, wy) };
  });
  const best = pts.reduce((m, q) => (q.c > m.c ? q : m), pts[0]);
  const [hx, hy] = toScreen(cam, s.x[id] + 6 * Math.cos(a), s.y[id] + 6 * Math.sin(a));
  ctx.save();
  ctx.globalAlpha = k;
  for (const q of pts) {
    const [sx, sy] = toScreen(cam, q.wx, q.wy);
    const lv = q.c / (q.c + 2);
    ctx.strokeStyle = 'rgba(237,232,223,0.35)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(${63 + 150 * lv},${193 + 59 * lv},${201 + 54 * lv},${0.25 + 0.75 * lv})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = q === best && best.c > 0.05 ? C.ink : 'rgba(237,232,223,0.5)';
    ctx.lineWidth = q === best && best.c > 0.05 ? 6 : 3;
    ctx.beginPath();
    ctx.arc(sx, sy, 46, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// C14 (P15, 6.9 s): rules-4-fade, starting at sim FADE_AT − 2 s, ×10. With deposit off only evaporation remains (half-life ~20 s); 6.9 s of video = 69 s, about a tenth of the trail is left
// ---------------------------------------------------------------------------
export const C14_FRAMES = shotFrames('C14');
const C14_SPEED = 10;
export function Ep001C14() {
  const f = useCurrentFrame();
  const s = simAt('c14', foraging, rules4Fade, RULES_SEED, (FADE_AT - 2) * 30 + f * C14_SPEED);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, WIDE, { ...LOOK, pulse: f / 30 })} />
      <Vignette strength={0.45} />
      <RuleCard n={4} text="Scent fades" />
      <SpeedTag x={C14_SPEED} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C15 (P16–P17, 16.2 s): four rule cards in a row, lit in turn with P16 (Wander 1.33 / Carry food home 2.17 / Follow the scent 4.33 / Let it fade 5.62 s);
// P17 (from 7.58 s): no leader 9.35 · no map 10.08 · no "find the shortest path" ("And no rule anywhere") 10.98
// ---------------------------------------------------------------------------
export const C15_FRAMES = shotFrames('C15');
const RULES = [
  { n: 1, text: 'Wander', at: 1.33 },
  { n: 2, text: 'Carry food home, mark the way', at: 2.17 },
  { n: 3, text: 'Follow the scent', at: 4.33 },
  { n: 4, text: 'Scent fades', at: 5.62 },
];
export function Ep001C15() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const w = 820, gap = 60, x0 = (W - 4 * w - 3 * gap) / 2;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {RULES.map((r, i) => {
        const lit = ramp(v, r.at, r.at + 0.35);
        return (
          <div key={r.n} style={{ position: 'absolute', left: x0 + i * (w + gap), top: 560, width: w, height: 520, boxSizing: 'border-box', borderRadius: 32, background: C.bgRaise, border: `5px solid ${lit > 0.5 ? C.trail : C.grid}`, padding: '60px 56px', opacity: 0.45 + 0.55 * lit, transform: `translateY(${(1 - lit) * 20}px)` }}>
            <div style={{ fontFamily: FONT.mono, fontSize: 56, fontWeight: 600, color: C.trail, letterSpacing: 4, textTransform: 'uppercase' }}>Rule {r.n}</div>
            <div style={{ fontFamily: FONT.sans, fontSize: 84, fontWeight: 800, color: C.ink, lineHeight: 1.1, marginTop: 30, letterSpacing: -1 }}>{r.text}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1260, display: 'flex', justifyContent: 'center', gap: 80, fontFamily: FONT.sans, fontWeight: 700, fontSize: 84, color: C.muted }}>
        <Line at={9.35 * FPS}>no leader</Line>
        <Line at={10.08 * FPS}>no map</Line>
        <Line at={10.98 * FPS}>no “find the shortest path”</Line>
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C13 (P14, 12.6 s): choice-function diagram. n = 1 (0.4 s) and n = 4 (1.4 s) are drawn first as grey lines, n = 2 (2.5 s) in bold cyan;
// at 6.43 s ("…found that a value of about two fits") the n = 2 parameter label and the source appear; at 9.60 s ("Hold on to that number") the n = 2 label briefly scales up
// ---------------------------------------------------------------------------
export const C13_FRAMES = shotFrames('C13');
export function Ep001C13() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const pop = 1 + 0.12 * Math.max(0, Math.sin(Math.PI * ramp(v, 9.6, 10.2)));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <ChoiceCurve x={1000} y={300} size={1240} curves={[{ n: 1, at: 0.4 * FPS }, { n: 4, at: 1.4 * FPS }, { n: 2, at: 2.5 * FPS }]} highlight={2} />
      <Line at={6.43 * FPS} style={{ position: 'absolute', left: 2340, top: 900 }}>
        <div style={{ fontFamily: FONT.mono, fontSize: 120, fontWeight: 600, color: C.trail, transform: `scale(${pop})`, transformOrigin: '0 50%' }}>n ≈ 2</div>
        <div style={{ fontFamily: FONT.sans, fontSize: 64, fontWeight: 700, color: C.muted, marginTop: 24, maxWidth: 1050, lineHeight: 1.2 }}>fits real Argentine ants</div>
      </Line>
      {v >= 6.43 && <SourceTag text="RESEARCHERS' MODEL · Deneubourg et al. 1990" />}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
