/**
 * Shared across the channel: option cards OptionCards, prediction pause PredictPause, and the small line-art icons used on the cards.
 * Rules: at most 3 pieces of text per frame; the bottom 324 px is reserved for subtitles; entrances use a spring (damping 200), rising 30 px while fading in.
 */
import type { ReactNode } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from '../lib/theme.ts';

export type CardState = 'normal' | 'dim' | 'lit' | 'struck';
export interface OptionSpec { key: string; text: string; icon?: ReactNode; at: number /* entrance frame */ }

/**
 * Three (or several) option cards in a centered row. state(i) gives each card's current state:
 * lit = cyan outline, slightly enlarged; dim = darkened; struck = darkened and crossed out by a line (drawn left to right over 0.4 s from struckAt).
 */
export function OptionCards({ options, state, struckAt = {}, y = 660, w = 960, h = 660, gap = 90 }: { options: OptionSpec[]; state?: (i: number) => CardState; struckAt?: Record<number, number>; y?: number; w?: number; h?: number; gap?: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = options.length * w + (options.length - 1) * gap;
  const x0 = (3840 - total) / 2;
  return (
    <>
      {options.map((o, i) => {
        const k = spring({ frame: f - o.at, fps, config: { damping: 200 }, durationInFrames: 18 });
        const st = state ? state(i) : 'normal';
        const lit = st === 'lit';
        const dim = st === 'dim' || st === 'struck';
        const strike = st === 'struck' ? interpolate(f, [struckAt[i] ?? 0, (struckAt[i] ?? 0) + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
        return (
          <div
            key={o.key}
            style={{
              position: 'absolute',
              left: x0 + i * (w + gap),
              top: y,
              width: w,
              height: h,
              opacity: k * (dim ? 0.38 : 1),
              transform: `translateY(${(1 - k) * 30}px) scale(${lit ? 1.04 : 1})`,
              transition: 'none',
              borderRadius: 36,
              background: C.bgRaise,
              border: `6px solid ${lit ? C.trail : C.grid}`,
              boxShadow: lit ? `0 0 80px rgba(63,193,201,0.35)` : 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingTop: 70,
              gap: 36,
              boxSizing: 'border-box',
              fontFamily: FONT.sans,
              color: C.ink,
            }}
          >
            <div style={{ fontFamily: FONT.mono, fontSize: 72, fontWeight: 600, color: lit ? C.trail : C.muted, letterSpacing: 4 }}>{o.key}</div>
            <div style={{ height: 190, display: 'flex', alignItems: 'center' }}>{o.icon}</div>
            {/* Fixed-height body so letters and icons line up on one-line and two-line cards */}
            <div style={{ height: 200, display: 'flex', alignItems: 'center', fontSize: 84, fontWeight: 800, lineHeight: 1.1, textAlign: 'center', padding: '0 60px', letterSpacing: -1 }}>
              {/* Strike-through: one line through each line of text (two-line cards are struck through mid-text too); color fades in over 0.4 s */}
              <span style={{ textDecorationLine: strike > 0 ? 'line-through' : 'none', textDecorationThickness: 10, textDecorationColor: `rgba(237,232,223,${0.9 * strike})` }}>{o.text}</span>
            </div>
          </div>
        );
      })}
    </>
  );
}

/**
 * Prediction pause: the frame dims slightly, a question appears at the center (or at a given y), and a progress bar below runs out over dur frames. No narration during it (sound design adds a low tone).
 * question is optional (e.g. C06: the question is the option cards above, so only the progress bar runs).
 */
/** start: question appears (frame); barAt: progress bar starts (frame, default start + 6; set to the moment the question finishes being spoken); dur: how long the bar runs (frames, = prediction pause length) */
/** questionY: top of the question (default barY − 330); moved down in C41 to leave room for the diagram above */
export function PredictPause({ start, barAt, dur = 60, question, barY = 1560, questionY, dim = 0.35 }: { start: number; barAt?: number; dur?: number; question?: string; barY?: number; questionY?: number; dim?: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < start - 2) return null;
  const b0 = barAt ?? start + 6;
  const k = spring({ frame: f - start, fps, config: { damping: 200 }, durationInFrames: 12 });
  const p = interpolate(f, [b0, b0 + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const out = interpolate(f, [b0 + dur, b0 + dur + 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const W = 1400;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(8,10,14,${dim * k * out})` }} />
      {question && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: questionY ?? barY - 330, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 120, color: C.ink, letterSpacing: -1, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
          {question}
        </div>
      )}
      <div style={{ position: 'absolute', left: (3840 - W) / 2, top: barY, width: W, height: 14, borderRadius: 7, background: C.grid, opacity: k * out }}>
        <div style={{ width: `${p * 100}%`, height: '100%', borderRadius: 7, background: C.trail, boxShadow: '0 0 24px rgba(63,193,201,0.6)' }} />
      </div>
    </>
  );
}

/** Small line-art icons (ink stroke, 6 px, no fill), about 150 tall */
export function CrownIcon({ size = 170, color = C.ink }: { size?: number; color?: string }) {
  return (
    <svg width={size * 1.3} height={size} viewBox="0 0 130 100" fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M15 78 L8 28 L38 52 L65 14 L92 52 L122 28 L115 78 Z" />
      <path d="M18 92 L112 92" />
      <circle cx="8" cy="26" r="5" /><circle cx="65" cy="11" r="5" /><circle cx="122" cy="26" r="5" />
    </svg>
  );
}
export function ScoutIcon({ size = 170, color = C.ink }: { size?: number; color?: string }) {
  // One bigger "leader" ant (three beads + short legs), followed by two small ones
  const ant = (x: number, k: number, o: number) => (
    <g transform={`translate(${x} 50) scale(${k})`} opacity={o}>
      <ellipse cx={-14} cy={0} rx={11} ry={8} /><ellipse cx={2} cy={0} rx={6} ry={5} /><ellipse cx={14} cy={0} rx={6} ry={6} />
      <path d="M-2 -4 L-8 -14 M2 -4 L2 -15 M6 -4 L12 -14 M-2 4 L-8 14 M2 4 L2 15 M6 4 L12 14 M18 -4 L25 -11 M18 4 L25 11" strokeWidth={3} />
    </g>
  );
  return (
    <svg width={size * 2.4} height={size * 0.93} viewBox="0 15 180 70" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round">
      {ant(138, 1.25, 1)}
      {ant(80, 0.75, 0.55)}
      {ant(37, 0.75, 0.35)}
    </svg>
  );
}
export function NoOneIcon({ size = 170, color = C.ink }: { size?: number; color?: string }) {
  // A ring of scattered dots, no center
  const pts = Array.from({ length: 9 }, (_, i) => [65 + 42 * Math.cos(i * 0.7 + 0.3), 50 + 36 * Math.sin(i * 0.7 + 0.3)]);
  return (
    <svg width={size * 1.3} height={size} viewBox="0 0 130 100">
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill={color} opacity={0.8} />)}
    </svg>
  );
}
export function EggIcon({ size = 170, color = C.ink }: { size?: number; color?: string }) {
  return (
    <svg width={size * 1.3} height={size} viewBox="0 0 130 100" fill="none" stroke={color} strokeWidth={5}>
      <path d="M65 10 C88 10 100 48 100 64 C100 82 84 94 65 94 C46 94 30 82 30 64 C30 48 42 10 65 10 Z" />
    </svg>
  );
}
