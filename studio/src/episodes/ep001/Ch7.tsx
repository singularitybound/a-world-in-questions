/**
 * EP001 chapter 7 "Real world 2: ants without trails" (C36–C40). Harvester ants (Prabhakar, Dektar & Gordon 2012, S3).
 * Colors as in chapter 6: real-world sketches = warm line art + "REAL EXPERIMENT · …"; our model = cyan + "OUR MODEL".
 *   C36 — P53 chapter card → line art of a desert nest entrance, foragers each going their own way (scripted animation, not a simulation); place name Rodeo, New Mexico; "Each one walks out…" follows one ant
 *   C37 — P54 the problem: searching costs water; too many (come back empty, lose water) / too few (seeds left uncollected); ends on How many foragers should go out?
 *   C38 — P55–P56 nest-entrance close-up (scripted animation): a forager returns with a seed → the waiting ants' "urge to go out" α rises one notch; one goes out → it drops one notch.
 *          P56 two curves (our model built from the paper's rule, steady state at 60 min): departure rate ≈ return rate
 *   C39 — P57 our harvester-ant model (harvester, seed 1, seeds ÷ 5 at minute 60), ×300 → ×150; departure / return curves on the right
 *   C40 — P58 line art: returning ants are blocked, fewer go out (F15; the paper gives no numbers, so only the direction is drawn, no scale);
 *          P59 two rhythm rows: a computer sends data / acknowledgment comes back, an ant goes out / comes back with food; "anternet" (S4 press release)
 * Times are in-shot seconds on the narration timeline; a cue = when that sentence starts. The speed tag shows the true speed-up (clock()).
 */
import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ChapterTitle } from '../../components/Overlays.tsx';
import { SourceTag, Vignette, SpeedTag, Grain } from '../../components/Frame.tsx';
import { LiveChart, type Series } from '../../components/LiveChart.tsx';
import { AntGlyph } from '../../components/LoopDiagram.tsx';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { hash } from '../../draw/common.ts';
import { simAt } from '../../lib/useSim.ts';
import { clock } from '../../lib/timeline.ts';
import { shotFrames } from './timing.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { harvester, defaultHarvester, rates, H_OUT, H_SEARCH, H_BACK, type HarvesterParams, type HarvesterState } from '../../../../engine/models/harvester.ts';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const ease = (u: number) => u * u * (3 - 2 * u);
const WARM = C.food;
const ANTW = '#F7E7C6'; // ants in the line art (same as RealBridge)
const REAL = 'REAL EXPERIMENT · Prabhakar, Dektar & Gordon 2012';

function Words({ children, top, opacity, size = 110, color = C.ink, left = 0, width = 3840, weight = 800, mono = false }: { children: ReactNode; top: number; opacity: number; size?: number; color?: string; left?: number; width?: number; weight?: number; mono?: boolean }) {
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left, width, top, textAlign: 'center', opacity, transform: `translateY(${(1 - opacity) * 24}px)`, fontFamily: mono ? FONT.mono : FONT.sans, fontWeight: weight, fontSize: size, letterSpacing: mono ? 1 : -1, color }}>
      {children}
    </div>
  );
}

/** Line-art desert ground: pebbles (thin warm circles) and a few grass tufts (short strokes), at fixed positions */
export function DesertGround({ cx, cy, opacity = 1, seeds = 40, seedAlpha = 1 }: { cx: number; cy: number; opacity?: number; seeds?: number; seedAlpha?: number }) {
  return (
    <g opacity={opacity}>
      {Array.from({ length: 70 }, (_, i) => {
        const x = hash(i * 11 + 1) * 3840, y = 240 + hash(i * 11 + 2) * 1850;
        if (Math.hypot(x - cx, y - cy) < 220) return null;
        return <circle key={`p${i}`} cx={x} cy={y} r={6 + hash(i * 11 + 3) * 12} fill="none" stroke={WARM} strokeOpacity={0.35} strokeWidth={4} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const x = hash(i * 17 + 5) * 3840, y = 300 + hash(i * 17 + 6) * 1750;
        if (Math.hypot(x - cx, y - cy) < 400) return null;
        return (
          <g key={`g${i}`} stroke={WARM} strokeOpacity={0.5} strokeWidth={5} strokeLinecap="round">
            {[-0.5, -0.2, 0.1, 0.4].map((a, k) => <line key={k} x1={x} y1={y} x2={x + Math.sin(a) * 70} y2={y - Math.cos(a) * 70} />)}
          </g>
        );
      })}
      {Array.from({ length: seeds }, (_, i) => {
        const a = hash(i * 7 + 9) * Math.PI * 2, r = 500 + hash(i * 7 + 10) * 1100;
        const x = cx + Math.cos(a) * r * 1.4, y = cy + Math.sin(a) * r * 0.75;
        return <ellipse key={`s${i}`} cx={x} cy={y} rx={13} ry={8} transform={`rotate(${hash(i) * 180} ${x} ${y})`} fill="none" stroke={WARM} strokeWidth={4} opacity={seedAlpha} />;
      })}
    </g>
  );
}

