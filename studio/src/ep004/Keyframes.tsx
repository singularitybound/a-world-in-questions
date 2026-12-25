/** Test frames: settle the look of the risky shots first. The finished shots were built from these */
import { AbsoluteFill } from 'remotion';
import { Badge, C, Svg, T } from '../ep002c/kit.tsx';
import { data, good, type Rule } from './data.ts';
import { AT, nook, UP } from './nook.ts';
import { towerPeople } from './crowd.ts';
import { CAST, type Person } from './people.ts';
import { Stage } from './Stage.tsx';
import { projector, seatPos, type Cam, type Prop, type Scene } from './world.ts';
const who = (k: keyof typeof CAST, x: number, y: number, z: number, o: Partial<Person> = {}): Person => ({ ...CAST[k], x, y, z, ...o });
const Frame = ({ cam, sc, children }: { cam: Cam; sc: Scene; children?: any }) => <AbsoluteFill style={{ background: C.bg }}><Stage cam={cam} sc={sc} />{children}</AbsoluteFill>;
const Score = ({ cam, p, v, o = 1, size = 44 }: { cam: Cam; p: [number, number, number]; v: string; o?: number; size?: number }) => { const q = projector(cam)(...p); return <div style={{ position: 'absolute', left: q.x, top: q.y, transform: 'translate(-50%,-50%)', background: 'rgba(18,22,29,.86)', color: Number(v) >= 8 ? C.amber : C.ink, border: `2px solid ${Number(v) >= 8 ? C.amber : C.line}`, borderRadius: 12, padding: '2px 14px 4px', fontFamily: '"IBM Plex Mono"', fontWeight: 600, fontSize: size, opacity: o }}>{v}</div>; };
const NOOK_CAM: Cam = { x: -.35, y: 1.93, z: 0, yaw: -7, pitch: 4, dist: 13.7 };
/** the empty chair, still spinning */
export function KfGone() {
  const n = nook({ chairTurn: 2.2, plant: .75, sign: false });
  const sc: Scene = { tone: 'dawn', lamps: n.lamps, props: [...n.props, { k: 'cake', x: -.95, y: UP + .6, z: .1 }], people: [who('pip', -1.75, 0, .75, { yaw: .25, aR: [2.75, .35], aL: [.1, .2], mouth: 'o', brow: -.5, gx: .5, gy: 1 })] };
  return <Frame cam={NOOK_CAM} sc={sc} />;
}
/** Flo, phone in one hand, drops exactly the right part into the basket with the other */
export function KfFlo() {
  const n = nook({ basketY: 1.25, phoneOff: true, plant: .3, basket: [{ k: 'wheel', y: .28, s: .5, yaw: .5 }], spin: .6 });
  const sc: Scene = { tone: 'day', lamps: n.lamps, props: [...n.props, { k: 'handset', x: AT.chair[0] - .26, y: UP + .97, z: -.16, roll: 1.45, s: .95 }], people: [
    who('flo', AT.chair[0], UP + .2, -.3, { sit: 1, aL: [2.3, .15], aR: [1.45, .5], mouth: 'grin', gx: .6, gy: -.4, glow: 1, tilt: -.1 }),
    who('pip', .05, 0, .55, { yaw: .45, aR: [2.2, .25], aL: [.3, .3], mouth: 'grin', gx: .4, gy: .9 }), who('mabel', 2.05, 0, .35, { yaw: -.35, aL: [1.2, .2], aR: [1.2, .2], tilt: .28, mouth: 'smile', gx: -.5, brow: -.4 })] };
  return <Frame cam={NOOK_CAM} sc={sc}><Score cam={NOOK_CAM} p={[AT.chair[0], UP + 1.62, -.3]} v="10" /></Frame>;
}
/** Gus: the phone rings, a wrench goes to the ear, and the basket brings down a schedule with a bicycle drawn on it */
export function KfGus() {
  const n = nook({ basketY: 1.2, ring: 1, t: .33, plant: .12, upWarm: .35, sign: true, basket: [{ k: 'sign', y: .32, z: 0, w: .34, h: .3, text: '?', bg: '#D9CDB8', fg: '#2B2F37', size: .8 }] });
  const sc: Scene = { tone: 'day', lamps: n.lamps, props: [...n.props, { k: 'wrench', x: AT.chair[0] + .27, y: UP + 1.0, z: -.1, roll: -.25, s: 1.1 }], people: [
    who('gus', AT.chair[0], UP + .2, -.3, { sit: 1, aR: [2.35, .12], aL: [1.2, .3], mouth: 'flat', brow: -.8, gx: .7, dim: .55 }), who('pip', .05, 0, .55, { yaw: .5, aR: [1.5, .2], aL: [.1, .3], mouth: 'flat', brow: .1, gx: .5, gy: .7 })] };
  return <Frame cam={NOOK_CAM} sc={sc}><Score cam={NOOK_CAM} p={[AT.chair[0], UP + 1.62, -.3]} v="5.2" /></Frame>;
}
const TOWER_CAM: Cam = { x: 0, y: 4.45, z: 0, yaw: -9, pitch: 7, dist: 33.5 };
/** the whole building in year 0 of the main seed, all 160 people in their own seats; the spotlight stops on Flo */
export function KfTower() {
  const [fx, fy, fz] = seatPos('two', 4, data.pip.bossSeat);
  const sc: Scene = { tone: 'day', props: [{ k: 'tower' }, { k: 'star', y: 9.72, s: 1.0 }, { k: 'spot', x: fx - 1.9, y: fy + 1.24, z: 1.5, tx: fx, ty: fy, tz: fz, r: .4, s: 1 }], people: towerPeople('best', 0), glow: .8 };
  return <Frame cam={TOWER_CAM} sc={sc}><Badge kind="model" text="Our model" /></Frame>;
}
/** the three buildings side by side in year 40; good bosses glow, bad ones are gray */
export function KfThree() {
  const cam: Cam = { x: 0, y: 2.95, z: 0, yaw: 0, pitch: 5, dist: 37.5 }, xs = [-9.05, 0, 9.05], k = .52, R: Rule[] = ['best', 'random', 'worst'], tops = ['star', 'hat', 'spoon'], g = data.numbers.grade.redraw as number[];
  const props: Prop[] = R.flatMap((_, i) => [{ k: 'tower', x: xs[i], s: k }, { k: tops[i], x: xs[i], y: 5.06, s: i === 2 ? .85 : .8 }]);
  const P = projector(cam);
  return <Frame cam={cam} sc={{ tone: 'day', props, people: R.flatMap((r, i) => towerPeople(r, 40, xs[i], 0, k)), glow: .9, shadowR: 17 }}>
    {R.map((r, i) => { const q = P(xs[i], 6.45, 0); return <T key={r} x={q.x} y={q.y - 42} size={92} mono w={600} anchor="middle" color={C.ink}>{Math.round(g[i])}</T>; })}
    {['Gold Star', 'The Hat', 'Spoon'].map((s, i) => { const q = P(xs[i], -.55, 0); return <T key={s} x={q.x} y={q.y + 10} size={44} w={700} anchor="middle">{s}</T>; })}<Badge kind="model" text="Average of 50 runs" /></Frame>;
}
/** long strips with one square per year, four buildings; lit squares are the years with a good boss */
export function KfStrips() {
  const R: [Rule, string][] = [['best', 'Gold Star'], ['random', 'The Hat'], ['tryout', 'Tryout'], ['worst', 'Spoon']], w = 390, x0 = 118, gap = 43, top = 262, rows = 32, ch = 17, cw = w / 41;
  return <AbsoluteFill style={{ background: C.bg }}><T x={960} y={118} size={50} w={800} anchor="middle">Good years, out of 41</T>
    <Svg>{R.map(([r], i) => data.strips[`redraw-two-${r}`].rows.slice(0, rows).map((row, a) => row.map((v, b) => <rect key={`${i}-${a}-${b}`} x={x0 + i * (w + gap) + b * cw} y={top + a * ch} width={cw - 1.2} height={ch - 4} rx={2} fill={good(v) ? C.amber : '#333C4A'} />)))}</Svg>
    {R.map(([r, n], i) => <div key={r}><T x={x0 + i * (w + gap)} y={214} size={42} w={700}>{n}</T><T x={x0 + i * (w + gap) + w} y={206} size={76} mono anchor="end" color={C.amber}>{Math.round(data.strips[`redraw-two-${r}`].goodYears)}</T></div>)}<Badge kind="model" text="Our model · 50 runs" /></AbsoluteFill>;
}
/** the quiet corner: Kit gives the wheel a spin, both tilt their heads and listen. A close-up, to see whether the faces hold up */
export function KfListen() {
  const n = nook({ benchX: AT.quiet[0], spin: 1.1, plant: 1.7, noChair: false, chairTurn: .8 }), old = '#E2DED8', cam: Cam = { x: -2.95, y: .78, z: 0, yaw: 6, pitch: 5, dist: 6.5 };
  return <Frame cam={cam} sc={{ tone: 'dawn', lamps: n.lamps, props: [...n.props, { k: 'box', x: -1.55, z: .75, yaw: -.3 }, { k: 'plant', x: -1.55, y: .05, z: .72, grow: 1.1, s: .95 }], people: [
    who('pip', -3.75, 0, .35, { yaw: .5, tilt: -.24, mouth: 'smile', blink: .95, brow: -.3, aL: [.2, .2], aR: [.5, .15], hairColor: '#5D7190' }), who('kit', -2.5, 0, .4, { yaw: -.6, tilt: .22, mouth: 'smile', blink: 0, gx: -.6, gy: .5, aL: [1.75, .1], aR: [.1, .2], hairColor: old, glow: .55 })] }} />;
}
