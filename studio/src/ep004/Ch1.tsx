/** Chapter 1, One good year: C01–C06. Each shot maps t (seconds of film time) to camera + scene + overlay */
import type { ReactNode } from 'react';
import { C, MONO, SANS } from '../ep002c/kit.tsx';
import { along, at, back, clamp, clap, dust, face, idle, inQ, jolt, kf, length, mix, on, outQ, rnd, shot, smooth, STAIR, STEP, tw, who } from './act.ts';
import { AT, nook, UP, type NookState } from './nook.ts';
import { hand, type Person } from './people.ts';
import type { Cam, Prop, Scene } from './world.ts';
export interface Frame { cam: Cam; sc: Scene; over?: ReactNode }
export type ShotFn = (t: number) => Frame;
export const WIDE: Cam = { x: -.35, y: 1.95, z: 0, yaw: -7, pitch: 4, dist: 13.4 };
export const lerpCam = (a: Cam, b: Cam, u: number): Cam => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), yaw: mix(a.yaw, b.yaw, u), pitch: mix(a.pitch, b.pitch, u), dist: mix(a.dist, b.dist, u) });
/** sign in the top left corner; mono is for numbers that change */
export const Label = ({ text, mono, o = 1, x = 96, y = 84 }: { text: string; mono?: string; o?: number; x?: number; y?: number }) => <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', gap: 26, alignItems: 'baseline', padding: '12px 26px', borderRadius: 14, background: 'rgba(18,22,29,.86)', border: `2px solid ${C.line}`, color: C.ink, fontFamily: SANS, fontWeight: 700, fontSize: 42 }}><span>{text}</span>{mono && <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 52, minWidth: 70 }}>{mono}</span>}</div>;
/** at the start there are three benches on the ground floor: Pip's in the quiet corner (Kit helped push it there), a colleague in the middle, Mabel on the right */
/** where Pip stands in C01–C06: the quiet corner on the left (moved there with Kit's help in year 11, C21), the same place as in C105–C106 */
export const PX = -2.55;
/** The boss's plant goes with the boss: a good boss's grows, a bad boss's withers. The small one Gus owns stands on the desk */
export const POT = { x: -.7, y: UP + .595, z: .24, s: .8 }, GOODLUCK = (y = 0): Prop => ({ k: 'sign', x: -.1, y: UP + .74 + y, z: .3, yaw: -.16, w: .5, h: .3, text: 'GOOD LUCK,\nKIT!', bg: '#D9CDB8', fg: '#2B2F37', size: .23, s: .9 });
export const BENCHES = [AT.quiet[0], AT.bench[0], AT.bench2[0]], MID = 731, SEAT = [AT.chair[0], UP + .2, -.3] as const;
export const base = (o: NookState) => nook({ benches: BENCHES, noBasket: true, ...o });
export const tint = (a: string, b: string, u: number) => { const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };

/* C01: a wave, an empty chair, a frozen smile, cake */
const C1 = shot('C01'), GONE = at('P01', 'disappeared'), THERE = at('P01', 'there'), CAKE = at('P01', 'cake');
export const C01: ShotFn = (t) => {
  const cut1 = THERE - .5, cut2 = CAKE - .08, up = tw(t, GONE - .62, GONE - .02), turn = 15 * (1 - (1 - clamp(t / 4.75)) ** 2.1) + .35;
  const n = base({ chairTurn: turn, noPlant: true, spins: [0, 0, 0] }), props: Prop[] = [...n.props, { k: 'cake', x: -.92, y: UP + .6, z: .12 }, GOODLUCK()];
  const arrive = .75, x = kf(t, [[-.2, PX - 1.1], [arrive, PX]], (u) => 1 - (1 - u) ** 1.6), walking = t < arrive;
  let pip: Person, cam: Cam;
  const low: Cam = { x: PX + .3, y: .84, z: 0, yaw: -5, pitch: 2, dist: 5.3 }, high: Cam = { x: -.4, y: UP + .86, z: 0, yaw: -5, pitch: 3, dist: 5.0 };
  if (t < cut1) {
    const wave = Math.sin(t * 15), hop = Math.abs(Math.sin(t * 7.5));
    pip = who('pip', x, walking ? 0 : hop * .055, .95, idle(t, 1), { yaw: walking ? .75 : .22, walk: walking ? x * STEP : undefined, aR: [2.95, .62 + .4 * wave], aL: [.12, .28], mouth: 'grin', brow: -.45, gx: .35, gy: .95, lean: -.1, squash: walking ? 1 : .97 + .06 * hop, blink: 0 });
    cam = lerpCam(low, high, up);
  } else {
    // hand still up: the smile freezes first, then falls
    const s = t - cut1, fall = tw(t, cut1 + .28, cut1 + .72), drop = tw(t, cut1 + .55, cut1 + 1.0);
    pip = who('pip', PX, 0, .95, { yaw: .22, aR: [2.95 - .75 * drop, .62 + .4 * Math.sin(s * 15) * Math.exp(-s * 7) - .25 * drop], aL: [.12, .22], mouth: s < .3 ? 'grin' : 'o', eye: 1 + .32 * back(clamp((s - .28) / .22)), brow: mix(-.45, -.95, fall), gx: .3, gy: .95, lean: -.1 + .04 * fall, squash: 1 + .05 * jolt(t, cut1 + .28, 4, 7), blink: 0 });
    cam = { ...low, x: PX + .1, y: .7, dist: 4.1 - .25 * tw(t, cut1, cut2) };
  }
  if (t >= cut2) { const u = tw(t, cut2, C1.b, outQ); cam = { x: -.58, y: UP + .72, z: 0, yaw: -12, pitch: 9, dist: 3.5 - .3 * u }; props.find((p) => p.k === 'cake')!.y = UP + .6 + .05 * Math.abs(jolt(t, cut2, 2.2, 6)); }
  return { cam, sc: { tone: 'dawn', lamps: n.lamps, props, people: [pip] } };
};

