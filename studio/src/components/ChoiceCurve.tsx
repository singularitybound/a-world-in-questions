/**
 * Choice-function diagram (C13): x axis "share of the scent on the left" (0–1), y axis "probability of turning left".
 * Curve P = x^n / (x^n + (1 − x)^n), i.e. the Deneubourg choice function (k + L)^n / ((k + L)^n + (k + R)^n) when scent is much larger than k
 * (illustrates the role of n; the role of k is covered in C26 / the description). n = 1 is the diagonal; the larger n, the more switch-like.
 * curves: each curve's n, the frame it starts drawing, and color; the highlight curve is bold and labeled with n on the curve.
 */
import { interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../lib/theme.ts';

export interface CurveSpec { n: number; at: number; color?: string }

export function ChoiceCurve({ x, y, size, curves, highlight, axesAt = 0 }: { x: number; y: number; size: number; curves: CurveSpec[]; highlight?: number; axesAt?: number }) {
  const f = useCurrentFrame();
  const ax = interpolate(f, [axesAt, axesAt + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const X = (u: number) => x + u * size, Y = (p: number) => y + size - p * size;
  const order = [...curves].map((c) => c.n).sort((a, b) => a - b);
  const legendY = (n: number) => y + 60 + order.indexOf(n) * 110;
  const path = (n: number, upto: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 200 * upto; i++) {
      const u = i / 200;
      const p = u ** n / (u ** n + (1 - u) ** n);
      pts.push(`${X(u).toFixed(1)},${Y(p).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  return (
    <svg width={3840} height={2160} viewBox="0 0 3840 2160" style={{ position: 'absolute', inset: 0 }}>
      <g opacity={ax}>
        <rect x={x} y={y} width={size} height={size} fill="none" stroke={C.grid} strokeWidth={4} />
        <line x1={x} y1={Y(0.5)} x2={x + size} y2={Y(0.5)} stroke={C.grid} strokeWidth={3} strokeDasharray="14 14" />
        <line x1={X(0.5)} y1={y} x2={X(0.5)} y2={y + size} stroke={C.grid} strokeWidth={3} strokeDasharray="14 14" />
        <text x={x + size / 2} y={y + size + 100} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={64} fill={C.muted}>share of scent on the left</text>
        <text x={x - 60} y={y + size / 2} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={64} fill={C.muted} transform={`rotate(-90 ${x - 60} ${y + size / 2})`}>chance of turning left</text>
        <text x={x} y={y + size + 60} textAnchor="middle" fontFamily={FONT.mono} fontSize={56} fill={C.muted}>0</text>
        <text x={x + size} y={y + size + 60} textAnchor="middle" fontFamily={FONT.mono} fontSize={56} fill={C.muted}>all</text>
      </g>
      {curves.map((c) => {
        const k = interpolate(f, [c.at, c.at + 36], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (k <= 0) return null;
        const hi = c.n === highlight;
        const col = c.color ?? (hi ? C.trail : C.muted);
        const dash = !hi && c.n > (highlight ?? 0) ? '26 18' : undefined; // when both are grey, curves with n above the highlighted one are dashed, so the legend matches
        return (
          <g key={c.n}>
            <polyline points={path(c.n, k)} fill="none" stroke={col} strokeWidth={hi ? 14 : 7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={hi ? 1 : 0.7} />
            {/* Legend: on the right of the plot, ordered by n ascending (labels on the curves would be crossed by the steep n = 4) */}
            <g opacity={k}>
              <line x1={x + size + 90} y1={legendY(c.n)} x2={x + size + 210} y2={legendY(c.n)} stroke={col} strokeWidth={hi ? 14 : 7} strokeLinecap="round" strokeDasharray={dash} />
              <text x={x + size + 250} y={legendY(c.n) + 22} fontFamily={FONT.mono} fontWeight={600} fontSize={hi ? 72 : 60} fill={col}>n = {c.n}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
