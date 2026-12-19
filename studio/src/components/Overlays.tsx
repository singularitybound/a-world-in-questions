/**
 * On-screen text components. Rules: at most 3 pieces of text per frame; the bottom 15% (324px) is reserved for subtitles; on-screen text is in English.
 */
import type { CSSProperties, ReactNode } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from '../lib/theme.ts';

export const SAFE_BOTTOM = 324; // bottom 15% at 4K

function useIn(delay = 0, dur = 18) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 200 }, durationInFrames: dur });
  return s;
}

/** Rule card: top left, below the speed tag, "Rule 3" + one sentence */
export function RuleCard({ n, text, delay = 0, style }: { n: number | string; text: string; delay?: number; style?: CSSProperties }) {
  const k = useIn(delay);
  return (
    <div
      style={{
        position: 'absolute',
        left: 150,
        top: 300, // the top row (96–250) is reserved for the SpeedTag
        opacity: k,
        transform: `translateY(${(1 - k) * 30}px)`,
        fontFamily: FONT.sans,
        color: C.ink,
        ...style,
      }}
    >
      <div style={{ fontFamily: FONT.mono, fontSize: 56, fontWeight: 600, color: C.trail, letterSpacing: 4, textTransform: 'uppercase' }}>
        {typeof n === 'number' ? `Rule ${n}` : n}
      </div>
      <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -1, marginTop: 10, maxWidth: 1900, lineHeight: 1.08 }}>{text}</div>
    </div>
  );
}

/** Parameter label: monospace, `name = value` */
export function Param({ name, value, x, y, delay = 0, color = C.ink }: { name: string; value: ReactNode; x: number; y: number; delay?: number; color?: string }) {
  const k = useIn(delay);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity: k,
        fontFamily: FONT.mono,
        fontSize: 56,
        color: C.muted,
        background: 'rgba(18,22,29,0.78)',
        padding: '14px 26px',
        borderRadius: 14,
        border: `2px solid ${C.grid}`,
      }}
    >
      {name} = <span style={{ color, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

/** Chapter title: large centered text + small kicker */
export function ChapterTitle({ kicker, title, start = 0, end }: { kicker: string; title: string; start?: number; end?: number }) {
  const f = useCurrentFrame();
  const k = useIn(start, 24);
  const out = end === undefined ? 1 : interpolate(f, [end - 15, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: k * out,
        fontFamily: FONT.sans,
        color: C.ink,
      }}
    >
      <div style={{ fontFamily: FONT.mono, fontSize: 56, color: C.trail, letterSpacing: 6, textTransform: 'uppercase' }}>{kicker}</div>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: -2, marginTop: 24, textAlign: 'center', maxWidth: 3000, lineHeight: 1.05 }}>{title}</div>
    </div>
  );
}

/** Pointer marker: accent-colored ring + one word */
export function Callout({ x, y, r = 90, label, delay = 0, side = 'right' }: { x: number; y: number; r?: number; label?: string; delay?: number; side?: 'left' | 'right' }) {
  const k = useIn(delay);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - r,
          top: y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          border: `8px solid ${C.accent}`,
          opacity: k,
          transform: `scale(${0.6 + 0.4 * k})`,
        }}
      />
      {label && (
        <div
          style={{
            position: 'absolute',
            top: y - 40,
            [side === 'right' ? 'left' : 'right']: side === 'right' ? x + r + 30 : 3840 - (x - r - 30),
            fontFamily: FONT.sans,
            fontWeight: 700,
            fontSize: 64,
            color: C.accent,
            opacity: k,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      )}
    </>
  );
}