/* C02: a year earlier. One bike after another lands on the right bench, and the phone is caught in mid-air */
const C2 = shot('C02'), LAND = [at('P02', 'right') + .05, at('P02', 'reached') + .02, at('P02', 'right', 2) + .12], PHONE = at('P02', 'phone'), STOP = at('P02', 'stopped');
export const COL = ['#5D7FAE', '#4F7F7A', '#97788A'], MONTHS = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
export const C02: ShotFn = (t) => {
  const cut = PHONE - .28, first = LAND[0], props: Prop[] = [], people: Person[] = [];
  const caught = t >= STOP - .06, ring = t < 9.2 ? 0 : caught ? 0 : kf(t, [[9.2, .4], [cut, 1], [STOP, 2.4]]);
  const mi = Math.min(11, Math.floor(clamp((t - (C2.a + .6)) / (first - C2.a - 1.0)) * 12));
  const n = base({ day: true, month: MONTHS[mi], chairTurn: 0, plant: mix(.35, .75, tw(t, C2.a, first)), ring, t, phoneOff: caught, spins: [t * 5, t * 4, t * 3] });
  props.push(...n.props);
  // three ropes: in the first half they go up and down in turn; on "right bikes / reached / right benches" the bikes land one by one
  BENCHES.forEach((bx0, i) => { const bx = bx0 + (i === 1 ? .42 : 0); if (t >= cut && i === 1) return;
    const L = LAND[i], per = 1.55, ph = t - (L - per * 4), cyc = ph / per, u = cyc - Math.floor(cyc), low = .42, top = 3.4; let y: number;
    if (t >= L) y = low + .09 * Math.abs(jolt(t, L, 2.4, 6)); else y = u < .3 ? mix(low, top, smooth(u / .3)) : u < .52 ? top : mix(top, low, inQ((u - .52) / .48));
    const land = t >= L ? t - L : u * per, x = bx + (i === 1 ? .78 : .62), sw = .05 * Math.sin(t * 3 + i);
    props.push({ k: 'bike', x: x + sw * .4, y, z: 1.25, s: .82, c: COL[i], roll: sw * .4, spin: t * 6 }, { k: 'hook', x: x + sw * .1, y: y + .74, z: 1.25, rope: 6 });
    const reach = t >= L ? 1 : clamp(u < .3 ? 1 - u / .3 : u > .62 ? (u - .62) / .2 : 0), joy = t >= L ? Math.abs(Math.sin((t - L) * 9)) * Math.exp(-(t - L) * 1.6) : 0, hop = (t >= L ? joy : .5 * Math.max(0, jolt(land, 0, 3, 6))) * .16;
    const pose: Partial<Person> = { yaw: mix(.25, .75, reach), aL: [mix(.5, 1.5, reach) + .3 * Math.sin(t * 8 + i) * (1 - reach), .15], aR: [mix(.6, 1.75, reach) + .3 * Math.cos(t * 8 + i) * (1 - reach), .15], mouth: reach > .5 ? 'grin' : 'smile', gx: .5 * reach, gy: mix(-.4, .7, clamp((y - .5) / 1.5) * reach) };
    people.push(who(i === 0 ? 'pip' : i === 1 ? MID : 'mabel', bx - .3, hop, .72, idle(t, i + 3), pose, i === 1 ? { cloth: COL[1], hair: 'crop', hairColor: '#3A3633' } : {}));
  });
  // Kit conducts: points before each landing, arms moving with the beat
  const next = LAND.findIndex((L) => t < L + .12), dirs = [[-.7, .9], [.05, .3], [.75, .9]], beat = t < first - .35 ? Math.floor((t - C2.a) / .52) % 3 : next < 0 ? 2 : next, near = t < first - .35 ? ((t - C2.a) / .52) % 1 : clamp((t - ((LAND[Math.max(0, next)] ?? 0) - .42)) / .42);
  const pt = Math.sin(clamp(near) * Math.PI), left = beat === 0;
  const grab = tw(t, STOP - .3, STOP - .06, outQ), calm = tw(t, STOP + .1, STOP + .5);
  let kit = who('kit', ...SEAT, idle(t, 7), { sit: 1, glow: 1, mouth: 'smile', yaw: dirs[beat][0] * .5 * pt, gx: dirs[beat][0], gy: -.7, aL: left ? [1.0 + .7 * pt, .9 * pt + .1] : [.9, .2], aR: !left ? [1.0 + .7 * pt, dirs[beat][1] * pt + .1] : [.9, .2], squash: 1 + .03 * pt });
  if (t >= cut) kit = { ...kit, yaw: mix(.28, 0, calm), gx: mix(.8, .15, calm), gy: mix(-.3, .1, calm), aL: [.9, .2], aR: caught ? [mix(1.6, 2.5, tw(t, STOP - .06, STOP + .2, outQ)), mix(.1, .12, calm)] : [mix(.9, 1.5, grab), mix(.2, .35, grab)], mouth: caught ? 'smile' : 'flat', brow: caught ? undefined : .1, squash: 1 + .05 * jolt(t, STOP - .06, 3, 6), blink: calm > .9 && t < STOP + 1.0 ? Math.sin(tw(t, STOP + .55, STOP + .9) * Math.PI) : 0 };
  if (caught) { const h = hand(kit, 'R', .27); props.push({ k: 'handset', x: h[0] - .02, y: h[1] + .02, z: h[2] + .03, roll: 1.35, s: .95 }); } else if (ring) props.push({ k: 'arcs', x: AT.phone[0], y: AT.phone[1] + .18, z: AT.phone[2] - .05, t, o: Math.min(1, ring) });
  people.push(kit);
  // a jolt at the start: the picture rewinds
  const rw = 1 - tw(t, C2.a, C2.a + .5, outQ), wide = lerpCam({ ...WIDE, x: -.4, y: 1.95, dist: 13.2 }, { ...WIDE, x: -.35, y: 2.0, dist: 12.6 }, tw(t, C2.a, cut));
  const cam = t < cut ? { ...wide, x: wide.x + rw * 1.5, yaw: wide.yaw + rw * 26, dist: wide.dist - rw * 2.5 } : { x: -.05, y: UP + .84, z: 0, yaw: -4, pitch: 4, dist: mix(5.4, 4.9, tw(t, cut, C2.b)), };
  return { cam, sc: { tone: 'day', lamps: n.lamps, props, people }, over: t < cut ? <Label text="One year earlier" o={Math.min(tw(t, C2.a + .1, C2.a + .3), 1 - tw(t, C2.a + 2.6, C2.a + 3))} /> : undefined };
};

