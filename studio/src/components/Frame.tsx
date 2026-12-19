/** Channel-wide frame elements: source badge, vignette, speed tag, grain, tilted perspective */
import type React from 'react';
import { C, FONT } from '../lib/theme.ts';

/** Top-right source badge (required on every shot whose narration carries an [S#]). Font size 60: about 6 px on a portrait phone, still small, but larger would compete with the picture; about 13 px full-screen landscape */
/**
 * Top-right source badge. When the text starts with an identity label ("REAL EXPERIMENT · …", "RESEARCHERS' MODEL · …", "OUR MODEL · …", "ANALOGY · …"),
 * the label becomes its own small tag at the same size as the speed tag (88 px, about 9 px and readable on a 390-wide phone); the author and year after it stay small (56 px).
 * Color is set by the label: OUR MODEL cyan, ANALOGY grey, everything else warm; kind is used only when there is no label. sub: an even smaller second line of source.
 * The identity label is central to the channel's honesty promise, so it must be readable on a phone.
 */
const TAG_IDS = ['REAL EXPERIMENTS', 'REAL EXPERIMENT', "RESEARCHERS' MODEL", 'OUR MODEL', 'ANALOGY'];
export function SourceTag({ text, kind = 'real', sub }: { text: string; kind?: 'real' | 'model' | 'other'; sub?: string }) {
  const id = TAG_IDS.find((p) => text === p || text.startsWith(p + ' · '));
  const detail = id ? text.slice(id.length + 3) : text;
  const k = id ? (id === 'OUR MODEL' ? 'model' : id === 'ANALOGY' ? 'other' : 'real') : kind;
  const col = k === 'model' ? C.trail : k === 'other' ? C.muted : C.food;
  const dot = <span style={{ width: id ? 26 : 20, height: id ? 26 : 20, borderRadius: 13, background: col, flex: 'none' }} />;
  return (
    <div style={{ position: 'absolute', right: 150, top: 96, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16, fontFamily: FONT.mono, whiteSpace: 'nowrap' }}>
      {id && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '12px 34px 12px 28px', borderRadius: 22, background: 'rgba(18,22,29,0.78)', border: `3px solid ${col}55`, fontSize: 88, fontWeight: 700, letterSpacing: 3, lineHeight: 1.15, color: col }}>
          {dot}
          {id}
        </div>
      )}
      {detail && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, letterSpacing: 1, color: col, opacity: 0.85, marginRight: id ? 34 : 0 }}>
          {!id && dot}
          {detail}
        </div>
      )}
      {sub && <div style={{ fontSize: 56, color: C.muted, marginRight: id ? 34 : 0 }}>{sub}</div>}
    </div>
  );
}

/** Vignette: draws the eye toward the center */
export function Vignette({ strength = 0.55 }: { strength?: number }) {
  return <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(18,22,29,0) 55%, rgba(8,10,14,${strength}) 100%)`, pointerEvents: 'none' }} />;
}

/**
 * Top-left speed tag (viewers must see at a glance that the footage is sped up; this is a matter of honesty).
 * On a 390 px-wide portrait phone, 4K is scaled down about 10×, so the font size is 100 (about 10 px) on a small tag with a background.
 *   x: speed-up; time: sim clock (seconds, shown as m:ss, or h:mm:ss for an hour or more); paused: when the shot freezes, shows a pause icon instead of the speed;
 *   text: for fast-forward that isn't a simulation (e.g. a real-experiment sketch), a short phrase written directly, such as "sped up".
 */
export function SpeedTag({ x, time, paused, text }: { x?: number; time?: number; paused?: boolean; text?: string }) {
  const icon = paused ? (
    <svg width={56} height={64} viewBox="0 0 56 64"><rect x={6} y={4} width={14} height={56} rx={3} fill={C.muted} /><rect x={36} y={4} width={14} height={56} rx={3} fill={C.muted} /></svg>
  ) : (
    <svg width={84} height={64} viewBox="0 0 84 64"><path d="M4 4 L40 32 L4 60 Z M44 4 L80 32 L44 60 Z" fill={C.ink} /></svg>
  );
  // An hour or more is shown as h:mm:ss (C39 used to show 91:50, which could be misread as another unit)
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const clock = time === undefined ? null : time >= 3600 ? `${Math.floor(time / 3600)}:${mmss(time % 3600).padStart(5, '0')}` : mmss(time);
  return (
    <div style={{ position: 'absolute', left: 140, top: 96, display: 'flex', alignItems: 'center', gap: 28, padding: '14px 38px 14px 32px', borderRadius: 22, background: 'rgba(18,22,29,0.78)', border: `3px solid ${C.grid}`, fontFamily: FONT.mono, fontSize: 100, fontWeight: 600, color: C.ink, letterSpacing: 2, lineHeight: 1.15, whiteSpace: 'nowrap' }}>
      {icon}
      {text ? <span style={{ fontSize: 84 }}>{text}</span> : !paused && x !== undefined && <span>×{x}</span>}
      {clock && <span style={{ color: C.muted }}>{!paused && x !== undefined ? '· ' : ''}{clock}</span>}
    </div>
  );
}

/** Fine grain: very faint screen-space noise so large dark areas don't look flat. Fixed seed, same pattern every frame (no flicker) */
export function Grain({ opacity = 0.06 }: { opacity?: number }) {
  return (
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity, mixBlendMode: 'overlay' }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  );
}

/**
 * Tilted perspective: tips the sim plane back about deg degrees; the far end (top of frame) shrinks, with slight depth of field and a layer of haze.
 * Used only for the cold-open panorama ending and C02 (the river of ants); all other shots stay top-down.
 * deg may change per frame (0 = top-down, identical to no Tilt): scale-up, upward shift, depth of field and haze all scale with deg / 30,
 * so the camera can "tip back" smoothly from top-down. render is called twice (sharp layer + blurred far layer; only one layer when deg is very small).
 */
export function Tilt({ deg = 30, render, blur = 7 }: { deg?: number; render: () => React.ReactNode; blur?: number }) {
  const k = Math.max(0, deg / 30);
  const plane = (extra?: React.CSSProperties, child?: React.ReactNode) => (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 62%', transform: `translateY(${-40 * k}px) rotateX(${deg}deg) scale(${1 + 0.42 * k})`, ...extra }}>{child}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, perspective: 3200, perspectiveOrigin: '50% 20%', overflow: 'hidden', background: C.bg }}>
      {plane(undefined, render())}
      {k > 0.02 && plane({ filter: `blur(${blur * k}px)`, WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 18%, transparent 48%)', maskImage: 'linear-gradient(to bottom, black 0%, black 18%, transparent 48%)' }, render())}
      {k > 0.02 && <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, k), background: `linear-gradient(to bottom, ${C.bg} 0%, rgba(18,22,29,0.55) 14%, rgba(18,22,29,0) 34%)` }} />}
    </div>
  );
}
