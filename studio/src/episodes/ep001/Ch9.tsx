/**
 * EP001 chapter 9 "The lens" (C46–C49) and the end screen (C51).
 *   C46 — P66 ant trail → ant colony optimization (a real small ACO: 12 points, 10 virtual ants per round, line width = virtual pheromone) → delivery routes → packets on network nodes
 *   C47 — P67 back to the trail panorama (open-hero after 240 s), three principles appear one by one
 *   C48 — P68 principle 3 (old information fades) is crossed out → shortcut model: short branch open, ants still take the long one
 *   C49 — P69 slow pull-out, image darkens, two questions
 *   C51 — end screen (no narration): dimmed trail panorama + one line of text + YouTube end-screen element slots
 * Times are in-shot seconds on the narration timeline; a cue = when that sentence starts (C51 is silent).
 */
import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SourceTag, Vignette, SpeedTag, Grain } from '../../components/Frame.tsx';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { drawForaging, defaultLook, blendCam, type Camera } from '../../draw/foraging.ts';
import { drawBridge } from '../../draw/bridge.ts';
import { hash } from '../../draw/common.ts';
import { simAt } from '../../lib/useSim.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { shotFrames } from './timing.ts';
import { foraging } from '../../../../engine/models/foraging.ts';
import { bridge, bridgeLayout, type BridgeParams } from '../../../../engine/models/bridge.ts';
import { openHero } from '../../../../episodes/ep001-ants/build/config/open-hero.ts';
import { bridgeGoss } from '../../../../episodes/ep001-ants/build/config/bridge-goss.ts';
import { makeRng, rand } from '../../../../engine/core/rng.ts';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const ease = (u: number) => u * u * (3 - 2 * u);
const WIDE: Camera = { x: 960, y: 540, zoom: 1 };
const LOOK = { ...defaultLook, trailScale: 7 };

