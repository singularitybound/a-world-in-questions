/** The office of a real company (shared by the second half of C66 and C73–C77): lilac-gray walls, a row of desks, deal slips. People and actions come from each shot */
import { rnd } from './act.ts';
import type { Prop } from './world.ts';
export const BK = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, r = .02): Prop => ({ k: 'block', x, y, z, w, h, d, c, r });
export const WALL = { wall: '#8F93A6', base: '#777B90', floor: '#6A6C7A', slab: '#6B6F80' };
export const officeRoom = (x: number, w: number, h = 3.3, d = 5.4, z = .9): Prop[] => { const n = Math.max(1, Math.round(w / 2.5)); return [{ k: 'room', x, z, w, h, d, ...WALL }, ...Array.from({ length: n }, (_, i): Prop => ({ k: 'window', x: x + (i - (n - 1) / 2) * 2.45, y: 1.95, z: z - d / 2 + .04, s: 1.3 }))]; };
/** one desk: a pile of n deal slips on the left, a screen on the right */
export const station = (x: number, z: number, n: number, seed = 0, chair = true, screen = true): Prop[] => [BK(x, .52, z, 1.2, .06, .6, '#C9C4BC'), BK(x - .52, 0, z, .06, .52, .5, '#7E8294'), BK(x + .52, 0, z, .06, .52, .5, '#7E8294'), ...(screen ? [{ k: 'screen', x: x + .32, y: .58, z: z - .1, yaw: -.35, s: .85 }] : []), ...Array.from({ length: n }, (_, k): Prop => ({ k: 'paper', x: x - .32 + (rnd(seed * 40 + k) - .5) * .04, y: .58 + k * .0265, z: z + .05, yaw: (rnd(seed * 50 + k) - .5) * .35 })), ...(chair ? [{ k: 'chair', x: x + .02, y: 0, z: z - .56, s: 1.02 }] : [])];
