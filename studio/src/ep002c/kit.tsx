/** UI and animation helpers: easing, keyframes, camera, clock, labels, waiting chain. Text sizes are in 1080p units (half of 4K). */
import type { CSSProperties, ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { CPR, PITCH, TS, projector, rowX, type Cam } from './world.ts';
import { clock, type BoardingRun } from './sim.ts';
export const C = { bg: '#12161D', ink: '#EDE8DF', muted: '#97A1B2', dim: '#5B6678', line: '#2C3645', amber: '#F5B841', coral: '#FF5E7E', teal: '#3FC1C9', lilac: '#A78BFA', panel: 'rgba(18,22,29,.82)' };
export const SANS = '"Inter", system-ui, sans-serif', MONO = '"IBM Plex Mono", ui-monospace, monospace';
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lin = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1e-6, b - a));
export const ease = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
export const io = (f: number, a: number, b: number) => ease(lin(f, a, b));
export const outE = (f: number, a: number, b: number) => 1 - (1 - lin(f, a, b)) ** 3;
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const fade = (f: number, a: number, b: number, d = 9) => Math.min(lin(f, a, a + d), 1 - lin(f, b - d, b));
/** Camera keyframes: smooth between neighbours, distance interpolated logarithmically */
export function cams(f: number, keys: [number, Cam][]): Cam {
  if (f <= keys[0][0]) return drift(keys[0][1], f);
  for (let i = 0; i < keys.length - 1; i++) { const [a, A] = keys[i], [b, B] = keys[i + 1]; if (f <= b) { const u = ease(lin(f, a, b)); return drift({ x: mix(A.x, B.x, u), y: mix(A.y, B.y, u), z: mix(A.z, B.z, u), yaw: mix(A.yaw, B.yaw, u), pitch: mix(A.pitch, B.pitch, u), dist: Math.exp(mix(Math.log(A.dist), Math.log(B.dist), u)), fov: mix(A.fov ?? 24, B.fov ?? 24, u) }, f); } }
  return drift(keys[keys.length - 1][1], f);
}
const drift = (c: Cam, f: number): Cam => { // a very slight drift; also lowers the subject a little (the top is for titles and the clock)
  const p = (c.pitch * Math.PI) / 180, y = (c.yaw * Math.PI) / 180, s = c.dist * 0.02 * ((c.fov ?? 24) / 24);
  return { ...c, x: c.x - s * Math.sin(p) * Math.sin(y), y: c.y + s * Math.cos(p), z: c.z - s * Math.sin(p) * Math.cos(y), yaw: c.yaw + 0.7 * Math.sin(f / 170), pitch: c.pitch + 0.35 * Math.sin(f / 230 + 1) };
};
/** Piecewise-linear sim time: [frame, sim seconds]; returns the time and seconds per frame */
export function simT(f: number, keys: [number, number][]): { t: number; dt: number } {
  const g = (x: number) => { if (x <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) return mix(keys[i][1], keys[i + 1][1], lin(x, keys[i][0], keys[i + 1][0])); return keys[keys.length - 1][1]; };
  return { t: g(f), dt: g(f + 0.5) - g(f - 0.5) };
}
export const T = ({ x, y, size = 34, color = C.ink, w = 600, mono, anchor = 'start', o = 1, children, style }: { x: number; y: number; size?: number; color?: string; w?: number; mono?: boolean; anchor?: 'start' | 'middle' | 'end'; o?: number; children: ReactNode; style?: CSSProperties }) => o <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${anchor === 'middle' ? '-50%' : anchor === 'end' ? '-100%' : '0'}, -50%)`, fontFamily: mono ? MONO : SANS, fontWeight: w, fontSize: size, lineHeight: 1.18, letterSpacing: mono ? -0.5 : -size * 0.012, color, whiteSpace: 'nowrap', opacity: o, textShadow: '0 2px 14px rgba(10,13,18,.75)', ...style }}>{children}</div>);
export const Svg = ({ children, o = 1 }: { children: ReactNode; o?: number }) => <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</svg>;
/** Top left: name + clock + speed-up; rewind (0–1, badge opacity) = the clock is running backwards: shows a ◀◀ rewind badge where the speed badge goes */
export function Clock({ t, name, speed, rewind = 0, o = 1, x = 96, y = 92, small, color = C.ink, anchor = 'start' }: { t: number; name?: string; speed?: number; rewind?: number; o?: number; x?: number; y?: number; small?: boolean; color?: string; anchor?: 'start' | 'middle' }) {
  const s = small ? 64 : 104;
  return <>
    <span data-clock-t={t} data-speed={speed && speed > 1.4 ? (speed < 10 ? Math.round(speed) : Math.round(speed / 5) * 5) : 0} data-rewind={rewind >= 0.5 ? 1 : 0} data-name={name ?? ''} data-o={o} style={{ display: 'none' }} />
    {name ? <T x={x} y={y} size={small ? 30 : 34} color={C.muted} o={o} anchor={anchor}>{name}</T> : null}
    <T x={x} y={y + (small ? 56 : 78)} size={s} mono w={600} color={color} o={o} anchor={anchor}>{clock(t)}</T>
    {speed && speed > 1.4 ? <T x={x + (small ? 176 : 274) + (t >= 600 ? (small ? 38 : 62) : 0)} y={y + (small ? 62 : 94)} size={36} mono color={C.muted} o={o}>×{speed < 10 ? Math.round(speed) : Math.round(speed / 5) * 5}</T> : null}
    {rewind > 0 ? <T x={x + (small ? 176 : 274) + (t >= 600 ? (small ? 38 : 62) : 0)} y={y + (small ? 62 : 94)} size={36} mono color={C.muted} o={o * rewind}><svg width={34} height={22} viewBox="0 0 34 22" style={{ display: 'inline-block', marginRight: 12, verticalAlign: -1 }}><path d="M17 0 L0 11 L17 22 Z M34 0 L17 11 L34 22 Z" fill="currentColor" /></svg>rewind</T> : null}
  </>;
}
export const Badge = ({ kind, o = 1, text, left }: { kind: 'model' | 'real'; o?: number; text?: string; left?: boolean }) => {
  const c = kind === 'model' ? C.teal : C.lilac;
  return <div style={{ position: 'absolute', ...(left ? { left: 96, top: 150 } : { right: 84, top: 70 }), opacity: o, border: `2px solid ${c}`, color: c, borderRadius: 999, padding: '9px 22px', fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 0.4, background: 'rgba(18,22,29,.6)' }}>{text ?? (kind === 'model' ? 'Our model' : 'Real experiment')}</div>;
};
/** Name tag pointing at a point in 3D */
export function Tag({ cam, p, text, o = 1, up = 64, color = C.ink, size = 38 }: { cam: Cam; p: [number, number, number]; text: string; o?: number; up?: number; color?: string; size?: number }) {
  if (o <= 0) return null; const q = projector(cam)(...p);
  return <><Svg o={o}><line x1={q.x} y1={q.y} x2={q.x} y2={q.y - up + 18} stroke={color} strokeWidth={3} /><circle cx={q.x} cy={q.y} r={5} fill={color} /></Svg>
    <div style={{ position: 'absolute', left: q.x, top: q.y - up, transform: 'translate(-50%,-50%)', background: color, color: C.bg, fontFamily: MONO, fontWeight: 700, fontSize: size, padding: '3px 16px 5px', borderRadius: 10, opacity: o }}>{text}</div></>;
}
export const Coral = ({ d, o = 1, w = 5 }: { d: string; o?: number; w?: number }) => d ? <g opacity={o} fill="none" stroke={C.coral} strokeLinecap="round" strokeLinejoin="round"><path d={d} strokeWidth={w * 3.4} opacity={0.2} style={{ filter: 'blur(7px)' }} /><path d={d} strokeWidth={w} /></g> : null;
const pathOf = (pts: { x: number; y: number }[]) => pts.length < 2 ? '' : 'M' + pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L');
/** Chain on the brick tower: time goes up. Draw only t0-t1 */
export function towerChain(r: BoardingRun, cam: Cam, o: { x?: number; y?: number; z?: number; sx?: number; sy?: number; t0?: number; t1?: number } = {}): string {
  const P = projector(cam), t0 = o.t0 ?? 0, t1 = o.t1 ?? Infinity, pts: { x: number; y: number }[] = []; const path = r.path.filter((q) => q.cell > -2);
  const pt = (c: number, t: number) => P((o.x ?? 0) + ((c / CPR) * PITCH) * (o.sx ?? 1), (o.y ?? 0) + t * TS * (o.sy ?? 1), (o.z ?? 0) + 0.8);
  for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; if (b.t < t0 || a.t > t1) continue; const d = b.t - a.t || 1e-9, u0 = clamp((t0 - a.t) / d), u1 = clamp((t1 - a.t) / d); if (!pts.length) pts.push(pt(mix(a.cell, b.cell, u0), mix(a.t, b.t, u0))); pts.push(pt(mix(a.cell, b.cell, u1), mix(a.t, b.t, u1))); }
  return pathOf(pts);
}
/** Chain in the cabin: one arc per link, counted back from the last, drawing k links (can be fractional) */
export function threadArcs(r: BoardingRun, cam: Cam, k: number, at: { x?: number; y?: number; z?: number; h?: number } = {}): string {
  const P = projector(cam), L = r.chain, N = L.length; let d = '';
  for (let i = 0; i < Math.min(N - 1, k - 1 + 1e-6); i++) {
    const a = L[N - 1 - i], b = L[N - 2 - i], u = clamp(k - 1 - i), xa = rowX(a.row), xb = rowX(b.row), za = ((a.n * 37) % 11) / 11 * 0.5 - 0.25, zb = ((b.n * 37) % 11) / 11 * 0.5 - 0.25, h = (at.h ?? 1) * (0.45 + 0.28 * Math.sqrt(Math.abs(xa - xb)));
    const pts = []; for (let j = 0; j <= 14; j++) { const v = (j / 14) * u, q = P((at.x ?? 0) + mix(xa, xb, v), (at.y ?? 0) + 1.2 + 4 * h * v * (1 - v), (at.z ?? 0) + mix(za, zb, v)); pts.push(q); }
    d += pathOf(pts);
  }
  return d;
}
/** Vertical time scale */
export function Ruler({ cam, x, max, o = 1, step = 5, z = 0, side = -1, sy = 1 }: { cam: Cam; x: number; max: number; o?: number; step?: number; z?: number; side?: 1 | -1; sy?: number }) {
  if (o <= 0) return null; const P = projector(cam), ks = []; for (let m = 0; m * 60 <= max + 1; m += step) ks.push(m); const a = P(x, 0, z), b = P(x, max * TS * sy, z);
  return <><Svg o={o}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.dim} strokeWidth={3} />{ks.map((m) => { const q = P(x, m * 60 * TS * sy, z); return <line key={m} x1={q.x} x2={q.x + side * 14} y1={q.y} y2={q.y} stroke={C.dim} strokeWidth={3} />; })}</Svg>
    {ks.map((m) => { const q = P(x, m * 60 * TS * sy, z); return <T key={m} x={q.x + side * 24} y={q.y} size={28} mono w={500} color={C.muted} anchor={side < 0 ? 'end' : 'start'} o={o}>{m === 0 ? '0' : `${m} min`}</T>; })}</>;
}
/** Prediction pause: the question + a progress bar that runs out */
export function Ask({ text, a, b, q0 }: { text: string; a: number; b: number; q0: number }) {
  const f = useCurrentFrame(), o = fade(f, q0, b + 8, 8); if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, right: 0, top: 790, opacity: o, textAlign: 'center', fontFamily: SANS, color: C.ink }}><div style={{ display: 'inline-block', padding: '20px 44px 26px', background: C.panel, borderRadius: 22, border: `2px solid ${C.line}` }}><div style={{ fontWeight: 750, fontSize: 52, letterSpacing: -0.8 }}>{text}</div><div style={{ marginTop: 18, height: 8, borderRadius: 9, background: C.line, overflow: 'hidden' }}><div style={{ height: 8, width: `${100 * lin(f, a, b)}%`, background: C.ink }} /></div></div></div>;
}
export const Bar = ({ x, y, w, h = 34, color, o = 1 }: { x: number; y: number; w: number; h?: number; color: string; o?: number }) => <div style={{ position: 'absolute', left: x, top: y - h / 2, width: Math.max(0, w), height: h, background: color, borderRadius: 6, opacity: o }} />;
export const MID = 15 * PITCH;
