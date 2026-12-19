/**
 * Channel sting (shared across the channel, about 2.5 s): a glowing cyan "ant trail" draws a question mark whose dot is a nest entrance; the wordmark A World in Questions fades in.
 * The sound (a 2–3 s audio logo) is added separately in the sound mix. Each episode only changes start.
 */
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../lib/theme.ts';

// Question-mark path (centered on (0,0), about 520 units tall)
const Q = 'M-150,-170 C-150,-330 150,-330 150,-170 C150,-60 0,-40 0,60 L0,110';
const Q_LEN = 900; // approximate length, for the line-drawing animation

export const STING_FRAMES = 78; // 2.6 s
export function ChannelSting({ start = 0, cx = 1920, cy = 900 }: { start?: number; cx?: number; cy?: number }) {
  const f = useCurrentFrame() - start;
  if (f < 0 || f > STING_FRAMES) return null;
  const draw = interpolate(f, [0, 40], [0, 1], { extrapolateRight: 'clamp' });
  const e = 1 - (1 - draw) ** 3;
  const dot = interpolate(f, [34, 44], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const word = interpolate(f, [26, 46], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const out = interpolate(f, [64, STING_FRAMES], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${cx}, ${cy})`}>
          <path d={Q} fill="none" stroke={C.trail} strokeWidth={110} strokeLinecap="round" opacity={0.25} strokeDasharray={Q_LEN} strokeDashoffset={Q_LEN * (1 - e)} style={{ filter: 'blur(30px)' }} />
          <path d={Q} fill="none" stroke={C.trail} strokeWidth={34} strokeLinecap="round" strokeDasharray={Q_LEN} strokeDashoffset={Q_LEN * (1 - e)} />
          <circle cx={0} cy={250} r={46 * dot} fill="#05070A" stroke={C.nest} strokeWidth={10} opacity={dot} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: cy + 420, textAlign: 'center', opacity: word, transform: `translateY(${(1 - word) * 20}px)`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 130, letterSpacing: -1, color: C.ink }}>
        A World in Questions
      </div>
    </div>
  );
}
