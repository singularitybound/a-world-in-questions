/**
 * A curve drawn over time (C17: share of ants on the same trail; C33: share on the short branch).
 * Data are precomputed statistics (mean + min–max range) stored as json in build/data/; the curve is drawn only up to tNow,
 * advancing in sync with the simulation on screen. Markers (e.g. 69% at 2 minutes) start fading in 4 s (sim time) before the curve reaches them and are fully lit when it does (so a marker at the very end still appears).
 * Minimal text only: 100% on the y-axis, two or three x-axis ticks, marker numbers, one line of small source text.
 */
import { interpolate } from 'remotion';
import { C, FONT } from '../lib/theme.ts';

export interface Series { t: number[]; mean: number[]; min?: number[]; max?: number[] }
export interface Marker { t: number; label: string }

/** Monotone cubic interpolation (Fritsch–Carlson), so the curve never overshoots the data points */
function monotone(xs: number[], ys: number[]) {
  const n = xs.length, d: number[] = [], m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = Math.max(0, Math.min(1, (x - xs[i]) / h));
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

export function LiveChart({ x, y, w, h, data, tNow, tMax, markers = [], xTicks = [], color = C.trail, caption, label, yTop = '100%' }: { x: number; y: number; w: number; h: number; data: Series; tNow: number; tMax: number; markers?: Marker[]; xTicks?: { t: number; label: string }[]; color?: string; caption?: string; label?: string; /** Tick label at the top of the y-axis (value 1); for curves that aren't fractions, use a number with units, e.g. '1 / s' */ yTop?: string }) {
  const fm = monotone(data.t, data.mean);
  const flo = data.min ? monotone(data.t, data.min) : null;
  const fhi = data.max ? monotone(data.t, data.max) : null;
  const X = (t: number) => x + (t / tMax) * w;
  const Y = (v: number) => y + h - v * h;
  const end = Math.min(tNow, tMax);
  const pts: string[] = [], up: string[] = [], dn: string[] = [];
  for (let t = 0; t <= end + 1e-6; t += Math.max(0.5, tMax / 400)) {
    pts.push(`${X(t)},${Y(fm(t))}`);
    if (flo && fhi) { up.push(`${X(t)},${Y(fhi(t))}`); dn.unshift(`${X(t)},${Y(flo(t))}`); }
  }
  const head = { x: X(end), y: Y(fm(end)) };
  return (
    <svg width={3840} height={2160} viewBox="0 0 3840 2160" style={{ position: 'absolute', inset: 0 }}>
      {/* Axes: only the baseline and a dashed 100% line */}
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={C.grid} strokeWidth={4} />
      <line x1={x} y1={y} x2={x + w} y2={y} stroke={C.grid} strokeWidth={3} strokeDasharray="14 14" />
      <text x={x - 24} y={y + 18} textAnchor="end" fontFamily={FONT.mono} fontSize={56} fill={C.muted}>{yTop}</text>
      {xTicks.map((k) => (
        <text key={k.label} x={X(k.t)} y={y + h + 72} textAnchor="middle" fontFamily={FONT.mono} fontSize={56} fill={C.muted}>{k.label}</text>
      ))}
      {up.length > 1 && <polygon points={[...up, ...dn].join(' ')} fill={color} opacity={0.16} />}
      {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />}
      {pts.length > 1 && <circle cx={head.x} cy={head.y} r={16} fill={color} />}
      {markers.map((mk) => {
        const a = interpolate(end, [mk.t - 4, mk.t], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (a <= 0) return null;
        const mx = X(mk.t), my = Y(fm(mk.t));
        return (
          <g key={mk.label} opacity={a}>
            <line x1={mx} y1={my} x2={mx} y2={y + h} stroke={color} strokeWidth={3} strokeDasharray="8 10" opacity={0.6} />
            <circle cx={mx} cy={my} r={20} fill={C.bg} stroke={color} strokeWidth={8} />
            <text x={mx - 30} y={my - 44} textAnchor="end" fontFamily={FONT.mono} fontSize={84} fontWeight={600} fill={C.ink}>{mk.label}</text>
          </g>
        );
      })}
      {label && <text x={x} y={y - 60} fontFamily={FONT.sans} fontSize={80} fontWeight={700} fill={C.ink}>{label}</text>}
      {caption && <text x={x} y={y + h + 156} fontFamily={FONT.mono} fontSize={56} fill={C.muted}>{caption}</text>}
    </svg>
  );
}
