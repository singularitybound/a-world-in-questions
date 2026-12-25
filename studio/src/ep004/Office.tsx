/** C10: real data. A sales office, seven people closing deals on the phone, slips dropping one by one; the person behind the tallest pile is pushed to the front by a chair */
import { at, back, clamp, dust, idle, jolt, kf, mix, rnd, shot, smooth, tw, who } from './act.ts';
import { lerpCam, type ShotFn } from './Ch1.tsx';
import { Note } from './Tower.tsx';
import { Badge, C } from '../ep002c/kit.tsx';
import type { Person } from './people.ts';
import type { Cam, Prop } from './world.ts';
const SALES = [11, 7, 14, 30, 9, 12, 6], STAR = 3, B = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, r = .02): Prop => ({ k: 'block', x, y, z, w, h, d, c, r });
export const C10T = (() => { const s = shot('C10'), seller = at('P07', 'seller'); return { ...s, look: at('P07', 'researchers'), n0: at('P07', 'looked'), n1: at('P07', 'thirty-one', 1, true), full: seller - .05, three: at('P07', 'three'), one: at('P07', 'average'), roll: at('P07', 'become') - .1, boss: at('P07', 'boss') }; })();
/** when slip k of person i lands on the desk */
export const sheetAt = (i: number, k: number) => C10T.a - 1 + (C10T.full - C10T.a + 1) * ((k + 1) / SALES[i]) ** .9 - (i === STAR ? 0 : .2 * rnd(i * 9 + k));
export const C10: ShotFn = (t) => {
  const T = C10T, props: Prop[] = [{ k: 'room', z: 1.4, w: 12.4, h: 3.3, d: 6.4, wall: '#8F93A6', base: '#777B90', floor: '#6A6C7A', slab: '#6B6F80' }], people: Person[] = [];
  for (let i = 0; i < 5; i++) props.push({ k: 'window', x: -4.9 + i * 2.45, y: 1.85, z: -1.76, s: 1.35 });
  const fwd = .95 * back(clamp((t - T.roll) / .45)), proud = tw(t, T.full, T.full + .25), envy = tw(t, T.full + .1, T.full + .4);
  SALES.forEach((n, i) => {
    const me = i === STAR, x = -4.8 + i * 1.6, f = me ? fwd : 0, last = Array.from({ length: n }, (_, k) => sheetAt(i, k)).filter((a) => a <= t).pop() ?? -9, deal = clamp(1 - (t - last) / .3), hold = Math.sin(t * (8 + i) + i) > 0;
    props.push(B(x, .52, -.1 + f, 1.2, .06, .6, '#C9C4BC'), B(x - .52, 0, -.1 + f, .06, .52, .5, '#7E8294'), B(x + .52, 0, -.1 + f, .06, .52, .5, '#7E8294'), { k: 'screen', x: x + .32, y: .58, z: -.2 + f, yaw: -.35, s: .85 });
    for (let k = 0; k < n; k++) { const a = sheetAt(i, k), u = clamp((t - a + .22) / .22); if (u > 0) props.push({ k: 'paper', x: x - .32 + (rnd(i * 40 + k) - .5) * .04 + (1 - u) * .12, y: .58 + k * .0265 + (1 - u * u) * .45, z: -.05 + f, yaw: (rnd(i * 50 + k) - .5) * .35 + (1 - u) * 1.4, s: 1.0 }); }
    // closing deals by phone: with each one the left hand slaps the pile; the star is the busiest
    const talk = me ? proud < .5 : t < T.full + .1, slap: [number, number] = [1.2 + .55 * deal, .35 + .1 * deal], id = idle(t, i + 30);
    people.push(who(300 + i * 17, x + .02, .2, -.62 + f, id, { sit: 1, yaw: me ? .06 * Math.sin(t * 5) * (1 - proud) : mix((STAR - i) * .04 + .15 * Math.sin(t * 1.7 + i), Math.sign(STAR - i) * .65, envy), gx: me ? mix(-.4, 0, proud) : mix(id.gx!, Math.sign(STAR - i) * .95, envy), gy: me ? mix(-.4, .1, proud) : mix(-.35, .1, envy), aL: me ? [mix(slap[0], 1.0, proud), mix(slap[1], .95, proud)] : slap, aR: talk ? [2.4, .12] : me ? [1.0, .95] : [1.0, .2], mouth: me ? 'grin' : talk ? (hold ? 'o' : 'smile') : i % 2 ? 'flat' : 'o', brow: me ? undefined : envy > .5 ? -.45 : undefined, squash: 1 + .05 * deal + (me ? .08 * jolt(t, T.three, 2.6, 4) + .1 * jolt(t, T.roll + .3, 2.4, 4) : 0) }));
    props.push({ k: 'chair', x: x + .02, y: 0, z: -.66 + f, s: 1.02 }); });
  const plate = clamp((t - T.boss + .12) / .2); if (plate > 0) props.push({ k: 'sign', x: -2.3 * (1 - smooth(plate)), y: .33, z: .34 + fwd, roll: .05 * jolt(t, T.boss + .08, 3, 6), w: .82, h: .3, text: 'BOSS', bg: '#E6DFD2', fg: '#2B2F37', size: .78 });
  props.push({ k: 'plant', x: -5.75, z: -1.2, s: 2.4, grow: 1.1 }, { k: 'plant', x: 5.75, z: -1.2, s: 2.2, grow: .9 }, ...dust(t, T.roll + .28, 0, 0, 1.2, 10, .9, .6, 5));
  const wide: Cam = { x: 0, y: 1.62, z: 0, yaw: -8, pitch: 6, dist: 13.4 }, cam = lerpCam(lerpCam(wide, { ...wide, yaw: -3, dist: 11.8 }, tw(t, T.a, T.full, (u) => u)), { x: .55, y: 1.2, z: 0, yaw: -3, pitch: 6, dist: kf(t, [[T.full, 8.4], [T.b, 7.6]]) }, tw(t, T.full - .35, T.three));
  const n = Math.round(131 * tw(t, T.n0, T.n1 - .15, (u) => u)), nu = tw(t, T.n0 - .1, T.n0 + .1) * (1 - tw(t, T.full - .5, T.full - .25));
  return { cam, sc: { tone: 'office', props, people, shadowR: 8 }, over: <><Badge kind="real" text="Real data" />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 62, textAlign: 'center', opacity: nu, fontFamily: '"IBM Plex Mono"', fontWeight: 600, fontSize: 104, color: C.lilac, lineHeight: 1 }}>{n}<span style={{ fontFamily: 'Inter', fontSize: 50, color: C.ink, marginLeft: 26 }}>companies</span></div>
    <Note cam={cam} p={[.02, 1.72, -.62 + fwd]} mono pill size={130} color={C.lilac} anchor="-50%" pop={back(clamp((t - T.three) / .22)) || .01} o={tw(t, T.three, T.three + .06)}>×3</Note>
    {[1, 2].map((k) => <Note key={k} cam={cam} p={[1.62 * k, 1.6, -.62]} mono pill size={72} anchor="-50%" pop={back(clamp((t - T.one - k * .1) / .2)) || .01} o={tw(t, T.one + k * .1, T.one + k * .1 + .06)}>×1</Note>)}
    <div style={{ position: 'absolute', right: 84, top: 142, fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: C.ink, background: 'rgba(18,22,29,.8)', borderRadius: 8, padding: '4px 14px' }}>Benson, Li &amp; Shue 2019</div></> };
};
