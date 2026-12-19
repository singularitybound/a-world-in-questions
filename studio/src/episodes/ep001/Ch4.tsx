/**
 * EP001 chapter 4 "The run" (C16, C19–C21). Scenes: open field open-hero (seed 4), wall wall-hero.
 *   Ep001C16 — P18–P23: from chaos to a trail. P20 pushes in on an ant (375) that "steps onto a faint trail, follows it, reaches the food"; P22–P23 pull out, ×20, the first climax
 *   Ep001C19 — P25–P26: follow one ant (352) from nest to food. No pheromone drawn in close-up (she can't see the trail); sensor points appear only at "slightly stronger on the left";
 *                        at "The road exists only when you zoom out" the camera pulls out in one move, and only then do the trail and other ants fade in
 *   Ep001C20 — P27: wall scene at step 0 + prediction pause Which side will they pick?
 *   Ep001C21 — P27a–P28: wall scene at ×20; early on both sides have traces, then the short side brightens and the long side fades
 * Times are in-shot seconds on the narration timeline (timing.ts); a cue = when that sentence starts. Speed changes use clock() from lib/timeline.ts:
 * breakpoints are written at cues; clock() turns each segment's speed into an integer the tag can show (integer steps per frame, so the tag shows the true speed-up).
 * Picking ants: scripts/find-ants.ts joins hero 40 110 (375: steps onto a faint trail of concentration 0.7 at 48.3 s, reaches food at 55.6 s), pickups hero 214 222 (352).
 */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { foraging } from '../../../../engine/models/foraging.ts';
import { openHero } from '../../../../episodes/ep001-ants/build/config/open-hero.ts';
import { wallHero } from '../../../../episodes/ep001-ants/build/config/wall-hero.ts';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { Vignette, SpeedTag, Grain } from '../../components/Frame.tsx';
import { PredictPause } from '../../components/Cards.tsx';
import { drawForaging, defaultLook, blendCam, type Camera } from '../../draw/foraging.ts';
import { simAt } from '../../lib/useSim.ts';
import { clock } from '../../lib/timeline.ts';
import { shotFrames } from './timing.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { WALL_TRAIL_SCALE } from './Keyframes.tsx';
import { drawProbes } from './Ch3.tsx';

const WIDE: Camera = { x: 960, y: 540, zoom: 1 };
const LOOK = { ...defaultLook, trailScale: 7 };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

// ---------------------------------------------------------------------------
// C16 (P18–P23, 36.6 s) schedule (video seconds → sim seconds; the speed on the tag is computed by clock() and is always the true value):
//   0–13.1 s → 0–48.3 s (×3 then ×4): P18–P19 chaos, a few ants find food and head home, leaving thin, wobbly traces
//   P20 "Then something small happens" (10.1 s): 10.1–11.8 s push in on ant 375;
//       "crosses one of those trails" (13.1 s) = sim 48.3 s, it steps onto a faint trail; "ends up at the food" (15.8 s) = sim 55.6 s, reaches the food, then carries it home
//   15.8–20.84 s (×2): carrying it home
//   20.84–29.28 s (×6): P21 the trail thickens bit by bit. 20.84–23.7 s pull back to a medium shot (zoom 1.6)
//   29.28–36.6 s (×20): P22 "And then it happens" (29.28 s) first climax, pull back to the full view; P23 last 4 s are picture and music only
// ---------------------------------------------------------------------------
export const C16_CLOCK = clock([[0, 0], [13.1, 48.3], [15.8, 55.6], [20.84, 66], [29.28, 116.6], [36.6, 263]]);
export const C16_FRAMES = shotFrames('C16');
const C16_HERO = 375;
const C16_MID: Camera = { x: 940, y: 500, zoom: 1.6 };
export function Ep001C16() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const s = simAt('c16', foraging, openHero.params, openHero.seed, C16_CLOCK.step(v));
  const on: Camera = { x: s.x[C16_HERO], y: s.y[C16_HERO], zoom: 3.5 };
  let cam: Camera;
  if (v < 10.1) cam = WIDE;
  else if (v < 11.8) cam = blendCam(WIDE, on, ramp(v, 10.1, 11.8));
  else if (v < 20.84) cam = on;
  else if (v < 23.7) cam = blendCam(on, C16_MID, ramp(v, 20.84, 23.7));
  else if (v < 29.28) cam = C16_MID;
  else cam = blendCam(C16_MID, WIDE, ramp(v, 29.28, 32.3));
  const ring = v >= 10.1 && v < 23.7;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, cam, { ...LOOK, pulse: f / 30, highlight: ring ? [C16_HERO] : undefined, dimOthers: 1 })} />
      <Vignette strength={0.45} />
      <SpeedTag x={C16_CLOCK.speed(v)} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C19 (P25–P26, 22.8 s): follow ant 352 at ×1. Starts at sim 201.3 s (just out of the nest); reaches the food and turns around at 214.1 s (video 12.8 s).
