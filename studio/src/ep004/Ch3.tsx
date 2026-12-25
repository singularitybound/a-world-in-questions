/** Second half of chapter 2: Pip's four bosses (C17–C30). From year 11 Pip's bench is in the left corner, and the basket has moved next to it */
import { along, at, back, clamp, dust, idle, inQ, jolt, kf, length, mix, on, outQ, rnd, shot, STEP, tw, who } from './act.ts';
import { aged, BENCHES, COL, desk, Label, lerpCam, MIDDLE, POT, tint, type ShotFn } from './Ch1.tsx';
import { flo, floSeat, Score, TOP } from './Ch2.tsx';
import { towerPeople } from './crowd.ts';
import { data, seatsAt } from './data.ts';
import { C, SANS } from '../ep002c/kit.tsx';
import { AT, nook, UP, type NookState } from './nook.ts';
import { hand, type Person } from './people.ts';
import { projector, seatPos, type Cam, type Prop } from './world.ts';

/* C17: year 2. A sixty-year-old boss on the third floor retires and the chair opens; on the second floor the spotlight reads the scores along the row of bosses, reaches Flo's 10, stops, and lifts Flo away */
const FS = seatPos('two', 4, 29), ES = seatPos('two', 3, 13), ROW2 = (() => { const now = seatsAt('best', 2)[4], old = seatsAt('best', 0)[4]; return now.map((s, i) => (i === 29 ? old[29] : s)); })();
export const C17T = (() => { const s = shot('C17'), opens = at('P11', 'opens'), ten = at('P11', 'ten'); return { ...s, leave: at('P11', 'chair') - .35, opens, lamp: at('P11', 'spotlight') - .1, run: at('P11', 'runs') - .1, past: at('P11', 'finds') + .02, ding: ten - .02, lift: ten + .3 }; })();
const T17 = C17T, sweep = (t: number) => kf(t, [[T17.run, -3.6], [T17.past, 3.62], [T17.ding, FS[0]]], (u) => u);
export const C17: ShotFn = (t) => {
  const T = T17, lx = sweep(t), lit = t >= T.lamp, stop = tw(t, T.ding, T.ding + .15), lift = Math.max(0, t - T.lift), gone = Math.max(0, t - T.leave), props: Prop[] = [{ k: 'tower' }], all = towerPeople('best', 1, 0, 0, 1), n = [0, 1, 6, 17, 38], ex = tw(t, T.opens - .1, T.opens + .2);
  const people = all.map((p, i): Person | null => {
    if (i >= 79) return p; const l = i >= n[4] ? 4 : i >= n[3] ? 3 : i >= n[2] ? 2 : i ? 1 : 0, k = i - n[l];
    if (l === 3) {
      const near = clamp(1 - Math.abs(p.x - ES[0]) / 2.6) * ex;
      if (k !== 13) return { ...p, ...idle(t, i), yaw: mix(p.yaw ?? 0, .9 * Math.sign(ES[0] - p.x), near), gx: mix(p.gx ?? 0, Math.sign(ES[0] - p.x), near), eye: 1 + .2 * near };
      const d = Math.max(0, gone - .25) * 2.6, hop = tw(gone, 0, .25); return p.x + d > 5.2 ? null : { ...p, ...idle(t, i), x: p.x + d, z: p.z + .62 * hop, y: p.y + .16 * Math.sin(hop * Math.PI), yaw: d > 0 ? 1.0 : .2, walk: d > 0 ? d * STEP * 1.2 : undefined, hairColor: '#EDE8E0', aL: [2.9, .35 + .35 * Math.sin(t * 14)], mouth: 'grin', glow: .6 * (1 - hop) };
    }
    if (l !== 4) return { ...p, ...idle(t, i) };
    const s = ROW2[k], look = data ? s : s, me = k === 29, x = p.x, near = Math.exp(-((lx - x) ** 2) / .12) * (lit && t > T.run ? 1 : 0) * (1 - (me ? 0 : stop)), envy = stop * (me ? 0 : 1) * clamp(1.4 - Math.abs(x - FS[0]) / 4), toL = clamp((lx - x) / 2, -1, 1) * (lit ? 1 : 0), base: Person = { ...who(s.id, x, p.y, p.z), ...p, glow: s.score >= 8 ? .8 : 0, dim: s.score < 6 ? .75 : 0 };
    if (me) { if (!lit && false) return base; const seen = tw(t, T.ding, T.ding + .18), up = lift * lift * 9;                       // Flo has been on the phone all along and only notices when the light stops overhead
      return who('flo', x, FS[1] + up, FS[2] + .25 * tw(t, T.lift - .1, T.lift + .1), idle(t, 21), { s: .82, glow: 1, yaw: lift ? .25 * Math.sin(t * 20) : -.2, gx: lift ? 0 : mix(.4, 0, seen), gy: mix(0, 1, seen), aL: lift ? [2.9, .4] : [mix(2.45, 1.3, seen), .2], aR: lift ? [2.9, .4] : [.7 + .3 * Math.sin(t * 5), .4], mouth: seen > .3 ? 'o' : Math.sin(t * 12) > .1 ? 'grin' : 'smile', eye: 1 + .4 * seen, squash: 1 + .1 * jolt(t, T.ding, 3, 5) + (lift ? .16 : 0), blink: seen ? 0 : idle(t, 21).blink }); }
    void look; return { ...base, ...idle(t, i), yaw: mix(.45 * toL, .8 * Math.sign(FS[0] - x), envy), gx: mix(toL, Math.sign(FS[0] - x), envy), gy: near * .9 + envy * .5, y: p.y + .05 * near, squash: 1 + .1 * near, mouth: near > .4 || envy > .5 ? 'o' : s.score < 6 ? 'flat' : 'smile' };
  }).filter((p): p is Person => !!p);
  props.push({ k: 'chair', x: ES[0], y: ES[1], z: ES[2] - .05, s: .8, turn: t > T.leave ? 13 * outQ(clamp((t - T.leave) / 4.5)) : 0 });
  const LY = FS[1] + 1.3, px = lit && t > T.run ? lx : -1.3 + .1 * Math.sin(t * 2), sx = kf(t, [[T.run, -1.2], [T.past, 3.1], [T.ding, FS[0] - .35]], (u) => u);
  props.push({ k: 'spot', x: sx, y: LY, z: 1.35, tx: px, ty: FS[1], tz: FS[2], r: .36 + .06 * stop, s: 1, on: lit ? .75 + .35 * stop + .3 * jolt(t, T.lamp, 8, 9) : 0 });
  if (t < T.run + .9) { const f = Math.max(0, t - T.lamp - .1); props.push({ k: 'sign', x: sx + .02 + f * .3, y: LY - .33 - f * f * 5, z: 1.55, w: .34, h: .17, text: 'NEW', bg: '#D9CDB8', fg: '#2B2F37', size: .7, roll: .14 * Math.sin(t * 3.4) + f * 3 }); }
  if (lift) props.push(...dust(t, T.lift, FS[0], FS[1] + .1, FS[2] + .3, 9, .6, .5, 5));
  const cam: Cam = { x: kf(t, [[T.a, .7], [T.lamp - .3, .5], [T.run + .2, -.6], [T.ding, 1.75]]), y: kf(t, [[T.a, 3.55], [T.lamp - .5, 3.5], [T.run, 2.85]]), z: 0, yaw: -6, pitch: 5, dist: kf(t, [[T.a, 8.6], [T.lamp, 8.6], [T.ding, 8.2], [T.b, 7.6]]) };
  return { cam, sc: { tone: 'day', props, people, glow: .8, shadowR: 6 }, over: <><Label text="YEAR" mono="2" />
    {lit && ROW2.map((s, k) => { if (k === 29 || k % 2 === 0) return null; const x = all[n[4] + k].x, hit = T.run + ((x + 3.6) / 7.22) * (T.past - T.run), u = back(clamp((t - hit) / .12)) * (1 - tw(t, hit + .4, hit + .7)); return t < hit || u <= .01 ? null : <Score key={k} cam={cam} p={[x, FS[1] + 1.0, FS[2]]} v={s.score.toFixed(s.score === 10 ? 0 : 1)} pop={u} size={40} />; })}
    {t > T.ding && <Score cam={cam} p={[FS[0], FS[1] + 1.02 + lift * lift * 9, FS[2]]} v="10" pop={back(clamp((t - T.ding) / .16))} size={64} />}
    <div style={{ position: 'absolute', left: 96, top: 184, opacity: tw(t, T.a + .3, T.a + .6) * (1 - tw(t, T.lamp + 1.1, T.lamp + 1.4)), color: C.muted, fontFamily: SANS, fontWeight: 600, fontSize: 38, background: 'rgba(18,22,29,.8)', padding: '6px 18px', borderRadius: 10 }}>before year 0: promoted by luck</div></> };
};

