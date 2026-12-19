/**
 * EP001 keyframe samples (style frames that settle the look before the full shots are built):
 *   Ep001ColdOpen       -- C01 cold open (complete 9 s shot): steady pull-back from a close-up of one ant, the wall enters from the frame edge, finally the wide shot appears and tilts into perspective
 *   Ep001KfClimax       -- C16 P22 climax: trail forms, top-down wide shot
 *   Ep001KfClimaxTilt   -- same frame, tilted-perspective version
 *   Ep001KfLockLoop     -- C43 P63 option A: callback to the P31 loop diagram, spinning brighter; two scent gauges on the right
 *   Ep001KfLockSplit    -- C43 P63 option B: double-bridge simulation on the left (long branch glowing, new short branch dark), two scent gauges on the right
 * These compositions will be replaced by the real shot components; the rendering and parameters are settled here first.
 */
import type { ReactElement } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { foraging, initForaging, stepForaging, type ForagingState } from '../../../../engine/models/foraging.ts';
import { bridge, defaultBridge, bridgeLayout, type BridgeParams } from '../../../../engine/models/bridge.ts';
import { wallHero } from '../../../../episodes/ep001-ants/build/config/wall-hero.ts';
import { openHero } from '../../../../episodes/ep001-ants/build/config/open-hero.ts';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { SourceTag, Vignette, SpeedTag, Grain, Tilt } from '../../components/Frame.tsx';
import { LoopDiagram } from '../../components/LoopDiagram.tsx';
import { drawForaging, defaultLook } from '../../draw/foraging.ts';
import { smooth } from '../../draw/common.ts';
import { drawBridge } from '../../draw/bridge.ts';
import { simAt } from '../../lib/useSim.ts';
import { C, FONT } from '../../lib/theme.ts';
import { shotFrames } from './timing.ts';

const STEPS_PER_SEC = 30; // dt = 1/30

/**
 * Pheromone brightness scale for the wall scene. Color = 1 − exp(−concentration / trailScale). With trailScale 6, concentration 6 is already 63% bright and 12 is 86%,
 * while the rarely used trail above the wall only reaches 6–12 (main trail below: 58–89), so both look about equally bright, as if "ants use both sides".
 * With 22: above 24–42%, below 93–98%, so the brightness difference matches the real concentration difference (shared by C01, C02, C22, so brightness doesn't jump at the C01→C02 cut; checked on seeds 1, 9, 18, 37 at 240 s).
 */
export const WALL_TRAIL_SCALE = 22;

// ---------------------------------------------------------------------------
// C01 cold open: pull back from one ant to the wide shot (P01, 8.1 s).
// The close-up eases back slowly until "food" (2.70 s, frame 81), then zooms out at a steady log rate; from "wall" (4.84 s, frame 145) it tilts into perspective, ending on the wide shot
// ---------------------------------------------------------------------------
export const COLD_FRAMES = shotFrames('C01');
const COLD_K1 = 81, COLD_K2 = 145;
export const COLD_T0 = STEPS_PER_SEC * 10; // the simulation has already run 10 s when the shot starts (ants have spread out, so there is empty space around the hero)
const WISP = 75; // length of the scent wisp drawn behind the hero in the close-up (steps)

interface Track { hero: number; x: Float32Array; y: Float32Array }
let track: Track | null = null;
/**
 * Pick a "hero": at COLD_T0 it is between the nest and the wall (x 550–820, y 250–830),
 * and during the close-up (up to COLD_K1) it stays the farthest from its nearest neighbor, so it is the only ant visible in the close-up.
 * Records its position over the whole shot (including the WISP steps before it).
 */