/* C03: too good at the job, carried off upstairs */
const C3 = shot('C03'), ROAD: [number, number, number][] = [[-3.9, UP, .95], [.6, UP, .95], ...STAIR], FLOOR = length(ROAD.slice(0, 3)), ANY = at('P02', 'anymore');
export const C03: ShotFn = (t) => {
  const a = C3.a, n = base({ day: true, chairTurn: 3 * tw(t, a + 1.1, a + 3.2, outQ), noPlant: true, spins: [2, 1, 0] }), props = [...n.props], people: Person[] = [];
  const lift = a + 1.05, put = a + 2.15, kd0 = 2.6;                                  // Kit stands 2.6 m from the door
  const kd = t < put ? kf(t, [[lift + .15, kd0], [put, FLOOR]], (u) => u) : kf(t, [[put, FLOOR], [ANY - .25, FLOOR + 1.55], [ANY + .3, FLOOR + 1.62], [C3.b - .05, FLOOR + 4.2]]);
  const p = along(ROAD, kd), high = t < lift ? 0 : t < put ? .72 * back(clamp((t - lift) / .25)) + .05 * Math.sin(t * 17) : .72 * (1 - tw(t, put, put + .18, inQ)), look = Math.min(tw(t, ANY - .35, ANY - .1), 1 - tw(t, ANY + .3, ANY + .5)), climbing = t > put && look < .5;
  const boxIn = tw(t, a + .34, a + .62, outQ), potU = clamp((t - (a + .6)) / .36), potIn = potU >= 1, carried = t > lift && t < put, panic = carried ? Math.sin((t - lift) * 15) : 0;
  const kit = who('kit', p.x, p.y + high, p.z, idle(t, 7), { glow: 1 - .3 * tw(t, put, C3.b), yaw: t < a + .4 ? -.8 : t < lift ? -.35 : carried ? .15 + .55 * panic : mix(face(p.dir), -.75, look), walk: climbing ? kd * STEP : undefined, aL: boxIn > .5 ? [1.0, -.1] : [.3, .5], aR: boxIn > .5 ? [1.0, -.1] : [.3, .5], mouth: t < a + .6 ? 'smile' : t < put ? 'o' : look > .5 ? 'flat' : 'o', eye: t > a + .7 && t < put ? 1.38 : 1, brow: t < a + .6 ? undefined : -.95, gx: look > .5 ? -.7 : t < lift ? -.6 : .8 * panic, gy: look > .5 ? -.9 : carried ? -.5 : 0, sit: carried ? .55 + .3 * Math.sin(t * 19) : 0, tilt: carried ? .16 * Math.sin(t * 13) : 0 });
  // five managers: run in clapping, carry Kit off, and push from behind
  const off = [-.74, -.42, .4, .84, -1.5], ids = [12, 33, 47, 58, 71];
  ids.forEach((id, i) => {
    const wait = kd0 + off[i] * 1.15 - .15, come = kf(t, [[a - .1 + i * .05, -1.4 - i * .35], [a + .85 + i * .03, wait]], outQ), hold = kd + off[i], push = Math.min(hold - .75, FLOOR + .9 - i * .42 + (kd - FLOOR) * .32), d = mix(mix(come, hold, tw(t, lift - .28, lift + .12)), push, tw(t, put, put + .45)), q = along(ROAD, d), moving = t < a + .85 || (t > lift && t < C3.b), carry = tw(t, lift - .2, lift + .03) * (1 - tw(t, put, put + .2)), cl = clap(t, i * 1.3), arm = (c: [number, number]): [number, number] => [mix(c[0], 2.9, carry), mix(c[1], .34, carry)], base0 = i === 3 ? -.9 : .7;
    const z = q.z + mix([.38, -.45, -.5, .4, .05][i], i % 2 ? .12 : -.12, tw(t, put, put + .3));
    people.push(who(id, q.x, q.y, z, idle(t, id), cl, { aL: arm(cl.aL!), aR: arm(cl.aR!) }, { yaw: t > put ? mix(face(q.dir) * .8, .55, carry) : mix(base0, .55, carry), walk: moving ? d * STEP + i : undefined, mouth: 'grin' }));
  });
  people.push(kit);
  if (boxIn > 0) { const h1 = hand(kit, 'L'), h2 = hand(kit, 'R'), bx = (h1[0] + h2[0]) / 2, by = (h1[1] + h2[1]) / 2 - .06, bz = (h1[2] + h2[2]) / 2 + .02, f = 1 - boxIn; props.push({ k: 'box', x: bx - f * 1.3, y: by + Math.sin(boxIn * Math.PI) * .7, z: bz, yaw: kit.yaw, roll: f * 2, s: .72 }); if (potIn) props.push({ k: 'plant', x: bx, y: by + .05, z: bz, yaw: 1, roll: .12 * panic, grow: .75, s: .78 }); else props.push({ k: 'plant', x: mix(AT.plant[0], bx, potU), y: mix(UP, by + .05, potU) + Math.sin(potU * Math.PI) * .95, z: mix(AT.plant[2], bz, potU), yaw: potU, roll: -potU * (1 - potU) * 3, grow: .75, s: mix(1.7, .78, potU) }); } else props.push({ k: 'plant', x: AT.plant[0], y: UP, z: AT.plant[2], grow: .75, s: 1.7 });
  props.push(...dust(t, C3.b - .32, 3.5, UP * 2 - .25, .2, 8, .7, .5, 4));
  // Pip in the left corner, head back, waving hard, shuffling two steps forward
  const px = kf(t, [[a + 1.9, PX], [a + 2.9, PX + .6]]), bye = t < ANY + .45 ? Math.sin(t * 15) : 0;
  people.push(who('pip', px, 0, .95, idle(t, 1), { yaw: .5, walk: t > a + 1.9 && t < a + 2.9 ? px * STEP : undefined, gx: .8, gy: 1, lean: -.12, aR: [mix(2.95, 2.0, tw(t, ANY + .4, C3.b)), .5 + .42 * bye], aL: [.1, .2], mouth: t < a + 1 ? 'smile' : 'o', brow: t < a + 1 ? undefined : -.6 }), who('mabel', 2.0, 0, .55, idle(t, 5), { yaw: -.3, gy: .9, ...clap(t, 2) }), who(MID, -.95, 0, .6, idle(t, 4), clap(t, 4), { cloth: COL[1], hair: 'crop', hairColor: '#3A3633', gy: .9, gx: .6 }));
  // follows close on the second floor first, and only pulls back on "isn't allowed"
  const near: Cam = { x: kf(t, [[a, -1.75], [lift, -1.35], [put + .1, .75]]), y: UP + .98 + .02 * jolt(t, lift, 5, 5), z: 0, yaw: -4, pitch: 3, dist: mix(7.0, 6.3, tw(t, a, lift)) };
  return { cam: lerpCam(near, { x: .1, y: 2.2, z: 0, yaw: -4, pitch: 3, dist: 12.2 }, tw(t, at('P02', "isn't") - .05, at('P02', 'allowed') + .3)), sc: { tone: 'day', lamps: n.lamps, props, people } };
};