/* C18: Pip holds out a hand for the part; upstairs only a spinning chair is left, and in the beam Flo's feet and the plant pot are just disappearing through the ceiling */
export const C18T = (() => { const s = shot('C18'), g = at('P11', 'gone'); return { ...s, wide: s.a + .3, out: g + .1, gone: g }; })();
export const C18: ShotFn = (t) => {
  const T = C18T, n = nook({ day: true, noPlant: true, basketY: TOP, phoneOff: true, chairTurn: 9 * outQ(clamp((t - T.a + .3) / 3)), spins: [.4, .2], noToolbox: true, month: 'AUG', upWarm: t < T.out + .6 ? 1 : .45 }), props: Prop[] = [...n.props.filter((p) => !(p.k === 'wheel' && p.x === AT.bench[0])), { k: 'toolbox', x: -1.13, y: .6, z: -.36, s: 1.0 }], people: Person[] = [];
  // the receiver still swings from the edge of the desk
  props.push({ k: 'handset', x: AT.phone[0] + .24 + .03 * Math.sin(t * 5), y: UP + .3, z: .42, roll: 1.57 + .3 * Math.sin(t * 5) * Math.exp(-(t - T.a) * .4), s: .95 }, { k: 'block', x: AT.phone[0] + .24, y: UP + .42, z: .42, w: .014, h: .24, d: .014, c: '#2B2F37' });
  const fy = UP + .42 + .25 * (t - T.a) + 5.5 * Math.max(0, t - T.out) ** 2; if (fy < UP * 2 + .4) { const F = flo(t, { x: floSeat[0] + .05, y: fy, z: .1, sit: 0, walk: t * 16, aL: [1.0, -.05], aR: [1.0, -.05], mouth: 'o', eye: 1.35, gy: -1, squash: 1.12 }); people.push(F); const h = hand(F, 'R'), g = hand(F, 'L'); props.push({ k: 'plant', x: (h[0] + g[0]) / 2, y: h[1] - .08, z: h[2] + .06, grow: .5, s: .95 }); }
  const beam = 1 - tw(t, T.out + .5, T.out + .75); if (beam > .01) props.push({ k: 'spot', x: floSeat[0], y: UP * 2 - .05, z: .2, tx: floSeat[0], ty: UP, tz: .1, r: .5, on: beam });
  // Pip: hand held out, waiting with a smile; looks up, and the smile slowly goes while the hand stays out
  const look = tw(t, T.wide, T.wide + .3), sad = tw(t, T.out + .55, T.out + .95), pip = who('pip', .02, 0, .82, idle(t, 1), { s: .93, yaw: mix(.42, .15, look), aL: [.25, .25], aR: [1.75 + .16 * Math.sin(t * 13) * (1 - look), .32], gx: mix(.6, -.15, look), gy: mix(.3, 1, look), lean: -.08 * look, mouth: sad > .5 ? 'flat' : look > .5 ? 'o' : 'smile', brow: look > .4 ? -.7 : undefined, eye: 1 + .25 * look * (1 - sad) }); people.push(pip, who('mabel', 1.75, 0, .5, idle(t, 5), { hairColor: '#8A7F78', yaw: -.2, gx: -.6, gy: .8 * look, aL: [1.2, .2], aR: [1.2, .2] }));
  return { cam: lerpCam({ x: .3, y: .9, z: 0, yaw: -4, pitch: 4, dist: 4.9 }, { x: 0, y: 1.97, z: 0, yaw: -4, pitch: 3, dist: 10.9 }, tw(t, T.wide, T.wide + .42)), sc: { tone: 'day', lamps: n.lamps, props, people } };
};