/** Line-art nest entrance: a ring of mounded soil + the hole in the middle */
export function NestMound({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={170 * s} fill="none" stroke={WARM} strokeOpacity={0.45} strokeWidth={5} strokeDasharray="10 16" />
      <circle cx={x} cy={y} r={58 * s} fill={C.bg} stroke={WARM} strokeWidth={6} />
      <circle cx={x} cy={y} r={30 * s} fill="#05070A" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// C36 (P53, 10.5 s): 0–1.9 s chapter card; "Red harvester ants" (1.86 s) line art fades in; "near Rodeo, New Mexico" (3.56 s) place name;
// "Each one walks out, searches for seeds on its own, and carries one home" (5.92 s) puts a white ring on ant 0
// Foragers: each has a fixed heading; 6 s out, 2 s searching, 6 s back with a seed, 1.5 s resting in the nest, phases staggered. Scripted animation, not a simulation.
// ---------------------------------------------------------------------------
export const C36_FRAMES = shotFrames('C36');
const N36 = { x: 1920, y: 1180 };
function forager(i: number, t: number) {
  const out = 6, look = 2, back = 6, rest = 1.5, cyc = out + look + back + rest;
  const a = -Math.PI + (i / 16) * Math.PI * 2 + (hash(i * 3 + 1) - 0.5) * 0.3;
  const reach = 700 + hash(i * 3 + 2) * 600;
  const ph = ((t + hash(i * 3 + 3) * cyc) % cyc + cyc) % cyc;
  let r = 0, carrying = false, inside = false;
  if (ph < out) r = (ph / out) * reach;
  else if (ph < out + look) r = reach + Math.sin((ph - out) * 4) * 30;
  else if (ph < out + look + back) { r = (1 - (ph - out - look) / back) * reach; carrying = true; }
  else inside = true;
  const wob = Math.sin(r / 140 + i) * 0.08;
  const x = N36.x + Math.cos(a + wob) * r * 1.35, y = N36.y + Math.sin(a + wob) * r * 0.72;
  const heading = Math.atan2(Math.sin(a) * 0.72, Math.cos(a) * 1.35) + (ph >= out + look ? Math.PI : 0);
  return { x, y, heading, carrying, inside };
}
export function Ep001C36() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const scene = ramp(v, 1.86, 2.86);
  const hero = forager(0, v + 6.6);
  const ring = ramp(v, 5.92, 6.42);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <ChapterTitle kicker="Real world" title="Ants without trails" start={0} end={Math.round(2.0 * FPS)} />
      {scene > 0 && (
        <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: scene }}>
          <DesertGround cx={N36.x} cy={N36.y} />
          <NestMound x={N36.x} y={N36.y} />
          {Array.from({ length: 16 }, (_, i) => {
            const p = i === 0 ? hero : forager(i, v + 6.6);
            if (p.inside) return null;
            return (
              <g key={i}>
                <AntGlyph x={p.x} y={p.y} a={p.heading} len={64} color={ANTW} />
                {p.carrying && <ellipse cx={p.x + Math.cos(p.heading) * 40} cy={p.y + Math.sin(p.heading) * 40} rx={13} ry={8} fill={WARM} />}
              </g>
            );
          })}
          {ring > 0 && !hero.inside && <circle cx={hero.x} cy={hero.y} r={70} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.85 * ring} />}
        </svg>
      )}
      <Words left={140} width={1400} top={300} opacity={ramp(v, 3.56, 4.06)} size={72} weight={600} color={WARM} mono>
        <span style={{ display: 'block', textAlign: 'left' }}>◉ Rodeo, New Mexico</span>
      </Words>
      <Vignette strength={0.45} />
      {scene > 0 && <SourceTag text={REAL} kind="real" />}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C37 (P54, 17.5 s): "Searching costs water, and the desert is dry" (1.86 s) water drops;