// "No road from where she stands": in close-up (zoom 6) no pheromone is drawn and other ants are dimmed to 0.15, leaving only her;
// from 5.82 s ("Just a smell that's slightly stronger on the left") three sensor points appear (drawn as in C11), the only place viewers get to "smell" the scent;
// from 11.21 s ("The road exists only when you zoom out") a 2.5 s pull-out to the full view, pheromone and other ants fade in together - the road only appears when you zoom out.
// P26 (from 14.5 s) the full view holds on the trail; at 15.88 s ("self-organization") a line of text appears.
// ---------------------------------------------------------------------------
export const C19_FRAMES = shotFrames('C19');
const C19_HERO = 352, C19_T0 = 201.3;
export const C19_CLOCK = clock([[0, C19_T0], [C19_FRAMES / FPS, C19_T0 + C19_FRAMES / FPS]]);
export function Ep001C19() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const s = simAt('c19', foraging, openHero.params, openHero.seed, C19_CLOCK.step(v));
  const on: Camera = { x: s.x[C19_HERO], y: s.y[C19_HERO], zoom: 6 };
  const u = ramp(v, 11.21, 13.71);
  const cam = u <= 0 ? on : blendCam(on, WIDE, u);
  const reveal = u * u;
  const probes = ramp(v, 5.82, 6.32) * (1 - ramp(v, 11.21, 11.71));
  const word = ramp(v, 15.88, 16.48);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas
        draw={(ctx) => {
          drawForaging(ctx, s, cam, { ...LOOK, pulse: f / 30, highlight: v < 13.71 ? [C19_HERO] : undefined, dimOthers: 0.15 + 0.85 * reveal, trailOpacity: reveal });
          if (probes > 0) drawProbes(ctx, s, C19_HERO, cam, probes);
        }}
      />
      <Vignette strength={0.5} />
      <SpeedTag x={C19_CLOCK.speed(v)} />
      {word > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', opacity: word, transform: `translateY(${(1 - word) * 30}px)`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 120, color: C.ink, letterSpacing: -1 }}>
          self-organization
        </div>
      )}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C20 (P27 2.7 s + 2.5 s prediction pause + gap): wall scene at step 0 (no ant has left yet). At 1.53 s ("Which side will they pick?") the question appears,
// once the question ends (2.72 s) the progress bar starts and runs for 2.5 s (as long as the pause)
// ---------------------------------------------------------------------------
export const C20_FRAMES = shotFrames('C20');
export function Ep001C20() {
  const f = useCurrentFrame();
  const s = simAt('c20', foraging, wallHero.params, wallHero.seed, 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, WIDE, { ...defaultLook, trailScale: WALL_TRAIL_SCALE, pulse: f / 30 })} />
      <Vignette strength={0.45} />
      <PredictPause start={Math.round(1.53 * FPS)} barAt={Math.round(2.72 * FPS)} dur={75} question="Which side will they pick?" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C21 (P27a–P28, 10.8 s): wall scene at ×20 running from 0 to 217 s. "Early on, ants find their way around both ends" (0 s) covers sim 0–50 s;
// after "over the next few minutes…" (4.5 s, sim 90 s) the short side brightens and the long side fades (SIM-wall: the trail forms at 90–120 s)
// ---------------------------------------------------------------------------
export const C21_FRAMES = shotFrames('C21');
export const C21_CLOCK = clock([[0, 0], [C21_FRAMES / FPS, 20 * C21_FRAMES / FPS]]);
export function Ep001C21() {
  const f = useCurrentFrame();
  const s = simAt('c21', foraging, wallHero.params, wallHero.seed, C21_CLOCK.step(f / FPS));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, WIDE, { ...defaultLook, trailScale: WALL_TRAIL_SCALE, pulse: f / 30 })} />
      <Vignette strength={0.45} />
      <SpeedTag x={C21_CLOCK.speed(f / FPS)} time={s.t} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
