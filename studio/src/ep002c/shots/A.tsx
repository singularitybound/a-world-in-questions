/** Chapters 1-3: cold open, the guess, building the model */
import { useCurrentFrame } from 'remotion';
import { ChannelSting } from '../../components/ChannelSting.tsx';
import { Stage } from '../Stage.tsx';
import { run, runFew, runOffChainEmpty, clock, SEED } from '../sim.ts';
import { at, end, next } from '../timeline.ts';
import { PITCH, TS, pose, projector, rowX, SEAT_Z, type Brick, type Cam, type PlaneView } from '../world.ts';
import { Badge, C, Clock, Coral, MID, MONO, SANS, Svg, T, Tag, cams, clamp, ease, fade, io, lin, mix, outE, simT, threadArcs, towerChain, Ruler } from '../kit.tsx';

const Z = run('zones'), ST = run('steffen'), L = Z.chain, NL = L.length;
const CLOSE: Cam = { x: 3.75, y: 0.95, z: -0.15, yaw: -62, pitch: 21, dist: 7 };
export function ColdOpen() { // P01–P03
  const f = useCurrentFrame();
  const stop = at('P02', 'seconds', 1, 'end'), r0 = at('P03', 'waiting', 1, 'end') + 4;
  const hops = [r0, at('P03', 'person', 1), at('P03', 'person', 2), at('P03', 'one', 1)];
  const fin = at('P03', 'first');
  // the chain runs backwards: link by link, then faster and faster
  let k = 1; if (f >= hops[3] + 12) k = 4 + (NL - 4) * lin(f, hops[3] + 12, fin) ** 2.1; else for (let i = 1; i <= 3; i++) k += io(f, hops[i] - 8, hops[i] + 6);
  const i0 = Math.min(NL - 1, Math.floor(k - 1)), u = k - 1 - i0, tA = L[NL - 1 - i0].from + (i0 === 0 ? 0 : L[NL - 1 - i0].stow * 0.6), tB = i0 < NL - 1 ? L[NL - 2 - i0].from + L[NL - 2 - i0].stow * 0.6 : tA;
  const back = f >= r0, t = back ? mix(i0 === 0 ? Z.total : tA, tB, u) : Math.min(Z.total, Z.total - (stop - f) / 30);
  const cam = cams(f, [[0, { ...CLOSE, yaw: -73, pitch: 18, dist: 8.6 }], [end('P02'), CLOSE], [r0, CLOSE], [hops[2], { x: 4.6, y: 0.8, z: 0, yaw: -44, pitch: 30, dist: 12 }], [hops[3] + 55, { x: MID - 0.6, y: 0.4, z: 0, yaw: -6, pitch: 42, dist: 41 }], [next('P03'), { x: MID - 0.6, y: 0.4, z: 0, yaw: 3, pitch: 40, dist: 40 }]]);
  const hot = new Map<number, number>(); for (let i = 0; i <= i0; i++) hot.set(L[NL - 1 - i].n, i === i0 ? 1 : clamp(1 - (i0 - i) / 5)); if (!back) hot.clear(); else if (i0 < NL - 1) hot.set(L[NL - 2 - i0].n, u);
  const me = pose(Z, L[NL - 1].n, t, f / 30);
  const red = C.coral;
  return <><Stage cam={cam} planes={[{ run: Z, t, dt: back ? -Math.min(3, Math.abs(tB - tA) * 0.4) : 0, gate: 3.2, hotPerson: (n) => hot.get(n) ?? 0, dimPerson: (n) => (n === L[NL - 1].n ? 0 : 0.42 * (1 - io(f, r0, hops[2]))) }]} sub={back && k > 5 ? 6 : 1} />
    <Svg><Coral d={back ? threadArcs(Z, cam, k) : ''} w={k > 4 ? 4 : 5} /></Svg>
    <Tag cam={cam} p={[me.x, me.y + 1.18, me.z]} text="5E" o={fade(f, at('P01', 'five') - 4, hops[3] + 20)} up={96} size={46} />
    <Clock t={t} name="Boarding time" o={fade(f, 6, 99999)} rewind={back ? lin(f, r0 - 2, r0 + 6) * (1 - lin(f, fin, fin + 8)) : 0} />
    <div style={{ position: 'absolute', right: 0, top: 0, width: 620, height: 400, opacity: back ? 0.9 * lin(f, hops[1] - 8, hops[1] + 4) : 0, background: 'radial-gradient(ellipse 88% 92% at 88% 22%, #10141B 46%, rgba(16,20,27,0) 100%)' }} />
    <T x={1824} y={170} size={132} mono color={red} anchor="end" o={back ? lin(f, hops[1] - 4, hops[1] + 4) : 0}>{Math.round(Math.max(1, k))}</T>
    <T x={1824} y={262} size={34} color={C.muted} anchor="end" o={back ? lin(f, hops[1] - 4, hops[1] + 4) : 0}>people in the chain</T>
  </>;
}
const ZE = runOffChainEmpty('zones'); const onZ = new Set(L.map((c) => c.n));
export function OffChain() { // P04
  const f = useCurrentFrame(), a = at('P04'), go = a + 34, fin = end('P04') + 4;
  const { t, dt } = simT(f, [[go, 0], [fin, Z.total]]), dimU = io(f, at('P04', 'other') - 6, at('P04', 'people') + 4), noBag = io(f, at('P04', 'left') - 4, at('P04', 'left') + 12);
  const cam = cams(f, [[a, { x: MID - 0.6, y: 0, z: 0, yaw: 0, pitch: 58, dist: 47 }], [next('P04'), { x: MID - 0.6, y: 0, z: 0, yaw: 0, pitch: 57, dist: 45 }]]);
  const mk = (r: typeof Z, z: number, empty: boolean): PlaneView => ({ run: r, t, dt, z, gate: 3.2, dimPerson: (n) => (onZ.has(n) ? 0 : 0.72 * dimU), hotPerson: (n) => (onZ.has(n) ? 1 : 0), hideBag: () => 0, ...(empty ? {} : {}) });
  const P = projector(cam), l1 = { x: 150, y: P(0, 1.6, -7.4).y - 34 }, l2 = { x: 150, y: P(0, 1.6, 2.6).y - 30 }, done = t >= Z.total - 0.5;
  return <><Stage cam={cam} planes={[mk(Z, -4.6, false), mk(ZE, 5.2, true)]} />
    <T x={l1.x} y={l1.y} size={36} o={lin(f, a, a + 10)}>Everyone brings a bag</T><T x={l2.x} y={l2.y} size={36} o={noBag}>Only the <span style={{ color: C.coral }}>chain</span> brings bags</T>
    <T x={1800} y={l1.y} size={72} mono anchor="end" o={lin(f, go, go + 8)}>{clock(t)}</T><T x={1800} y={l2.y} size={72} mono anchor="end" o={noBag * lin(f, go, go + 8)}>{clock(Math.min(t, ZE.total))}</T>
    {done ? <T x={1520} y={l2.y} size={36} anchor="end" color={C.muted} o={lin(f, fin, fin + 8)}>the same second</T> : null}
  </>;
}
export function Tease() { // P05
  const f = useCurrentFrame(), a = at('P05'), hit = at('P05', 'seven'), SL = ST.chain;
  const { t, dt } = simT(f, [[a + 10, 0], [hit, ST.total]]), k = 1 + (SL.length - 1) * io(f, at('P05', 'hurried', 1, 'end'), at('P05', 'shorter', 1, 'end') + 6), kk = f < at('P05', 'hurried', 1, 'end') ? 0 : k;
  const cam = cams(f, [[a, { x: 6, y: 0.5, z: 0, yaw: -30, pitch: 22, dist: 20 }], [hit, { x: MID, y: 0.3, z: 0, yaw: -12, pitch: 34, dist: 40 }], [next('P05'), { x: MID, y: 0.3, z: 0, yaw: 4, pitch: 38, dist: 38 }]]);
  const on = new Map(SL.map((c, i) => [c.n, SL.length - i]));
  return <><Stage cam={cam} planes={[{ run: ST, t, dt, gate: 3.2, hotPerson: (n) => (on.has(n) && kk >= on.get(n)! - 0.5 ? 1 : 0) }]} />
    <Svg><Coral d={kk ? threadArcs(ST, cam, kk) : ''} /></Svg>
    <Clock t={t} name="Same people, same bags, new order" speed={Math.abs(dt * 30)} />
    <T x={1824} y={170} size={132} mono color={C.coral} anchor="end" o={kk ? 1 : 0}>{Math.round(Math.max(1, kk))}</T><T x={1824} y={262} size={34} color={C.muted} anchor="end" o={kk ? 1 : 0}>people in the chain</T></>;
}
// ------------------------------------------------ chapter 2
const R = run('random'), WI = run('wilma');
const rank = (r: typeof Z) => { const m = new Map<number, number>(); r.order.forEach((s, i) => m.set(s.row * 6 + s.col, i)); return m; };
const RK = { A: rank(Z), B: rank(R), C: rank(WI) };
const boardGlow = (m: Map<number, number>, f: number, a: number, b: number) => (row: number, col: number) => { const u = lin(f, a, b) * 190, i = m.get(row * 6 + col)!; return u > i ? mix(1, 0.34, clamp((u - i) / 40)) : 0; };
export function Guess() { // P06–P07
  const f = useCurrentFrame(), A = at('P06', 'a', 1) , B = at('P06', 'b', 1), Cc = at('P06', 'c', 1), lock = at('P07'), e = end('P07') + 70;
  const cam = cams(f, [[at('P06'), { x: 6, y: 0, z: 0.4, yaw: 0, pitch: 72, dist: 122, fov: 12 }], [e, { x: 6, y: 0, z: 0.4, yaw: 0, pitch: 72, dist: 118, fov: 12 }]]);
  const loop = (a: number) => { const D = 125; return f < a ? [1e6, 2e6] : [a + Math.floor((f - a) / D) * D, a + Math.floor((f - a) / D) * D + 95]; };
  const P = projector(cam), cards: [string, string, string, number, number, Map<number, number>][] = [['A', 'Back to front', 'rear rows first', A, -6.6, RK.A], ['B', 'No order', 'whoever shows up', B, 0, RK.B], ['C', 'Window seats first', 'then middle, then aisle', Cc, 6.6, RK.C]];
  return <><Stage cam={cam} planes={cards.map(([, , , a, z, m]) => ({ run: Z, t: 0, people: false, z, gate: 1, wings: 0, near: 0.3, seatGlow: boardGlow(m, f, loop(a)[0], loop(a)[1]) }))} shadowR={30} />
    {cards.map(([k, name, sub, a, z]) => { const q = P(-3.6, 0, z), o = mix(0.25, 1, lin(f, a - 6, a + 6)); return <div key={k}><T x={84} y={q.y} size={120} w={800} o={o}>{k}</T><T x={196} y={q.y - 20} size={35} w={750} o={o}>{name}</T><T x={196} y={q.y + 28} size={28} w={500} color={C.muted} o={lin(f, a - 6, a + 6)}>{sub}</T></div>; })}
    <T x={960} y={72} size={50} w={750} anchor="middle" o={lin(f, at('P06', 'make'), at('P06', 'make') + 8)}>Make your guess: which is fastest?</T>
    <div style={{ position: 'absolute', left: 660, top: 966, width: 600, height: 10, borderRadius: 9, background: C.line, opacity: fade(f, lock, e + 6, 6) }}><div style={{ width: `${100 * lin(f, lock + 10, e)}%`, height: 10, borderRadius: 9, background: C.ink }} /></div></>;
}
export function Sting() { const a = end('P07') + 78; return <div style={{ position: 'absolute', inset: 0, background: C.bg }}><div style={{ position: 'absolute', transform: 'scale(.5)', transformOrigin: '0 0', width: 3840, height: 2160 }}><ChannelSting start={a} /></div></div>; }
export const STING_AT = () => end('P07') + 78;
export function Title() { // P08
  const f = useCurrentFrame(), a = at('P08'), b = next('P08'), q = at('P08', 'who', 1);
  const cam = cams(f, [[a, { x: -13.5, y: 0.75, z: 2.6, yaw: 38, pitch: 12, dist: 9 }], [at('P08', 'question', 1, 'end') + 20, { x: -5.5, y: 0.75, z: 2.6, yaw: 8, pitch: 12, dist: 9.5 }], [b, { x: 1.5, y: 0.8, z: 0.4, yaw: -16, pitch: 20, dist: 17 }]]);
  const { t } = simT(f, [[a, 0], [at('P08', 'then'), 6], [b, 14]]);
  const o = fade(f, q - 4, at('P08', 'then') + 6, 8);
  return <><Stage cam={cam} planes={[{ run: R, t, gate: 60, hall: 1 }]} shadowR={14} />
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(18,22,29,.0) 40%, rgba(18,22,29,.82) 78%)', opacity: o }} />
    <T x={96} y={800} size={124} w={800} o={o} style={{ letterSpacing: -4 }}>Who Are You Waiting For?</T>
    <T x={960} y={128} size={46} anchor="middle" w={650} o={fade(f, at('P08', 'experiment') - 4, b, 8)}>Then we check it against <span style={{ color: C.lilac }}>a real experiment</span></T></>;
}
// ------------------------------------------------ chapter 3
export function Build() { // P09
  const f = useCurrentFrame(), a = at('P09'), b = next('P09'), K = { r: at('P09', 'thirty'), s: at('P09', 'six'), i: at('P09', 'aisle'), d: at('P09', 'door'), h: at('P09', 'hundred') };
  const cam = cams(f, [[a, { x: MID, y: 0, z: 0, yaw: -8, pitch: 50, dist: 41 }], [K.d, { x: MID - 1, y: 0, z: 0, yaw: -4, pitch: 56, dist: 44 }], [K.h + 40, { x: 4.6, y: 0, z: -0.5, yaw: 0, pitch: 50, dist: 58 }], [b, { x: 4.6, y: 0, z: -0.5, yaw: 4, pitch: 46, dist: 56 }]]);
  const P = projector(cam), hall = io(f, K.d + 4, K.h + 6), glow = (row: number, col: number) => Math.max(0.9 * clamp(1 - Math.abs(lin(f, K.r - 4, K.r + 26) * 36 - 3 - row) / 3), row === 14 ? fade(f, K.s - 4, K.i + 2, 5) : 0) + 0 * col;
  const lab = (p: [number, number, number], text: string, t0: number, dx = 0, dy = -70) => { const q = P(...p), o = fade(f, t0 - 3, K.h + 10, 7); return <div key={text}><Svg o={o}><line x1={q.x} y1={q.y} x2={q.x + dx} y2={q.y + dy + 22} stroke={C.ink} strokeWidth={2.5} /><circle cx={q.x} cy={q.y} r={6} fill={C.ink} /></Svg><T x={q.x + dx} y={q.y + dy} size={40} w={750} anchor="middle" o={o}>{text}</T></div>; };
  return <><Stage cam={cam} planes={[{ run: R, t: 0, gate: f < K.d ? 0.6 : 60, hall, wings: 1, people: f > K.d + 2, patch: (_, q) => ({ ...q, scale: hall }), seatGlow: glow }]} shadowR={26} />
    {lab([rowX(22), 0.8, SEAT_Z[5]], '30 rows', K.r, 60, -120)}{lab([rowX(14), 0.8, SEAT_Z[5]], '6 seats across', K.s, 0, -170)}{lab([rowX(7), 0.05, 0], '1 aisle', K.i, -50, 250)}{lab([-0.95, 0.05, 2.4], '1 door', K.d, 0, 120)}
    <T x={96} y={130} size={120} mono o={lin(f, K.h - 3, K.h + 6)}>180</T><T x={96} y={214} size={36} color={C.muted} o={lin(f, K.h - 3, K.h + 6)}>people in line</T></>;
}
const Rule = ({ n, text, sub, a, b }: { n: number; text: string; sub?: string; a: number; b: number }) => { const f = useCurrentFrame(), o = fade(f, a, b, 8), y = (1 - outE(f, a, a + 14)) * 18; return <div style={{ position: 'absolute', left: 96, top: 84 + y, opacity: o, fontFamily: SANS, color: C.ink, textShadow: '0 2px 16px rgba(10,13,18,.8)' }}><span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 40, color: C.muted, marginRight: 26 }}>Rule {n}</span><div style={{ fontWeight: 800, fontSize: 76, letterSpacing: -2, marginTop: 4 }}>{text}</div>{sub ? <div style={{ fontSize: 34, color: C.muted, fontWeight: 500, marginTop: 8 }}>{sub}</div> : null}</div>; };
// rule 1: the first person stops at row 9, the people behind are going further back
const N1 = runFew('n1', [{ row: 8, col: 1 }, { row: 20, col: 4 }, { row: 24, col: 0 }, { row: 17, col: 3 }, { row: 26, col: 5 }, { row: 22, col: 2 }, { row: 19, col: 4 }, { row: 25, col: 1 }], [9, 9, 9, 9, 9, 9, 9, 9]);
export function Rule1() {
  const f = useCurrentFrame(), a = at('P10'), b = next('P10'), s = at('P10', 'stops'); const t = N1.arrive[0] + (f - s) / 30 * 1.35;
  const cam = cams(f, [[a, { x: 5.2, y: 0.7, z: 0, yaw: -32, pitch: 24, dist: 12 }], [b, { x: 5.9, y: 0.7, z: 0, yaw: -24, pitch: 27, dist: 11.5 }]]);
  return <><Stage cam={cam} planes={[{ run: N1, t, dt: 0.045, gate: 3 }]} shadowR={9} /><Rule n={1} text="Nobody passes" a={a + 3} b={b} /></>;
}
// rule 2: two people; the one a row ahead is lifting, the one right behind has to wait
const N2 = runFew('n2', [{ row: 8, col: 4 }, { row: 7, col: 1 }, { row: 15, col: 4 }, { row: 18, col: 1 }, { row: 13, col: 5 }], [7.2, 6, 9, 9, 9]);
export function Rule2() {
  const f = useCurrentFrame(), a = at('P11'), b = next('P11'), lift = at('P11', 'lift', 1), el = at('P11', 'elbows');
  const S0 = N2.stowAt[0]; const { t, dt } = simT(f, [[a - 20, S0 - 3.5], [lift, S0 + 0.5], [at('P11', 'average'), S0 + 2.6], [at('P11', 'thirty', 1, 'end'), S0 + 4.2], [el + 10, S0 + 7.1], [b, S0 + 7.2 + (b - el - 10) / 30 * 1.4]]);
  const cam = cams(f, [[a, { x: 6.8, y: 0.85, z: 0, yaw: -20, pitch: 18, dist: 9 }], [at('P11', 'thirty'), { x: 6.8, y: 0.9, z: 0, yaw: -8, pitch: 20, dist: 8 }], [b, { x: 6.5, y: 0.9, z: 0, yaw: 6, pitch: 24, dist: 8.2 }]]);
  // time spread bar: 5-12-30 seconds
  const x0 = 1180, w = 22, X = (s: number) => x0 + s * w, o = fade(f, at('P11', 'twelve') - 6, at('P11', 'also'), 8), O = [[5, 'five'], [12, 'twelve'], [29, 'thirty']] as const;
  return <><Stage cam={cam} planes={[{ run: N2, t, dt, gate: 3 }]} shadowR={8} /><Rule n={2} text="Bags take time" a={a + 3} b={b} />
    <Svg o={o}><line x1={X(0)} x2={X(30)} y1={190} y2={190} stroke={C.dim} strokeWidth={4} />{O.map(([s, wd]) => { const u = outE(f, at('P11', wd) - 4, at('P11', wd) + 8); return <g key={s} opacity={u}><rect x={X(s) - 17} y={190 - 46 * u - (s === 12 ? 10 : 0)} width={34} height={46 + (s === 12 ? 10 : 0)} rx={7} fill={C.amber} /></g>; })}</Svg>
    {O.map(([s, wd]) => <T key={s} x={X(s)} y={226} size={34} mono anchor="middle" o={o * lin(f, at('P11', wd) - 4, at('P11', wd) + 4)}>{s === 29 ? '~30 s' : `${s} s`}</T>)}<T x={X(12)} y={268} size={28} anchor="middle" color={C.muted} o={o * lin(f, at('P11', 'average') - 4, at('P11', 'average') + 4)}>average</T></>;
}
const N3 = runFew('n3', [{ row: 7, col: 2 }, { row: 7, col: 0 }, { row: 16, col: 4 }, { row: 20, col: 1 }], [5, 5, 8, 8]);
export function Rule3() {
  const f = useCurrentFrame(), a = at('P12'), b = next('P12'), up = at('P12', 'get', 1), S1 = N3.stowAt[1] + N3.stow[1];
  const { t, dt } = simT(f, [[a, N3.stowAt[1] - 1.2], [up - 4, S1], [up + 116, S1 + 4], [b, S1 + 4 + (b - up - 116) / 30]]);
  const cam = cams(f, [[a, { x: 6.2, y: 0.75, z: 0.5, yaw: 14, pitch: 34, dist: 8 }], [b, { x: 6.2, y: 0.7, z: 0.6, yaw: -4, pitch: 38, dist: 7 }]]);
  return <><Stage cam={cam} planes={[{ run: N3, t, dt, gate: 3 }]} shadowR={7} /><Rule n={3} text="People are in the way" a={a + 3} b={b} /><T x={1824} y={150} size={92} mono anchor="end" o={lin(f, at('P12', 'four') - 4, at('P12', 'four') + 5)}>+4 s</T></>;
}
export function ModelSum() { // P13
  const f = useCurrentFrame(), a = at('P13'), b = next('P13'), { t, dt } = simT(f, [[a, 18], [b, 78]]);
  const cam = cams(f, [[a, { x: 8, y: 0.6, z: 0, yaw: -22, pitch: 26, dist: 19 }], [b, { x: 12, y: 0.6, z: 0, yaw: -8, pitch: 28, dist: 21 }]]);
  return <><Stage cam={cam} planes={[{ run: R, t, dt }]} shadowR={13} />{([['Walk', 'walk', 96], ['Lift', 'lift', 396], ['Squeeze past', 'squeeze', 636]] as const).map(([w, k, x]) => <T key={w} x={x} y={130} size={84} w={800} o={lin(f, at('P13', k) - 3, at('P13', k) + 4)}>{w}</T>)}<Badge kind="model" o={lin(f, at('P13', 'model'), at('P13', 'model') + 8)} /></>;
}
// P14: every bag becomes a brick, stacked into one column
const orderPile = Array.from({ length: 180 }, (_, n) => n), baseY: number[] = []; { let y = 0; for (const n of orderPile) { baseY[n] = y; y += R.stow[n] * TS; } }
// the same bricks stacked two other ways: bricks move inside the tower, the height does not change
const restack = (k: number) => { const o = [...orderPile].sort((p, q) => ((p * k + 41) % 181) - ((q * k + 41) % 181)), r: number[] = []; let y = 0; for (const n of o) { r[n] = y; y += R.stow[n] * TS; } return r; };
const baseY2 = restack(67), baseY3 = restack(112);
export function Pile() {
  const f = useCurrentFrame(), a = at('P14'), b = next('P14'), s0 = at('P14', 'brick', 1) - 4, s1 = at('P14', 'carrying');
  const cam = cams(f, [[a, { x: 8, y: 1, z: 0, yaw: -16, pitch: 22, dist: 14 }], [s0 + 20, { x: 10, y: 1.6, z: 0, yaw: -12, pitch: 20, dist: 22 }], [s1 + 10, { x: 14.5, y: 8, z: 0, yaw: -10, pitch: 7, dist: 63 }], [b, { x: 16.5, y: 8.4, z: 0, yaw: -2, pitch: 6, dist: 55 }]]);
  const go = (n: number) => { const st = s0 + (n / 179) * (s1 - s0 - 34); return lin(f, st, st + 34); };
  const m1 = at('P14', 'never') - 4, m2 = at('P14', 'choose') - 4, side = (n: number) => (n % 2 ? 1 : -1) * (2.9 + (n % 5) * 0.75);
  const tw = (n: number, t0: number) => { const q = ((n * 53) % 180) / 180, st = t0 + q * 26; return ease(lin(f, st, st + 30)); };
  const brickAt = (n: number): Brick | null => { const u = go(n); if (u <= 0) return null; if (f >= m1) { const a1 = tw(n, m1), a2 = tw(n, m2); return { x: 30.2 + side(n) * Math.sin(Math.PI * (f >= m2 ? a2 : a1)), y: mix(mix(baseY[n], baseY2[n], a1), baseY3[n], a2), z: 0, w: 2.6, h: R.stow[n] * TS, d: 2.6, ry: 0 }; } const e = ease(u), q = pose(R, n, 1e6); return { x: mix(q.bx, 30.2, e), y: mix(1.35, baseY[n], e) + Math.sin(Math.PI * e) * 2.2, z: mix(q.bz, 0, e), w: mix(0.3, 2.6, e), h: mix(0.3, R.stow[n] * TS, e), d: mix(0.3, 2.6, e), ry: (1 - e) * n }; };
  return <><Stage cam={cam} planes={[{ run: R, t: 1e6, bricks: true, brickAt, hideBag: (n) => (go(n) > 0 ? 1 : 0) }]} shadowR={26} sub={3} />
    <Ruler cam={cam} x={32.2} max={35 * 60} side={1} step={5} o={lin(f, s1 - 10, s1 + 8)} />
    <T x={96} y={130} size={112} mono o={lin(f, at('P14', 'thirty') - 4, at('P14', 'thirty') + 5)}>35 min</T><T x={96} y={212} size={36} color={C.muted} o={lin(f, at('P14', 'thirty') - 4, at('P14', 'thirty') + 5)}>of lifting, in every order</T></>;
}
void SEED; void towerChain; void PITCH;