// "too many … nothing to find, and the colony wastes them" (5.62 s) left side, "the colony wastes them" (7.96 s) caption;
// "too few when seeds are everywhere" (9.64 s) right side, "it misses out" (11.78 s) caption;
// "So how does a colony with no leader decide how many ants to send?" (12.62 s) both sides dim, the question appears in the middle
// ---------------------------------------------------------------------------
export const C37_FRAMES = shotFrames('C37');
function Drop({ x, y, s = 1, opacity = 1 }: { x: number; y: number; s?: number; opacity?: number }) {
  return <path d={`M${x},${y - 60 * s} C${x + 40 * s},${y - 10 * s} ${x + 46 * s},${y + 20 * s} ${x},${y + 40 * s} C${x - 46 * s},${y + 20 * s} ${x - 40 * s},${y - 10 * s} ${x},${y - 60 * s} Z`} fill="none" stroke={C.trail} strokeWidth={8} opacity={opacity} />;
}
export function Ep001C37() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const water = ramp(v, 1.86, 2.36) * (1 - ramp(v, 5.12, 5.62));
  const left = ramp(v, 5.62, 6.22), right = ramp(v, 9.64, 10.24);
  const q = ramp(v, 12.62, 13.22);
  const dimP = 1 - 0.65 * q;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {water > 0 && (
        <>
          <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: water }}>
            <Drop x={1920} y={900} s={2.2} />
          </svg>
          <Words top={1200} opacity={water} size={100}>Searching costs water.</Words>
        </>
      )}
      <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
        {left > 0 && (
          <g opacity={left * dimP}>
            {/* Too many: a crowd of ants goes out, no seeds on the ground, water drops drifting up off their heads */}
            <NestMound x={960} y={1350} s={0.8} />
            {Array.from({ length: 14 }, (_, i) => {
              const a = -Math.PI / 2 + (i / 13 - 0.5) * 2.4, r = 260 + hash(i * 5) * 360 + ((v - 6.8) * 40) % 60;
              const x = 960 + Math.cos(a) * r, y = 1350 + Math.sin(a) * r * 0.8;
              const rise = ((v * 0.6 + hash(i * 9)) % 1);
              return (
                <g key={i}>
                  <AntGlyph x={x} y={y} a={a} len={56} color={ANTW} />
                  {i % 3 === 0 && <Drop x={x + 20} y={y - 70 - rise * 120} s={0.45} opacity={0.8 * (1 - rise)} />}
                </g>
              );
            })}
          </g>
        )}
        {right > 0 && (
          <g opacity={right * dimP}>
            {/* Too few: one ant, seeds everywhere */}
            <NestMound x={2880} y={1350} s={0.8} />
            <AntGlyph x={2880} y={1080} a={-Math.PI / 2} len={56} color={ANTW} />
            {Array.from({ length: 34 }, (_, i) => {
              const x = 2880 + (hash(i * 13 + 1) - 0.5) * 1400, y = 700 + hash(i * 13 + 2) * 600;
              if (Math.hypot(x - 2880, y - 1350) < 200) return null;
              return <ellipse key={i} cx={x} cy={y} rx={15} ry={9} transform={`rotate(${hash(i) * 180} ${x} ${y})`} fill={WARM} opacity={0.9} />;
            })}
          </g>
        )}
        <line x1={1920} y1={520} x2={1920} y2={1700} stroke={C.grid} strokeWidth={4} opacity={Math.max(left, right)} />
      </svg>
      <Words left={0} width={1920} top={420} opacity={left * dimP} size={96}>Too many</Words>
      <Words left={0} width={1920} top={1600} opacity={ramp(v, 7.96, 8.46) * dimP} size={64} weight={400} color={C.muted} mono>nothing to find · water wasted</Words>
      <Words left={1920} width={1920} top={420} opacity={right * dimP} size={96}>Too few</Words>
      <Words left={1920} width={1920} top={1600} opacity={ramp(v, 11.78, 12.28) * dimP} size={64} weight={400} color={C.muted} mono>seeds left behind</Words>
      <Words top={900} opacity={q} size={130}>How many foragers should go out?</Words>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C38 (P55 29.7 + P56 7.3, 0.4 s gap ≈ 37.4 s)
