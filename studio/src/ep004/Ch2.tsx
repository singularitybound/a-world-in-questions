/** Start of chapter 2: C13–C16. Year 0, Pip is nineteen and the first boss is Flo. In these shots Pip's bench is in the middle (it only moves to the left corner in year 11) */
import { at, back, clamp, dust, idle, jolt, kf, mix, on, outQ, rnd, shot, smooth, STEP, tw, along, face, length, who } from './act.ts';
import { Label, lerpCam, tint, type ShotFn } from './Ch1.tsx';
import { towerPeople } from './crowd.ts';
import { data, seatsAt } from './data.ts';
import { C, MONO } from '../ep002c/kit.tsx';
import { AT, nook, UP } from './nook.ts';
import { hand, type Person } from './people.ts';
import { projector, seatPos, type Cam, type Prop } from './world.ts';
/** score sign overhead: follows the person, pops as it appears; amber from 8 up */
export const Score = ({ cam, p, v, o = 1, pop = 1, size = 46 }: { cam: Cam; p: [number, number, number]; v: string; o?: number; pop?: number; size?: number }) => { const q = projector(cam)(...p), hi = Number(v) >= 8; return <div style={{ position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%,-50%) scale(${pop})`, background: 'rgba(18,22,29,.88)', color: hi ? C.amber : C.ink, border: `${size > 30 ? 2 : 1.5}px solid ${hi ? C.amber : C.line}`, borderRadius: size * .27, padding: `${size * .03}px ${size * .3}px ${size * .08}px`, fontFamily: MONO, fontWeight: 600, fontSize: size, lineHeight: 1.25, opacity: o }}>{v}</div>; };

/* C13: the year sign rewinds from 100 to 41 and then to 0, Pip gets younger and walks backwards out of the door; the door opens and nineteen-year-old Pip comes in with a new toolbox */
export const C13T = (() => { const s = shot('C13'), forty = at('P09', 'forty-one'), zero = at('P09', 'zero'), six = at('P09', 'six'); return { ...s, drop: at('P09', 'hundred') + .3, forty, back0: forty + .5, zero, open: zero + .22, in_: zero + .34, lurch: [zero + 1.12, zero + 1.82], put: six - .5, spin: six - .12, six, ten: at('P09', 'ten') }; })();
const DOOR = [-3.2, 0, -1.38] as const, PATH: [number, number, number][] = [[-3.2, 0, -1.2], [-2.75, 0, .5], [-1.12, 0, .55]], LEN = length(PATH), BOXAT = [-.2, 0, .5] as const;
export const C13: ShotFn = (t) => {
  const T = C13T, y = t < T.drop ? 100 : t < T.back0 ? Math.round(mix(100, 41, tw(t, T.drop, T.forty + .05))) : Math.round(mix(41, 0, tw(t, T.back0, T.zero, (u) => u))), rew = tw(t, T.back0, T.zero, (u) => u), young = t >= T.zero + .1;
  const door = t < T.zero - .32 ? 0 : t < T.zero + .02 ? tw(t, T.zero - .32, T.zero - .2) - tw(t, T.zero - .08, T.zero + .02) : back(clamp((t - T.open) / .22)) * (1 - tw(t, T.open + 1.0, T.open + 1.5));
  const n = nook({ day: true, noBasket: true, noLeftWin: true, noToolbox: true, spins: [young ? (t > T.spin ? 9 * outQ(clamp((t - T.spin) / 2.2)) : 0) : t * 1.2 * (1 - rew) - 30 * rew, .4] }), props: Prop[] = [...n.props];
  props.push({ k: 'block', x: DOOR[0], y: 0, z: -1.485, w: .84, h: 1.3, d: .02, c: '#FFF3D6' }, { k: 'door', x: DOOR[0], y: DOOR[1], z: DOOR[2], s: 1.25, open: -.8 * door }, ...dust(t, T.open + .02, DOOR[0] + .2, 0, -.9, 6, .6, .6, 5));
  let pip: Person | undefined; const people: Person[] = [];
  if (t < T.zero - .1) {                                                // old Pip: shakes their head, shrugs, then is dragged out of the door by the rewind
    const d = LEN * (1 - smooth(clamp((rew - .08) / .84))), q = along(PATH, d), peer = tw(t, T.a + .05, T.a + .3) * (1 - tw(t, T.a + .75, T.a + .95)), no = Math.sin((t - T.a) * 13) * (tw(t, T.a + .8, T.a + 1.0) - tw(t, T.drop, T.drop + .3)), shrug = tw(t, at('P09', 'has') - .1, at('P09', 'has') + .2) * (1 - tw(t, T.back0 - .1, T.back0));
    pip = who('pip', q.x, q.y, q.z, idle(t, 1), { yaw: mix(.12 + .38 * no, 1.0, tw(rew, 0, .1)), walk: rew > 0 ? -d * STEP * 1.5 : undefined, hairColor: tint('#8795A8', '#4E6C96', rew), cloth: tint('#8391A6', '#5D7FAE', rew), aL: rew > 0 ? undefined : [mix(.15, .9, shrug), mix(.25, .85, shrug)], aR: rew > 0 ? undefined : [mix(.15, .9, shrug), mix(.25, .85, shrug)], mouth: rew > 0 || peer > .4 ? 'o' : shrug > .4 ? 'smile' : 'flat', brow: rew > 0 ? -.8 : -.35 * shrug - .5 * peer, eye: rew > 0 ? 1.3 : 1 + .2 * peer, gx: shrug > .3 ? -.6 : -.9 * peer, gy: shrug > .3 ? .7 : .95 * peer, lean: -.1 * peer, squash: 1 + .05 * shrug });
  } else if (t >= T.in_) {
    // the toolbox is too heavy: a lurch every two steps, the whole body following the box
    const d = kf(t, [[T.in_, 0], [T.lurch[0], LEN * .46], [T.lurch[0] + .28, LEN * .48], [T.lurch[1], LEN * .86], [T.lurch[1] + .26, LEN * .87], [T.put - .16, LEN]], (u) => u), q = along(PATH, d), lu = -1.0 * jolt(t, T.lurch[0], 1.15, 3.2) + .85 * jolt(t, T.lurch[1], 1.25, 3.4), carry = t < T.put, down = carry ? tw(t, T.put - .3, T.put) : 1 - tw(t, T.put + .05, T.put + .3), moving = t < T.put - .16, wipe = t > T.put && t < T.spin - .1, ok = tw(t, T.six, T.six + .25), peek = tw(t, T.ten - .25, T.ten), nod = jolt(t, T.ten + .12, 2.2, 3);
    const push = tw(t, T.spin - .2, T.spin + .02) * (1 - tw(t, T.spin + .1, T.spin + .4));
    pip = who('pip', q.x + .16 * lu, q.y, q.z, idle(t, 1), { s: .93, yaw: moving ? Math.min(1, face(q.dir)) : mix(.85, .18, ok), walk: moving ? d * STEP * 1.35 : undefined, lean: carry ? -.13 + .32 * down : .3 * down, tilt: .5 * lu, squash: (carry ? .95 : 1) + .09 * jolt(t, T.put, 2.5, 4) + .05 * jolt(t, T.six, 3, 5), aL: carry ? [mix(.72, .5, down), -.04] : [.2, .3], aR: carry ? [mix(.72, .5, down), -.04] : wipe ? [2.5, -.25] : push > 0 ? [mix(.6, 2.35, push), .3] : [mix(mix(.2, 2.6, ok), .3, peek), .55 - .25 * peek + .2 * Math.sin(t * 14) * ok * (1 - peek)], mouth: carry ? (Math.abs(lu) > .25 ? 'o' : 'flat') : 'grin', brow: carry ? -.75 : undefined, eye: Math.abs(lu) > .25 ? 1.3 : 1, gx: carry ? .3 : .7 * (1 - ok), gy: carry ? -.4 : .5 * (1 - ok) + peek * (1 - tw(t, T.ten + .1, T.ten + .3)) });
    // sees their own 6.9, pats their cap twice, very pleased
    const pat = tw(t, T.ten + .2, T.ten + .36) * (1 - tw(t, T.b - .1, T.b)), tap = pat * Math.abs(Math.sin((t - T.ten - .36) * 13));
    if (pat > 0) { pip.aR = [mix(pip.aR![0], 2.86 - .3 * tap, pat), mix(pip.aR![1], -.3, pat)]; pip.aL = [mix(.2, -.25, pat), mix(.3, .75, pat)]; pip.blink = tw(t, T.ten + .3, T.ten + .42); pip.tilt = .1 * pat; }
    pip.squash = (pip.squash ?? 1) + .07 * nod - .05 * (1 - tap) * pat + .03 * pat; pip.lean = (pip.lean ?? 0) - .1 * peek - .06 * pat;
    const L = hand(pip, 'L'), R = hand(pip, 'R'), land = tw(t, T.put - .1, T.put, (u) => u * u), bx = (L[0] + R[0]) / 2 + .1 * Math.cos(.6), by = (L[1] + R[1]) / 2 - .2, bz = (L[2] + R[2]) / 2 + .1;
    props.push({ k: 'toolbox', x: mix(bx, BOXAT[0], land), y: mix(by, BOXAT[1], land), z: mix(bz, BOXAT[2], land), yaw: mix(pip.yaw ?? 0, .25, land), roll: -.9 * lu * (1 - land) + .06 * jolt(t, T.put, 5, 7), s: 1.35 }, ...dust(t, T.put, BOXAT[0], 0, BOXAT[2], 9, .6, .6, 12));
  }
  if (pip) people.push(pip);
  people.push(who('mabel', 1.75, 0, .5, idle(t, 5), { yaw: -.3, hairColor: '#8A7F78', aL: [1.2, .2], aR: [1.25, .25], gx: pip && t > T.open ? -.8 : -.2 }));
  const cam: Cam = lerpCam({ x: -.95, y: .98, z: 0, yaw: -4, pitch: 3, dist: 5.2 }, { x: -1.45, y: 1.02, z: 0, yaw: -4, pitch: 3, dist: 6.3 }, tw(t, T.back0 - .3, T.zero)), cam2 = lerpCam(cam, { x: -.85, y: .92, z: 0, yaw: -4, pitch: 3, dist: 5.2 }, tw(t, T.lurch[1], T.six + .5));
  const ch = 1 + .16 * jolt(t, T.forty + .05, 3, 6) + .2 * jolt(t, T.zero, 3, 6);
  return { cam: { ...cam2, y: cam2.y - .03 * jolt(t, T.put, 5, 7) }, sc: { tone: 'day', lamps: n.lamps, props, people }, over: <><div style={{ position: 'absolute', inset: 0, transform: `scale(${ch})`, transformOrigin: '200px 120px' }}><Label text="YEAR" mono={String(y)} /></div>{pip && t > T.six && <Score cam={cam2} p={[pip.x, 1.22, pip.z]} v="6.9" pop={back(clamp((t - T.six) / .2))} />}</> };
};

/* C14: a ground floor full of sixes and sevens with Pip among them; the spotlight sweeps past twice and never stops */
const SEAT = seatPos('two', 5, data.pip.seat), FLOOR0 = seatsAt('best', 0)[5];
export const C14T = (() => { const s = shot('C14'), pr = at('P09', 'promote'), pn = at('P09', 'pip', 4); return { ...s, on: s.a + .45, pass1: pn + .12, back_: at('P09', 'makes'), pass2: at('P09', 'pip', 5) + .22, peek: at('P09', 'excellent') - .15, pr }; })();
export const lightX = (t: number) => kf(t, [[C14T.a, -6.4], [C14T.on, -6.4], [C14T.pass1, SEAT[0]], [C14T.pass1 + .5, 7.6], [C14T.back_ + .15, 7.6], [C14T.pass2, SEAT[0]], [C14T.pass2 + .65, -4.5]], (u) => u);
export const C14: ShotFn = (t) => {
  const T = C14T, lx = lightX(t), lit = t >= T.on, all = towerPeople('best', 0), peek = tw(t, T.peek, T.peek + .3), props: Prop[] = [{ k: 'tower' }];
  const cam = lerpCam(lerpCam({ x: SEAT[0], y: .72, z: .3, yaw: -5, pitch: 5, dist: 5.2 }, { x: 1.75, y: 1.62, z: 0, yaw: -7, pitch: 7, dist: 10.8 }, tw(t, T.a + .15, T.a + 1.5)), { x: SEAT[0] - .1, y: .66, z: .3, yaw: -5, pitch: 5, dist: 4.6 }, tw(t, T.pass2 + .05, T.pass2 + .85));
  const ground = all.length - FLOOR0.length, people = all.map((p, i) => {
    const k = i - ground; if (k < 0) return p; const near = Math.exp(-((lx - p.x) ** 2) / .35) * (lit ? 1 : 0), me = k === data.pip.seat, toL = clamp((lx - p.x) / 2.5, -1, 1);
    const q: Person = { ...p, ...idle(t, k + 3), yaw: lit ? .55 * toL : p.yaw, gx: lit ? toL : p.gx, gy: near * .8, y: p.y + .05 * near, squash: 1 + .1 * near, mouth: near > .4 ? 'o' : p.mouth };
    if (!me) return q;
    // Pip: on the first pass raises a hand ("me?"), but the light moves on; after the second, peeks out from behind the wheel to watch
    const hope = tw(t, T.pass1 - .55, T.pass1 - .2) * (1 - tw(t, T.pass1 + .3, T.pass1 + .7)), look = t > T.peek ? .9 * Math.sin((t - T.peek) * 3.4 + .6) : toL;
    return { ...q, x: p.x + .1 * peek * Math.sin((t - T.peek) * 3.4), tilt: .2 * peek * Math.sin((t - T.peek) * 3.4), aR: hope > 0 ? [mix(.3, 2.95, hope), .3 + .3 * Math.sin(t * 16) * hope] : [mix(.3, 1.3, peek), .1], aL: [mix(.3, 1.3, peek), .1], mouth: hope > .3 || peek > .3 ? 'grin' : near > .4 ? 'o' : 'smile', yaw: .5 * look, gx: look, gy: hope * .8 + .25 * peek, brow: peek > .3 ? -.3 : undefined, squash: 1 + .1 * near + .04 * hope } as Person; });
  if (lit) props.push({ k: 'spot', x: lx * .93, y: 1.36, z: 1.35, tx: lx, ty: 0, tz: .45, r: .55, s: 1 });
  const show = t - (T.a + .55), P = projector(cam);
  return { cam, sc: { tone: 'day', props, people, glow: .8, shadowR: 9 }, over: <>
    {FLOOR0.map((s, k) => { const [x, y, z] = seatPos('two', 5, k), me = k === data.pip.seat, dx = Math.abs(x - SEAT[0]), p = people[ground + k]; if ((k + 1) % 3 === 0 ? false : !me && (k + 1) % 3 !== 1) return null; const u = me ? 1 : back(clamp((show - dx * .07) / .18)) * (1 - tw(t, T.pass2, T.pass2 + .4)), q = P(x, 0, z); if (u <= 0 || q.x < -60 || q.x > 1980) return null; const px = 1080 / (cam.dist * .425); return <Score key={s.id} cam={cam} p={[p.x, y + ((k + 1) % 3 === 0 ? .3 : 1.0), z + .24]} v={s.score.toFixed(s.score === 10 ? 0 : 1)} pop={u} size={Math.max(24, Math.min(46, px * .165))} />; })}</> };
};

/* C15: Flo, on the phone, tosses a wheel into the basket without looking up; it reaches Pip just as Pip's hand starts to rise */
export const C15T = (() => { const s = shot('C15'), hands = at('P10', 'hands'), asked = at('P10', 'asked'); return { ...s, ring: s.a, pick: s.a + .72, ten: at('P10', 'ten'), toss: hands + .02, catch_: hands + .42, go: hands + .55, down: asked - .38, asked, grab: asked + .44 }; })();
export const floSeat = [AT.chair[0], UP + .2, -.3] as const, TOP = UP + .2, LOW = .56;
export const flo = (t: number, o: Partial<Person> = {}) => who('flo', ...floSeat, idle(t, 21), { sit: 1, glow: 1, aL: [2.45, .1], aR: [1.0, .25], mouth: Math.sin(t * 12) > .1 ? 'grin' : 'smile', gx: .1, tilt: -.05 }, o);
const HOLD: [number, number] = [1.1, .02], BIKE = { k: 'bike', y: 0, z: 1.05, yaw: Math.PI - .12, s: 1, c: '#97788A' };
const mabelWork = (t: number): Person => who('mabel', 1.42, 0, .62, idle(t, 5), { hairColor: '#8A7F78', yaw: .62, lean: .16, aL: [1.25 + .25 * Math.sin(t * 13), .1], aR: [1.25 - .25 * Math.sin(t * 13), .1], gx: .5, gy: -.7 });
const holdWheel = (p: Person): Prop => { const L = hand(p, 'L'), R = hand(p, 'R'); return { k: 'wheel', x: (L[0] + R[0]) / 2 + .03, y: (L[1] + R[1]) / 2 - .02, z: (L[2] + R[2]) / 2 + .05, s: .62, yaw: p.yaw }; };
export const phoneAt = (p: Person): Prop => { const h = hand(p, 'L', .27); return { k: 'handset', x: h[0] + .02, y: h[1] + .02, z: h[2] + .03, roll: 1.8, s: .95 }; };
export const C15: ShotFn = (t) => {
  const T = C15T, picked = t >= T.pick, ring = picked ? 0 : 2, reach = tw(t, T.pick - .22, T.pick), up = tw(t, T.pick, T.pick + .25, outQ), wind = tw(t, T.toss - .62, T.toss - .25), fl = clamp((t - T.toss) / (T.catch_ - T.toss)), thrown = t >= T.toss;
  const by = kf(t, [[T.go, TOP], [T.down, LOW]]) + (t > T.catch_ && t < T.go ? -.05 * jolt(t, T.catch_, 3, 6) : 0) + .03 * jolt(t, T.down, 3, 5), inB = t >= T.catch_ && t < T.grab;
  const n = nook({ day: true, basketY: by, phoneOff: picked, ring, t, plant: .5, spins: [0, t * -1.4], basket: inB ? [{ k: 'wheel', y: .26, s: .62, yaw: .35, roll: .15 * jolt(t, T.catch_, 2, 4) }] : [], noToolbox: true }), props: Prop[] = [...n.props.filter((p) => !(p.k === 'wheel' && p.x === AT.bench[0])), { k: 'toolbox', x: -1.13, y: .6, z: -.36, s: 1.0 }];
  if (ring) props.push({ k: 'arcs', x: AT.phone[0], y: AT.phone[1] + .18, z: AT.phone[2] - .05, t });
  const F = flo(t, { aL: picked ? [mix(1.5, 2.45, up), mix(-.35, .1, up)] : [1.0, .25], aR: thrown ? [mix(2.3, 1.0, tw(t, T.toss + .1, T.toss + .5)), mix(.75, .25, tw(t, T.toss + .1, T.toss + .5))] : picked ? [mix(1.0, .75, wind) + 1.55 * tw(t, T.toss - .2, T.toss, (u) => u * u), mix(.25, .8, wind)] : [mix(1.0, 1.5, reach), .25], yaw: picked ? 0 : .3 * reach, gx: picked ? (wind > .4 && !thrown ? .25 : on(t, T.toss, T.toss + .8) ? -.15 : .1) : .8, gy: picked ? .15 : -.4, mouth: picked ? (Math.sin(t * 12) > .1 ? 'grin' : 'smile') : 'smile' });
  if (picked) props.push(phoneAt(F));
  if (wind > 0 && !inB && t < T.catch_) { const h = hand(F, 'R', .3), x = mix(h[0] + .1, AT.basket[0], fl), z = mix(h[2] + .05, AT.basket[2] + .95, fl); props.push({ k: 'wheel', x, y: mix(h[1] + mix(-.3, .12, wind), TOP + .36, fl) + Math.sin(fl * Math.PI) * .75, z, s: .62 * back(clamp(wind * 1.4)), spin: fl * 9, yaw: .3 }); }
  // Pip: turning from the empty stand to ask, and the part is already there
  const turn = tw(t, T.down - .5, T.down - .15), ask = tw(t, T.asked - .3, T.asked), got = t >= T.grab, wow = tw(t, T.asked + .06, T.asked + .2), px = .02;
  const pip = who('pip', px, 0, .82, idle(t, 1), { s: .93, yaw: mix(-.65, .42, turn), aL: got ? HOLD : [mix(1.2, .3, turn), .2], aR: got ? HOLD : [mix(1.3, mix(.5, 1.6, ask), turn), mix(.2, .4, ask)], mouth: got ? 'grin' : ask > .3 ? 'o' : 'flat', brow: got ? undefined : wow > 0 ? -.7 : .1, eye: wow > .1 && !got ? 1.35 : 1, gx: turn > .5 ? .75 : -.5, gy: got ? 1 : mix(-.4, .35, turn), squash: 1 + .07 * jolt(t, T.asked + .12, 3, 5), lean: got ? -.1 : 0 });
  if (got) props.push(holdWheel(pip)); props.push({ ...BIKE, x: 2.42 });
  const cam = lerpCam({ x: .02, y: UP + .86, z: 0, yaw: -4, pitch: 4, dist: mix(5.3, 4.9, tw(t, T.a, T.toss)) }, { x: .35, y: .86, z: 0, yaw: -4, pitch: 4, dist: 5.1 }, tw(t, T.go + .02, T.down + .05)), show = tw(t, T.ten, T.ten + .05) * (1 - tw(t, T.go, T.go + .2));
  return { cam, sc: { tone: 'day', lamps: n.lamps, props, people: [F, pip, mabelWork(t)] }, over: show > 0 ? <Score cam={cam} p={[floSeat[0], UP + 1.52, -.3]} v="10" o={show} pop={back(clamp((t - T.ten) / .2))} size={54} /> : undefined };
};

/* C16: Mabel fits the wheel backwards, the bike rolls off backwards by itself, Mabel runs after it laughing; Pip looks up at Flo: surely all bosses are like this */
export const C16T = (() => { const s = shot('C16'), bw = at('P10', 'backwards'), nice = at('P10', 'nice'); return { ...s, done: bw - .3, roll: bw + .12, chase: at('P10', 'having') - .05, crash: nice + .84, pan: nice + .52, up: at('P10', 'assumes') + .1, like: at('P10', 'like') }; })();
export const C16: ShotFn = (t) => {
  const T = C16T, fixed = t >= T.pan, n = nook({ day: true, basketY: mix(LOW, TOP, tw(t, T.a + .2, T.a + 1.4)), phoneOff: true, plant: .5, spins: [t * 5, t * -1.4 * (t < T.done ? 1 : 0)], noToolbox: true }), props: Prop[] = [...n.props.filter((p) => fixed || !(p.k === 'wheel' && p.x === AT.bench[0])), { k: 'toolbox', x: -1.13, y: .6, z: -.36, s: 1.0 }];
  const r = Math.max(0, t - T.roll), bx = 2.42 + 1.05 * r * r + .1 * r, work = t < T.done, run = Math.max(0, t - T.chase), mx = 1.42 + (run > 0 ? 1.5 * run + 2.1 * run * run : 0), tada = tw(t, T.done, T.done + .2) * (1 - tw(t, T.roll + .15, T.roll + .4)), puzz = tw(t, T.roll + .15, T.roll + .4) * (1 - tw(t, T.chase - .1, T.chase + .1));
  if (bx < 4.6) props.push({ ...BIKE, x: bx, spin: -r * r * 1.15 / .3, roll: .03 * Math.sin(t * 9) * Math.min(1, r) });
  const people: Person[] = [];
  if (work) people.push(mabelWork(t)); else if (mx < 4.4) people.push(who('mabel', mx, .07 * Math.abs(Math.sin(run * 13)), .62 + .3 * Math.min(1, run), idle(t, 5), { hairColor: '#8A7F78', yaw: work ? .62 : mix(mix(.12, .62, puzz), 1.05, tw(run, 0, .2)), walk: run > 0 ? mx * STEP : undefined, lean: work ? .16 : run > 0 ? .16 : 0, tilt: -.3 * puzz, aL: run > 0 ? [2.5 + .4 * Math.sin(t * 19), .4] : work ? [1.25 + .25 * Math.sin(t * 13), .1] : [mix(.6, 2.9, tada), .45], aR: run > 0 ? [2.5 - .4 * Math.sin(t * 19), .4] : work ? [1.25 - .25 * Math.sin(t * 13), .1] : [mix(.6, 2.9, tada), .45], mouth: work ? 'smile' : puzz > .4 ? 'o' : 'grin', eye: puzz > .3 ? 1.25 : 1, brow: puzz > .3 ? -.6 : undefined, gx: work ? .5 : puzz > .2 || run > 0 ? .85 : 0, gy: work ? -.7 : puzz > .2 ? -.5 : .1 }));
  // Flo upstairs: listening to the phone, tosses another wheel into the basket without looking up
  const tossAt = T.up + .35, w = tw(t, tossAt - .5, tossAt - .15), fl = clamp((t - tossAt) / .4), F = flo(t, { aR: t >= tossAt ? [mix(2.3, 1.0, tw(t, tossAt + .1, tossAt + .5)), .6] : [mix(1.0, .75, w) + 1.55 * tw(t, tossAt - .18, tossAt, (u) => u * u), mix(.25, .8, w)], gx: -.1 }); people.push(F); props.push(phoneAt(F));
  if (w > 0) { const h = hand(F, 'R', .3); props.push({ k: 'wheel', x: mix(h[0] + .1, AT.basket[0], fl), y: mix(h[1] + mix(-.3, .12, w), TOP + .36, fl) + Math.sin(fl * Math.PI) * .7, z: mix(h[2] + .05, AT.basket[2] + .95, fl), s: .62 * back(clamp(w * 1.4)), spin: fl * 9, yaw: .3 }); }
  // Pip: startled by the clang outside, then looks upstairs, shrugs, quite content
  const hit = jolt(t, T.crash, 2.5, 4), see = tw(t, T.up, T.up + .35), shrug = tw(t, T.like - .1, T.like + .15);
  const pip = who('pip', fixed ? -.15 : .02, 0, .82, idle(t, 1), { s: .93, yaw: mix(.75, .15, see) + .5 * tw(t, T.crash + .3, T.crash + .5) * (1 - see), squash: 1 + .1 * hit, gx: mix(.9, -.25, see), gy: mix(.1, 1, see) * (1 - shrug) + .1 * shrug, lean: -.13 * see * (1 - shrug), eye: 1 + .35 * clamp(1 - (t - T.crash) / .7) * (t > T.crash ? 1 : 0), aL: fixed ? [mix(.2, .95, shrug), mix(.25, .9, shrug)] : HOLD, aR: fixed ? [mix(.2, .95, shrug), mix(.25, .9, shrug)] : HOLD, mouth: t < T.crash ? 'smile' : see < .5 ? 'o' : shrug > .4 ? 'grin' : 'smile', brow: t > T.crash && see < .5 ? -.7 : shrug > .3 ? -.3 : undefined, blink: shrug > .7 ? .9 * Math.sin(clamp((t - T.like - .25) / .35) * Math.PI) : idle(t, 1).blink }); people.push(pip); if (!fixed) props.push(holdWheel(pip));
  // after the clang the wheel that came off rolls back by itself, circles twice and falls over
  const wr = t - T.crash - .08; if (wr > 0) { const u = clamp(wr / 1.5), x = mix(4.1, 1.05, 1 - (1 - u) ** 2), f = clamp((wr - 1.35) / .5), wob = .22 * Math.sin(wr * 13) * u * (1 - f); props.push({ k: 'wheel', x, y: mix(.3, .05, f * f), z: .72, s: .88, spin: (x - 4.1) / .3, yaw: .15 + wob, rx: -1.5 * f * f + wob * .4 }, ...dust(t, T.crash + .02, 3.75, .1, 1.0, 10, .8, .9, 9)); }
  const near: Cam = { x: 1.92, y: .84, z: 0, yaw: -4, pitch: 4, dist: 5.0 };
  return { cam: lerpCam(lerpCam({ x: .35, y: .86, z: 0, yaw: -4, pitch: 4, dist: 5.1 }, near, tw(t, T.a, T.a + .55)), { x: .2, y: 1.88, z: 0, yaw: -4, pitch: 3, dist: 10.2 }, tw(t, T.pan, T.pan + .75)), sc: { tone: 'day', lamps: n.lamps, props, people } };
};
void rnd;
