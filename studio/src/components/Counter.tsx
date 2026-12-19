/**
 * Counter: monospace digits tick up one by one ("14 / 14"). value may be fractional and is shown as an integer; on each tick the number scales up slightly and settles back.
 * Without total it shows a single number (with thousands separators), for running totals (food delivered in C25).
 * color: color of the numerator (food color for real experiments, cyan for simulations). caption: one line of small text below (optional).
 */
import { FONT, C } from '../lib/theme.ts';

export function Counter({ value, total, x, y, color = C.food, caption, align = 'right', size = 120, suffix }: { value: number; total?: number; x: number; y: number; color?: string; caption?: string; align?: 'left' | 'right'; size?: number; suffix?: string }) {
  const n = Math.max(0, Math.min(total ?? Infinity, Math.floor(value)));
  const frac = value - Math.floor(value); // the tick that just happened
  const pop = total !== undefined && n > 0 && n <= total && value < total + 1 ? 1 + 0.12 * Math.max(0, 1 - frac * 4) : 1;
  return (
    <div style={{ position: 'absolute', [align]: align === 'right' ? 3840 - x : x, top: y, textAlign: align, fontFamily: FONT.mono }}>
      <div style={{ fontSize: size, fontWeight: 600, letterSpacing: 2, color: C.ink, whiteSpace: 'nowrap' }}>
        <span style={{ display: 'inline-block', color, transform: `scale(${pop})`, transformOrigin: '50% 60%', minWidth: total !== undefined ? `${String(total).length * 0.6}em` : undefined, textAlign: 'right' }}>{total !== undefined ? n : n.toLocaleString('en-US')}</span>
        {total !== undefined && <span style={{ color: C.muted }}> / </span>}
        {total}
        {suffix && <span style={{ color: C.muted, fontSize: size * 0.6 }}> {suffix}</span>}
      </div>
      {caption && <div style={{ fontSize: 56, color: C.muted, marginTop: 8, letterSpacing: 1 }}>{caption}</div>}
    </div>
  );
}