// Nest-entrance close-up (top-down, scripted animation): hole at (1920, 1080); a small group of ants waits just inside (semi-transparent, in the hole).
// Returning ants walk into the hole from all directions above at the times in the RET table; as each enters, a ring flashes inside and the "urge to go out" α gauge on the right goes +1;
// departures follow the DEP table, each one −1. The tables are hand-made so that "more returns → more departures" (illustrative, not data).
// Captions: "Balaji Prabhakar" (1.06 s) author; "They filmed the trails" (5.83 s) two counters appear; "Ants waiting inside the entrance" (10.96 s) labels the waiting ants;
// rule, two lines: "Every successful return makes the next departure" (14.99 s) / "Every departure makes it a little less likely" (18.70 s)
// P56 (from 22.14 s): the picture moves up, two curves below (our model, steady state at 60 min, rates over the last 5 min)
// RET table (return times, illustrative) = the earlier table × 0.7355 (P56 start 30.1 → 22.14 s)
// ---------------------------------------------------------------------------
export const C38_FRAMES = shotFrames('C38');
const P56 = 22.14;
const HOLE = { x: 1920, y: 1000 };
const RET = [1.2, 4.0, 5.6, 9.1, 10.4, 13.2, 16.0, 17.1, 19.8, 22.0, 23.4, 25.0, 27.6, 29.0, 31.0, 33.5, 35.2].map((t) => Math.round(t * 0.7355 * 100) / 100);
const DEP = RET.map((t, i) => t + 1.1 + hash(i * 29) * 0.9);
const WALK = 3.2; // time to walk from the frame edge to the hole
function c38Series(): { out: Series; back: Series } {
  const s = harvester.init(defaultHarvester, 1);
  const out: Series = { t: [], mean: [] }, back: Series = { t: [], mean: [] };
  for (let k = 1; k <= 3600; k++) {
    harvester.step(s);
    if (k % 30 === 0 && k >= 300) {
      const r = rates(s, 300);
      out.t.push(s.t); out.mean.push(r.out / 60);
      back.t.push(s.t); back.mean.push(r.back / 60);
    }
  }
  return { out, back };
}
let c38Cache: ReturnType<typeof c38Series> | null = null;
export function Ep001C38() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const up = ease(ramp(v, P56, P56 + 1.2));
  const returned = RET.filter((t) => t <= v).length;
  const left = DEP.filter((t) => t <= v).length;
  const alpha = 3 + returned - left; // number of gauge notches (illustrative)
  const lastRet = Math.max(-9, ...RET.filter((t) => t <= v));
  const lastDep = Math.max(-9, ...DEP.filter((t) => t <= v));
  const flash = 1 - ramp(v, lastRet, lastRet + 0.6);
  const rule1 = ramp(v, 14.99, 15.49), rule2 = ramp(v, 18.7, 19.2);
  const waitLbl = ramp(v, 10.96, 11.46) * (1 - up);
  const data = c38Cache ?? (c38Cache = c38Series());
  const chartT = 300 + 3300 * ease(ramp(v, P56 + 1.4, P56 + 5.5));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-560 * up}px) scale(${1 - 0.35 * up})`, transformOrigin: '1920px 300px' }}>
        <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
          <DesertGround cx={HOLE.x} cy={HOLE.y} seeds={0} opacity={0.6} />
          <circle cx={HOLE.x} cy={HOLE.y} r={330} fill="none" stroke={WARM} strokeOpacity={0.45} strokeWidth={6} strokeDasharray="12 18" />
          <circle cx={HOLE.x} cy={HOLE.y} r={170} fill="#05070A" stroke={WARM} strokeWidth={8} />
          {flash > 0 && <circle cx={HOLE.x} cy={HOLE.y} r={170 + 80 * (1 - flash)} fill="none" stroke={WARM} strokeWidth={10} opacity={flash} />}
          {/* Ants waiting inside the entrance */}
          {Array.from({ length: Math.max(0, Math.min(7, 7 - (left - returned))) }, (_, i) => {
            const a = (i / 7) * Math.PI * 2 + 0.3;
            return <AntGlyph key={`w${i}`} x={HOLE.x + Math.cos(a) * 95} y={HOLE.y + Math.sin(a) * 75} a={a + Math.PI / 2 + Math.sin(v * 2 + i) * 0.2} len={70} color="rgba(247,231,198,0.55)" />;
          })}
          {/* Returning: carrying a seed, walking into the hole from outside */}
          {RET.map((t, i) => {
            const u = (v - (t - WALK)) / WALK;
            if (u < 0 || u > 1) return null;
            const a = -Math.PI / 2 + (hash(i * 31) - 0.5) * 2.6;
            const r = 170 + (1 - u) * 1100;
            const x = HOLE.x + Math.cos(a) * r * 1.4, y = HOLE.y + Math.sin(a) * r;
            const hd = a + Math.PI;
            return (
              <g key={`r${i}`}>
                <AntGlyph x={x} y={y} a={hd} len={90} color={ANTW} />
                <ellipse cx={x + Math.cos(hd) * 55} cy={y + Math.sin(hd) * 55} rx={16} ry={10} fill={WARM} />
              </g>
            );
          })}
          {/* Departing: empty-handed, walking out of the hole */}
          {DEP.map((t, i) => {
            const u = (v - t) / WALK;
            if (u < 0 || u > 1) return null;
            const a = -Math.PI / 2 + (hash(i * 47 + 3) - 0.5) * 2.8 + Math.PI * (i % 2 ? 0 : 0.0);
            const r = 170 + u * 1100;
            return <AntGlyph key={`d${i}`} x={HOLE.x + Math.cos(a) * r * 1.4} y={HOLE.y + Math.sin(a) * r} a={a} len={90} color={ANTW} />;
          })}
        </svg>
        {/* α gauge: the urge to go out */}
        <div style={{ position: 'absolute', left: 3060, top: 560, width: 520, opacity: ramp(v, 10.96, 11.46) }}>
          {/* The panel shrinks by (1 − 0.35·up); the label is scaled up by the inverse so it stays 64 px on screen (body text minimum is 56 px) */}
          <div style={{ fontFamily: FONT.mono, fontWeight: 600, fontSize: 64 / (1 - 0.35 * up), color: C.ink, textAlign: 'center', whiteSpace: 'nowrap', marginLeft: -400, marginRight: -400 }}>urge to go out</div>
          <div style={{ display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', gap: 14, marginTop: 30 }}>
            {Array.from({ length: 10 }, (_, k) => (
              <div key={k} style={{ width: 220, height: 44, borderRadius: 8, background: k < alpha ? WARM : C.grid, opacity: k < alpha ? 1 : 0.8, boxShadow: k === alpha - 1 && v - lastRet < 0.6 && lastRet > lastDep ? `0 0 40px ${WARM}` : 'none' }} />
            ))}
          </div>
        </div>
        <Words left={140} width={2400} top={1580} opacity={rule1 * (1 - Math.min(1, up * 2))} size={76} weight={600} mono>
          <span style={{ display: 'block', textAlign: 'left' }}><span style={{ color: WARM }}>+</span> each return with food → more likely to go</span>
        </Words>
        <Words left={140} width={2400} top={1700} opacity={rule2 * (1 - Math.min(1, up * 2))} size={76} weight={600} mono>
          <span style={{ display: 'block', textAlign: 'left' }}><span style={{ color: C.muted }}>−</span> each departure → less likely</span>
        </Words>
        <Words left={1920 - 900} width={1800} top={1380} opacity={waitLbl * (1 - rule1)} size={64} weight={600} color={C.muted} mono>waiting inside the entrance</Words>
      </div>
      <Words left={140} width={2600} top={300} opacity={ramp(v, 1.06, 1.56) * (1 - ramp(v, 5.43, 5.83))} size={72} weight={600} color={WARM} mono>
        <span style={{ display: 'block', textAlign: 'left' }}>Prabhakar, Dektar &amp; Gordon · Stanford, 2012</span>
      </Words>
      {v >= 8.0 && v < P56 && (
        <div style={{ position: 'absolute', left: 140, top: 300, opacity: ramp(v, 5.83, 6.33) * (1 - up), fontFamily: FONT.mono, fontWeight: 600, fontSize: 84, color: C.ink, lineHeight: 1.35 }}>
          <div><span style={{ color: C.muted }}>out </span>{left}</div>
          <div><span style={{ color: C.muted }}>in  </span>{returned}</div>
        </div>
      )}
      {up > 0 && (
        <div style={{ opacity: ramp(v, P56 + 0.8, P56 + 1.4) }}>
          <LiveChart x={1020} y={1060} w={1800} h={640} data={data.out} tNow={chartT} tMax={3600} xTicks={[{ t: 0, label: '0' }, { t: 1800, label: '30 min' }, { t: 3600, label: '60' }]} color={C.trail} label="ants per second" yTop="1 / s" caption="our model of their rule · last 5 min" />
          <LiveChart x={1020} y={1060} w={1800} h={640} data={data.back} tNow={chartT} tMax={3600} color={WARM} yTop="1 / s" />
          <div style={{ position: 'absolute', left: 2880, top: 1180, fontFamily: FONT.mono, fontWeight: 600, fontSize: 76, lineHeight: 1.5 }}>
            <div style={{ color: C.trail }}>— going out</div>
            <div style={{ color: WARM }}>— back with food</div>
          </div>
        </div>
      )}
      {/* The nest entrance and counts are what the paper observed (REAL EXPERIMENT); from 15.4 s, when the gauge appears, it shows the paper's fitted rule (RESEARCHERS' MODEL); the P56 curves are our model */}
      {up < 1 && <div style={{ opacity: (1 - up) * (1 - ramp(v, 10.96, 11.46)) }}><SourceTag text={REAL} /></div>}
      {up < 1 && <div style={{ opacity: (1 - up) * ramp(v, 10.96, 11.46) }}><SourceTag text="RESEARCHERS' MODEL · Prabhakar et al. 2012" /></div>}
      {up > 0 && <div style={{ opacity: up }}><SourceTag text="OUR MODEL · their rule" kind="model" /></div>}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C39 (P57 22.8 s): our harvester-ant model. Nest at lower left (1250, 1820); foragers drawn as dots by heading / distance (outbound white, searching dim, returning with a seed warm, returning empty grey).
// Sim minute 51.3 → 60 at ×300 (frames 0–52; "Halfway through" (1.74 s) lands exactly on minute 60), then ×180 to minute 104 (10 / 6 steps per frame, one model step = 1 s).
// At minute 60 foodLevel = 0.2: seed dots on the ground drop to 1/5; the curve on the right is marked seeds ÷ 5.
// "Within ten to twenty minutes, departures drop to about a third" (10.43 s, sim minute 86) marks ≈ 1/3 on the curve. Result: SIM-harvester
// ---------------------------------------------------------------------------
export const C39_FRAMES = shotFrames('C39');
export const C39_CLOCK = clock([[0, 3080], [52 / FPS, 3600], [C39_FRAMES / FPS, 3600 + (180 * (C39_FRAMES - 52)) / FPS]], 1);
const HARV_DROP: HarvesterParams = { ...defaultHarvester, events: [{ at: 3600, type: 'food', value: 0.2 }] };
const HN = { x: 1250, y: 1820 };
function c39Series(): { out: Series; back: Series } {
  const s = harvester.init(HARV_DROP, 1);
  const out: Series = { t: [], mean: [] }, back: Series = { t: [], mean: [] };
  for (let k = 1; k <= 7200; k++) {
    harvester.step(s);
    if (k % 30 === 0 && k >= 600) {
      const r = rates(s, 600);
      out.t.push(s.t); out.mean.push(r.out / 60);
      back.t.push(s.t); back.mean.push(r.back / 60);
    }
  }
  return { out, back };
}
let c39Cache: ReturnType<typeof c39Series> | null = null;
function drawHarvester(ctx: CanvasRenderingContext2D, s: HarvesterState) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, 3840, 2160);
  // Seeds: density follows foodLevel
  const nSeeds = Math.round(260 * s.foodLevel);
  ctx.fillStyle = 'rgba(245,184,65,0.55)';
  for (let i = 0; i < nSeeds; i++) {
    const a = -Math.PI / 2 + (hash(i * 5 + 1) - 0.5) * Math.PI * 0.95, r = (0.45 + 0.55 * hash(i * 5 + 2)) * 1150;
    ctx.beginPath();
    ctx.ellipse(HN.x + Math.cos(a) * r * 1.0, HN.y + Math.sin(a) * r, 7, 4.5, hash(i) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Nest
  ctx.fillStyle = '#05070A';
  ctx.strokeStyle = C.nest;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(HN.x, HN.y, 60, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (const a of s.ants) {
    if (a.phase === 0 || a.timer === 0 && a.phase === H_OUT) continue;
    const leg = Math.max(1e-6, s.p.travel * a.reach);
    let r: number;
    if (a.phase === H_OUT) r = a.reach * (1 - a.timer / leg);
    else if (a.phase === H_SEARCH) r = a.reach;
    else r = a.reach * (a.timer / leg);
    const wob = a.phase === H_SEARCH ? Math.sin(s.t / 9 + a.id) * 0.03 : 0;
    const x = HN.x + Math.cos(a.dir + wob) * r * 1150, y = HN.y + Math.sin(a.dir + wob) * r * 1150;
    ctx.fillStyle = a.phase === H_BACK ? (a.found ? C.food : 'rgba(138,147,163,0.7)') : a.phase === H_SEARCH ? 'rgba(233,228,218,0.45)' : C.ant;
    ctx.beginPath(); ctx.arc(x, y, a.phase === H_BACK && a.found ? 9 : 7, 0, Math.PI * 2); ctx.fill();
  }
}
export function Ep001C39() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const simT = C39_CLOCK.sim(v);
  const s = simAt('c39', harvester, HARV_DROP, 1, C39_CLOCK.step(v));
  const data = c39Cache ?? (c39Cache = c39Series());
  const marker = simT >= 3600;
  const third = ramp(v, 10.43, 10.93);
  const X = (t: number) => 2400 + (t / 7200) * 1260;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawHarvester(ctx, s)} />
      <LiveChart x={2400} y={620} w={1260} h={760} data={data.out} tNow={simT} tMax={7200} xTicks={[{ t: 0, label: '0' }, { t: 3600, label: '60 min' }, { t: 7200, label: '120' }]} color={C.trail} label="ants per second" yTop="1 / s" markers={marker ? [{ t: 3600, label: 'seeds ÷ 5' }] : []} />
      <LiveChart x={2400} y={620} w={1260} h={760} data={data.back} tNow={simT} tMax={7200} color={C.food} yTop="1 / s" />
      <div style={{ position: 'absolute', left: 2400, top: 1560, fontFamily: FONT.mono, fontWeight: 600, fontSize: 64, lineHeight: 1.45 }}>
        <div style={{ color: C.trail }}>— going out</div>
        <div style={{ color: C.food }}>— back with food</div>
      </div>
      {third > 0 && (
        <div style={{ position: 'absolute', left: X(5400) - 60, top: 1040, opacity: third, fontFamily: FONT.mono, fontWeight: 600, fontSize: 84, color: C.ink }}>≈ 1/3</div>
      )}
      <div style={{ position: 'absolute', left: 140, top: 270, opacity: marker ? 1 : 0, fontFamily: FONT.mono, fontWeight: 600, fontSize: 76, color: C.food }}>seeds ÷ 5</div>
      <Vignette strength={0.3} />
      <SpeedTag x={C39_CLOCK.speed(v)} time={simT} />
      <SourceTag text="OUR MODEL · Prabhakar et al. 2012 rule" kind="model" />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------------------
// C40 (P58–P59, 21.0 s)
// P58: nest-entrance line art; "briefly stopped foragers from getting back" (3.07 s) a barrier above the entrance, returning ants stop outside; departures thin out (5.75 s "fewer ants went out")
// P59 (from 7.90 s): two rhythm rows. Top: computer → packet → another computer, acknowledgment comes back, one sent per one returned. Bottom: nest → out, one goes out per forager returning with a seed.
// "They called the ants' version" (16.83 s) big text anternet. Source: Stanford 2012 press release (S4; the paper itself does not mention TCP)
// ---------------------------------------------------------------------------
export const C40_FRAMES = shotFrames('C40');
const P59 = 7.9;
const C40_BLOCK = 3.07; // "briefly stopped foragers from getting back"
function Computer({ x, y }: { x: number; y: number }) {
  return (
    <g fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round">
      <rect x={x - 110} y={y - 90} width={220} height={150} rx={14} />
      <line x1={x - 60} y1={y + 100} x2={x + 60} y2={y + 100} />
      <line x1={x} y1={y + 60} x2={x} y2={y + 100} />
    </g>
  );
}
export function Ep001C40() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const p58 = 1 - ramp(v, P59 - 0.4, P59);
  const block = ramp(v, C40_BLOCK, C40_BLOCK + 0.5);
  const rhythm = ramp(v, P59, P59 + 0.6);
  const word = ramp(v, 16.83, 17.43);
  // P58: gap between departures stretches slowly from 0.6 s to 2.4 s (after the barrier)
  const outs: number[] = [];
  const slow = C40_BLOCK + 0.5;
  for (let t = -3, k = 0; t < P59 + 0.5 && k < 60; k++) { outs.push(t); t += t < slow ? 0.6 : 0.6 + (t - slow) * 0.55; }
  // P59: one beat every 1.6 s; the moment an acknowledgment / returning ant arrives, the left end of the same row sends the next one
  const beat = 1.6;
  const row = (y: number, kind: 'net' | 'ant') => {
    const x0 = 900, x1 = 2940;
    const items: ReactNode[] = [];
    const t0 = P59 + 0.8;
    for (let k = -3; k < 14; k++) {
      const send = t0 + k * beat;
      const u = (v - send) / (beat * 2); // outbound takes 2 beats
      if (u >= 0 && u <= 1) {
        const x = x0 + 160 + (x1 - x0 - 320) * u;
        items.push(kind === 'net'
          ? <rect key={`o${k}`} x={x - 34} y={y - 70} width={68} height={48} rx={8} fill={C.trail} />
          : <AntGlyph key={`o${k}`} x={x} y={y - 46} a={0} len={70} color={ANTW} />);
      }
      const w = (v - send - beat * 2) / (beat * 2); // return trip 2 beats
      if (w >= 0 && w <= 1) {
        const x = x1 - 160 - (x1 - x0 - 320) * w;
        items.push(kind === 'net'
          ? <rect key={`b${k}`} x={x - 26} y={y + 30} width={52} height={36} rx={8} fill="none" stroke={C.trail} strokeWidth={6} />
          : <g key={`b${k}`}><AntGlyph x={x} y={y + 46} a={Math.PI} len={70} color={ANTW} /><ellipse cx={x - 44} cy={y + 46} rx={14} ry={9} fill={WARM} /></g>);
      }
    }
    return items;
  };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {p58 > 0 && (
        <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: p58 }}>
          <DesertGround cx={1920} cy={1500} seeds={0} opacity={0.5} />
          <NestMound x={1920} y={1500} s={1.3} />
          {/* Returning ants: enter the hole before the barrier, stop outside it afterwards */}
          {Array.from({ length: 8 }, (_, i) => {
            const arrive = 0.4 + i * 0.9;
            let y = 600 + Math.min(1, Math.max(0, (v - arrive + 2.5) / 2.5)) * 820;
            if (v < arrive - 2.5) return null;
            if (v > arrive && arrive < C40_BLOCK) return null;
            if (arrive >= C40_BLOCK) y = Math.min(y, 1180 - (i - 3) * 0);
            const x = 1920 + (i - 3.5) * 110 * (arrive >= C40_BLOCK ? 1 : 0.2);
            return <g key={i}><AntGlyph x={x} y={y} a={Math.PI / 2} len={80} color={ANTW} /><ellipse cx={x} cy={y + 50} rx={14} ry={9} fill={WARM} /></g>;
          })}
          {block > 0 && <line x1={1400} y1={1260} x2={2440} y2={1260} stroke={C.ink} strokeWidth={18} strokeLinecap="round" opacity={block} />}
          {/* Departing: walking off to the left and right */}
          {outs.map((t, i) => {
            const u = (v - t) / 3;
            if (u < 0 || u > 1) return null;
            const side = i % 2 ? 1 : -1;
            return <AntGlyph key={`o${i}`} x={1920 + side * (180 + u * 1300)} y={1500 + Math.sin(u * 3 + i) * 40} a={side > 0 ? 0 : Math.PI} len={80} color={ANTW} />;
          })}
        </svg>
      )}
      <Words top={300} opacity={block * p58} size={76} weight={600} color={C.ink} mono>returning foragers held back for a few minutes</Words>
      {/* Bottom 15% (y > 1836) is reserved for subtitles: the result goes one line below the cause, reading as "cause → result" */}
      <Words top={420} opacity={ramp(v, 5.75, 6.25) * p58} size={84} weight={600} mono>→ fewer ants go out</Words>
      {rhythm > 0 && (
        <>
          <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0, opacity: rhythm }}>
            <Computer x={760} y={720} />
            <Computer x={3080} y={720} />
            {row(720, 'net')}
            <NestMound x={760} y={1420} s={0.7} />
            <g stroke={WARM} strokeOpacity={0.5} strokeWidth={5}>{[0, 1, 2].map((k) => <ellipse key={k} cx={3040 + k * 40} cy={1420 + (k % 2) * 30} rx={14} ry={9} fill="none" />)}</g>
            {row(1420, 'ant')}
          </svg>
          <Words left={0} width={3840} top={430} opacity={rhythm} size={64} weight={600} color={C.trail} mono>data out · acknowledgement back</Words>
          <Words left={0} width={3840} top={1130} opacity={rhythm} size={64} weight={600} color={WARM} mono>forager out · back with food</Words>
          <Words top={1600} opacity={word} size={160} color={C.ink}>“anternet”</Words>
          <SourceTag text="ANALOGY · Stanford news release, 2012" />
        </>
      )}
      {p58 > 0 && <div style={{ opacity: p58 }}><SourceTag text={REAL} kind="real" /></div>}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
