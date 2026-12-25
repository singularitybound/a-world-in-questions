/** Small sets: the bakery (C53), a real office (C10, C73–C77), the wall of doors (C51–C52). Still frames first to settle the look; the shots take their sets from here */
import { AbsoluteFill } from 'remotion';
import { Badge, C, T } from '../ep002c/kit.tsx';
import { rnd, who } from './act.ts';
import { Stage } from './Stage.tsx';
import { hand, type Person } from './people.ts';
import { projector, type Cam, type Prop, type Scene } from './world.ts';
const Frame = ({ cam, sc, children }: { cam: Cam; sc: Scene; children?: any }) => <AbsoluteFill style={{ background: C.bg }}><Stage cam={cam} sc={sc} />{children}</AbsoluteFill>;
const B = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, r = .02): Prop => ({ k: 'block', x, y, z, w, h, d, c, r });
/** dusk: only a few dry loaves left on the shelf. Pip is outside the window */
export function bakery(): { props: Prop[]; lamps: Scene['lamps'] } {
  const props: Prop[] = [
    { k: 'room', x: 0, y: 0, z: -1.6, w: 9, h: 3.1, d: 2.6, wall: '#7A5A3E', base: '#5E4631', floor: '#7C6450' },
    B(-3.9, 0, 0, 2.2, 3.1, .2, '#8E5B47'), B(3.55, 0, 0, 2.9, 3.1, .2, '#8E5B47'), B(-.35, 0, 0, 4.9, .55, .22, '#6E4436'), B(-.35, 2.3, 0, 4.9, .8, .2, '#8E5B47'), B(0, 3.05, 0, 10, .14, .3, '#5B3A2E'),
    ...[-2.8, 2.1].map((x) => B(x, .5, .02, .1, 1.85, .16, '#4B3328')), B(-.35, .52, .06, 5.0, .07, .3, '#4B3328'), { k: 'glass', x: -.35, y: 1.42, z: .06, w: 4.8, h: 1.75 },
    { k: 'awning', x: -.35, y: 2.32, z: .5, w: 5.2 }, { k: 'sign', x: -.35, y: 2.8, z: .14, w: 2.1, h: .42, text: 'BAKERY', bg: '#D9CDB8', fg: '#3B2A22', size: .62 },
    { k: 'door', x: 3.3, y: 0, z: .12, s: 1.75, lit: .8 }, { k: 'sign', x: 3.3, y: 1.25, z: .22, w: .52, h: .22, text: 'CLOSING', bg: '#D9CDB8', fg: '#3B2A22', size: .4 },
    B(0, -.12, 1.6, 12, .12, 3.2, '#5C5A5E', .01), B(0, -.1, 3.3, 12, .06, .3, '#76747A', .01),
    ...[.98, 1.62].flatMap((y) => [B(-.35, y, -.75, 4.4, .05, .55, '#6E533B')]), ...[-2.4, 1.7].map((x) => B(x, .3, -.75, .07, 1.9, .5, '#5B4634')),
    ...([[-1.7, .98], [.35, .98], [-.85, 1.62], [1.15, 1.62]] as const).map(([x, y], i): Prop => ({ k: 'loaf', old: 1, x, y: y + .05, z: -.62, yaw: (rnd(i) - .5) * .5, s: 1.25 })),
    { k: 'pendant', x: -1.4, y: 2.2, z: -.6 }, { k: 'pendant', x: .8, y: 2.2, z: -.6 },
  ];
  return { props, lamps: [[-1.4, 1.95, -.2, 5], [.8, 1.95, -.2, 5], [3.3, 1.4, .9, 1.2]] };
}
export function KfBakery() {
  const n = bakery(), pip = who('pip', .95, 0, 1.25, { yaw: 2.55, aL: [2.2, .3], aR: [2.1, .1], lean: .12, gx: -.3, gy: .3, brow: -.6, mouth: 'flat', s: 1.12 });
  return <Frame cam={{ x: -.1, y: 1.38, z: 0, yaw: -10, pitch: 3, dist: 9.4 }} sc={{ tone: 'dusk', lamps: n.lamps, props: n.props, people: [pip] }}><Badge kind="model" text="Analogy" o={0} /><div style={{ position: 'absolute', right: 84, top: 70, border: `2px solid ${C.muted}`, borderRadius: 40, padding: '10px 24px', color: C.muted, font: '600 30px Inter' }}>Analogy</div></Frame>;
}
/** the kitchen in the early morning: fresh round loaves, taken away one by one */
export function KfOven() {
  const props: Prop[] = [{ k: 'room', w: 8, h: 2.9, d: 3, wall: '#8A6A4C', base: '#6B5039', floor: '#7C6450' }, B(1.9, 0, -1.0, 2.6, 2.3, .9, '#7E4B3C', .06), B(1.9, 2.25, -1.0, 2.8, .12, 1.0, '#5B3A2E'), B(1.9, .85, -.56, 1.5, .75, .1, '#2A1A14', .04), B(1.9, .92, -.52, 1.36, .6, .04, '#B4501E', .03), { k: 'ember', x: 1.9, y: 1.16, z: -.47, w: 1.7, h: .95, o: .95 }, { k: 'ember', x: 1.9, y: 1.2, z: -.4, w: 3.4, h: 2.4, o: .3 }, { k: 'window', x: -2.6, y: 1.75, z: -1.46 }, { k: 'window', x: -.9, y: 1.75, z: -1.46 }];
  props.push(B(-1.0, .62, .25, 3.7, .07, .8, '#8A6A4C'), B(-2.7, 0, .25, .1, .62, .7, '#6E533B'), B(.7, 0, .25, .1, .62, .7, '#6E533B'));
  const gone = new Set([2, 5, 6, 9]); for (let i = 0; i < 12; i++) if (!gone.has(i)) props.push({ k: 'loaf', x: -2.45 + (i % 6) * .58, y: .69, z: .05 + Math.floor(i / 6) * .4, yaw: i, s: 1.15 }, { k: 'puff', x: -2.45 + (i % 6) * .58 + .05 * Math.sin(i * 3), y: 1.1 + .12 * rnd(i), z: .05, s: .9, o: .13, c: '#FFFFFF' });
  const takers = [210, 33, 95].map((id, i): Person => who(id, [-3.1, -1.05, 1.25][i], 0, [.95, 1.05, .9][i], { yaw: [.55, 2.7, -.6][i], aL: [1.02, .02], aR: [1.02, .02], mouth: 'grin', s: 1.05 }));
  for (const p of takers) { const l = hand(p, 'L'), r = hand(p, 'R'); props.push({ k: 'loaf', x: (l[0] + r[0]) / 2, y: (l[1] + r[1]) / 2 - .02, z: (l[2] + r[2]) / 2 + .02, s: 1.05 }); }
  return <Frame cam={{ x: -.3, y: 1.12, z: 0, yaw: -6, pitch: 5, dist: 9 }} sc={{ tone: 'dawn', lamps: [[1.9, 1.2, .1, 9, '#FF9A3C'], [-1, 2.2, .8, 4]], props, people: takers }} />;
}
/** a real sales office: seven people in a row with piles of different heights; the one behind the tallest is pushed forward by a chair */
const SALES = [11, 7, 14, 30, 9, 12, 6];
export function office(): { props: Prop[]; people: Person[]; star: number } {
  const props: Prop[] = [{ k: 'room', w: 12.4, h: 3.0, d: 3.6, wall: '#8F93A6', base: '#777B90', floor: '#6A6C7A', slab: '#6B6F80' }], people: Person[] = [], star = 3;
  for (let i = 0; i < 5; i++) props.push({ k: 'window', x: -4.9 + i * 2.45, y: 1.85, z: -1.76, s: 1.35 });
  SALES.forEach((n, i) => { const x = -4.8 + i * 1.6, f = i === star ? .95 : 0; props.push(B(x, .52, -.1 + f, 1.2, .06, .6, '#C9C4BC'), B(x - .52, 0, -.1 + f, .06, .52, .5, '#7E8294'), B(x + .52, 0, -.1 + f, .06, .52, .5, '#7E8294'), { k: 'screen', x: x + .32, y: .58, z: -.2 + f, yaw: -.35, s: .85 });
    for (let k = 0; k < n; k++) props.push({ k: 'paper', x: x - .32 + (rnd(i * 40 + k) - .5) * .04, y: .58 + k * .0265, z: -.05 + f, yaw: (rnd(i * 50 + k) - .5) * .35, s: 1.0 });
    people.push(who(300 + i * 17, x + .02, .2, -.62 + f, { sit: 1, yaw: i === star ? 0 : (star - i) * .12, mouth: i === star ? 'grin' : i % 3 ? 'smile' : 'flat', aL: [1.25, .15], aR: [1.25, .15], gx: i === star ? 0 : Math.sign(star - i) * .7 })); props.push({ k: 'chair', x: x + .02, y: 0, z: -.66 + f, s: 1.02 }); });
  props.push({ k: 'plant', x: -5.75, z: -1.2, s: 2.4, grow: 1.1 }, { k: 'plant', x: 5.75, z: -1.2, s: 2.2, grow: .9 });
  return { props, people, star };
}
export function KfOffice() {
  const n = office(), cam: Cam = { x: 0, y: 1.32, z: 0, yaw: -8, pitch: 7, dist: 15.2 }, P = projector(cam), a = P(-.35, 2.1, .9), b = P(1.6, 1.62, -.1);
  return <Frame cam={cam} sc={{ tone: 'office', props: n.props, people: n.people, shadowR: 8 }}><Badge kind="real" text="Real data · 131 firms" /><T x={a.x} y={a.y} size={84} mono anchor="middle" color={C.lilac}>×3</T><T x={b.x} y={b.y} size={56} mono anchor="middle" color={C.ink}>×1</T></Frame>;
}
/** a hundred doors: an ordinary day, a good boss behind four of them (4% / 42% / 54%) */
export function doors(open: (i: number) => number): { props: Prop[]; people: Person[] } {
  const good = new Set([13, 37, 58, 82]), props: Prop[] = [], people: Person[] = [], W = .98, H = 1.32; const dull = new Set(Array.from({ length: 100 }, (_, i) => i).filter((i) => !good.has(i)).sort((a, b) => rnd(a * 5 + 2) - rnd(b * 5 + 2)).slice(0, 54));
  for (let i = 0; i < 100; i++) { const c = i % 20, r = Math.floor(i / 20), x = (c - 9.5) * W, y = (4 - r) * H, o = open(i), g = good.has(i), bad = dull.has(i);
    props.push({ k: 'door', x, y, z: 0, open: o, lit: g ? o : 0 }); if (o > .05) people.push(who(400 + i * 13, x + .02, y + .02, -.24, { s: .82, yaw: g ? .1 : (rnd(i) - .5) * .8, glow: g ? 1 : 0, dim: bad ? .8 : .1, mouth: g ? 'grin' : bad ? 'flat' : 'smile', gy: g ? 0 : -.6, aR: g ? [2.7, .4] : [1.2, 0], aL: g ? [.2, .3] : [1.2, 0] })); }
  props.push(...[0, 1, 2, 3, 4, 5].map((r) => B(0, r * H - .16, .03, 20.2, .12, .3, '#59616E')), B(0, -.4, -.5, 20.4, 7.2, .04, '#39424F'), B(0, -.28, 1.2, 24, .12, 2.6, '#66594E'));
  for (let c = 0; c <= 20; c++) props.push(B((c - 10) * W, -.1, -.04, .26, 6.65, .1, '#4C5868', .01)); for (let r = 0; r < 5; r++) props.push(B(0, r * H + 1.07, -.03, 19.8, .14, .08, '#4C5868', .01));
  return { props, people };
}
export function KfDoors() {
  const n = doors(() => 1), pip = who('pip', 3.2, -.16, 1.7, { yaw: 2.5, aL: [1.5, -.1], aR: [1.9, 0], s: 1.5, gy: .8 }), l = hand(pip, 'L'); n.props.push({ k: 'paper', x: l[0], y: l[1], z: l[2], yaw: 2.5, s: 1.6 });
  return <Frame cam={{ x: 0, y: 2.75, z: 0, yaw: 0, pitch: 2, dist: 25.6 }} sc={{ tone: 'day', props: n.props, people: [...n.people, pip], shadowR: 13 }}><Badge kind="model" text="Our model · an ordinary day" /></Frame>;
}