function heroTrack(): Track {
  if (track) return track;
  const s = initForaging(wallHero.params, wallHero.seed);
  const from = COLD_T0 - WISP;
  for (let k = 0; k < from; k++) stepForaging(s);
  const hist: { x: Float32Array; y: Float32Array }[] = [];
  for (let k = from; k <= COLD_T0 + COLD_FRAMES; k++) {
    hist.push({ x: s.x.slice(), y: s.y.slice() });
    stepForaging(s);
  }
  const h0 = hist[WISP];
  const n = h0.x.length;
  let hero = 0, best = -1;
  for (let i = 0; i < n; i++) {
    if (h0.x[i] < 550 || h0.x[i] > 820 || h0.y[i] < 250 || h0.y[i] > 830) continue;
    let near = Infinity;
    for (let f = 0; f <= COLD_K1 && near > best; f += 5) {
      const h = hist[WISP + f];
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        near = Math.min(near, Math.hypot(h.x[j] - h.x[i], h.y[j] - h.y[i]));
      }
    }
    if (near > best) { best = near; hero = i; }
  }
  track = { hero, x: new Float32Array(hist.map((h) => h.x[hero])), y: new Float32Array(hist.map((h) => h.y[hero])) };
  return track;
}

/** Camera: close-up eases back slowly to COLD_K1, then zooms out at a steady log rate; the center moves smoothly from the hero to the frame center */
function coldCamera(f: number) {
  const tr = heroTrack();
  const k = WISP + f;
  const lz = interpolate(f, [0, COLD_K1, COLD_K2, COLD_FRAMES - 1], [Math.log(26), Math.log(15), Math.log(2.3), Math.log(COLD_END.zoom)], {
    easing: Easing.inOut(Easing.sin),
    extrapolateRight: 'clamp',
  });
  const zoom = Math.exp(lz);
  const w = 1 - (lz - Math.log(COLD_END.zoom)) / (Math.log(26) - Math.log(COLD_END.zoom)); // 0 = close-up, 1 = wide shot
  const e = w <= 0.3 ? 0 : ((w - 0.3) / 0.7) ** 2 * (3 - 2 * ((w - 0.3) / 0.7)); // centering starts only after half of the pull-back
  return { x: tr.x[k] + (COLD_END.x - tr.x[k]) * e, y: tr.y[k] + (COLD_END.y - tr.y[k]) * e, zoom, wide: e };
}

/**
 * Wide-shot ending: the camera center lands near the midpoint of the nest–food line and tilts into perspective (only the cold-open wide shot and C02 use the tilt).
 * The tilt starts at COLD_K2 (pulled back to 2.3×) and reaches COLD_END.deg on the last frame; on the last frame nest→food spans about 78% of the frame width.
 */
