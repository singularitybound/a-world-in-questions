/** Action library: time to pose. All pure functions, time in seconds of film; at() takes its times from the words of the narration, so the action follows when the narration is re-edited */
import words from '../../../episodes/ep004-boss/audio/words.json';
import shots from './shots.json';
import { CAST, extra, type Person } from './people.ts';
import { UP } from './nook.ts';
const W = words as unknown as Record<string, [string, number, number][]>, clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9'-]/g, '');
/** when the n-th occurrence of a word in a paragraph starts; end = when it finishes */
export const at = (p: string, w: string, n = 1, end = false) => { const h = W[p].filter((x) => clean(x[0]) === w); if (h.length < n) throw new Error(`${p} has no occurrence no. ${n} of ${w}`); return h[n - 1][end ? 2 : 1]; };
export const shot = (id: string) => { const s = (shots as { id: string; start: number; dur: number }[]).find((x) => x.id === id)!; return { a: s.start, b: s.start + s.dur, d: s.dur }; };
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => u * u * (3 - 2 * u);
/** 0 to 1 between a and b, easing in and out */
export const tw = (t: number, a: number, b: number, e: (u: number) => number = smooth) => e(clamp((t - a) / (b - a)));
export const outQ = (u: number) => 1 - (1 - u) ** 3, inQ = (u: number) => u * u * u;
/** overshoots, then springs back */
export const back = (u: number) => { const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
/** keyframes: [[time, value], ...], each stretch easing in and out */
export const kf = (t: number, k: [number, number][], e = smooth) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return mix(k[i - 1][1], k[i][1], e(clamp((t - k[i - 1][0]) / Math.max(1e-6, k[i][0] - k[i - 1][0])))); return k[k.length - 1][1]; };
/** decaying wobble after a knock; 0 before t0 */
export const jolt = (t: number, t0: number, f = 5, d = 5) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f * Math.PI * 2));
export const on = (t: number, a: number, b = 1e9) => t >= a && t < b;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export { rnd };
/** alive: breathing, blinking, now and then a shift of weight */
export function idle(t: number, seed: number): Partial<Person> {
  const per = 2.3 + rnd(seed) * 1.9, u = (t + rnd(seed + 9) * 5) % per, bl = u < .16 ? Math.sin((u / .16) * Math.PI) : 0;
  return { squash: 1 + .014 * Math.sin(t * 2.6 + seed), blink: bl, tilt: .022 * Math.sin(t * 1.1 + seed * 2), gx: .25 * Math.sin(t * .7 + seed * 3) };
}
/** polyline path: position and heading after d metres */
export function along(P: [number, number, number][], d: number) {
  let r = Math.max(0, d); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (r <= L || i === P.length - 1) { const u = Math.min(1, r / L); return { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u), z: mix(a[2], b[2], u), dir: Math.atan2(b[0] - a[0], b[2] - a[2]) }; } r -= L; } throw new Error('empty path');
}
export const length = (P: [number, number, number][]) => P.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - P[i][0], b[1] - P[i][1], b[2] - P[i][2]), 0);
/** while walking, faces turn slightly to the audience, never a pure profile */
export const face = (dir: number) => Math.sign(dir) * Math.min(Math.abs(dir), 1.15);
export const STEP = 9;
/** stairs on the boss's floor: bottom to top */
export const STAIR: [number, number, number][] = [[1.62, UP, -.55], [4.05, UP + 2.5, -.55]];
type Who = keyof typeof CAST | number;
export const who = (k: Who, x: number, y: number, z: number, ...o: Partial<Person>[]): Person => Object.assign({}, typeof k === 'number' ? extra(k) : CAST[k], { x, y, z }, ...o);
export const clap = (t: number, seed = 0): Partial<Person> => { const u = Math.abs(Math.sin(t * 11 + seed)); return { aL: [1.45, -.62 + .5 * u], aR: [1.45, -.62 + .5 * u], mouth: 'grin' }; };
/** dust spreading from one point */
export const dust = (t: number, t0: number, x: number, y: number, z: number, n = 7, r = .5, life = .7, seed = 1) => (t < t0 || t > t0 + life ? [] : Array.from({ length: n }, (_, i) => { const u = (t - t0) / life, a = (i / n) * Math.PI * 2 + rnd(seed + i), q = outQ(u) * r * (.6 + .6 * rnd(seed + i * 3)); return { k: 'puff', x: x + Math.cos(a) * q, y: y + .05 + Math.abs(Math.sin(a)) * q * .45, z: z + Math.sin(a) * q * .3, s: .45 + .9 * u, o: .55 * (1 - u) }; }));