/* C04: Gus comes in from the left (promoted from the ground floor, so not by the stairs on the right that lead further up), sits down with a small plant, and uses a wrench as the phone */
const C4 = shot('C04'), SITS = at('P03', 'gus') + .1, NOT = at('P03', 'not');
const gusCall = (t: number): Partial<Person> => ({ sit: 1, aR: [2.62, .1], aL: [1.0, .25], mouth: 'flat', brow: .15, gx: .6 });
export const C04: ShotFn = (t) => {
  const land = SITS, sat = t >= land, sink = sat ? .06 * back(clamp((t - land) / .22)) + .03 * jolt(t, land, 3.2, 4) : 0, ringT = land + .42, ring = t > ringT ? 1.7 : 0;
  const n = base({ day: true, chairTurn: sat ? .12 * jolt(t, land, 1.6, 3) : .5, sink, noPlant: true, ring, t, spins: [0, 0, 0], upWarm: 1 }), props = [...n.props];
  const x = kf(t, [[C4.a - .5, -3.1], [land - .32, -1.02]], (u) => u), hopU = clamp((t - (land - .32)) / .32);
  const toEar = tw(t, NOT - .12, NOT + .22, outQ), away = tw(t, at('P03', 'at') + .22, at('P03', 'it') + .35), look = away;
  const gus: Person = !sat
    ? who('gus', mix(x, SEAT[0], hopU), UP + Math.sin(hopU * Math.PI) * .5 + .2 * hopU, mix(-.55, SEAT[2], hopU), { yaw: hopU > 0 ? .8 * (1 - hopU) : 1.0, walk: hopU > 0 ? undefined : x * STEP, sit: hopU, aR: hopU > 0 ? [1.4, .9] : [.9, .25], aL: [hopU > 0 ? 1.4 : .85, .3], mouth: 'smile', squash: 1 + .1 * Math.sin(hopU * Math.PI) })
    : who('gus', SEAT[0], SEAT[1] - sink, SEAT[2], idle(t, 11), { sit: 1, squash: 1 - .22 * Math.exp(-(t - land) * 9) + .05 * jolt(t, land, 3.2, 5), dim: .3 * tw(t, ringT + .4, NOT + 1), aL: [mix(1.5, 1.05, tw(t, land + .3, land + .5)), mix(.45, .25, tw(t, land + .3, land + .5))], aR: [mix(mix(.95, 2.62, toEar), 2.0, away) + .12 * Math.sin(t * 24) * away * (t > at('P03', 'it') + .5 ? 1 : 0), mix(mix(.3, .1, toEar), .3, away)], yaw: .25 * tw(t, ringT, ringT + .3) * (1 - toEar) - .12 * look, gx: t < ringT + .1 ? 0 : toEar < .5 ? .95 : mix(.2, .85, look), gy: t < ringT + .1 ? .1 : toEar < .5 ? -.5 : mix(.3, .35, look), brow: t < ringT ? undefined : toEar < .5 ? -.7 : look > .4 ? .65 : -.35, mouth: t < ringT ? 'smile' : toEar > .5 && look < .3 && Math.sin(t * 13) > -.2 ? 'o' : 'flat', eye: t > ringT && toEar < .5 ? 1.2 : 1 });
  const h = hand(gus, 'R', .27), g = hand(gus, 'L', .3), pl = tw(t, land + .08, land + .28); props.push({ k: 'plant', x: mix(g[0], POT.x, pl), y: mix(g[1] - .02, POT.y, pl), z: mix(g[2] + .06, POT.z, pl), grow: .55, s: POT.s, roll: .2 * jolt(t, land + .28, 3, 5) }, { k: 'wrench', x: h[0], y: h[1] + .03, z: h[2] + .03, roll: mix(mix(.5, -.12, toEar), .15, away), s: 1.15 }, ...dust(t, land, SEAT[0], UP + .02, .1, 9, .8, .6, 8));
  if (ring) props.push({ k: 'arcs', x: AT.phone[0], y: AT.phone[1] + .18, z: AT.phone[2] - .05, t });
  return { cam: { x: .02 + .1 * (1 - tw(t, C4.a, land)), y: UP + .84 - .03 * jolt(t, land, 4, 7), z: 0, yaw: -4, pitch: 4, dist: mix(5.7, 4.8, tw(t, land, C4.b)) }, sc: { tone: 'day', lamps: n.lamps, props, people: [gus] } };
};