function Words({ children, top, opacity, size = 110, color = C.ink, left = 0, width = 3840, weight = 800, mono = false, align = 'center' }: { children: ReactNode; top: number; opacity: number; size?: number; color?: string; left?: number; width?: number; weight?: number; mono?: boolean; align?: 'center' | 'left' }) {
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left, width, top, textAlign: align, opacity, transform: `translateY(${(1 - opacity) * 24}px)`, fontFamily: mono ? FONT.mono : FONT.sans, fontWeight: weight, fontSize: size, letterSpacing: mono ? 1 : -1, color }}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// C46 (P66, 19.1 s)
// 0–3.2 s an ant trail (glowing cyan curve); 3.4–4.4 s dissolves into 12 points; "Marco Dorigo … ant colony optimization" (3.98 s) title;
// "virtual ants lay virtual scent on possible solutions" (8.18 s) from here one round every 1/3 s: 10 virtual ants each make a tour (next point chosen by pheromone^1 × (1/distance)^3),
//   each edge's pheromone first evaporates 30%, then each ant deposits according to its tour length; line width = pheromone / max
// "delivery routes for real companies" (14.21 s) points become shops, warehouse at lower left, the best tour becomes a delivery route with a small van driving it (source Coltorti & Rizzoli 2007)
// "routing data through networks" (16.84 s) points become routers, packets run along some edges (source Di Caro & Dorigo 1998)
// ---------------------------------------------------------------------------
export const C46_FRAMES = shotFrames('C46');
const NODES = Array.from({ length: 12 }, (_, i) => ({ x: 700 + hash(i * 19 + 4) * 2440, y: 420 + hash(i * 19 + 7) * 1320 }));
const dist = (a: number, b: number) => Math.hypot(NODES[a].x - NODES[b].x, NODES[a].y - NODES[b].y);
interface AcoIter { tau: number[][]; tours: number[][]; best: number[]; bestLen: number }
const ACO: AcoIter[] = (() => {
  // Seed 5: the best tour found by round 18 = the optimum of 300 random-restart 2-opt runs (6196), delivery route has no crossings; seed 7 only gets within +4.5%, and its route crosses itself
  const n = NODES.length, rng = makeRng(5);
  let tau = Array.from({ length: n }, () => Array(n).fill(1));
  let best: number[] = [], bestLen = Infinity;
  const out: AcoIter[] = [];
  for (let it = 0; it < 30; it++) {
    const tours: number[][] = [];
    for (let k = 0; k < 10; k++) {
      const start = k % n, tour = [start], seen = new Set([start]);
      while (tour.length < n) {
        const cur = tour[tour.length - 1];
        const w: [number, number][] = [];
        for (let j = 0; j < n; j++) if (!seen.has(j)) w.push([j, tau[cur][j] * Math.pow(1000 / dist(cur, j), 3)]);
        const sum = w.reduce((a, [, x]) => a + x, 0);
        let r = rand(rng) * sum, pick = w[w.length - 1][0];
        for (const [j, x] of w) { r -= x; if (r <= 0) { pick = j; break; } }
        tour.push(pick); seen.add(pick);
      }
      tours.push(tour);
    }
    tau = tau.map((row) => row.map((x) => x * 0.7));
    for (const t of tours) {
      let len = 0;
      for (let i = 0; i < n; i++) len += dist(t[i], t[(i + 1) % n]);
      if (len < bestLen) { bestLen = len; best = t.slice(); }
      for (let i = 0; i < n; i++) { const a = t[i], b = t[(i + 1) % n]; tau[a][b] += 8000 / len; tau[b][a] += 8000 / len; }
    }
    out.push({ tau: tau.map((r) => r.slice()), tours, best: best.slice(), bestLen });
  }
  return out;
})();
const P66 = { title: 3.98, aco: 8.18, delivery: 14.21, net: 16.84 };
export function Ep001C46() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const trail = 1 - ramp(v, 3.18, 4.18);
  const nodesIn = ramp(v, 3.38, 4.38);
  const itF = Math.max(0, (v - P66.aco) * 3);
  const it = Math.min(ACO.length - 1, Math.floor(itF));
  const within = itF - Math.floor(itF);
  const cur = ACO[it];
  const maxTau = Math.max(...cur.tau.flat());
  const aco = ramp(v, P66.aco, P66.aco + 0.4);
  const delivery = ramp(v, P66.delivery, P66.delivery + 0.6);
  const net = ramp(v, P66.net, P66.net + 0.6);
  // Title change: the old text fades out (0.3 s), then the new one fades in, no crossfade (a crossfade frame stacks both lines into a ghosted double image)
  const swapOut = (at: number) => ramp(v, at, at + 0.3);
  const swapIn = (at: number) => ramp(v, at + 0.3, at + 0.6);
  const n = NODES.length;
  const edges: ReactNode[] = [];
  if (aco > 0) {
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const w = cur.tau[a][b] / maxTau;
      if (w < 0.03) continue;
      edges.push(<line key={`${a}-${b}`} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} stroke={C.trail} strokeWidth={4 + 30 * w} strokeLinecap="round" opacity={(0.25 + 0.75 * w) * aco * (1 - 0.7 * delivery)} />);
    }
  }
  // This round's virtual ants: each walks part of its tour
  const antsNow: ReactNode[] = [];
  if (aco > 0 && delivery < 1 && v < P66.delivery + 0.6) {
    cur.tours.forEach((t, k) => {
      const pos = within * n;
      const i = Math.floor(pos), u = pos - i;
      const A = NODES[t[i % n]], B = NODES[t[(i + 1) % n]];
      antsNow.push(<circle key={k} cx={A.x + (B.x - A.x) * u} cy={A.y + (B.y - A.y) * u} r={14} fill={C.ant} opacity={0.9 * (1 - delivery)} />);
    });
  }
  // Delivery route: the best tour, with a van driving it
  const best = ACO[ACO.length - 1].best;
  const depot = best[0];
  const route = best.map((k) => NODES[k]);
  const truckU = ((v - P66.delivery) / 6) % 1;
  const seg = Math.floor(truckU * n), su = truckU * n - seg;
  const ta = route[seg % n], tb = route[(seg + 1) % n];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {trail > 0 && (
        <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: trail }}>
          <path d="M700,1500 C1300,1200 1800,1650 2400,1100 S3000,600 3140,640" fill="none" stroke={C.trail} strokeWidth={90} opacity={0.3} style={{ filter: 'blur(24px)' }} />
          <path d="M700,1500 C1300,1200 1800,1650 2400,1100 S3000,600 3140,640" fill="none" stroke={C.trail} strokeWidth={26} strokeLinecap="round" />
        </svg>
      )}
      <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
        {edges}
        {delivery > 0 && net < 1 && (
          <path d={route.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ') + ' Z'} fill="none" stroke={C.food} strokeWidth={16} strokeLinejoin="round" opacity={delivery * (1 - net)} />
        )}
        {nodesIn > 0 && NODES.map((p, i) => {
          if (delivery > 0 && net < 1 && i !== depot) return <rect key={i} x={p.x - 34} y={p.y - 34} width={68} height={68} rx={10} fill={C.bg} stroke={C.ink} strokeWidth={8} opacity={nodesIn} />;
          if (delivery > 0 && net < 1 && i === depot) return <path key={i} d={`M${p.x - 60},${p.y + 44} L${p.x - 60},${p.y - 10} L${p.x},${p.y - 60} L${p.x + 60},${p.y - 10} L${p.x + 60},${p.y + 44} Z`} fill={C.bg} stroke={C.food} strokeWidth={10} strokeLinejoin="round" />;
          if (net > 0) return <g key={i}><circle cx={p.x} cy={p.y} r={46} fill={C.bg} stroke={C.ink} strokeWidth={8} /><circle cx={p.x} cy={p.y} r={16} fill={C.ink} /></g>;
          return <circle key={i} cx={p.x} cy={p.y} r={30} fill={C.bg} stroke={C.ink} strokeWidth={8} opacity={nodesIn} />;
        })}
        {antsNow}
        {delivery > 0 && net < 1 && <rect x={ta.x + (tb.x - ta.x) * su - 40} y={ta.y + (tb.y - ta.y) * su - 26} width={80} height={52} rx={10} fill={C.food} opacity={delivery * (1 - net)} />}
        {net > 0 && Array.from({ length: 8 }, (_, k) => {
          const a = best[k % n], b = best[(k * 5 + 3) % n];
          const u = ((v - P66.net) * 0.8 + k / 8) % 1;
          return <rect key={k} x={NODES[a].x + (NODES[b].x - NODES[a].x) * u - 26} y={NODES[a].y + (NODES[b].y - NODES[a].y) * u - 18} width={52} height={36} rx={8} fill={C.trail} opacity={net} />;
        })}
        {net > 0 && Array.from({ length: 8 }, (_, k) => {
          const a = best[k % n], b = best[(k * 5 + 3) % n];
          return <line key={`e${k}`} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} stroke={C.muted} strokeWidth={5} opacity={0.6 * net} />;
        })}
      </svg>
      <Words left={140} width={3000} top={250} opacity={ramp(v, P66.title, P66.title + 0.5) * (1 - swapOut(P66.delivery))} size={100} align="left">ant colony optimization</Words>
      <Words left={140} width={3000} top={380} opacity={ramp(v, P66.title + 0.4, P66.title + 0.9) * (1 - swapOut(P66.delivery))} size={64} weight={600} color={C.muted} mono align="left">Marco Dorigo · early 1990s</Words>
      <Words left={140} width={3000} top={250} opacity={swapIn(P66.delivery) * (1 - swapOut(P66.net))} size={100} align="left">delivery routes</Words>
      <Words left={140} width={3000} top={250} opacity={swapIn(P66.net)} size={100} align="left">routing data</Words>
      {/* The picture is our own ACO run (cyan OUR MODEL); the papers only support the narration's "where it's used" line, shown as small second-line text */}
      {nodesIn > 0 && <div style={{ opacity: nodesIn }}><SourceTag text="OUR MODEL · ant colony optimization, 12 stops" sub={net > 0 ? 'use in networks: Di Caro & Dorigo 1998' : delivery > 0 ? 'use in industry: Coltorti & Rizzoli 2007' : 'method: Dorigo, Birattari & Stützle 2006'} /></div>}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C47 (P67, 15.3 s): open-hero from 240 s at ×1, dimmed 45%; "A group can be smart without anyone in charge" (2.14 s) title;
