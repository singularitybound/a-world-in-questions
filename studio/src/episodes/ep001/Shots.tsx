/**
 * EP001 final shots, one component per shot (Keyframes.tsx holds the style frames, and the cold open C01 still lives there).
 *   Ep001C02 -- P02: the cold-open wide shot keeps running at ×20; the dots merge into a river that hugs the lower (short) side of the wall. Keeps the tilted perspective C01 ends on
 *   Ep001C04 -- P03 second half: line drawing of the shortcut variant, short branch inserted after 30 minutes, counter 16 / 18
 *   Ep001C05 -- P03a: back to the river, push in on one ordinary ant
 *   Ep001C06 -- P04–P05: three option cards + prediction pause
 *   Ep001C12 -- P13a: split screen, follow on / off
 *   Ep001C17 -- P24: open field + live curve (mean of 50 runs, 69% / 94%)
 *   Ep001C18 -- P24a: reveal C, strike out B, crown turns into an egg, finally strike out A
 *   Ep001C22 -- P29: 8-panel wall scene (one random seed per panel), counter 50 / 50 short side
 *   Ep001C25 -- P36–P41: split screen evaporation on / off, food relocates, delivery counters
 *   Ep001C26 -- P42: three panels n = 1 / 2 / 4, highlighted as the narration names them
 *   Ep001C03 -- P03 first half: hard cut to a schematic of the real experiment (warm line-art double bridge), short branch lights up, counter 14 / 14
 * Times are seconds within the shot on the narration timeline (timing.ts); a cue = the moment that sentence starts. Speed tags always show the true speed-up (clock()).
 */
import type { ReactNode } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { foraging } from '../../../../engine/models/foraging.ts';
import { wallHero } from '../../../../episodes/ep001-ants/build/config/wall-hero.ts';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { SourceTag, Vignette, SpeedTag, Grain, Tilt } from '../../components/Frame.tsx';
import { RealBridge, defaultPShort } from '../../components/RealBridge.tsx';
import { Counter } from '../../components/Counter.tsx';
import { SimGrid, gridCells, type GridLayout } from '../../components/SimGrid.tsx';
import { LiveChart } from '../../components/LiveChart.tsx';
import { openHero } from '../../../../episodes/ep001-ants/build/config/open-hero.ts';
import emergence from '../../../../episodes/ep001-ants/build/data/sim-emergence-open.json';
import { SplitScreen, splitLayout } from '../../components/SplitScreen.tsx';
import { noEvapParams, NOEVAP_SEED } from '../../../../episodes/ep001-ants/build/config/no-evap.ts';
import { nSweepParams, NSWEEP_SEED } from '../../../../episodes/ep001-ants/build/config/n-sweep.ts';
import { followOn, followOff } from '../../../../episodes/ep001-ants/build/config/follow.ts';
import { OptionCards, PredictPause, CrownIcon, ScoutIcon, NoOneIcon, EggIcon, type CardState } from '../../components/Cards.tsx';
import { wallGrid } from '../../../../episodes/ep001-ants/build/config/wall-grid.ts';
import { drawForaging, defaultLook } from '../../draw/foraging.ts';
import { simAt } from '../../lib/useSim.ts';
import { clock } from '../../lib/timeline.ts';
import { shotFrames } from './timing.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { COLD_T0, COLD_END, COLD_FRAMES, WALL_TRAIL_SCALE } from './Keyframes.tsx';


// C02 (P02, 6.9 s): continues from the step after C01's last frame (t ≈ 18 s), 20 steps per frame = ×20, runs to t ≈ 157 s
export const C02_FRAMES = shotFrames('C02');
const C02_SPEED = 20;
const C02_START = COLD_T0 + COLD_FRAMES;