/* C05: the camera does not move for twenty-nine years */
const C5 = shot('C05');
const SHEETS = Array.from({ length: 58 }, (_, i) => ({ at: 12 + (i + 1) / 2, pile: i % 4, k: Math.floor(i / 4), r: rnd(i) }));
export const desk = (y: number): Prop[] => SHEETS.filter((s) => y >= s.at).map((s) => { const P = [[-.99, UP + .6, .1], [-2.0, UP, .3], [-1.5, UP, .6], [.95, UP, .5]][s.pile]; return { k: 'paper', x: P[0] + (s.r - .5) * .07, y: P[1] + s.k * .034, z: P[2] + (rnd(s.k * 7 + s.pile) - .5) * .05, yaw: (s.r - .5) * .7, s: 1.25 }; });
export const aged = (y: number) => tint('#4B4540', '#EDE8E0', (y - 16) / 20);
export const C05: ShotFn = (t) => {
  const u = clamp((t - (C5.b - .42 - 2.9)) / 2.9), yf = 12 + 29 * u, y = Math.floor(yf), pose = Math.floor(yf * 1.15 + (u >= 1 ? (t - C5.b + .42) * 6 : 0)), j = (k: number) => rnd(pose * 3.7 + k) - .5;
  const S = ['#BFE0C0', '#F4E7B8', '#EBC09A', '#DCE6F2', '#BFE0C0'], sf = (u * 3.0) % 1 * 4, si = Math.floor(sf);
  const n = base({ day: true, noPlant: true, ring: 1.5, t, spins: [yf * 2.2, yf * 1.9, yf * 1.3], win: tint(S[si], S[si + 1], smooth(sf - si)), upWarm: mix(1, .55, u), sink: .06 + .08 * u }), props = [...n.props, ...desk(yf)];
  const gus = who('gus', SEAT[0], SEAT[1] - .06 - .08 * u, SEAT[2], gusCall(t), { dim: mix(.3, .55, u), hairColor: aged(yf), tilt: j(1) * .12, gx: .5 + j(2) * .6, brow: .1 + j(3) * .8, aL: [1.0 + j(4) * .7, .25] }), h = hand(gus, 'R', .27);
  props.push({ k: 'plant', ...POT, grow: mix(.55, .42, u), wilt: smooth(clamp(u * 1.5)) }, { k: 'wrench', x: h[0], y: h[1] + .03, z: h[2] + .03, roll: -.12, s: 1.15 }, { k: 'arcs', x: AT.phone[0], y: AT.phone[1] + .18, z: AT.phone[2] - .05, t });
  const mates = (k: number) => 140 + k * 31 + Math.floor((yf + k * 3) / 9) * 7;
  const pip = who('pip', AT.quiet[0] + .55 + j(5) * .16, 0, .5, { yaw: -.35 + j(6) * .5, aL: [1.3 + j(7) * .6, .1], aR: [1.3 + j(8) * .6, .1], mouth: 'flat', gx: -.3, gy: j(9), tilt: j(10) * .1, hairColor: tint('#4E6C96', '#8795A8', u), cloth: tint('#5D7FAE', '#8391A6', u) });
  return { cam: { ...WIDE, x: -.75, y: 1.98, dist: 12.4 }, sc: { tone: 'day', lamps: n.lamps, props, people: [gus, pip, ...[1, 2].map((k) => who(mates(k), BENCHES[k] - .1 + j(11 + k) * .2, 0, .5, { yaw: j(13 + k) * .8, aL: [1.2 + j(15 + k), .1], aR: [1.2 + j(17 + k), .1], mouth: 'flat' }))] }, over: <Label text="10 years / s" mono={`YEAR ${y}`} o={tw(t, C5.a + .05, C5.a + .25)} /> };
};