/* ───── From year 11: the bench is in the corner ───── */
export const QX = AT.quiet[0], BSK = [-1.5, 1.6] as const;                    // x and z of the basket
export const corner = (o: NookState & { by?: number; cargo?: Prop[]; swing?: number }) => { const n = nook({ benches: BENCHES, noBasket: true, noPlant: true, noToolbox: true, day: true, ...o }), y = o.by ?? UP + .15, x = BSK[0] + (o.swing ?? 0); n.props.push({ k: 'basket', x, y, z: BSK[1], rope: Math.max(.2, UP * 2 + .6 - y - .62), roll: -(o.swing ?? 0) * .3 }, ...(o.cargo ?? []).map((p) => ({ ...p, x: x + (p.x ?? 0), y: y + .1 + (p.y ?? 0), z: BSK[1] + (p.z ?? 0) }))); return n; };
export const pipAge = (y: number): Partial<Person> => ({ hairColor: tint('#4E6C96', '#8795A8', y / 41), cloth: tint('#5D7FAE', '#8391A6', y / 41) });
/** the wheel in the corner is drawn here and the one in nook is removed, so that this one can wobble */
export const noCornerWheel = (p: Prop) => !(p.k === 'wheel' && p.x === QX);

/* C27: year 30, and for the first time the basket brings the right thing: Gus in person. Three moves and the wheel runs true, and 5.2 turns back into 10 */
export const C27T = (() => { const s = shot('C27'), take = at('P16', 'borrows') + .12, fix = at('P16', 'fixes'), beau = at('P16', 'beautifully'); return { ...s, hop: s.a + .42, down: s.a + .78, land: s.a + 1.5, walk: s.a + 1.72, take, turns: [fix + .02, fix + .32, fix + .62], spin: beau - .08, beau, both: at('P16', 'both'), happy: at('P16', 'happy') }; })();
export const C28T = (() => { const s = shot('C28'); return { ...s, ring: s.a + .28, sag: s.a + .5, give: s.a + .78, go: s.a + 1.05, hoist: s.a + 1.6 }; })();
const GX = -2.42, SX = AT.chair[0], WY = 1.06;
export const C27: ShotFn = (t) => {
  const T = C27T, R = C28T, late = t >= R.a, props: Prop[] = [], people: Person[] = [];
  const by = late ? kf(t, [[R.hoist, .02], [R.b + .35, UP * .62]], (u) => u * u) : kf(t, [[T.down, UP + .16], [T.land, .02]]) + .05 * jolt(t, T.hop + .3, 3, 5), swing = .05 * Math.sin(t * 5) * (t < T.land + .6 ? 1 : 0);
  const ring = late && t > R.ring ? 1.8 : 0, dim = late ? .85 * tw(t, R.sag, R.sag + .55) : .85 * (1 - tw(t, T.beau, T.beau + .7)), warm = mix(.5, 1, 0);
  const n = corner({ by, swing, ring, t, upWarm: warm, chairTurn: t < T.hop ? 0 : 5 * outQ(clamp((t - T.hop) / 2)), spins: [0, t * .7, t * 1.1], win: '#FFD9A6' }); props.push(...n.props.filter(noCornerWheel), ...desk(30), { k: 'plant', ...POT, grow: .47, wilt: .9 });
  // the wheel: wobbles at first; three turns of the wrench, each one straighter; then a push, and it spins steady and long
  const fixed = T.turns.reduce((s, q) => s + tw(t, q, q + .12) / 3, 0), wob = (1 - fixed) * .34, sp = t < T.spin ? t * 2.2 * (1 - tw(t, T.take + .3, T.take + .6)) + 3 * tw(t, T.take + .3, T.take + .6) : 3 + 26 * (1 - Math.exp(-(t - T.spin) * .34));
  props.push({ k: 'wheel', x: QX, y: WY, z: AT.bench[2], spin: sp, yaw: wob * Math.sin(t * 2.2 * 1.0 + .5) + .05, roll: .02 * (1 - fixed) });
  // Gus
  const has = tw(t, T.take, T.take + .28), twist = T.turns.reduce((s, q) => s + (on(t, q, q + .2) ? Math.sin(((t - q) / .2) * Math.PI) : 0), 0), listen = tw(t, T.happy + .55, T.happy + .95) * (late ? 1 - tw(t, R.ring, R.ring + .1) : 1), hair = aged(30), calm = tw(t, T.beau, T.beau + .3), flick = tw(t, T.spin - .14, T.spin) * (1 - tw(t, T.spin + .08, T.spin + .3)), bump = jolt(t, T.happy - .05, 1.6, 4);
  let g: Person;
  if (!late && t < T.hop) g = who('gus', SX, UP + .1, -.3, idle(t, 11), { sit: 1, dim, aL: [1.0, .25], aR: [1.1, .2], yaw: -.45 * tw(t, T.a, T.a + .3), gx: -.9 * tw(t, T.a, T.a + .3), gy: -.8, mouth: 'flat', brow: -.3 });
  else if (!late && t < T.down) { const u = clamp((t - T.hop) / (T.down - T.hop)); g = who('gus', mix(SX, BSK[0] + swing, u), mix(UP + .1, by + .06, u) + Math.sin(u * Math.PI) * .62, mix(-.3, BSK[1], u), { dim, aL: [2.2, .8], aR: [2.2, .8], mouth: 'o', eye: 1.25, yaw: -.7 * (1 - u), squash: 1 + .12 * Math.sin(u * Math.PI) }); }
  else if (!late && t < T.land + .04) g = who('gus', BSK[0] + swing, by + .06, BSK[1], idle(t, 11), { dim, s: .98, aL: [1.7, .75], aR: [1.7, .75], mouth: 'smile', yaw: -.35, gx: -.7, gy: -.6, squash: 1 - .1 * jolt(t, T.down, 2.5, 5) });
  else if (!late) { const u = tw(t, T.land + .04, T.walk), x = t < T.walk ? mix(BSK[0], BSK[0] - .28, u) : kf(t, [[T.walk, BSK[0] - .28], [T.take - .05, GX]], (v) => v), mv = t > T.walk && t < T.take - .05;
    g = who('gus', x, t < T.walk ? Math.sin(u * Math.PI) * .32 + .06 * (1 - u) : 0, t < T.walk ? mix(BSK[1], 1.1, u) : kf(t, [[T.walk, 1.1], [T.take - .05, .42]], (v) => v), idle(t, 11), { dim, glow: calm, walk: mv ? x * STEP : undefined, yaw: t < T.take ? -.95 : mix(-.95, -.55, tw(t, T.beau + .4, T.beau + .8)), lean: .1 * tw(t, T.take + .3, T.take + .55) * (1 - calm), aL: t < T.take - .15 ? undefined : [mix(mix(1.4, 1.62, has) + .3 * twist, .25, calm) + 1.6 * flick, mix(.1, .2, calm)], aR: t < T.take - .15 ? undefined : [mix(mix(.4, 1.75, has), .35, calm), mix(.2, -.1, has) * (1 - calm) + .22 * calm], mouth: calm > .3 ? (listen > .4 ? 'smile' : 'grin') : t < T.take + .2 ? 'smile' : 'flat', brow: calm > .3 ? -.25 : has ? .35 : undefined, gx: t < T.take ? -.6 : mix(-.55, -.4, calm), gy: mix(.45, .55, calm), tilt: .2 * listen - .12 * bump, blink: Math.max(listen, idle(t, 11).blink!), squash: 1 + .05 * jolt(t, T.beau, 2.4, 4) }); }
  else { const mv = t > R.go && t < R.hoist - .12, x = kf(t, [[R.go, GX], [R.hoist - .12, BSK[0] - .2], [R.hoist, BSK[0]]], (v) => v), sag = tw(t, R.sag, R.sag + .4), up = t > R.hoist - .12, hu = clamp((t - R.hoist + .12) / .12);
    g = who('gus', x, up ? Math.sin(hu * Math.PI) * .2 + (by + .06) * hu : 0, kf(t, [[R.go, .42], [R.hoist - .12, 1.4], [R.hoist, BSK[1]]], (v) => v), idle(t, 11), { dim, glow: 1 - tw(t, R.ring, R.sag + .3), walk: mv ? x * STEP * .8 : undefined, yaw: t < R.go ? mix(-.55, .3, tw(t, R.ring + .05, R.ring + .25)) : up ? -.3 : .9, gx: t < R.go ? .8 : up ? -.7 : .2, gy: t < R.sag ? 1 : up ? -.6 : -.8, mouth: t < R.sag ? 'o' : 'flat', brow: -.8, eye: t < R.sag && t > R.ring ? 1.25 : 1, squash: 1 - .07 * sag, lean: .12 * sag * (up ? 0 : 1), aL: up ? [1.6, .7] : t > R.give - .15 && t < R.give + .2 ? [1.4, .3] : [.08, .1], aR: up ? [1.6, .7] : [.08, .1], tilt: .2 * (1 - tw(t, R.ring, R.ring + .15)) }); if (t < R.ring + .1) { g.blink = 1 - tw(t, R.ring, R.ring + .08); g.mouth = 'smile'; g.gx = -.4; g.gy = .55; }
    if (!up && t < R.give + .1) { g.aL = t > R.give - .15 ? [1.4, .3] : [.25, .2]; g.aR = [.35, .22]; } }
  g.hairColor = hair; people.push(g);
  // Pip
  const watch = tw(t, T.take + .3, T.take + .6), pl = late ? 1 - tw(t, R.ring, R.ring + .1) : listen, bye = late ? tw(t, R.hoist - .1, R.hoist + .1) : 0, wantsBack = late ? tw(t, R.give - .1, R.give + .15) : 0, see = !late ? tw(t, T.land, T.land + .2) * (1 - watch) : 0;
  const pip = who('pip', -3.82, 0, .42, idle(t, 1), pipAge(30), { s: 1, yaw: late && t > R.ring ? .75 : mix(.55, .95, see), aR: t < T.take ? [mix(2.0, 1.45, see), mix(.05, .1, see)] : late ? [mix(mix(.3, 1.4, wantsBack), 2.6, bye), .15 + .3 * bye * Math.sin(t * 13)] : [mix(1.45, .35, has), .15], aL: t < T.take ? [1.8, .25] : [.2, .2], mouth: late && t > R.ring ? (bye > .3 ? 'smile' : 'flat') : t < T.land ? 'flat' : see > .3 ? 'o' : calm > .3 ? (listen > .4 ? 'smile' : 'grin') : 'smile', brow: t < T.land ? .35 : late && t > R.ring ? -.6 : calm > .3 ? -.25 : undefined, eye: 1 + .25 * see, gx: late && t > R.ring ? .8 : t < T.land ? .7 : see > .3 ? .8 : .55, gy: late && t > R.ring && t < R.sag ? .9 : t < T.land ? .5 : .5, tilt: -.2 * pl + .12 * bump, blink: Math.max(pl, idle(t, 1).blink!) }); people.push(pip);
  const ph = hand(pip, 'R', .29), gh = hand(g, 'L', .29), back2 = late ? tw(t, R.give, R.give + .2) : 0, hv = late ? 1 - back2 : has; props.push({ k: 'wrench', x: mix(ph[0], gh[0], hv), y: mix(ph[1], gh[1], hv) + .03, z: mix(ph[2], gh[2], hv) + .05, roll: mix(-.5, .55 + .8 * twist, hv) - .3 * calm * hv, s: 1.2 });
  people.push(who(MIDDLE, BENCHES[1] + .1, 0, .55, idle(t, 4), { cloth: COL[1], hair: 'crop', hairColor: '#8C857C', yaw: -.1, aL: [1.2 + .2 * Math.sin(t * 7), .1], aR: [1.2 - .2 * Math.sin(t * 7), .1], mouth: 'flat' }), who(277, BENCHES[2], 0, .5, idle(t, 6), { yaw: -.3, aL: [1.2, .1], aR: [1.2 + .2 * Math.sin(t * 5), .1] }));
  if (ring) props.push({ k: 'arcs', x: AT.phone[0], y: AT.phone[1] + .18, z: AT.phone[2] - .05, t }); props.push(...dust(t, T.land, BSK[0], 0, BSK[1], 7, .5, .5, 6));
  const A: Cam = { x: -1.75, y: 1.97, z: 0, yaw: -3, pitch: 3, dist: 11.3 }, B: Cam = { x: -3.05, y: .86, z: 0, yaw: 3, pitch: 4, dist: 4.9 }, B2: Cam = { ...B, x: -3.12, y: .84, dist: 4.25 };
  const cam = late ? lerpCam(B2, { ...A, x: -1.8 }, tw(t, R.ring + .1, R.go)) : lerpCam(lerpCam(A, B, tw(t, T.down + .35, T.take)), B2, tw(t, T.beau, T.b)), sc = late ? tw(t, R.sag, R.sag + .01) : t > T.beau ? -1 : 0, flip = late ? R.sag : T.beau, v = late ? (sc ? '5.2' : '10') : sc ? '10' : '5.2', show = late ? 1 : tw(t, T.take + .1, T.take + .3);
  return { cam, sc: { tone: 'dusk', lamps: n.lamps, props, people }, over: <><Label text="YEAR" mono="30" />{show > 0 && <Score cam={cam} p={[g.x, g.y + 1.2, g.z]} v={v} o={show * (late ? 1 - tw(t, R.hoist - .1, R.hoist + .1) : 1)} pop={1 + .45 * Math.max(0, jolt(t, flip, 1.5, 5))} size={50} />}</> };
};
export const C28 = C27;
void rnd; void inQ; void along; void length; void projector; void Label;