// three lines: "Individuals react to what others have already done" (6.59 s) / "Good choices get reinforced" (9.33 s) / "And old information fades" (12.38 s)
// ---------------------------------------------------------------------------
export const C47_FRAMES = shotFrames('C47');
const PRINCIPLES = ['React to what others have already done.', 'Reinforce good choices faster than bad ones.', 'Let old information fade.'];
const P_AT = [6.59, 9.33, 12.38];
function Principles({ v, at = P_AT, strike = 0 }: { v: number; at?: number[]; strike?: number }) {
  return (
    <>
      {PRINCIPLES.map((p, i) => {
        const a = ramp(v, at[i], at[i] + 0.5);
        if (a <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 300, top: 820 + i * 260, opacity: a, transform: `translateX(${(1 - a) * 40}px)`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 110, letterSpacing: -1, color: C.ink, whiteSpace: 'nowrap' }}>
            <span style={{ fontFamily: FONT.mono, color: C.trail, marginRight: 50 }}>{i + 1}</span>
            <span style={{ position: 'relative' }}>
              {p}
              {i === 2 && strike > 0 && <span style={{ position: 'absolute', left: 0, top: '52%', height: 14, width: `${strike * 100}%`, background: C.accent, borderRadius: 7 }} />}
            </span>
          </div>
        );
      })}
    </>
  );
}
export function Ep001C47() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const s = simAt('c47', foraging, openHero.params, openHero.seed, 240 * 30 + f);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, WIDE, { ...LOOK, pulse: f / 30 })} />
      <div style={{ position: 'absolute', inset: 0, background: `rgba(10,12,16,${0.55 * ramp(v, 1.74, 2.94)})` }} />
      <Words top={420} opacity={ramp(v, 2.14, 2.64)} size={110}>A group can be smart with no one in charge, if:</Words>
      <Principles v={v} />
      <Vignette strength={0.45} />
      <SpeedTag x={1} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C48 (P68, 8.9 s): "especially the fading part" (1.41 s) principle 3 is crossed out (1.41–2.41 s, pink = loss);