export function Ep001C02() {
  const f = useCurrentFrame();
  const s = simAt('c02', foraging, wallHero.params, wallHero.seed, C02_START + f * C02_SPEED);
  const cam = { x: COLD_END.x, y: COLD_END.y, zoom: COLD_END.zoom };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Tilt deg={COLD_END.deg} render={() => <SimCanvas draw={(ctx) => drawForaging(ctx, s, cam, { ...defaultLook, trailScale: WALL_TRAIL_SCALE, pulse: f / 30 })} />} />
      <Vignette strength={0.6} />
      <Grain />
      <SpeedTag x={C02_SPEED} />
    </AbsoluteFill>
  );
}

// C03 (first half of P03, 5.8 s): hard cut. The line drawing is complete on the first frame (no draw-on animation); the probability of picking the short branch rises to 97% between 0.9 and 3.6 s;
// the counter fades in at "they picked the shorter route" (3.29 s), counts up, and tops out at 14 on the last "14" of "14 times out of 14" (5.62 s)
// (Goss 1989: all 14 colonies mainly used the short branch)
export const C03_FRAMES = shotFrames('C03');
const C03_PSHORT = (x: number) => defaultPShort(x / 0.75);

export function Ep001C03() {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <RealBridge t={t} pShort={C03_PSHORT} />
      {/* Counter fades in and starts counting at 3.29 s (at the hard cut the frame shows only the line drawing and the source tag) */}
      <div style={{ opacity: interpolate(t, [3.29, 3.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        <Counter value={interpolate(t, [3.29, 5.62], [0, 14], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} total={14} x={3480} y={1500} caption="colonies · short branch" />
      </div>
      <SourceTag text="REAL EXPERIMENT · Goss et al. 1989" kind="real" />
      {/* The real experiment takes tens of minutes (F06: food found in 5–10 minutes, one branch dominates a few minutes later); here it plays out in a few seconds */}
      <SpeedTag text="sped up" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C22 (P29, 13.8 s): 8-panel wall scene, one random seed per panel. The opening is trimmed (it used to fast-forward 0→190 s at about ×64 in the first 3 s);
// it starts right as the trails form: simulation from 111 s at ×20; the counter fades in and starts counting at "All 50 times" (2.96 s),
// reaches 50 at "end:most of the traffic ended up on the shorter side" (6.45 s) exactly as the simulation hits 240 s, then holds on the last frame (including a 1.5 s reveal pause)
// ---------------------------------------------------------------------------
export const C22_FRAMES = shotFrames('C22');
const C22_RUN = Math.round(6.45 * FPS);
const C22_T0 = 240 - (20 * C22_RUN) / FPS;
export const C22_CLOCK = clock([[0, C22_T0], [C22_RUN / FPS, 240], [C22_FRAMES / FPS, 240]]);
const GRID = { x: 100, y: 300, cols: 4, rows: 2, cellW: 880, cellH: 495, gap: 40 };

export function Ep001C22({ res = 1 }: { res?: number }) {
  const f = useCurrentFrame();
  const step = C22_CLOCK.step(f / FPS);
  const states = wallGrid.seeds.map((sd) => simAt(`c22-${sd}`, foraging, wallGrid.params, sd, step));
  const cam = { x: 960, y: 540, zoom: 1 };
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimGrid layout={GRID} n={8} res={res} draw={(ctx, i) => drawForaging(ctx, states[i], cam, { ...defaultLook, trailScale: WALL_TRAIL_SCALE, pulse: f / 30 })} />
      <SpeedTag x={C22_CLOCK.speed(t)} paused={C22_CLOCK.speed(t) === 0} />
      {/* Counter: fades in and starts at "All 50 times" (2.96 s), reaches 50 / 50 at 6.45 s */}
      <div style={{ opacity: interpolate(t, [2.8, 3.1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        <Counter value={interpolate(t, [2.96, 6.45], [0, 50], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} total={50} x={3740} y={1380} caption="short side" color={C.trail} />
      </div>
      <div style={{ position: 'absolute', left: GRID.x, top: GRID.y + 2 * GRID.cellH + GRID.gap + 50, fontFamily: FONT.mono, fontSize: 56, color: C.muted, letterSpacing: 1 }}>each panel = one random seed</div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C06 (P04–P05, 13.2 s): the three option cards pop in with the three questions ("Is it the Queen" 0.91 s, "Is it a few experienced scouts" 3.05 s,
// "Or is it no one" 5.99 s); "Hold on to your answer" (8.62 s) dims into the prediction pause; when the question ends (9.55 s) the progress bar runs for 2.5 s
// C18 (P24a): the cards return, C lights up and A/B dim; B is struck out when "scouts" is said; on the last sentence A's crown turns into an egg
// Frame numbers follow the narration's word timings
// ---------------------------------------------------------------------------
export const C06_FRAMES = shotFrames('C06');
const C06_AT = { A: Math.round(0.91 * FPS), B: Math.round(3.05 * FPS), C: Math.round(5.99 * FPS), pause: Math.round(8.62 * FPS), bar: Math.round(9.55 * FPS) };
const OPTIONS = (crown: ReactNode, at: { A: number; B: number; C: number }) => [
  { key: 'A', text: 'The queen gives orders', icon: crown, at: at.A },
  { key: 'B', text: 'Experienced scouts lead', icon: <ScoutIcon />, at: at.B },
  { key: 'C', text: 'No one', icon: <NoOneIcon />, at: at.C },
];

export function Ep001C06() {
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <OptionCards options={OPTIONS(<CrownIcon />, C06_AT)} />
      <PredictPause start={C06_AT.pause} barAt={C06_AT.bar} dur={75} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

export const C18_FRAMES = shotFrames('C18');
// 0.46 s "if your guess was C" → C lights up; 5.55 s "Not in our colony" → strike out B;
// 13.04 s "the queen lays eggs" → crown turns into egg; 14.48 s "She doesn't give orders" → strike out A (both wrong options are treated the same way)
const C18_AT = { lit: Math.round(0.46 * FPS), scouts: Math.round(5.55 * FPS), egg: Math.round(13.04 * FPS), queen: Math.round(14.48 * FPS) };

export function Ep001C18() {
  const f = useCurrentFrame();
  const egg = interpolate(f, [C18_AT.egg, C18_AT.egg + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const icon = (
    <div style={{ position: 'relative', width: 221, height: 170 }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - egg }}><CrownIcon /></div>
      <div style={{ position: 'absolute', inset: 0, opacity: egg }}><EggIcon /></div>
    </div>
  );
  const state = (i: number): CardState => {
    if (f < C18_AT.lit) return 'normal';
    if (i === 2) return 'lit';
    if (i === 1 && f >= C18_AT.scouts) return 'struck';
    if (i === 0 && f >= C18_AT.queen) return 'struck';
    return 'dim';
  };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <OptionCards options={OPTIONS(icon, { A: -30, B: -30, C: -30 })} state={state} struckAt={{ 0: C18_AT.queen, 1: C18_AT.scouts }} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C12 (P13a, 7.0 s): split screen, left follow on (cyan), right follow off (lilac). Same seed at ×20 the whole time, ≈ 139 s at the end of the shot.
// (The narration for this part is only 2.8 s, followed by 4 s of silence; the simulation keeps running through the whole shot)
// ---------------------------------------------------------------------------
export const C12_FRAMES = shotFrames('C12');
export const C12_CLOCK = clock([[0, 0], [C12_FRAMES / FPS, (20 * C12_FRAMES) / FPS]]);
/**
 * Both sides use the same brightness scale 22 (default 3). At 140 s, ants carrying food home on the off side still lay scent but nobody follows it: concentration p90 4.6, max 12;
 * at the default scale 4.6 already renders at 78% brightness and looks like "a trail is forming on the right too". At 22 the right stays ≤ 42%, the left main trail (p90 68, p99 124) ≥ 95%.
 */
const C12_TRAIL_SCALE = 22;

export function Ep001C12({ res = 1 }: { res?: number }) {
  const f = useCurrentFrame();
  const step = C12_CLOCK.step(f / FPS);
  const sims = [
    simAt('c12-on', foraging, followOn.params, followOn.seed, step),
    simAt('c12-off', foraging, followOff.params, followOff.seed, step),
  ];
  const cam = { x: 960, y: 540, zoom: 1 };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SplitScreen
        res={res}
        panels={[
          { label: 'follow scent: on', color: C.trail },
          { label: 'follow scent: off', color: C.lilac },
        ]}
        draw={(ctx, i) => drawForaging(ctx, sims[i], cam, { ...defaultLook, trailScale: C12_TRAIL_SCALE, pulse: f / 30 })}
      />
      <SpeedTag x={C12_CLOCK.speed(f / FPS)} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C17 (P24, 10.9 s): left, open field (open-hero seed 4) runs 0 → 240 s (×45, 5.33 s); right, the curve draws in sync; then it holds.
// The curve is the mean of 50 seeds (with a min–max band), not the single seed on the left: the narration's "about 70%" and "over 90%" are 50-run means.
// ×45 puts "two minutes" (69%) at 2.67 s ("on one single trail" (2.70 s)) and "four minutes" (94%) at 5.33 s ("more than nine in ten" (5.33 s)).
// ---------------------------------------------------------------------------
const C17_RUN = 160; // 5.33 s: 160 frames × 45 / 30 = 240 s
export const C17_FRAMES = shotFrames('C17');
export const C17_CLOCK = clock([[0, 0], [C17_RUN / FPS, 240], [C17_FRAMES / FPS, 240]]);
const C17_SIM: GridLayout = { x: 90, y: 330, cols: 1, rows: 1, cellW: 2240, cellH: 1260, gap: 0 };

export function Ep001C17({ res = 1 }: { res?: number }) {
  const f = useCurrentFrame();
  const step = C17_CLOCK.step(f / FPS);
  const s = simAt('c17', foraging, openHero.params, openHero.seed, step);
  const tNow = step * openHero.params.dt;
  const cam = { x: 960, y: 540, zoom: 1 };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimGrid layout={C17_SIM} n={1} res={res} draw={(ctx) => drawForaging(ctx, s, cam, { ...defaultLook, trailScale: 7, pulse: f / 30 })} />
      <LiveChart
        x={2580}
        y={560}
        w={1120}
        h={860}
        data={emergence}
        tNow={tNow}
        tMax={240}
        label="ants on one trail"
        markers={[
          { t: 120, label: '69%' },
          { t: 240, label: '94%' },
        ]}
        xTicks={[
          { t: 0, label: '0' },
          { t: 120, label: '2 min' },
          { t: 240, label: '4 min' },
        ]}
        caption="mean of 50 runs · band: min–max"
      />
      <SpeedTag x={C17_CLOCK.speed(f / FPS)} time={tNow} paused={C17_CLOCK.speed(f / FPS) === 0} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C25 (P36–P41, 42.3 s): split screen, left evaporation on (cyan), right off (lilac), seed 3. Schedule (video s → sim s):
//   0–14.04 s (P36–P37) sim 0→100 s; 14.04 s (P38 "At first") – 18.98 s ("both sides form trails") →150 s;
//   18.98 s (P39 "Now the food runs out") relocation exactly at 150 s; 18.98–29.09 s (P40 first half, "old trail fades... new trail") →270 s (for seed 3, B deliveries ramp up in the 2nd minute after relocation);
//   29.09 s (P40 second half, "On the right, the old trail never fades") – 35.18 s →400 s; 35.18 s (P41) – 41.1 s →450 s, then hold.
// The two "new food delivered" counters fade in at 31.81 s ("The colony keeps marching to an empty spot") and accumulate live (final: left 2,997, right 30).
// Both sides use brightness scale 22 (split screens share one scale). Speed tags are computed by clock() and show true values.
// ---------------------------------------------------------------------------
export const C25_FRAMES = shotFrames('C25');
export const C25_CLOCK = clock([[0, 0], [14.04, 100], [18.98, 150], [29.09, 270], [35.18, 400], [41.1, 450], [C25_FRAMES / FPS, 450]]);

export function Ep001C25({ res = 1 }: { res?: number }) {
  const f = useCurrentFrame();
  const v = f / FPS;
  const step = C25_CLOCK.step(v);
  const sims = [
    simAt('c25-on', foraging, noEvapParams(true), NOEVAP_SEED, step),
    simAt('c25-off', foraging, noEvapParams(false), NOEVAP_SEED, step),
  ];
  const cam = { x: 960, y: 540, zoom: 1 };
  const g = splitLayout(2);
  const cells = gridCells(g);
  const cIn = interpolate(v, [31.81, 32.81], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sp = C25_CLOCK.speed(v);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SplitScreen
        res={res}
        layout={g}
        panels={[
          { label: 'scent fades', color: C.trail },
          { label: 'scent never fades', color: C.lilac },
        ]}
        draw={(ctx, i) => drawForaging(ctx, sims[i], cam, { ...defaultLook, trailScale: 22, pulse: f / 30 })}
      />
      <SpeedTag x={sp} paused={sp === 0} />
      {cIn > 0 &&
        sims.map((s, i) => (
          <div key={i} style={{ opacity: cIn }}>
            <Counter value={s.deliveredBy.B ?? 0} x={cells[i].x + cells[i].w} y={cells[i].y + cells[i].h + 30} color={i === 0 ? C.trail : C.lilac} caption="new food delivered" size={96} />
          </div>
        ))}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C26 (P42, 23.1 s): three panels n = 1 / 2 / 4, seed 49, followK = 8 (noted in the video description). ×20 runs 0→360 s (18 s), then holds.
// The narration names them in order: small n first ("Turn it down…"), then large n ("Turn it up…"), finally the sweet spot. The named panel is lit, the others dimmed:
//   0–3.83 s all lit; from "Turn it down" (3.83 s) n = 1; from "Turn it up" (8.11 s) n = 4; from "Somewhere in between" (12.73 s) n = 2.
//   The nearby food appears at sim second 90 = video 4.5 s.
// ---------------------------------------------------------------------------
const C26_RUN = 18 * FPS;
export const C26_FRAMES = shotFrames('C26');
export const C26_CLOCK = clock([[0, 0], [C26_RUN / FPS, 360], [C26_FRAMES / FPS, 360]]);
const C26_NS = [1, 2, 4];
const C26_FOCUS: [number, number | null][] = [[0, null], [3.83, 0], [8.11, 2], [12.73, 1]];

export function Ep001C26({ res = 1 }: { res?: number }) {
  const f = useCurrentFrame();
  const v = f / FPS;
  const step = C26_CLOCK.step(v);
  const sims = C26_NS.map((n) => simAt(`c26-n${n}`, foraging, nSweepParams(n), NSWEEP_SEED, step));
  const cam = { x: 960, y: 540, zoom: 1 };
  // Named panel: 0.4 s transition on each switch
  const focus = (i: number) => {
    let k = 1;
    for (let j = 0; j < C26_FOCUS.length; j++) {
      const [t0, who] = C26_FOCUS[j];
      const target = who === null ? 1 : who === i ? 1 : 0;
      const a = interpolate(v, [t0, t0 + 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      k = k + (target - k) * a;
    }
    return k;
  };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SplitScreen
        res={res}
        focus={focus}
        panels={C26_NS.map((n) => ({ label: `n = ${n}`, color: n === 2 ? C.trail : C.ink }))}
        draw={(ctx, i) => drawForaging(ctx, sims[i], cam, { ...defaultLook, trailScale: 22, pulse: f / 30 })}
      />
      <SpeedTag x={C26_CLOCK.speed(v)} paused={C26_CLOCK.speed(v) === 0} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C04 (P03 second half, 7.9 s): same line drawing, shortcut variant (F08: the short branch was added only 30 minutes into the experiment; only 2 of 18 colonies switched to it).
//   0–2.3 s long branch only, a timer ring at top left fills up "30 min"; when "…one small change" ends (2.3 s) the short branch fades in with a dashed box (newly added); ants still almost all take the long branch.
//   Counter fades in and starts at "got stuck on the long way" (3.71 s), reaches 16 / 18 on the "18" of "16 times out of 18" (6.41 s),
//   caption "colonies stuck on the long branch" (F08a)
//   narration "Then, with one small change, the same kind of colony got stuck on the long way, sixteen times out of eighteen."
// ---------------------------------------------------------------------------
export const C04_FRAMES = shotFrames('C04');
const C04_INSERT = 2.3;
export function Ep001C04() {
  const f = useCurrentFrame();
  const t = f / FPS;
  const clock = Math.min(1, t / C04_INSERT);
  const ins = interpolate(t, [C04_INSERT, C04_INSERT + 0.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const R = 110, cx = 560, cy = 640;
  const arc = (u: number) => {
    const a = -Math.PI / 2 + u * Math.PI * 2 * 0.9999;
    return `M${cx},${cy - R} A${R},${R} 0 ${u > 0.5 ? 1 : 0} 1 ${cx + R * Math.cos(a)},${cy + R * Math.sin(a)}`;
  };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <RealBridge t={t + 6} pShort={() => 0.04} glow={() => 0} showShort={t >= C04_INSERT} shortAlpha={ins} newOutline />
      <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.grid} strokeWidth={10} />
        {clock > 0 && <path d={arc(clock)} fill="none" stroke={C.food} strokeWidth={10} strokeLinecap="round" />}
        <text x={cx} y={cy + 22} textAnchor="middle" fontFamily={FONT.mono} fontWeight={600} fontSize={60} fill={C.ink}>{Math.round(clock * 30)} min</text>
      </svg>
      {ins > 0 && (
        <div style={{ position: 'absolute', left: 1500, top: 1610, width: 840, textAlign: 'center', opacity: ins, fontFamily: FONT.mono, fontSize: 60, fontWeight: 600, color: C.muted }}>short branch added</div>
      )}
      <div style={{ opacity: interpolate(t, [3.5, 3.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        <Counter value={interpolate(t, [3.71, 6.41], [0, 16], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} total={18} x={3480} y={1500} caption="colonies stuck on the long branch" />
      </div>
      <SourceTag text="REAL EXPERIMENT · Goss et al. 1989" kind="real" />
      <SpeedTag text="sped up" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C05 (P03a, 4.6 s): back to C02's river (wall scene, sim 200 s, same 30° tilt), push in on one ordinary carrier ant (thin white ring).
// The hero is picked on the first frame: the food-carrying ant closest to (700, 780), just outside the lower corner of the wall. ×1.
// ---------------------------------------------------------------------------
export const C05_FRAMES = shotFrames('C05');
const C05_T0 = 200 * 30;
export function Ep001C05() {
  const f = useCurrentFrame();
  const s0 = simAt('c05', foraging, wallHero.params, wallHero.seed, C05_T0);
  let hero = 0, best = Infinity;
  for (let i = 0; i < s0.n; i++) {
    if (s0.mode[i] === 0) continue;
    const d = (s0.x[i] - 700) ** 2 + (s0.y[i] - 780) ** 2;
    if (d < best) { best = d; hero = i; }
  }
  const s = simAt('c05', foraging, wallHero.params, wallHero.seed, C05_T0 + f);
  const u = interpolate(f, [0, C05_FRAMES - 1], [0, 1]);
  const e = u * u * (3 - 2 * u);
  const z = Math.exp(Math.log(COLD_END.zoom) + (Math.log(4) - Math.log(COLD_END.zoom)) * e);
  const cam = { x: COLD_END.x + (s.x[hero] - COLD_END.x) * e, y: COLD_END.y + (s.y[hero] - COLD_END.y) * e, zoom: z };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Tilt deg={COLD_END.deg * (1 - e)} render={() => <SimCanvas draw={(ctx) => drawForaging(ctx, s, cam, { ...defaultLook, trailScale: WALL_TRAIL_SCALE, pulse: f / 30, highlight: [hero], dimOthers: 1 })} />} />
      <Vignette strength={0.55} />
      <SpeedTag x={1} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