/* C06: the cake, the ceiling, and people coming and going in the chair */
const C6 = shot('C06'), WHY = at('P04', 'so'), GUS3 = at('P04', 'gus', 2), WHAT = at('P04', 'and'), KIT2 = at('P04', 'kit', 2);
const OUT = [at('P04', 'good') + .12, at('P04', 'keep'), at('P04', 'disappearing') + .5], IN = [WHY + .02, OUT[0] + .2, OUT[1] + .2];
export const C06: ShotFn = (t) => {
  const c1 = WHY - .1, c2 = WHAT - .1, props: Prop[] = [], people: Person[] = [];
  if (t >= c1 && t < c2) {
    const gin = GUS3 - .06, stay = tw(t, GUS3 + .5, c2, (u) => u), yf = 12 + 29 * stay, gus = t >= gin;
    const last = Math.max(0, ...OUT.filter((o) => t >= o)), n = base({ day: true, chairTurn: gus ? .2 * jolt(t, gin, 1.5, 3) : last ? (last === OUT[2] ? 4 : 2) * Math.PI * outQ(clamp((t - last) / (last === OUT[2] ? .66 : .3))) : 0, sink: gus ? .06 + .06 * stay : 0, ring: gus && t > gin + .4 ? 1.5 : 0, t, noPlant: true, upWarm: gus ? mix(1, .55, stay) : 1 });
    props.push(...n.props, ...(gus ? desk(yf) : []));
    ([204, 77, 'kit'] as const).forEach((k, i) => { if (!on(t, IN[i], OUT[i] + .55)) return; const pop = back(clamp((t - IN[i]) / .2)), gather = tw(t, OUT[i] - .16, OUT[i]), fly = Math.max(0, t - OUT[i]), up = fly * fly * 16, f = fly > 0;
      people.push(who(k, SEAT[0], SEAT[1] + up, SEAT[2], idle(t, i), { s: Math.max(.05, pop), sit: f ? .2 : 1, glow: 1, squash: f ? 1.22 : 1 - .2 * gather, aL: f ? [3.0, .3] : [1.0, .3], aR: f ? [3.0, .3] : [1.0 + .5 * Math.sin(t * 14), .3], mouth: f || gather > .3 ? 'o' : 'grin', eye: f ? 1.3 : 1, gy: f ? 1 : 0, blink: 0, ...(i === 0 ? { hair: 'bun', hairColor: '#7B4A34', cloth: '#5F7A78' } : i === 1 ? { hair: 'curly', hairColor: '#3A3633', cloth: '#94836A', glasses: true } : {}) })); if (f) props.push(...dust(t, OUT[i], SEAT[0], UP + .5, .1, 7, .55, .5, i + 20)); });
    if (gus) { const fall = clamp((t - gin) / .14), g = who('gus', SEAT[0], SEAT[1] - .06 - .06 * stay + (1 - inQ(fall)) * 1.6, SEAT[2], t > gin + .75 ? gusCall(t) : { sit: 1, aL: [1.3, .5], aR: [1.3, .5], mouth: 'smile' }, { squash: fall < 1 ? 1.15 : 1 - .24 * Math.exp(-(t - gin - .14) * 9), hairColor: aged(yf), dim: .5 * stay, tilt: stay > 0 ? (rnd(Math.floor(yf)) - .5) * .08 : 0, blink: idle(t, 11).blink }), h = hand(g, 'R', .27);
      people.push(g); props.push({ k: 'plant', ...POT, y: POT.y + (1 - inQ(fall)) * 1.6, grow: mix(.55, .42, stay), wilt: smooth(clamp(stay * 1.4)) }, { k: 'wrench', x: h[0], y: h[1] + .03, z: h[2] + .03, roll: t > gin + .75 ? -.12 : .4, s: 1.15 }, ...dust(t, gin + .14, SEAT[0], UP + .02, .1, 9, .8, .6, 31)); if (t > gin + .4) props.push({ k: 'arcs', x: AT.phone[0], y: AT.phone[1] + .18, z: AT.phone[2] - .05, t }); }
    return { cam: { x: -.35, y: UP + .92 - (gus ? .04 * jolt(t, gin + .14, 4, 7) : 0), z: 0, yaw: -4, pitch: 4, dist: mix(5.6, 5.0, tw(t, c1, c2)) }, sc: { tone: 'day', lamps: n.lamps, props, people } };
  }
  const end = t >= c2, thud = at('P04', 'had', 2) - .22, hit = !end && t >= thud, n = base({ noPlant: true, spins: [0, 0, 0] }); props.push(...n.props);
  // a bite of cake; a thump upstairs, dust lands on the cake; in the end the fork goes down
  const bite = Math.sin(Math.PI * clamp((t - (C6.a + .35)) / .8)), chew = !end && on(t, C6.a + .8, thud - .4) ? Math.sin(t * 17) : 0, down = end ? tw(t, KIT2 - .1, KIT2 + .25) : 0, seeCake = hit ? tw(t, thud + .5, thud + .68) : 0, look = end ? kf(t, [[c2, .1], [c2 + .5, 1], [KIT2 - .3, 1], [KIT2 + .1, -.55], [KIT2 + .55, 1]]) : 0;
  const step = end ? tw(t, c2 + .25, c2 + .85, (u) => u) : 0, px = PX + .42 * step;
  const pip = who('pip', px, 0, .95, idle(t, 1), { walk: step > 0 && step < 1 ? px * STEP * 1.6 : undefined, yaw: end ? mix(.5, .16, tw(t, c2 + .85, c2 + 1.1)) : -.05, aL: [1.12, .12], aR: [mix(1.25 + 1.0 * Math.max(0, bite), 1.1, down), mix(-.05 - .3 * Math.max(0, bite), -.35, down)], mouth: end ? (t > KIT2 + .3 ? 'smile' : 'flat') : hit ? 'flat' : bite > .45 ? 'o' : 'smile', brow: end ? -.55 : hit ? (seeCake > .5 ? .1 : -.8) : undefined, eye: hit && seeCake < .5 ? 1.28 : 1, gx: end ? .3 * Math.max(0, look) : hit ? (seeCake > .5 ? -.25 : .3) : 0, gy: end ? look : hit ? (seeCake > .5 ? -.95 : 1) : .05, lean: end ? -.08 * Math.max(0, look) : 0, squash: 1 + .022 * chew - (hit ? .12 * Math.exp(-(t - thud) * 8) : 0), blink: hit && t < thud + .1 ? 1 : undefined });
  if (pip.blink === undefined) pip.blink = idle(t, 1).blink;
  const L = hand(pip, 'L', .3), R = hand(pip, 'R', .3); props.push({ k: 'slice', x: L[0], y: L[1] + .03, z: L[2] + .05, yaw: 1.25, s: .95 }, { k: 'fork', x: R[0], y: R[1] + .06, z: R[2] + .03, roll: mix(.7, 1.45, down), s: 1.2 });
  if (hit || end) for (let i = 0; i < 9; i++) props.push(...(() => { const f = (t - thud - .05 - rnd(i) * .1), y = 2.35 - 4.9 * f * f, top = L[1] + .16; return f < 0 ? [] : [{ k: 'crumb', x: L[0] - .085 + (rnd(i + 3) - .5) * .12, y: Math.max(y, top), z: L[2] + .02 + (rnd(i + 6) - .5) * .1, s: .8 + rnd(i) * .7 }]; })());
  if (hit) props.push(...Array.from({ length: 12 }, (_, i) => { const f = t - thud - .04 - rnd(i + 50) * .16, y = 1.75 - 3.4 * f * f - .4 * f; return { k: 'puff', x: L[0] + (rnd(i + 60) - .5) * .5, y, z: L[2] + (rnd(i + 70) - .5) * .2, s: .28 + .5 * rnd(i + 80), o: f < 0 || y < L[1] + .15 ? 0 : .5 }; }), ...dust(t, thud + .5, L[0], L[1] + .16, L[2] + .05, 9, .3, .7, 42));
  return { cam: { x: end ? mix(PX + .2, PX + .42, tw(t, c2, c2 + 1.2)) : PX + .1, y: (end ? mix(.82, .76, tw(t, c2, C6.b)) : .74) - .05 * (hit ? jolt(t, thud, 6, 6) : 0), z: 0, yaw: -5, pitch: 2, dist: end ? mix(4.7, 3.7, tw(t, c2, C6.b)) : mix(4.3, 4.0, tw(t, C6.a, c1)) }, sc: { tone: 'dawn', lamps: n.lamps, props, people: [pip] } };
};
/** the moments the sound effects have to hit; the same constants as in the shots above */
export const T1 = { C1, C2, C3, C4, C5, C6, GONE, THERE, CAKE, LAND, STOP, SITS, NOT, WHY, GUS3, WHAT, OUT, KIT2, thud: at('P04', 'had', 2) - .22, gin: GUS3 - .06 };
export const MIDDLE = MID;