export const COLD_END = { x: 930, y: 500, zoom: 1.0, deg: 30 };
function coldTilt(f: number) {
  return interpolate(f, [COLD_K2, COLD_FRAMES - 1], [0, COLD_END.deg], { easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
}

function drawCold(ctx: CanvasRenderingContext2D, f: number, s: ForagingState) {
  const cam = coldCamera(f);
  const tr = heroTrack();
  drawForaging(ctx, s, cam, {
    ...defaultLook,
    trailScale: WALL_TRAIL_SCALE,
    pulse: f / 30,
    // During the first sentence (close-up) only the hero is in frame; other ants fade in once the zoom drops below 13×, fully visible at 7× (about a 0.8 s focus shift)
    antAlpha: (i) => (i === tr.hero ? 1 : 1 - smooth(7, 13, cam.zoom)),
    underlay: (g) => {
      // Scent wisp behind the hero: visible only in the close-up, fades out as the camera pulls back (the pheromone field takes over in the wide shot)
      const a = 1 - Math.min(1, cam.wide * 3);
      if (a <= 0) return;
      const k = WISP + f;
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.filter = `blur(${Math.max(2, 2.4 * cam.zoom)}px)`;
      for (let j = 1; j < WISP; j++) {
        const t = j / WISP;
        g.strokeStyle = `rgba(63,193,201,${(0.42 * a * (1 - t) ** 1.4).toFixed(3)})`;
        g.lineWidth = 3.2 * (1 - 0.5 * t);
        g.beginPath();
        g.moveTo(tr.x[k - j + 1], tr.y[k - j + 1]);
        g.lineTo(tr.x[k - j], tr.y[k - j]);
        g.stroke();
      }
      g.restore();
    },
  });
}

export function Ep001ColdOpen() {
  const f = useCurrentFrame();
  const s = simAt('cold', foraging, wallHero.params, wallHero.seed, COLD_T0 + f);
  // No fade-in: the first frame is the ant itself (the first 3 seconds decide retention)
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Tilt deg={coldTilt(f)} render={() => <SimCanvas draw={(ctx) => drawCold(ctx, f, s)} />} />
      <Vignette strength={interpolate(f, [COLD_K2, COLD_FRAMES - 1], [0.75, 0.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      <Grain />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C16 climax
// ---------------------------------------------------------------------------
const CLIMAX_STEP = STEPS_PER_SEC * 150;

function drawClimax(ctx: CanvasRenderingContext2D, s: ForagingState, f: number) {
  drawForaging(ctx, s, { x: 960, y: 540, zoom: 1 }, { ...defaultLook, trailScale: 7, pulse: f / 30 });
}

export function Ep001KfClimax() {
  const f = useCurrentFrame();
  const s = simAt('kf-climax', foraging, openHero.params, openHero.seed, CLIMAX_STEP + f * 20);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawClimax(ctx, s, f)} />
      <Vignette strength={0.5} />
      <Grain />
      <SpeedTag x={20} />
    </AbsoluteFill>
  );
}

export function Ep001KfClimaxTilt() {
  const f = useCurrentFrame();
  const s = simAt('kf-climax', foraging, openHero.params, openHero.seed, CLIMAX_STEP + f * 20);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Tilt render={() => <SimCanvas draw={(ctx) => drawClimax(ctx, s, f)} />} />
      <Vignette strength={0.45} />
      <Grain />
      <SpeedTag x={20} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C43 / P63: lock-in
// ---------------------------------------------------------------------------
/**
 * Scent gauge: vertical bar, fill 0–1. Top-ups are ant-colored dots falling in from above (each takes 0.5 s to reach the surface),
 * decay is pink particles drifting off the surface (2 s each). Falling is clearly faster than drifting: motion, not text, shows "topped up faster than it fades".
 * Pink means only "decay / loss" across the whole channel.
 */
function Gauge({ x, top, h, w, fill, label, dashed, f, drops = 0, vapors = 0 }: { x: number; top: number; h: number; w: number; fill: number; label: string; dashed?: boolean; f: number; drops?: number; vapors?: number }) {
  const fy = top + h * (1 - fill);
  const parts: ReactElement[] = [];
  for (let k = 0; k < drops; k++) {
    const q = (f / 15 + k / drops) % 1; // 0→1 fall progress, one drop per 0.5 s
    const xx = x + w * (0.3 + 0.4 * ((k * 0.618) % 1));
    parts.push(<circle key={`d${k}`} cx={xx} cy={top - 260 + q * (fy - top + 270)} r={16} fill={C.ant} opacity={interpolate(q, [0, 0.12, 0.85, 1], [0, 1, 1, 0])} />);
  }
  for (let k = 0; k < vapors; k++) {
    const q = (f / 60 + k / vapors) % 1; // one per 2 s
    parts.push(<circle key={`v${k}`} cx={x + w * (0.25 + 0.5 * ((k * 0.37) % 1)) + 18 * Math.sin(q * 6 + k)} cy={fy - 10 - q * 260} r={15 - 5 * q} fill={C.accent} opacity={interpolate(q, [0, 0.15, 1], [0, 0.9, 0])} />);
  }
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} rx={30} fill="rgba(26,31,40,0.6)" stroke={dashed ? C.muted : C.grid} strokeWidth={8} strokeDasharray={dashed ? '26 20' : undefined} />
      {fill > 0 && (
        <>
          <rect x={x + 16} y={fy} width={w - 32} height={top + h - 16 - fy} rx={18} fill={C.trail} opacity={0.8} filter="url(#gaugeGlow)" />
          <rect x={x + 16} y={fy} width={w - 32} height={top + h - 16 - fy} rx={18} fill="url(#scent)" />
        </>
      )}
      {parts}
      <text x={x + w / 2} y={top + h + 120} textAnchor="middle" fontFamily={FONT.mono} fontSize={72} fontWeight={600} fill={dashed ? C.muted : C.ink} letterSpacing={4}>
        {label}
      </text>
    </g>
  );
}

/** Two gauges + small footnote at bottom right + source tag. gx is the left edge of the first gauge */
export function LockGauges({ gx, gap, f }: { gx: number; gap: number; f: number }) {
  const top = 470, gh = 960, gw = 250;
  return (
    <>
      <svg width={3840} height={2160} viewBox="0 0 3840 2160" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="gaugeGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="30" />
          </filter>
          <linearGradient id="scent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#D6FCFF" />
            <stop offset="0.25" stopColor={C.trail} />
            <stop offset="1" stopColor="#2A8F96" />
          </linearGradient>
        </defs>
        <Gauge x={gx} top={top} h={gh} w={gw} fill={0.74} label="LONG" f={f} drops={3} vapors={2} />
        <Gauge x={gx + gap} top={top} h={gh} w={gw} fill={0} label="NEW SHORT" dashed f={f} />
        <text x={gx + gap + gw} y={1750} textAnchor="end" fontFamily={FONT.mono} fontSize={56} fill={C.muted}>
          refill ≈ 1.6 × fade
        </text>
      </svg>
      <SourceTag text="OUR MODEL · scent lifetime from Goss et al. 1989" />
    </>
  );
}

/** Option A: callback to the P31 loop diagram. The sample frame shows the tightened state (second half of P63) */
export function Ep001KfLockLoop() {
  const f = useCurrentFrame();
  const energy = interpolate(f, [0, 60], [0.6, 1], { extrapolateRight: 'clamp' });
  const r = interpolate(f, [0, 60], [470, 400], { extrapolateRight: 'clamp' });
  const spin = (f / 30) * (1.2 + 3 * energy); // faster and faster
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={3840} height={2160} viewBox="0 0 3840 2160" style={{ position: 'absolute', inset: 0 }}>
        <LoopDiagram cx={1150} cy={960} r={r} spin={spin} energy={energy} labels={0} />
      </svg>
      <LockGauges gx={2450} gap={640} f={f} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// Option B: double-bridge simulation (P63 setup: mean pheromone lifetime 30 minutes, short branch opens at minute 30), shown 5 minutes after opening
export const LOCK_BRIDGE: BridgeParams = {
  ...defaultBridge,
  ratio: 2,
  shortOpen: false,
  evaporation: 1 / 1800,
  events: [{ at: Math.round(1800 / defaultBridge.dt), type: 'openShort' }],
};
export const LOCK_LAYOUT = bridgeLayout(2, { ax: 640, bx: 1020, nestX: 400, foodX: 1260, y: 640 });

export function Ep001KfLockSplit() {
  const f = useCurrentFrame();
  const step = Math.round(2100 / defaultBridge.dt) + Math.round(f / 30 / defaultBridge.dt);
  const s = simAt('lock-bridge', bridge, LOCK_BRIDGE, 3, step);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawBridge(ctx, s, LOCK_LAYOUT, { scale: 2, trailScale: 3, antRadius: 2.6, showShort: true, outlineShort: true, labels: false, camera: { x: 1110, y: 560, zoom: 1.15 }, pulse: f / 30 })} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to right, rgba(18,22,29,0) 52%, ${C.bg} 62%)` }} />
      <Vignette strength={0.45} />
      <LockGauges gx={2560} gap={600} f={f} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
