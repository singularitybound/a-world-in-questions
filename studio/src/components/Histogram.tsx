/**
 * Histogram (C34): bars grow one by one at frame at[i]; bars in highlight change color and show a percentage on top.
 * Font sizes follow the phone rules: ticks 60, bar-top numbers 110, axis titles 64 (4K).
 */
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../lib/theme.ts';

export interface HistBar { label: string; value: number /* 0–1 */; at: number; color?: string; showValue?: number /* frame: from this frame on the number shows on top of the bar */ }

export function Histogram({ x, y, w, h, bars, yMax = 0.7, xTitle, yTitle, refLine }: {
  x: number; y: number; w: number; h: number; bars: HistBar[]; yMax?: number; xTitle?: string; yTitle?: string;
  /** labelBelow: put the label below the dashed line (label top one line-height below it) so it doesn't crowd the bar-top numbers (EP001 C34) */
  refLine?: { bar: number; value: number; label: string; at: number; labelBelow?: boolean };
}) {
  const f = useCurrentFrame();
  const n = bars.length;
  const gap = w * 0.06;
  const bw = (w - gap * (n - 1)) / n;
  const Y = (v: number) => y + h - (v / yMax) * h;
  return (
    <svg width={3840} height={2160} style={{ position: 'absolute', inset: 0 }}>
      <line x1={x - 20} y1={y + h} x2={x + w + 20} y2={y + h} stroke={C.muted} strokeWidth={4} />
      {bars.map((b, i) => {
        const g = interpolate(f, [b.at, b.at + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const e = 1 - (1 - g) ** 3;
        const bx = x + i * (bw + gap);
        const top = Y(b.value * e);
        // When a reference dashed line lies over this bar (C34: bar 62%, dashed line 64%), lift the bar-top number to 40 px above the dashed line so the line doesn't cross it
        const valueY = refLine && refLine.bar === i ? Math.min(top, Y(refLine.value)) - 40 : top - 40;
        const num = b.showValue !== undefined ? interpolate(f, [b.showValue, b.showValue + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
        return (
          <g key={i}>
            {g > 0 && <rect x={bx} y={top} width={bw} height={y + h - top} rx={10} fill={b.color ?? C.grid} />}
            <text x={bx + bw / 2} y={y + h + 90} textAnchor="middle" fontFamily={FONT.mono} fontSize={60} fill={C.muted}>{b.label}</text>
            {num > 0 && (
              <text x={bx + bw / 2} y={valueY} textAnchor="middle" fontFamily={FONT.mono} fontWeight={600} fontSize={110} fill={b.color ?? C.ink} opacity={num}>
                {Math.round(b.value * 100)}%
              </text>
            )}
          </g>
        );
      })}
      {refLine && (() => {
        const a = interpolate(f, [refLine.at, refLine.at + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (a <= 0) return null;
        const bx = x + refLine.bar * (bw + gap);
        const ry = Y(refLine.value);
        return (
          <g opacity={a}>
            <line x1={bx - 30} y1={ry} x2={bx + bw + 30} y2={ry} stroke={C.ink} strokeWidth={6} strokeDasharray="22 16" />
            <text x={bx - 50} y={refLine.labelBelow ? ry + 64 + 46 : ry + 22} textAnchor="end" fontFamily={FONT.mono} fontWeight={600} fontSize={64} fill={C.ink}>{refLine.label}</text>
          </g>
        );
      })()}
      {xTitle && <text x={x + w / 2} y={y + h + 190} textAnchor="middle" fontFamily={FONT.mono} fontSize={64} fill={C.ink}>{xTitle}</text>}
      {yTitle && <text x={x - 70} y={y + h / 2} textAnchor="middle" fontFamily={FONT.mono} fontSize={64} fill={C.ink} transform={`rotate(-90 ${x - 70} ${y + h / 2})`}>{yTitle}</text>}
    </svg>
  );
}