// "the same group gets stuck" (3.05 s) dissolves over 0.8 s into the shortcut model (no evaporation, short branch open, ants still on the long branch)
// ---------------------------------------------------------------------------
export const C48_FRAMES = shotFrames('C48');
const SHORTCUT_MODEL: BridgeParams = { ...bridgeGoss, shortOpen: false, events: [{ at: 10000, type: 'openShort' }] };
const BL = bridgeLayout(2);
export function Ep001C48() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const xf = ramp(v, 3.05, 3.85);
  const s = simAt('c48', bridge, SHORTCUT_MODEL, 1, 11000 + f * 3); // from 100 s after the short branch opens, ×9
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {xf > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: xf }}>
          <SimCanvas draw={(ctx) => drawBridge(ctx, s, BL, { scale: 2, trailScale: 40, gamma: 1, antRadius: 2.6, showShort: true, outlineShort: true, labels: false, camera: { x: 960, y: 486, zoom: 1.1 }, pulse: f / 30 })} />
          <Vignette strength={0.45} />
          <SpeedTag x={9} />
          <SourceTag text="OUR MODEL · no fading, short branch open" kind="model" />
        </div>
      )}
      <div style={{ opacity: 1 - xf }}>
        <Principles v={v + 30} at={[0, 0, 0]} strike={ease(ramp(v, 1.41, 2.41))} />
      </div>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C49 (P69, 12.1 s): open-hero from 300 s at ×1, camera slowly pulls from zoom 1.3 to 1, image dims over 4.0–7.5 s;
// "What keeps reinforcing it?" (6.55 s), "what would it take to forget?" (8.69 s)
// ---------------------------------------------------------------------------
export const C49_FRAMES = shotFrames('C49');
export function Ep001C49() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const s = simAt('c49', foraging, openHero.params, openHero.seed, 300 * 30 + f);
  const cam = blendCam({ x: 940, y: 500, zoom: 1.3 }, WIDE, ease(ramp(v, 0, 12)));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, cam, { ...LOOK, pulse: f / 30 })} />
      <div style={{ position: 'absolute', inset: 0, background: `rgba(10,12,16,${0.6 * ramp(v, 4.0, 7.5)})` }} />
      <Words top={820} opacity={ramp(v, 6.55, 7.05)} size={130}>What keeps reinforcing it?</Words>
      <Words top={1060} opacity={ramp(v, 8.69, 9.19)} size={130}>What would it take to forget?</Words>
      <Vignette strength={0.5} />
      <SpeedTag x={1} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C51 (11.2 s, no narration): end screen, used instead of a next-episode teaser.
// Background = dimmed trail panorama (open-hero from 300 s, continuing); one line of text on top; a video / playlist box on the left, a subscribe circle on the right,
// placed where YouTube end-screen elements go (inside the full 16:9 frame, avoiding the outer 5% and the progress bar). Box and circle are drawn only as faint outlines;
// on upload, drag the elements onto them in YouTube Studio's end screen editor. Once EP002 is out, just point the video element at it; no re-edit needed.
// Music continues from the ending section (same mix, same shot length: 336 frames).
// ---------------------------------------------------------------------------
export const C51_FRAMES = shotFrames('C51');
export const END_SCREEN = {
  video: { x: 400, y: 760, w: 1600, h: 900 }, // left: video / playlist (16:9)
  sub: { cx: 2900, cy: 1210, r: 300 },        // right: subscribe circle
};
export function Ep001C51() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const s = simAt('c51', foraging, openHero.params, openHero.seed, 300 * 30 + f);
  const inA = ramp(v, 0.2, 1.0);
  const { video: bx, sub } = END_SCREEN;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, WIDE, { ...LOOK, pulse: f / 30 })} />
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,12,16,0.72)' }} />
      <Vignette strength={0.5} />
      <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: inA }}>
        <rect x={bx.x} y={bx.y} width={bx.w} height={bx.h} rx={24} fill="rgba(8,10,14,0.55)" stroke="rgba(255,255,255,0.16)" strokeWidth={4} />
        <circle cx={sub.cx} cy={sub.cy} r={sub.r} fill="rgba(8,10,14,0.55)" stroke="rgba(255,255,255,0.16)" strokeWidth={4} />
      </svg>
      {/* The end screen is not a simulation readout, so it has no speed tag (it would only distract) */}
      <Words top={330} opacity={inA} size={110} weight={700}>Run the colony yourself · link in the description</Words>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
