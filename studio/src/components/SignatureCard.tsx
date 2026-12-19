/**
 * Signature-segment title card (channel-wide): "What this model can't tell you". Same style every episode, so viewers instantly recognize "this is the limitations part".
 * Style: two thin rules above and below draw outward from the center, with a kicker (monospace, ink, wide tracking) + title (Inter 800, 150 px) between them; no accent color (this is not a "loss").
 */
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../lib/theme.ts';

export function SignatureCard({ title = "What this model can't tell you", kicker = 'The part we never skip', start = 0, end }: { title?: string; kicker?: string; start?: number; end?: number }) {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  const line = interpolate(f, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
  const txt = interpolate(f, [8, 22], [0, 1], { extrapolateRight: 'clamp' });
  const out = end === undefined ? 1 : interpolate(f + start, [end - 12, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const e = 1 - (1 - line) ** 3;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      {[760, 1400].map((y) => (
        <div key={y} style={{ position: 'absolute', top: y, left: 1920 - 1300 * e, width: 2600 * e, height: 4, background: C.ink, opacity: 0.55 }} />
      ))}
      <div style={{ position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center', opacity: txt, fontFamily: FONT.mono, fontWeight: 600, fontSize: 60, letterSpacing: 14, textTransform: 'uppercase', color: C.muted }}>{kicker}</div>
      <div style={{ position: 'absolute', top: 990, left: 0, right: 0, textAlign: 'center', opacity: txt, transform: `translateY(${(1 - txt) * 20}px)`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, letterSpacing: -2, color: C.ink }}>{title}</div>
    </div>
  );
}
