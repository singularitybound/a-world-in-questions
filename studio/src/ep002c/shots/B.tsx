/** Chapters 4-7: back to front, no order, sorting harder, breaking the chain */
import { useCurrentFrame } from 'remotion';
import { Stage } from '../Stage.tsx';
import { board, defaultBoarding, type BoardingRun } from '../../../../engine/models/boarding.ts';
import { run, runFew, runNoBags, runScrambled, clock, STOW } from '../sim.ts';
import { at, end, next } from '../timeline.ts';
import { PITCH, TS, pose, planeY, projector, rowX, SEAT_Z, type Cam, type PlaneView } from '../world.ts';
import { Ask, Badge, Bar, C, Clock, Coral, MID, Ruler, Svg, T, Tag, cams, clamp, ease, fade, io, lin, mix, outE, simT, towerChain } from '../kit.tsx';
import D from '../data.json' with { type: 'json' };
const Z = run('zones'), R = run('random'), WI = run('wilma'), ST = run('steffen');
export const spd = (dt: number) => Math.abs(dt * 30);

export function Zones() { // P15
  const f = useCurrentFrame(), a = at('P15'), b = next('P15'), c = [at('P15', 'last'), at('P15', 'ahead'), at('P15', 'all'), at('P15', 'up'), at('P15', 'front', 2)];
  const cam = cams(f, [[a, { x: MID - 0.6, y: 0, z: 0, yaw: 0, pitch: 62, dist: 43 }], [b, { x: MID - 0.6, y: 0, z: 0, yaw: -8, pitch: 48, dist: 41 }]]), P = projector(cam);
  const glow = (row: number) => { const g = 4 - Math.floor(row / 6), u = io(f, c[g] - 5, c[g] + 7), now = c.filter((x) => f >= x).length - 1; return u * mix(0.42, 0.95, g === now ? 1 - lin(f, c[g] + 20, c[g] + 50) * 0.5 : 0); };
  return <><Stage cam={cam} planes={[{ run: Z, t: 0, gate: 3.2, seatGlow: glow, near: 0.1 }]} />
    {c.map((x, g) => { const q = P(rowX((4 - g) * 6 + 2.5), 1.4, -2.4); return <T key={g} x={q.x} y={q.y - 52} size={60} mono anchor="middle" o={io(f, x - 5, x + 7)}>{g + 1}</T>; })}
    <T x={96} y={104} size={56} w={800} o={lin(f, a + 4, a + 14)}>A&ensp;Back to front, five groups</T></>;
}
const towerCam = (y: number, o: Partial<Cam> = {}): Cam => ({ x: MID, y, z: 0, yaw: -6, pitch: 8, dist: 47, ...o });
export function ZonesRun() { // P16–P18
  const f = useCurrentFrame(), a = at('P16'); return <RunTower r={Z} name="Back to front" keys={[[a, 20], [at('P16', 'row') + 6, 74], [at('P17', 'meanwhile'), 930], [end('P17') + 6, 1120], [at('P18') + 4, Z.total]]} f={f} a={a} b={next('P18')} tag="5E" tagFrom={at('P18', 'five', 2)} look={[at('P17', 'meanwhile') + 10, end('P17')]} />;
}
function RunTower({ r, name, keys, f, a, b, tag, tagFrom, look, letter }: { r: BoardingRun; name: string; keys: [number, number][]; f: number; a: number; b: number; tag?: string; tagFrom?: number; look?: [number, number]; letter?: string }) {
  const { t, dt } = simT(f, keys), y = t * TS, H = r.total * TS, FD = Math.max(44, (1.5 * (H + 2.3)) / 0.425), fin = keys[keys.length - 1][0], s0 = a, mid = a + (fin - a) * 0.3;
  let cam = cams(f, [[s0, { x: MID + 2, y: 0.2, z: 0, yaw: -24, pitch: 25, dist: 31 }], [mid, towerCam(0, { x: MID, yaw: -14, pitch: 14, dist: 40 })], [fin, towerCam(0, { x: MID + 1.7, dist: FD })], [b, towerCam(0, { x: MID + 1.7, yaw: 2, dist: FD * 0.985 })]]);
  cam = { ...cam, y: mix(y * 0.9 + 0.35, y + 2.3 - 0.278 * 0.425 * cam.dist, io(f, mid, mid + (fin - mid) * 0.6)) };
  if (look) { const u = io(f, look[0], look[0] + 26) * (1 - io(f, look[1] - 8, look[1] + 30)); cam = { ...cam, y: mix(cam.y, y + 0.2, u), dist: mix(cam.dist, 27, u), pitch: mix(cam.pitch, 27, u), x: mix(cam.x, 9.5, u) }; }
  const L = r.last, me = pose(r, L, t, f / 30), base = planeY({ run: r, t, rise: 1 } as PlaneView);
  return <><Stage cam={cam} planes={[{ run: r, t, dt, rise: 1, bricks: true, gate: 3 }]} shadowR={20} />
    <Ruler cam={cam} x={27.6} max={Math.max(60, t)} side={1} o={io(f, mid - 30, mid)} />
    <Clock t={t} name={letter ? `${letter}  ${name}` : name} speed={spd(dt)} />
    {tag ? <Tag cam={cam} p={[me.x, base + me.y + 1.15, me.z]} text={tag} o={lin(f, tagFrom!, tagFrom! + 6)} up={90} /> : null}<Badge kind="model" /></>;
}
export function AirTime() { // P19
  const f = useCurrentFrame(), a = at('P19'), b = next('P19'); const cam = cams(f, [[a - 10, towerCam(Z.total * TS + 2.3 - 0.278 * 0.425 * 55.2, { x: MID + 1.7, yaw: 2, dist: 55.2 })], [a + 34, towerCam(8.1, { x: MID + 3.6, yaw: 0, pitch: 5, dist: 57 })], [b, towerCam(8.1, { x: MID + 3.6, yaw: 0, pitch: 5, dist: 57 })]]);
  const P = projector(cam), v = D.air.zones, u = io(f, a + 24, at('P19', 'none')), X0 = P(30, 0, 0).x, step = 6, rects = [], nU = Math.floor((u * v.length) / step);
  for (let i = 0; i < nU; i++) { const m = v.slice(i * step, i * step + step).reduce((x, y) => x + y, 0) / step, y1 = P(30, i * step * TS, 0).y, y2 = P(30, (i + 1) * step * TS, 0).y, lo = m <= 1.01; rects.push(<rect key={i} x={X0} y={y2} width={3 + m * 40} height={y1 - y2 + 0.6} fill={lo ? '#8B7442' : C.amber} />); }
  const o = io(f, a + 14, a + 34), k = P(30, 0, 0), pc = lin(f, at('P19', 'none') - 20, at('P19', 'none') + 6);
  return <><Stage cam={cam} planes={[{ run: Z, t: Z.total, rise: 1, bricks: true }]} shadowR={22} /><Svg o={o}><line x1={X0 - 3} x2={X0 - 3} y1={P(30, 0, 0).y} y2={P(30, Z.total * TS, 0).y} stroke={C.dim} strokeWidth={3} />{rects}</Svg>
    <T x={X0} y={k.y + 36} size={30} color={C.muted} o={o}>bags in the air</T><T x={150} y={650} size={150} mono o={pc}>59%</T><T x={156} y={766} size={38} color={C.muted} o={pc}>of the time:<br />one bag up, or none</T><Clock t={Z.total} name="Back to front" o={1 - lin(f, a, a + 16)} /></>;
}
export function Corner() { // P20
  const f = useCurrentFrame(), a = at('P20'), b = next('P20'), go = at('P20', 'lifting') - 30, { t, dt } = simT(f, [[a, 26.2], [go, 27.6], [b, 72]]);
  const cam = cams(f, [[a, { x: MID - 0.6, y: 0, z: 0.4, yaw: 0, pitch: 50, dist: 42 }], [at('P20', 'seats'), { x: MID - 0.6, y: 0, z: 0.4, yaw: 0, pitch: 46, dist: 41 }], [b, { x: MID + 3, y: 0, z: 0.2, yaw: -10, pitch: 40, dist: 33 }]]), P = projector(cam);
  const g = io(f, at('P20', 'seats') - 4, at('P20', 'seats') + 10);
  const br = (x0: number, x1: number, z: number, y: number, dy: number, text: string, t0: number, t1: number) => { const A = P(x0, y, z), B = P(x1, y, z), u = io(f, t0, t0 + 18), o = fade(f, t0, t1, 8), Y = A.y + dy, xb = mix(A.x, B.x, u); return <><Svg o={o}><path d={`M${A.x},${Y - Math.sign(dy) * 14}V${Y}H${xb}V${Y - Math.sign(dy) * 14}`} fill="none" stroke={C.ink} strokeWidth={4} /></Svg><T x={(A.x + B.x) / 2} y={Y + Math.sign(dy) * 40} size={46} w={750} anchor="middle" o={o * lin(f, t0 + 6, t0 + 14)}>{text}</T></>; };
  return <><Stage cam={cam} planes={[{ run: Z, t, dt, seatGlow: (row) => (row >= 24 ? 0.55 * g : 0), near: 0.06, hidePerson: (n) => n >= 36 && f < go }]} />
    {br(rowX(2.6), rowX(29.4), 2.3, 0, 46, '27 rows of people', at('P20', 'fill'), b - 60)}{br(rowX(23.6), rowX(29.4), -2.2, 1.3, -44, '6 rows of seats', at('P20', 'seats'), b - 60)}
    <T x={96} y={110} size={56} w={800} o={lin(f, at('P20', 'first'), at('P20', 'first') + 8)}>The first group: 36 people</T></>;
}
// ------------------------------------------------ chapter 5
export function RandomRun() { const f = useCurrentFrame(), a = at('P21'); return <RunTower r={R} letter="B" name="No order" keys={[[a, 0], [a + 50, 40], [at('P23') + 2, R.total]]} f={f} a={a} b={at('P23') + 40} />; }
const SX = 0.62, pairCam: Cam = { x: 18.4, y: 6.3, z: 0, yaw: 0, pitch: 7, dist: 59 };
function Pair({ f, l, r, tl, tr, dt = 0, cam, cl = 0, cr = 0, nl, nr, ol = 1, or = 1, oc = 1, subl, subr }: { f: number; l: BoardingRun; r: BoardingRun; tl: number; tr: number; dt?: number; cam: Cam; cl?: number; cr?: number; nl: string; nr: string; ol?: number; or?: number; oc?: number; subl?: string; subr?: string }) {
  const P = projector(cam), hot = (q: BoardingRun, u: number) => { const s = new Map(q.chain.map((c) => [c.n, c.from])); return (n: number) => (s.has(n) && u * q.total >= s.get(n)! ? 1 : 0); };
  const mk = (q: BoardingRun, t: number, x: number, u: number): PlaneView => ({ run: q, t: Math.min(t, q.total), dt: t < q.total ? dt : 0, x, sx: SX, rise: 1, bricks: true, gate: 2.6, hotBrick: hot(q, u), dimBrick: (n) => (u > 0 && !hot(q, 1)(n) ? 0.45 * Math.min(1, u * 4) : 0) });
  const lab = (q: BoardingRun, t: number, x: number, name: string, o: number, u: number, sub?: string) => { const c = P(x + 15 * PITCH * SX, 0, 0.8); return <><T x={c.x} y={c.y + 44} size={36} w={700} anchor="middle" o={o}>{name}</T>{sub ? <T x={c.x} y={c.y + 88} size={28} w={500} color={C.muted} anchor="middle" o={o}>{sub}</T> : null}<T x={c.x} y={P(x + 15 * PITCH * SX, planeY({ run: q, t: Math.min(t, q.total), rise: 1 } as PlaneView) + 2.35, -1.5).y - 44} size={72} mono anchor="middle" o={o * oc}>{clock(Math.min(t, q.total))}</T>{u > 0 ? <><Svg><Coral d={towerChain(q, cam, { x, sx: SX, t1: u * q.total })} w={4} /></Svg></> : null}</>; };
  return <><Stage cam={cam} planes={[mk(l, tl, 0, cl), mk(r, tr, 21.5, cr)]} shadowR={26} />{lab(l, tl, 0, nl, ol, cl, subl)}{lab(r, tr, 21.5, nr, or, cr, subr)}<Badge kind="model" /></>;
}
export function TwoTowers() { // P23
  const f = useCurrentFrame(), a = at('P23'), cam = cams(f, [[a, { ...pairCam, x: 21, dist: 55 }], [a + 60, pairCam], [next('P23'), pairCam]]);
  return <Pair f={f} cam={cam} l={Z} r={R} tl={Z.total} tr={R.total} nl="A  Back to front" nr="B  No order" />;
}
export function Dots() { // P24
  const f = useCurrentFrame(), a = at('P24'), X = (s: number) => 250 + ((s / 60 - 12) / 18) * 1420, s0 = at('P24', 'ran'), s1 = at('P24', 'people', 1, 'end');
  const col = (v: number[], y0: number, c: string) => { const bins = new Map<number, number>(); return v.map((s, i) => { const b = Math.round(s / 12), k = bins.get(b) ?? 0; bins.set(b, k + 1); const t0 = s0 + (i / 200) * (s1 - s0 - 14), u = lin(f, t0, t0 + 14); return u <= 0 ? null : <circle key={i} cx={X(b * 12)} cy={mix(y0 - 340, y0 - 9 - k * 12.4, u * u)} r={6} fill={c} opacity={Math.min(1, u * 3)} />; }); };
  const y = 640, o = lin(f, a, a + 12), w = outE(f, at('P24', 'won') - 3, at('P24', 'won') + 10);
  return <div style={{ position: 'absolute', inset: 0, background: C.bg }}><Svg o={o}><line x1={X(12 * 60)} x2={X(30 * 60)} y1={y} y2={y} stroke={C.dim} strokeWidth={3} />{[12, 15, 18, 21, 24, 27, 30].map((m) => <line key={m} x1={X(m * 60)} x2={X(m * 60)} y1={y} y2={y + 12} stroke={C.dim} strokeWidth={3} />)}{col(D.dots.random, y, C.ink)}{col(D.dots.zones, y, '#8D98AA')}</Svg>
    {[12, 15, 18, 21, 24, 27, 30].map((m) => <T key={m} x={X(m * 60)} y={y + 40} size={30} mono w={500} color={C.muted} anchor="middle" o={o}>{m}</T>)}<T x={X(30 * 60)} y={y + 92} size={30} color={C.muted} anchor="end" o={o}>minutes to board · one dot = one boarding</T>
    <T x={X(15.6 * 60)} y={236} size={44} w={750} anchor="middle" o={lin(f, s0, s0 + 10)}>No order</T><T x={X(25.6 * 60)} y={236} size={44} w={750} color="#A9B3C3" anchor="middle" o={lin(f, s0, s0 + 10)}>Back to front</T>
    <T x={960} y={120} size={84} mono anchor="middle" o={w}>200 / 200</T><Badge kind="model" /></div>;
}
export function ChainsAB() { // P25
  const f = useCurrentFrame(), a = at('P25'), c0 = at('P25', 'chain') - 60, u = io(f, c0, at('P25', 'forty')), v = io(f, at('P25', 'half') - 8, at('P25', 'before', 1, 'end'));
  const cam = cams(f, [[a, pairCam], [next('P25'), { ...pairCam, dist: 58 }]]), P = projector(cam), me = pose(R, R.last, R.total, f / 30), by = planeY({ run: R, t: R.total, rise: 1 } as PlaneView);
  return <><Pair f={f} cam={cam} l={Z} r={R} tl={Z.total} tr={R.total} cl={v} cr={u} nl="A  Back to front" nr="B  No order" oc={1 - lin(f, a + 10, a + 24)} />
    <Tag cam={cam} p={[21.5 + me.x * SX, by + me.y + 1.1, me.z]} text="30F" o={lin(f, at('P25', 'thirty'), at('P25', 'thirty') + 6)} up={80} />
    <T x={P(21.5 + 9, 0, 0).x - 130} y={P(0, 12.2, 0).y} size={130} mono color={C.coral} anchor="middle" o={lin(f, at('P25', 'forty') - 3, at('P25', 'forty') + 5)}>47</T>
    <T x={P(2.4, 0, 0).x} y={P(0, 5.0, 0).y} size={130} mono color={C.coral} anchor="middle" o={lin(f, at('P25', 'before') - 3, at('P25', 'before') + 5)}>96</T></>;
}
const GA = runFew('ga', [{ row: 10, col: 4 }, { row: 5, col: 1 }], [7, 7]), GB = runFew('gb', [{ row: 5, col: 1 }, { row: 10, col: 4 }], [7, 7]);
export function TwoPeople() { // P26
  const f = useCurrentFrame(), a = at('P26'), b = next('P26'), sw = at('P26', 'now'), K = 8;
  const ta = simT(f, [[a + 10, 3.4], [at('P26', 'rows'), 10.2], [at('P26', 'once') + 14, GA.total]]), tb = simT(f, [[sw + 8, 3.4], [at('P26', 'early'), 6.6], [at('P26', 'stand') + 20, 13.2], [b - 46, GB.total]]);
  const cam = cams(f, [[a, { x: 6.1, y: 0.7, z: 0, yaw: -14, pitch: 18, dist: 15 }], [sw - 14, { x: 6.1, y: 0.7, z: 0, yaw: -6, pitch: 15, dist: 16 }], [sw + 22, { x: 10.7, y: 0.7, z: 0, yaw: 0, pitch: 11, dist: 27 }], [b, { x: 10.7, y: 0.7, z: 0, yaw: 0, pitch: 10, dist: 26.5 }]]), P = projector(cam);
  const mk = (r: BoardingRun, t: number, dt: number, x: number): PlaneView => ({ run: r, t, dt, x, sy: K, rise: 1, bricks: true, rows: [3, 12], patch: (_, q) => ({ ...q, scale: clamp((q.x - 1.7) / 0.6) }) });
  const tags = (r: BoardingRun, t: number, x: number, o: number) => r.order.map((_, n) => { const q = pose(r, n, t, f / 30), y = planeY({ run: r, t, rise: 1, sy: K } as PlaneView); return <Tag key={n} cam={cam} p={[x + q.x, y + q.y + 1.15, q.z]} text={n ? '2nd' : '1st'} o={o * clamp((q.x - 2) / 0.5) * (t >= r.stowAt[n] ? 1 - lin(t, r.stowAt[n], r.stowAt[n] + 1) : 1)} up={56} size={30} />; });
  const lab = (x: number, text: string, o: number) => { const q = P(x + 6.2, 0, 0.8); return <T x={q.x} y={q.y + 60} size={40} w={750} anchor="middle" o={o}>{text}</T>; };
  return <><Stage cam={cam} planes={[mk(GA, ta.t, ta.dt, 0), ...(f > sw - 16 ? [{ ...mk(GB, tb.t, tb.dt, 9.8) }] : [])]} shadowR={14} />{tags(GA, ta.t, 0, 1)}{f > sw - 4 ? tags(GB, tb.t, 9.8, 1) : null}
    {lab(0, 'First one sits farther back', lin(f, at('P26', 'farther') - 4, at('P26', 'farther') + 6))}{lab(9.8, 'First one stops early', lin(f, at('P26', 'early') - 10, at('P26', 'early')))}</>;
}
export function Lines() { // P27
  const f = useCurrentFrame(), a = at('P27'), N = 20; const pick = (r: BoardingRun, want: number, lo: number, hi: number) => { for (let s = lo; s < hi; s++) { let k = 0; for (let i = s + 1; i < s + N; i++) if (r.order[i - 1].row >= r.order[i].row + 2) k++; if (k === want) return s; } return lo; };
  const A = [R, pick(R, 9, 20, 150)] as const, B = [Z, pick(Z, 6, 36, 52)] as const, x0 = 1690, dx = 74;
  const row = ([r, s]: readonly [BoardingRun, number], y: number, t0: number, t1: number) => <>{Array.from({ length: N }, (_, i) => { const p = r.order[s + i], x = x0 - i * dx, u = outE(f, t0 + i * 1.3, t0 + i * 1.3 + 10), good = i > 0 && r.order[s + i - 1].row >= p.row + 2, g = io(f, t1 + i * 1.6, t1 + i * 1.6 + 9); return <g key={i} opacity={u}>{good ? <path d={`M${x + dx},${y - 34}Q${x + dx / 2},${y - 34 - 44 * g} ${x},${y - 34}`} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round" opacity={g} /> : null}<circle cx={x} cy={y} r={30} fill="#E9E0D0" /><text x={x} y={y + 10} textAnchor="middle" fontFamily='"IBM Plex Mono"' fontWeight={600} fontSize={28} fill="#1A1F28">{p.row + 1}</text></g>; })}</>;
  const o2 = lin(f, at('P27', 'inside'), at('P27', 'inside') + 10);
  return <div style={{ position: 'absolute', inset: 0, background: C.bg }}><Svg>{row(A, 330, a, at('P27', 'good') - 8)}{f > at('P27', 'inside') - 2 ? row(B, 660, at('P27', 'inside'), at('P27', 'drops') - 34) : null}</Svg>
    <T x={230} y={196} size={44} w={750} o={lin(f, a, a + 10)}>No order</T><T x={230} y={526} size={44} w={750} o={o2}>Back to front, one group</T>
    <T x={1724} y={196} size={88} mono anchor="end" o={lin(f, at('P27', 'half') - 4, at('P27', 'half') + 5)}>45%</T><T x={1724} y={526} size={88} mono anchor="end" o={lin(f, at('P27', 'third') - 4, at('P27', 'third') + 5)}>30%</T>
    <T x={230} y={800} size={32} color={C.muted} o={lin(f, at('P27', 'good') - 8, at('P27', 'good'))}>Number = row. <span style={{ color: C.amber }}>Arc</span> = these two can lift at the same time.</T><T x={1724} y={426} size={28} color={C.muted} anchor="end" o={lin(f, a + 10, a + 20)}>front of the line →</T></div>;
}
// ------------------------------------------------ chapter 6
export function TenGroups() { // P28
  const f = useCurrentFrame(), a = at('P28'), b = next('P28'), s = at('P28', 'ten') - 4, u = io(f, s, s + 16), cam = cams(f, [[a, { x: MID - 0.6, y: 0, z: 0.8, yaw: 0, pitch: 60, dist: 42 }], [b, { x: MID - 0.6, y: 0, z: 0.8, yaw: 0, pitch: 60, dist: 40.5 }]]), P = projector(cam);
  const glow = (row: number) => mix(Math.floor(row / 6) % 2 === 0 ? 0.75 : 0.14, Math.floor(row / 3) % 2 === 0 ? 0.75 : 0.14, u);
  return <><Stage cam={cam} planes={[{ run: Z, t: 0, seatGlow: glow, gate: 3, near: 0.08 }]} />{[[5, 1 - u], [10, u]].map(([g, o]) => Array.from({ length: g }, (_, i) => { const q = P(rowX((g - 1 - i + 0.5) * (30 / g) - 0.5), 1.4, -2.4); return <T key={`${g}-${i}`} x={q.x} y={q.y - 44} size={g === 5 ? 56 : 46} mono anchor="middle" o={o}>{i + 1}</T>; }))}
    <Ask text="Ten groups: faster, or slower?" q0={at('P28', 'faster') - 6} a={end('P28')} b={b - 8} /></>;
}
const FRONT = run('rowfront'), GR: [BoardingRun, string, string][] = [[R, 'none', ''], [run('zones', 2), '2', ''], [run('zones', 3), '3', ''], [Z, '5', ''], [run('zones', 10), '10', ''], [run('zones', 30), '30', ''], [FRONT, 'front first', '']];
export function Groups() { // P29
  const f = useCurrentFrame(), a = at('P29'), b = next('P29'), W1 = at('P29', 'slower'), W2 = at('P29', 'thirty', 2) - 6, W3 = at('P29', 'worst') - 10, t0 = [a - 6, a - 3, a, a + 3, W1 + 4, W2, W3], dur = [16, 16, 16, 16, 44, 80, 40];
  const cam = cams(f, [[a, { x: 18, y: 8, z: 0, yaw: -8, pitch: 7, dist: 62 }], [W2, { x: 22, y: 10, z: 0, yaw: -4, pitch: 6, dist: 70 }], [W2 + 70, { x: 26.5, y: 11.4, z: 0, yaw: 0, pitch: 5, dist: 86 }], [b, { x: 26.5, y: 11.4, z: 0, yaw: 3, pitch: 5, dist: 85 }]]), P = projector(cam), sx = 0.235, gap = 7.9;
  return <><Stage cam={cam} planes={GR.map(([r], i) => ({ run: r, t: Math.max(0, r.total * io(f, t0[i], t0[i] + dur[i])), x: i * gap + (i === 6 ? 1.2 : 0), sx, bricks: true, cabin: false, people: false }))} shadowR={32} />
    {GR.map(([r, n], i) => { const u = io(f, t0[i], t0[i] + dur[i]), x = i * gap + 15 * PITCH * sx + (i === 6 ? 1.2 : 0), q = P(x, 0, 0.8), y = P(x, r.total * u * TS, 0).y; return <div key={n}><T x={q.x} y={q.y + 40} size={i === 6 ? 30 : 38} w={700} anchor="middle" o={lin(f, t0[i], t0[i] + 8)}>{n}</T><T x={q.x} y={y - 34} size={42} mono anchor="middle" o={lin(f, t0[i], t0[i] + 8)}>{clock(r.total * u)}</T></div>; })}
    <T x={96} y={104} size={50} w={800}>How many groups, back to front?</T><Badge kind="model" left /></>;
}
const ZS = runScrambled('zones', 0.3);
export function Breakers() { // P30
  const f = useCurrentFrame(), a = at('P30'), fin = at('P30', 'faster', 1, 'end'), { t, dt } = simT(f, [[a + 26, 0], [fin, Z.total]]), cam = cams(f, [[a, { ...pairCam, y: 1.4, pitch: 14, dist: 57 }], [fin, pairCam], [next('P30'), { ...pairCam, dist: 58 }]]);
  return <Pair f={f} cam={cam} l={Z} r={ZS} tl={t} tr={t} dt={dt} nl="Everyone obeys" nr="3 in 10 ignore the call" />;
}
const NZ = runNoBags('zones'), NR = runNoBags('random');
export function NoBags() { // P31
  const f = useCurrentFrame(), a = at('P31'), off = at('P31', 'away') - 6, go = at('P31', 'luggage', 1, 'end') - 20, fin = at('P31', 'six', 1) + 6;
  const cam = cams(f, [[a, { x: MID, y: 0.6, z: 0, yaw: -18, pitch: 26, dist: 34 }], [go - 4, { x: MID, y: 0.6, z: 0, yaw: -8, pitch: 30, dist: 38 }]]), cam2: Cam = { x: MID - 0.6, y: 0, z: 0, yaw: 0, pitch: 57, dist: 46 }, P = projector(cam2), l1 = P(0, 1.6, -7.4).y - 34, l2 = P(0, 1.6, 2.6).y - 30;
  const first = <Stage cam={cam} planes={[{ run: R, t: 1e5, hideBag: (n) => io(f, off + R.order[n].row * 0.9, off + R.order[n].row * 0.9 + 14) }]} />;
  if (f < go) return first;
  const { t, dt } = simT(f, [[go, 0], [fin, 366]]), o = lin(f, go, go + 10), s = lin(f, at('P31', 'gap') - 4, at('P31', 'gap') + 6), w = io(f, at('P31', 'shrank'), at('P31', 'shrank') + 30), ms = (id: string, k: number) => lin(f, at('P31', id, k) - 4, at('P31', id, k) + 5);
  return <>{f < go + 10 ? first : null}<div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: o }} /><Stage cam={cam2} planes={[{ run: NZ, t, dt, z: -4.6 }, { run: NR, t, dt, z: 5.2 }]} opacity={o * (1 - 0.82 * s)} />
    <T x={150} y={l1} size={38} w={700} o={o * (1 - s)}>Back to front, no bags</T><T x={150} y={l2} size={38} w={700} o={o * (1 - s)}>No order, no bags</T>
    <T x={1780} y={l1} size={72} mono anchor="end" o={ms('six', 1) * (1 - s)}>6:10</T><T x={1780} y={l2} size={72} mono anchor="end" o={ms('five', 1) * (1 - s)}>5:49</T><T x={1780} y={940} size={28} color={C.muted} anchor="end" o={ms('six', 1)}>averages of 200 boardings</T>
    <T x={360} y={330} size={40} w={700} o={s}>Gap with bags</T><Bar x={360} y={400} w={1200} h={52} color={C.amber} o={s} /><T x={360} y={560} size={40} w={700} o={s}>Gap without bags</T><Bar x={360} y={630} w={mix(1200, 1200 * 21 / 605, w)} h={52} color="#E9E0D0" o={s} /><T x={mix(1580, 430, w)} y={630} size={44} mono o={w}>~20 s</T><T x={1580} y={400} size={44} mono o={s}>~10 min</T></>;
}
// ------------------------------------------------ chapter 7
export function WilmaRun() { const f = useCurrentFrame(), a = at('P32'); return <RunTower r={WI} letter="C" name="Window seats first" keys={[[a, 0], [a + 24, 22], [at('P32', 'thirteen') + 2, WI.total]]} f={f} a={a} b={next('P32')} />; }
export function ChainsBC() { // P33
  const f = useCurrentFrame(), a = at('P33'), u = io(f, a + 6, at('P33', 'forty')), v = io(f, at('P33', 'fewer') - 14, at('P33', 'before', 1, 'end')), cam = cams(f, [[a, { ...pairCam, y: 4.3, dist: 58 }], [next('P33'), { ...pairCam, y: 4.1, dist: 57 }]]), P = projector(cam);
  const n = (x: number, k: number, o: number) => <T x={P(x, 0, 0).x} y={P(0, 12.2, 0).y} size={130} mono color={C.coral} anchor="middle" o={o}>{k}</T>;
  return <><Pair f={f} cam={cam} l={R} r={WI} tl={R.total} tr={WI.total} cl={v} cr={u} nl="B  No order" nr="C  Window seats first" subr={f > at('P33', 'saves') ? 'nobody has to get up' : undefined} oc={0} />{n(28.8, 46, lin(f, at('P33', 'forty') - 4, at('P33', 'forty') + 5))}{n(7.3, 47, lin(f, at('P33', 'fewer') - 4, at('P33', 'fewer') + 5))}</>;
}
export function Swaps() { // P34
  const f = useCurrentFrame(), b = next('P34'), N = 15, s1 = at('P34', 'swap', 1), bk = at('P34', 'back'), s2 = at('P34', 'keep') - 26, many = at('P34', 'thousands') - 18, a = at('P34'), come = at('P34', 'take') - a - 26;
  const W = D.swaps.worse[2], B = D.swaps.better[0], slot = Array.from({ length: 180 }, (_, n) => n), hop: Record<number, number> = {};
  const sw = (i: number, j: number, u: number) => { const p = slot.indexOf(i), q = slot.indexOf(j); if (u <= 0) return; const A = slot[p], Bq = slot[q]; if (u >= 1) { slot[p] = Bq; slot[q] = A; } else { hop[A] = mix(p, q, ease(u)) - p; hop[Bq] = mix(q, p, ease(u)) - q; } };
  const pos = (n: number) => slot.indexOf(n); let lift = 0;
  const step = (i: number, j: number, t0: number, d = 26) => { const u = lin(f, t0, t0 + d); if (u > 0 && u < 1) lift = Math.sin(Math.PI * u); sw(i, j, u); };
  step(W.i, W.j, s1); if (f >= bk) step(W.i, W.j, bk - 4, 22); if (f >= s2) step(B.i, B.j, s2); if (f >= many) for (let k = 0; k < 12; k++) step((k * 5 + 1) % N, (k * 7 + 3 + (k % 3)) % N === (k * 5 + 1) % N ? (k + 9) % N : (k * 7 + 3 + (k % 3)) % N, many + k * 8, 8);
  const cam = cams(f, [[a, { x: 0, y: 0.9, z: 0, yaw: -14, pitch: 15, dist: 22.5 }], [b, { x: 0, y: 0.9, z: 0, yaw: 8, pitch: 17, dist: 22 }]]), X = (n: number) => ((N - 1) / 2 - pos(n) - (hop[n] ?? 0)) * 1.02, P = projector(cam);
  const W0 = (n: number) => a + (pos(n) / N) * (come - 50) + 50, walk = (n: number) => { const u = lin(f, W0(n) - 62, W0(n)); return 1 - (1 - u) ** 1.5; };   // whoever arrives first stands at the front; they walk into the line one by one
  const patch: PlaneView['patch'] = (n, q) => { if (pos(n) >= N) return { ...q, scale: 0 }; const wk = walk(n), x = X(n) - (1 - wk) * 17, h = hop[n] !== undefined, z = h ? (n === W.i || n === B.i ? 1 : -1) * lift * 1.1 : 0, y = h ? lift * 0.55 : 0; const st = wk < 1 ? Math.abs(Math.sin(f / 3.4 + n)) * 0.06 : 0; return { ...q, x, z, y: y + st, yaw: wk < 1 ? 0 : 0.12 * Math.sin(f / 26 + n * 2.4) * lin(f, W0(n), W0(n) + 20), arm: 0, lean: 0, bx: x - 0.36, bz: z, by: y + 0.02, byaw: 0, scale: 1 }; };
  const base = D.swaps.base, v1 = f >= s1 + 26 && f < bk + 18, v2 = f >= s2 + 26, time = v1 ? base + W.d : v2 ? base + B.d : base;
  const msg = v1 ? ['Slower: put them back', fade(f, s1 + 26, bk + 18, 6)] as const : v2 ? ['Not slower: keep the swap', fade(f, s2 + 26, many + 4, 6)] as const : ['', 0] as const;
  return <><Stage cam={cam} planes={[{ run: R, t: 0, cabin: false, patch }]} shadowR={11} />{slot.slice(0, N).map((n) => { const x = X(n), q = P(x, 0, 0.62); return <T key={n} x={q.x} y={q.y + 22} size={32} mono color={C.muted} anchor="middle" o={lin(f, W0(n), W0(n) + 8)}>{R.order[n].row + 1}</T>; })}
    <T x={960} y={130} size={30} color={C.muted} anchor="middle" o={lin(f, at('P34', 'line'), at('P34', 'line') + 8)}>Boarding time of this line</T><T x={960} y={208} size={104} mono anchor="middle" o={lin(f, at('P34', 'line'), at('P34', 'line') + 8)}>{f >= many ? clock(mix(base, 900, lin(f, many, b))) : `${clock(time)}`}</T><T x={960} y={306} size={42} w={700} anchor="middle" o={msg[1]}>{msg[0]}</T>
    <T x={96} y={104} size={44} w={750} o={fade(f, at('P34', 'two'), at('P34', 'take'), 8)}>2008 · Jason Steffen</T><T x={1650} y={860} size={28} color={C.muted} o={lin(f, at('P34', 'line'), at('P34', 'line') + 8)} anchor="end">number = row</T></>;
}
const SN = D.climb.snaps.filter((s) => s.it <= 10000).map((s) => { const o = s.order.map((id) => ({ row: Math.floor(id / 6), col: id % 6 })), r = board(defaultBoarding, o, STOW), by = new Map(o.map((q, n) => [q.row * 6 + q.col, n])); return { it: s.it, r, by }; });
export function Climb() { // P35
  const f = useCurrentFrame(), a = at('P35'), b = next('P35'), k1 = at('P35', 'thousand', 1) , k2 = at('P35', 'thousand', 2);
  const LX = (it: number) => Math.log10(Math.max(1, it) / 10 + 1), it = f < k1 ? 1000 * lin(f, a + 10, k1) ** 2 : mix(1000, 10000, lin(f, k1 + 34, k2 + 6)), cv = D.climb.curve as [number, number][]; const val = (i: number) => { let v = cv[0][1]; for (const [k, t] of cv) if (k <= i) v = t; return v; };
  const X = (i: number) => 150 + (LX(i) / LX(10000)) * 800, Y = (s: number) => 760 - ((s / 60 - 6) / 11) * 520; let d = `M${X(0)},${Y(cv[0][1])}`; for (const [k, t] of cv) if (k <= it && k > 0) d += `H${X(k).toFixed(1)}V${Y(t).toFixed(1)}`; d += `H${X(it)}`;
  let i = 0; while (i < SN.length - 2 && SN[i + 1].it <= it) i++; const A = SN[i], B = SN[i + 1], u = clamp((LX(it) - LX(A.it)) / (LX(B.it) - LX(A.it))), cam = cams(f, [[a, { x: -5.2, y: 4.2, z: 0, yaw: -4, pitch: 7, dist: 47 }], [b, { x: -5.2, y: 4.2, z: 0, yaw: 4, pitch: 7, dist: 46 }]]);
  const T2 = mix(A.r.total, B.r.total, u), fake = { ...A.r, total: T2 } as BoardingRun;
  return <><Stage cam={cam} planes={[{ run: fake, t: 1e5, x: -2, sx: 0.5, rise: 1, people: false, bricks: true, brickAt: (n) => { const s = A.r.order[n], m = B.by.get(s.row * 6 + s.col)!; return { x: rowX(s.row), y: mix(A.r.stowAt[n], B.r.stowAt[m], ease(u)) * TS, z: 0, w: PITCH * 0.9, h: A.r.stow[n] * TS, d: 1.5 }; } }]} shadowR={14} />
    <Svg><line x1={150} x2={960} y1={Y(360)} y2={Y(360)} stroke={C.dim} strokeWidth={3} />{[8, 12, 16].map((m) => <line key={m} x1={150} x2={960} y1={Y(m * 60)} y2={Y(m * 60)} stroke={C.line} strokeWidth={2} />)}<path d={d} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" /><circle cx={X(it)} cy={Y(val(it))} r={11} fill={C.ink} /></Svg>
    {[8, 12, 16].map((m) => <T key={m} x={132} y={Y(m * 60)} size={30} mono w={500} color={C.muted} anchor="end">{m}</T>)}<T x={150} y={186} size={32} color={C.muted}>minutes to board</T>{[100, 1000, 10000].map((q) => <T key={q} x={X(q)} y={Y(360) + 34} size={28} mono w={500} color={C.muted} anchor="middle">{q.toLocaleString('en-US')}</T>)}<T x={560} y={Y(360) + 80} size={30} color={C.muted} anchor="middle">swaps tried</T>
    <T x={X(it) + 18} y={Y(val(it)) - (it > 4000 ? 96 : 58)} size={50} mono anchor={it > 4000 ? 'end' : 'start'}>{clock(val(it))}</T></>;
}
const GP = runFew('gp', [{ row: 7, col: 4 }, { row: 5, col: 1 }], [7, 7]);   // the second person sits two rows closer to the door
export function Gaps() { // P36
  const gA = at('P36', 'sits') - 10, gf = useCurrentFrame(), gt = simT(gf, [[gA, 3.2], [at('P36', 'door'), 8.6], [at('P36', 'elbows') + 6, GP.total]]);
  const f = useCurrentFrame(), a = at('P36'), ks = Array.from({ length: 25 }, (_, i) => i - 12), mx = 805, u = outE(f, a + 10, a + 50), h2 = io(f, at('P36', 'two', 1) - 5, at('P36', 'two', 1) + 8), X = (k: number) => 960 + k * 58, o = lin(f, a, a + 12), g2 = io(f, at('P36', 'good') - 6, at('P36', 'good') + 8);
  return <div style={{ position: 'absolute', inset: 0, background: C.bg }}><Stage cam={{ x: 7.6, y: -1.2, z: 0, yaw: -10, pitch: 13, dist: 20 }} planes={[{ run: GP, t: gt.t, dt: gt.dt, rows: [4, 9], patch: (_, q) => ({ ...q, scale: clamp((q.x - 2.4) / 0.6) }) }]} shadowR={12} opacity={lin(gf, gA - 8, gA + 6)} /><Svg o={o}>{ks.map((k) => { const v = D.gaps[k + 29] / mx; return <rect key={k} x={X(k) - 22} y={700 - 430 * v * u} width={44} height={430 * v * u} rx={5} fill={k === 2 ? C.ink : '#667287'} opacity={k === 2 ? 1 : mix(1, 0.55, h2)} />; })}<line x1={X(-12) - 40} x2={X(12) + 40} y1={702} y2={702} stroke={C.dim} strokeWidth={3} /></Svg>
    <T x={960} y={96} size={46} w={750} anchor="middle" o={o}>Where does the next person in line sit?</T><T x={X(0)} y={744} size={30} mono color={C.muted} anchor="middle" o={o}>same row</T><T x={X(-12) - 20} y={744} size={30} color={C.muted} o={o}>← farther back</T><T x={X(12) + 20} y={744} size={30} color={C.muted} anchor="end" o={o}>closer to the door →</T>
    <T x={X(2) + 44} y={262} size={54} w={800} o={h2}>2 rows closer to the door</T><T x={X(2) + 44} y={328} size={34} color={C.muted} o={g2}>both can lift, with room for elbows</T></div>;
}
export function AskOrder() { // P37
  const f = useCurrentFrame(), a = at('P37'), b = next('P37'), cam = cams(f, [[a, { x: 5.5, y: 0.2, z: 0, yaw: -18, pitch: 36, dist: 33 }], [b, { x: 6.5, y: 0.2, z: 0, yaw: -8, pitch: 44, dist: 36 }]]);
  return <><Stage cam={cam} planes={[{ run: R, t: 0, gate: 60, hall: 1 }]} shadowR={22} /><Ask text="How would you line them up?" q0={at('P37', 'how') - 4} a={end('P37')} b={b - 6} /></>;
}
export function SteffenSeats() { // P38
  const f = useCurrentFrame(), a = at('P38'), b = next('P38'), w0 = at('P38', 'window', 1), T0: number[] = new Array(180).fill(1e9);
  const wave = (k: number, s: number, e: number) => { for (let i = 0; i < 15; i++) T0[k * 15 + i] = s + (e - s) * (i / 14); };
  wave(0, w0, at('P38', 'front', 1, 'end')); T0[0] = w0; T0[1] = at('P38', 'two', 1); T0[2] = at('P38', 'two', 2); for (let i = 3; i < 15; i++) T0[i] = mix(at('P38', 'all', 1) - 4, at('P38', 'front', 1, 'end'), (i - 3) / 11);
  const s1 = at('P38', 'side', 1) - 8, s2 = at('P38', 'rows', 2) - 6, s3 = at('P38', 'middle') - 8, s4 = at('P38', 'aisles') - 8; wave(1, s1, s1 + 22); wave(2, s2, s2 + 14); wave(3, s2 + 14, s2 + 28); for (let k = 0; k < 4; k++) { wave(4 + k, s3 + k * 7, s3 + k * 7 + 8); wave(8 + k, s4 + k * 7, s4 + k * 7 + 8); }
  const ix = new Map(ST.order.map((q, n) => [q.row * 6 + q.col, n])), cam = cams(f, [[a, { x: MID + 5, y: 0, z: 0, yaw: -6, pitch: 46, dist: 27 }], [at('P38', 'fifteen'), { x: MID - 0.6, y: 0, z: 0, yaw: 0, pitch: 60, dist: 41 }], [b, { x: MID - 0.6, y: 0, z: 0, yaw: 0, pitch: 62, dist: 40 }]]), P = projector(cam);
  const cnt = T0.filter((x) => x <= f).length, wv = Math.max(0, Math.ceil(cnt / 15));
  const glow = (row: number, col: number) => { const n = ix.get(row * 6 + col)!, u = lin(f, T0[n], T0[n] + 5), cur = Math.floor(n / 15) === wv - 1; return u * (cur ? 1 : 0.3); };
  let d = ''; const k = Math.max(0, wv - 1); for (let i = 0; i < 15; i++) { const n = k * 15 + i; if (T0[n] > f) break; const s = ST.order[n], q = P(rowX(s.row) - 0.05, 0.75, SEAT_Z[s.col]); d += `${i ? 'L' : 'M'}${q.x},${q.y}`; }
  return <><Stage cam={cam} planes={[{ run: ST, t: 0, people: false, seatGlow: glow, near: 0.04, gate: 1 }]} /><Svg><path d={d} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" opacity={0.9} /></Svg>
    <T x={96} y={110} size={104} mono o={lin(f, w0, w0 + 6)}>{cnt}</T><T x={96} y={186} size={34} color={C.muted} o={lin(f, w0, w0 + 6)}>{wv <= 1 ? 'in line' : `in line · wave ${wv} of 12`}</T></>;
}
export function Climax() { // P39–P41
  const f = useCurrentFrame(), a = at('P39'), hold = end('P39'), n0 = at('P40', 'now'), fin = at('P41') + 2, b = next('P41'), W0 = [[a, 1], [at('P39', 'rows', 1, 'end'), 18.6], [hold, 20.4], [at('P40') - 4, 29.4], [at('P40', 'moment', 1, 'end'), 30.0], [n0 + 18, 36], [fin, ST.total]] as [number, number][];
  const { t, dt } = simT(f, W0), y = t * TS; let cam = cams(f, [[a, { x: 3, y: 0.7, z: 0, yaw: -50, pitch: 20, dist: 13 }], [hold, { x: 6.5, y: 1.7, z: 0, yaw: -60, pitch: 17, dist: 15 }], [at('P40') - 8, { x: 8.2, y: 2, z: 0, yaw: -54, pitch: 17, dist: 18 }], [at('P40', 'moment', 1, 'end') + 6, { x: MID - 1, y: 2, z: 0, yaw: -34, pitch: 18, dist: 29 }], [n0 + 40, { x: MID, y: 0, z: 0, yaw: -16, pitch: 10, dist: 38 }], [fin, { x: MID, y: 0.4, z: 0, yaw: -8, pitch: 9, dist: 40 }], [b, { x: MID, y: 0.4, z: 0, yaw: 4, pitch: 9, dist: 39 }]]);
  cam = { ...cam, y: cam.y + y * mix(1, 0.6, io(f, n0, fin)) };
  let up = 0; for (let n = 0; n < 180; n++) if (t >= ST.stowAt[n] && t < ST.stowAt[n] + ST.stow[n]) up++;
  const ch = io(f, at('P41', 'chain', 1), at('P41', 'twelve', 1, 'end')), set = new Map(ST.chain.map((c) => [c.n, c.from])), air = fade(f, hold - 20, n0 + 10, 8);
  return <><Stage cam={cam} planes={[{ run: ST, t, dt, rise: 1, bricks: true, gate: 3, hotBrick: (n) => (ch > 0 && set.has(n) && set.get(n)! <= ch * ST.total ? 1 : 0), dimBrick: (n) => (set.has(n) ? 0 : 0.45 * Math.min(1, ch * 3)) }]} shadowR={18} />
    <Svg><Coral d={ch > 0 ? towerChain(ST, cam, { t1: ch * ST.total }) : ''} /></Svg><Clock t={t} name="The Steffen method" speed={spd(dt)} />
    <T x={1824} y={610} size={150} mono color={C.amber} anchor="end" o={air}>{up}</T><T x={1824} y={712} size={36} color={C.muted} anchor="end" o={air}>bags in the air</T>
    <T x={1824} y={150} size={150} mono color={C.coral} anchor="end" o={lin(f, at('P41', 'twelve') - 4, at('P41', 'twelve') + 5)}>12</T><T x={1824} y={250} size={36} color={C.muted} anchor="end" o={lin(f, at('P41', 'twelve') - 4, at('P41', 'twelve') + 5)}>people in the chain</T></>;
}
