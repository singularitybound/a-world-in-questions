/** Chapters 8-11: the real experiment, airlines, the model's limits, the critical path, back to 5E */
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { Stage } from '../Stage.tsx';
import { run, runPriority, runScrambled, clock, whoSits, type BoardingRun } from '../sim.ts';
import { at, end, next } from '../timeline.ts';
import { PITCH, TS, planeY, pose, projector, rowX, type Brick, type PlaneView } from '../world.ts';
import { Badge, Bar, C, Coral, MID, MONO, SANS, Svg, T, Tag, cams, clamp, ease, fade, io, lin, mix, outE, simT, towerChain } from '../kit.tsx';
import D from '../data.json' with { type: 'json' };
const Z = run('zones'), R = run('random'), WI = run('wilma'), ST = run('steffen');
const Dark = ({ children }: { children: any }) => <div style={{ position: 'absolute', inset: 0, background: C.bg }}>{children}</div>;
// ------------------------------------------------ chapter 8: line drawings = the real world
export function RealCabin() { // P42
  const f = useCurrentFrame(), a = at('P42'), put = at('P42', 'put') - 6, full = at('P42', 'soundstage', 1, 'end'), x0 = 560, px = 74, cy = 500, sy = 62, u = io(f, a + 8, at('P42', 'people', 1));
  const seatY = (c: number) => cy + (c < 3 ? c - 3.15 : c - 1.85) * sy , seats: { r: number; c: number }[] = []; for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) seats.push({ r, c });
  const ord = seats.map((_, i) => i).sort((p, q) => ((p * 37) % 73) - ((q * 37) % 73));
  return <Dark><Svg><g fill="none" stroke={C.lilac} strokeWidth={3.5} strokeLinecap="round"><path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} d={`M${x0 - 170},${cy + 75}V${cy + 250}M${x0 - 60},${cy + 250}H${x0 + 12 * px + 60}Q${x0 + 12 * px + 120},${cy + 250} ${x0 + 12 * px + 120},${cy + 190}V${cy - 190}Q${x0 + 12 * px + 120},${cy - 250} ${x0 + 12 * px + 60},${cy - 250}H${x0 - 110}Q${x0 - 170},${cy - 250} ${x0 - 170},${cy - 190}V${cy - 60}`} />
    {seats.map(({ r, c }) => { const t0 = a + 14 + r * 4 + c, k = lin(f, t0, t0 + 12); return <rect key={r * 6 + c} x={x0 + r * px} y={seatY(c) - 22} width={48} height={44} rx={9} opacity={0.75 * k} strokeWidth={2.5} />; })}</g>
    {ord.map((i, k) => { const { r, c } = seats[i], t0 = put + (k / 72) * (full - put - 34), w = lin(f, t0, t0 + 40); if (w <= 0) return null; const p = ease(clamp(w / 0.78)), q = ease(clamp((w - 0.78) / 0.22)), X = mix(x0 - 330, x0 + r * px + 24, p), Y = mix(cy, seatY(c), q); return <g key={i} opacity={Math.min(1, w * 6)}><circle cx={X} cy={Y} r={15} fill={C.lilac} /></g>; })}</Svg>
    <T x={96} y={110} size={56} w={800} o={lin(f, at('P42', 'steffen'), at('P42', 'steffen') + 8)}>2012 · Steffen and Hotchkiss</T><Badge kind="real" o={lin(f, at('P42', 'real'), at('P42', 'real') + 8)} />
    {([['72 people', 'seventytwo'], ['12 rows, 1 aisle', 'twelve'], ['5 ways to board', 'five']] as const).map(([t, k], i) => <T key={t} x={390 + i * 420} y={830} size={42} w={700} o={lin(f, at('P42', k === 'seventytwo' ? 'seventy' : k) - 3, at('P42', k === 'seventytwo' ? 'seventy' : k) + 6)}>{t}</T>)}</Dark>;
}
const EX = [['Blocks of rows', 'blocks'], ['Row by row, from the back', 'rowback'], ['No order', 'random'], ['Windows first', 'wilma'], ['The Steffen method', 'steffen']] as const;
export function Experiment() { // P43–P45
  const tw2 = at('P43', 'twice') - 10;
  const f = useCurrentFrame(), w = [at('P43', 'boarding'), at('P43', 'row', 1), at('P43', 'no'), at('P43', 'windows'), at('P43', 'method')], num = [at('P43', 'six', 1), at('P43', 'six', 2), at('P43', 'four', 2), at('P43', 'four', 4), at('P43', 'three', 1)];
  const real = D.exp.real as Record<string, number>, ours = D.exp.ours as unknown as Record<string, number>, X0 = 700, K = 2.15, Y = (i: number) => 250 + i * 128, sh = at('P44', 'shrank'), fast = at('P44', 'fast') - 4, slow = at('P45', 'our', 1) - 4, sw = at('P45', 'other') - 8, once = at('P45', 'once') - 8, big = at('P45', 'trust');
  const oOurs = (i: number) => io(f, i >= 2 ? fast + (i - 2) * 10 : slow + i * 14, (i >= 2 ? fast + (i - 2) * 10 : slow + i * 14) + 24), dimFast = f > slow - 10 && f < once ? 1 - 0.6 * lin(f, slow - 10, slow + 4) + 0.6 * lin(f, once - 10, once) : 1;
  const dimSlow = f > big ? 1 : f > fast - 8 && f < slow - 6 ? mix(1, 0.4, lin(f, fast - 8, fast)) : 1;
  return <Dark><T x={96} y={110} size={56} w={800} o={lin(f, at('P43'), at('P43') + 8)}>How long to seat 72 people?</T><Badge kind="real" />
    <div style={{ position: 'absolute', right: 84, top: 134, border: `2px solid ${C.teal}`, color: C.teal, borderRadius: 999, padding: '9px 22px', fontFamily: SANS, fontWeight: 700, fontSize: 28, opacity: lin(f, sh, sh + 10) }}>Our model, 12 rows</div>
    {EX.map(([name, k], i) => { const u = io(f, w[i], num[i] + 14), o = lin(f, w[i] - 4, w[i] + 6) * (i >= 2 ? dimFast : dimSlow), v = oOurs(i); return <div key={k} style={{ opacity: o }}><T x={X0 - 30} y={Y(i)} size={38} w={650} anchor="end">{name}</T><Bar x={X0} y={Y(i) - 2} w={real[k] * K * u} h={44} color={C.lilac} /><T x={X0 + real[k] * K * u + 20} y={Y(i) - 2} size={44} mono o={lin(f, num[i] - 2, num[i] + 8)}>{clock(real[k])}</T><Bar x={X0} y={Y(i) + 38} w={ours[k] * K * v} h={18} color={C.teal} /><T x={X0 + ours[k] * K * v + 20} y={Y(i) + 39} size={32} mono color={C.teal} o={v}>{clock(Math.round(ours[k]))}</T></div>; })}
    {f > tw2 && f < sh + 12 ? <div style={{ opacity: fade(f, tw2, sh, 8) }}><Svg><line x1={X0 + real[EX[0][1]] * K} x2={X0 + real[EX[0][1]] * K} y1={Y(1) + 36} y2={mix(Y(1) + 36, Y(4) + 60, io(f, tw2, tw2 + 16))} stroke={C.lilac} strokeWidth={3} strokeDasharray="10 9" /></Svg>{[0, 1].map((k) => <Bar key={k} x={X0 + k * (real[EX[4][1]] * K + 4)} y={Y(4) + 44} w={real[EX[4][1]] * K * io(f, tw2 + 8 + k * 12, tw2 + 24 + k * 12)} h={22} color={C.lilac} />)}<T x={X0 + 2 * real[EX[4][1]] * K + 26} y={Y(4) + 44} size={40} w={750} o={lin(f, tw2 + 30, tw2 + 38)}>×2</T></div> : null}
    <T x={1824} y={(Y(0) + Y(1)) / 2 + 17} size={34} w={700} anchor="end" o={fade(f, sw, once + 10)}>opposite order</T>
    {([['5 s per bag', at('P44', 'five')], ['2 s to squeeze past', at('P44', 'two')], ['1 s per row', at('P44', 'one')]] as const).map(([t, t0], i) => <T key={t} x={[96, 420, 860][i]} y={908} size={40} w={700} color={C.teal} o={fade(f, t0 - 5, slow - 10)}>{t}</T>)}<T x={1824} y={908} size={30} color={C.muted} anchor="end" o={fade(f, at('P44', 'estimates') - 4, slow - 10)}>the researchers’ estimates</T><T x={96} y={908} size={34} color={C.muted} o={lin(f, once, once + 8)}>Each method was tested once.</T></Dark>;
}
// ------------------------------------------------ chapter 9
const PY = run('pyramid'), rk = (r: BoardingRun) => new Map(r.order.map((s, i) => [s.row * 6 + s.col, i]));
const RP = rk(PY), RW = rk(WI);
export function Airlines() { // P46
  const f = useCurrentFrame(), a = at('P46'), b = next('P46'), t1 = at('P46', 'two', 1) - 8, t2 = at('P46', 'twenty') - 8, cam = cams(f, [[a, { x: MID - 1.6, y: 0, z: 0.5, yaw: 0, pitch: 66, dist: 54 }], [b, { x: MID - 1.6, y: 0, z: 0.5, yaw: 0, pitch: 64, dist: 52 }]]), P = projector(cam);
  const glow = (m: Map<number, number>, t0: number) => (row: number, col: number) => { const u = ((f - t0) / 110) * 180, i = m.get(row * 6 + col)!; return f < t0 || u < i ? 0 : mix(1, 0.4, clamp((u - i) / 50)); };
  const block = (z: number, t0: number, yr: string, nm: string, how: string, res: string, t3: number) => { const q = P(0, 1.6, z - 2.3); return <><T x={170} y={q.y - 40} size={56} w={800} o={lin(f, t0, t0 + 10)}><span style={{ fontFamily: MONO, color: C.muted, fontWeight: 600, marginRight: 24 }}>{yr}</span>{nm}<span style={{ fontSize: 36, fontWeight: 500, color: C.muted, marginLeft: 26 }}>{how}</span></T><T x={1780} y={q.y - 40} size={44} w={750} anchor="end" o={lin(f, t3, t3 + 8)}>{res}</T></>; };
  return <><Stage cam={cam} planes={[{ run: Z, t: 0, people: false, gate: 1, z: -4.3, wings: 0, near: 0.06, seatGlow: glow(RP, t1 + 14) }, { run: Z, t: 0, people: false, gate: 1, z: 6, near: 0.06, seatGlow: glow(RW, at('P46', 'switched')) }]} opacity={lin(f, a, a + 10)} />
    {block(-4.3, t1, '2003', 'America West', 'windows and back rows first', 'over 2 min faster', at('P46', 'cut'))}{block(6, t2, '2023', 'United', 'windows, middles, aisles', 'up to 2 min, it says', at('P46', 'saves'))}</>;
}
const S1 = runScrambled('steffen', 0.1), S3 = runScrambled('steffen', 0.3);
export function Fragile() { // P47
  const f = useCurrentFrame(), a = at('P47'), c = [a + 4, at('P47', 'put') - 6, at('P47', 'three') - 10], done = [at('P47', 'fragile', 1, 'end'), at('P47', 'nine'), at('P47', 'eleven')], lab = ['everyone in place', '1 in 10 out of place', '3 in 10 out of place'], v = [440, 533, 675], gap = 16.2, sx = 0.5;
  const cam = cams(f, [[a, { x: 13, y: 2.4, z: 0, yaw: -8, pitch: 14, dist: 52 }], [next('P47'), { x: 22, y: 2.6, z: 0, yaw: 0, pitch: 9, dist: 71 }]]), P = projector(cam), wl = at('P47', 'windows');
  const pl = [ST, S1, S3].map((r, i): PlaneView => { const { t, dt } = simT(f, [[c[i], 0], [done[i], r.total]]); return { run: r, t, dt, x: i * gap, sx, rise: 1, bricks: true, gate: 2.2 }; });
  return <><Stage cam={cam} planes={pl.filter((_, i) => f >= c[i] - 10)} shadowR={28} />{pl.map((p, i) => { const q = P(i * gap + MID * sx, 0, 0.8), y = P(i * gap + MID * sx, planeY(p) + 2.35, -1.5).y - 8, o = lin(f, c[i], c[i] + 10); return <div key={i}><T x={q.x} y={q.y + 48} size={34} w={700} anchor="middle" o={o}>{lab[i]}</T><T x={q.x} y={y - 34} size={72} mono anchor="middle" o={lin(f, done[i] - 4, done[i] + 5)}>{clock(v[i])}</T></div>; })}
    <T x={96} y={110} size={56} w={800} o={lin(f, a, a + 8)}>The Steffen order, with mistakes</T><T x={96} y={930} size={34} o={lin(f, wl, wl + 8)}>Windows first, 3 in 10 out of place: 13:32 → 14:16</T><T x={1824} y={930} size={28} color={C.muted} anchor="end" o={lin(f, done[0], done[0] + 8)}>averages of 200 boardings</T><Badge kind="model" /></>;
}
const PR = runPriority();
export function Priority() { // P48
  const f = useCurrentFrame(), a = at('P48'), go = at('P48', 'suppose') - 10, { t, dt } = simT(f, [[a, 0.5], [go, 4], [at('P48', 'after'), 96], [at('P48', 'lose') + 10, 235]]), l = at('P48', 'lose') - 8;
  const cam = cams(f, [[a, { x: 1, y: 0.5, z: 0.3, yaw: -30, pitch: 25, dist: 15 }], [go, { x: 2.5, y: 0.5, z: 0.2, yaw: -26, pitch: 28, dist: 17 }], [l, { x: 6, y: 0.3, z: 0, yaw: -10, pitch: 34, dist: 27 }]]), g = io(f, at('P48', 'four') - 5, at('P48', 'four') + 8);
  const rows = [['Windows first', 812, l], ['First four rows, then windows first', 988, l + 14], ['No order', 934, at('P48', 'slower') - 6]] as const, pan = io(f, l - 6, l + 10), K = 0.9;
  return <><Stage cam={cam} planes={[{ run: PR, t, dt, gate: 8, seatGlow: (r) => (r < 4 ? 0.8 * g : 0) }]} shadowR={14} opacity={1 - 0.8 * pan} /><T x={96} y={110} size={56} w={800} o={fade(f, at('P48', 'first') - 4, l)}>The first four rows board early</T>
    {rows.map(([n, s, t0], i) => { const u = io(f, t0, t0 + 22), y = 330 + i * 150; return <div key={n} style={{ opacity: lin(f, t0 - 2, t0 + 8) }}><T x={300} y={y - 52} size={38} w={700}>{n}</T><Bar x={300} y={y + 4} w={s * K * u} h={46} color={i === 1 ? '#E9E0D0' : '#77839A'} /><T x={300 + s * K * u + 22} y={y + 4} size={52} mono>{clock(s)}</T></div>; })}<T x={1824} y={930} size={28} color={C.muted} anchor="end" o={pan}>averages of 200 boardings</T><Badge kind="model" /></>;
}
// ------------------------------------------------ chapter 10
export function Limits() { // P49–P50
  const f = useCurrentFrame(), a = at('P49'), b = next('P50'), up = io(f, end('P49') - 6, at('P50') + 14), it = [['The line is always ready at the door', at('P50', 'line')], ['The bins never fill up', at('P50', 'bins')], ['Nobody sits in the wrong seat', at('P50', 'nobody', 1)], ['Families are split up', at('P50', 'families') - 8]] as const, fam = at('P50', 'three') - 6, s17 = at('P50', 'seventeen'), no = at('P50', 'barely');
  const cam = cams(f, [[a, { x: -9, y: 0.8, z: 2.4, yaw: 28, pitch: 14, dist: 16 }], [b, { x: -3, y: 0.8, z: 2.2, yaw: 4, pitch: 16, dist: 17 }]]);
  return <><Stage cam={cam} planes={[{ run: R, t: 0, gate: 60, hall: 1 }]} shadowR={14} opacity={0.2} /><div style={{ position: 'absolute', left: 96, top: mix(440, 92, up), width: 10, height: mix(170, 84, up), background: C.teal, borderRadius: 9, opacity: lin(f, a, a + 8) }} /><T x={136} y={mix(524, 134, up)} size={mix(104, 62, up)} w={800} o={lin(f, a, a + 10)}>What this model can’t tell you</T>
    {it.map(([t, t0], i) => <T key={t} x={136} y={300 + i * 110} size={50} w={650} o={lin(f, t0 - 3, t0 + 6)} style={{ marginLeft: (1 - outE(f, t0 - 3, t0 + 12)) * -24 }}>{t}</T>)}
    {f > fam ? <div style={{ opacity: lin(f, fam, fam + 8) }}><T x={136} y={770} size={34} color={C.muted}>Groups of three board together:</T>{([['Steffen method', 1018, s17], ['No order', 1061, no]] as const).map(([n, s, t0], i) => <div key={n} style={{ opacity: lin(f, t0 - 6, t0 + 3) }}><T x={136} y={834 + i * 62} size={34} w={700}>{n}</T><Bar x={440} y={834 + i * 62} w={s * 0.8 * io(f, t0 - 6, t0 + 16)} h={36} color={i ? '#77839A' : '#E9E0D0'} /><T x={440 + s * 0.8 + 20} y={834 + i * 62} size={40} mono o={lin(f, t0 + 4, t0 + 14)}>{clock(s)}</T></div>)}</div> : null}</>;
}
export function BagSweep() { // P51
  const f = useCurrentFrame(), a = at('P51'), b = next('P51'), tw = at('P51', 'twelve') - 4, k0 = at('P51', 'four') - 4, k1 = at('P51', 'eighteen'), k2 = at('P51', 'ranking') - 4; const on = a + 22, s = f < k0 ? mix(12, 4, io(f, k0 - 30, k0)) : f < k1 + 10 ? mix(4, 18, io(f, k0 + 4, k1 + 10)) : mix(18, 12, io(f, k2, b - 20));
  const B = D.bag as unknown as Record<string, Record<string, number>>, pts = [4, 8, 12, 18], val = (m: string) => { let i = 0; while (i < 2 && s > pts[i + 1]) i++; return mix(B[pts[i]][m], B[pts[i + 1]][m], clamp((s - pts[i]) / (pts[i + 1] - pts[i]))); };
  const MS = [['Back to front', 'zones'], ['No order', 'random'], ['Windows first', 'wilma'], ['Steffen method', 'steffen']] as const, SXx = (v: number) => 620 + ((v - 4) / 14) * 900;
  return <Dark><T x={96} y={110} size={56} w={800} o={lin(f, a, a + 8)}>Average time per bag</T><Badge kind="model" /><Svg o={lin(f, on - 14, on)}><line x1={SXx(4)} x2={SXx(18)} y1={250} y2={250} stroke={C.line} strokeWidth={10} strokeLinecap="round" /><line x1={SXx(4)} x2={SXx(s)} y1={250} y2={250} stroke={C.amber} strokeWidth={10} strokeLinecap="round" /><circle cx={SXx(s)} cy={250} r={22 + 12 * Math.sin(Math.PI * lin(f, tw - 2, tw + 22))} fill={C.amber} /></Svg><T x={560} y={250} size={72} mono color={C.amber} anchor="end" o={lin(f, on - 14, on)}>{Math.round(s)} s</T>
    {MS.map(([n, m], i) => { const v = val(m); return <div key={m} style={{ opacity: lin(f, on - 8 + i * 6, on + 6 + i * 6) }}><T x={540} y={430 + i * 112} size={40} w={700} anchor="end">{n}</T><Bar x={580} y={430 + i * 112} w={v * 0.46} h={56} color="#E9E0D0" /><T x={580 + v * 0.46 + 22} y={430 + i * 112} size={46} mono>{clock(Math.round(v))}</T></div>; })}<T x={1824} y={930} size={28} color={C.muted} anchor="end" o={lin(f, on, on + 10)}>averages of 200 boardings</T></Dark>;
}
// ------------------------------------------------ chapter 11
export function Critical() { // P52
  const f = useCurrentFrame(), a = at('P52'), b = next('P52'), cam = cams(f, [[a, { x: MID - 5, y: 4.2, z: 0, yaw: -16, pitch: 12, dist: 54 }], [b, { x: MID - 6.6, y: 4.2, z: 0, yaw: 8, pitch: 7, dist: 54 }]]), u = io(f, at('P52', 'chain') - 30, at('P52', 'chain') + 40), set = new Map(R.chain.map((c) => [c.n, c.from]));
  const ws = [['A kitchen', 'kitchen'], ['A building site', 'building'], ['A software launch', 'software']] as const, cp = at('P52', 'critical');
  return <><Stage cam={cam} planes={[{ run: R, t: R.total, cabin: false, people: false, bricks: true, hotBrick: (n) => (set.has(n) && set.get(n)! < u * R.total ? 1 : 0), dimBrick: (n) => (set.has(n) ? 0 : mix(0, 0.72, io(f, a, a + 30))) }]} shadowR={18} /><Svg><Coral d={towerChain(R, cam, { t1: u * R.total })} w={6} /></Svg>
    {ws.map(([t, k], i) => <T key={t} x={96} y={300 + i * 96} size={54} w={750} o={Math.min(lin(f, at('P52', k) - 4, at('P52', k) + 6), 1 - lin(f, cp - 14, cp - 4))}>{t}</T>)}<T x={130} y={360} size={88} w={800} color={C.coral} o={lin(f, cp - 3, cp + 6)}>Critical path</T><T x={130} y={510} size={38} w={500} o={lin(f, at('P52', 'longest') - 3, at('P52', 'longest') + 8)} style={{ lineHeight: 1.4 }}>The longest run of things<br />that can only happen<br />one after another</T></>;
}
const Z30 = run('zones', 30), by30 = new Map(Z30.order.map((q, n) => [q.row * 6 + q.col, n]));
export function TwoOddities() { // P53
  const f = useCurrentFrame(), a = at('P53'), b = next('P53'), th = io(f, at('P53', 'half'), at('P53', 'nothing')), sec = at('P53', 'tidier') - 24, m = io(f, at('P53', 'tidier') - 6, at('P53', 'slower') + 10), on = new Set(Z.chain.map((c) => c.n)), sx = 0.62;
  const cam = cams(f, [[a, { x: 8, y: 7, z: 0, yaw: -6, pitch: 7, dist: 48 }], [sec - 10, { x: 8, y: 7, z: 0, yaw: 0, pitch: 7, dist: 48 }], [sec + 30, { x: 18.5, y: 11, z: 0, yaw: 0, pitch: 6, dist: 76 }], [b, { x: 18.5, y: 11, z: 0, yaw: 3, pitch: 6, dist: 75 }]]), P = projector(cam);
  const top = P(0, Z.total * TS, 0).y, T2 = mix(R.total, Z30.total, m), A: PlaneView = { run: Z, t: 1e5, sx, cabin: false, people: false, bricks: true, hotBrick: (n) => (on.has(n) ? 1 : 0), brickAt: (n, q) => (on.has(n) ? q : { ...q, h: q.h * (1 - 0.86 * th), d: q.d }) }, Bp: PlaneView = { run: R, t: 1e5, x: 22, sx, cabin: false, people: false, bricks: true, brickAt: (n) => { const s = R.order[n], k = by30.get(s.row * 6 + s.col)!; return { x: rowX(s.row), y: mix(R.stowAt[n], Z30.stowAt[k], m) * TS, z: 0, w: PITCH * 0.9, h: R.stow[n] * TS, d: 1.5 } as Brick; } };
  return <><Stage cam={cam} planes={f > sec ? [A, Bp] : [A]} shadowR={30} /><Svg o={lin(f, a + 10, a + 24)}><line x1={P(-1, Z.total * TS, 0).x} x2={P(17, Z.total * TS, 0).x} y1={top} y2={top} stroke={C.ink} strokeWidth={3} strokeDasharray="10 12" /></Svg>
    <T x={P(7.6, 0, 0.8).x} y={P(0, 0, 0.8).y + 46} size={36} w={700} anchor="middle" o={lin(f, at('P53', 'speed') - 4, at('P53', 'speed') + 6)}>Speed up everyone off the chain</T><T x={P(17.4, 0, 0).x} y={top - 34} size={46} mono anchor="end" o={lin(f, a + 10, a + 24)}>{clock(Z.total)}</T>
    <T x={P(29.6, 0, 0.8).x} y={P(0, 0, 0.8).y + 46} size={36} w={700} anchor="middle" o={lin(f, sec + 14, sec + 26)}>Make everything tidier</T><T x={P(29.6, 0, 0).x} y={P(0, T2 * TS, 0).y - 44} size={56} mono anchor="middle" o={lin(f, sec + 14, sec + 26)}>{clock(T2)}</T></>;
}
export function Lesson() { // P54
  const f = useCurrentFrame(), a = at('P54'), b = next('P54'), q1 = at('P54', 'ask', 1) - 4, q2 = at('P54', 'ask', 2) - 4, cam = cams(f, [[a, { x: MID, y: 5.4, z: 0, yaw: -14, pitch: 12, dist: 40 }], [b, { x: MID, y: 5.2, z: 0, yaw: 10, pitch: 10, dist: 38 }]]), sw = io(f, q2 - 10, q2 + 16), o = (r: BoardingRun) => new Set(r.chain.map((c) => c.n)), zs = o(Z);
  const c1 = { ...cam, y: 7, dist: cam.dist * 1.45 };
  return <>{sw < 1 ? <Stage cam={c1} planes={[{ run: Z, t: 1e5, cabin: false, people: false, bricks: true, dimBrick: (n) => (zs.has(n) ? 0 : 0.6), hotBrick: (n) => (zs.has(n) ? io(f, q1, q1 + 30) : 0) }]} opacity={0.5} shadowR={22} /> : null}{sw > 0 ? <Stage cam={cam} planes={[{ run: ST, t: 1e5, cabin: false, people: false, bricks: true }]} opacity={0.5 * sw} shadowR={18} /> : null}
    <T x={960} y={mix(500, 400, sw)} size={92} w={800} anchor="middle" o={lin(f, q1, q1 + 8)}>Who is everyone <span style={{ color: C.coral }}>waiting for</span>?</T><T x={960} y={570} size={92} w={800} anchor="middle" o={lin(f, q2, q2 + 8)}>What could happen <span style={{ color: C.amber }}>side by side</span>?</T></>;
}
export const WEB_FRAMES = 300;
export function Web() { // P55
  const f = useCurrentFrame(), a = at('P55') - 6, i = Math.max(0, Math.min(WEB_FRAMES - 1, f - a)), z = mix(0.94, 1, outE(f, a, a + 30));
  return <Dark><div style={{ position: 'absolute', left: 240, top: 108, width: 1440, height: 810, borderRadius: 18, overflow: 'hidden', transform: `scale(${z})`, boxShadow: '0 30px 90px rgba(0,0,0,.6)', border: `2px solid ${C.line}` }}><Img src={staticFile(`web/${String(i).padStart(4, '0')}.jpg`)} style={{ width: 1440, height: 810, display: 'block' }} /></div><T x={960} y={62} size={42} w={700} anchor="middle" o={lin(f, at('P55', 'link') - 4, at('P55', 'link') + 6)}>Try it yourself: link in the description</T></Dark>;
}
export function FourLines() { // P56
  const f = useCurrentFrame(), a = at('P56'), RS = [Z, R, WI, ST], nm = ['Back to front', 'No order', 'Windows first', 'Steffen method'], cue = [at('P56', 'twenty'), at('P56', 'fourteen'), at('P56', 'eight', 2), at('P56', 'four', 2)], gap = 14.4, sx = 0.42;
  const { t, dt } = simT(f, [[a + 10, 0], [cue[0] - 4, Z.total]]), cam = cams(f, [[a, { x: 26, y: 4, z: 0, yaw: -6, pitch: 14, dist: 82 }], [cue[0], { x: 26, y: 6.4, z: 0, yaw: 0, pitch: 7, dist: 80 }], [next('P56'), { x: 26, y: 6.4, z: 0, yaw: 2, pitch: 7, dist: 79 }]]), P = projector(cam);
  return <><Stage cam={cam} planes={RS.map((r, i) => ({ run: r, t: Math.min(t, r.total), dt: t < r.total ? dt : 0, x: i * gap, sx, rise: 1, bricks: true, gate: 2, dimBrick: (n: number) => (r.order[n].row === 4 && r.order[n].col === 4 ? 0 : 0.5 * io(f, cue[0] - 10, cue[0] + 6)) }))} shadowR={34} />
    {RS.map((r, i) => { const n = whoSits(r, 4, 4), tt = r.leave[n], q = P(i * gap + MID * sx, 0, 0.8), o = lin(f, cue[i] - 4, cue[i] + 5); return <div key={i}><T x={q.x} y={q.y + 46} size={34} w={700} anchor="middle" o={lin(f, a, a + 10)}>{nm[i]}</T><Tag cam={cam} p={[i * gap + rowX(4) * sx, tt * TS, 0.8]} text="5E" o={o} up={54} size={30} /><T x={P(i * gap + rowX(4) * sx, 0, 0).x + 56} y={P(0, tt * TS, 0.8).y - 54} size={58} mono o={o} style={{ background: 'rgba(18,22,29,.72)', borderRadius: 10, padding: '2px 12px' }}>{clock(tt)}</T></div>; })}</>;
}
export function LastLook() { // P57
  const f = useCurrentFrame(), a = at('P57'), b = next('P57'), t0 = 503.5, t = t0 + (f - a) / 30 * 0.9; const me = Z.order.findIndex((_, n) => { const q = pose(Z, n, t0); return q.x > 6.2 && q.x < 7.1 && Math.abs(q.z) < 0.05 && q.y < 0.08; }), q0 = pose(Z, Math.max(0, me), t0);
  const up = at('P57', 'past'), cam = cams(f, [[a, { x: q0.x + 2.2, y: 0.98, z: 0, yaw: -90, pitch: 5, dist: 3.1, fov: 42 }], [up, { x: q0.x + 2.4, y: 1.02, z: 0.02, yaw: -89, pitch: 8, dist: 3.3, fov: 42 }], [up + 50, { x: q0.x + 4, y: 1.1, z: 0.05, yaw: -88, pitch: 17, dist: 4.4, fov: 40 }], [at('P57', 'waiting', 1, 'end'), { x: q0.x + 6, y: 1.15, z: 0.05, yaw: -86, pitch: 18, dist: 5.2, fov: 36 }], [b, { x: MID, y: 0.6, z: 0, yaw: -40, pitch: 26, dist: 36, fov: 26 }]]);
  const e = end('P57'), o = lin(f, e + 62, e + 86), bl = lin(f, b - 26, b - 4);
  return <><Stage cam={cam} planes={[{ run: Z, t: f < e ? t : t + ((f - e) / 30) ** 2 * 4, dt: 0.03, gate: 3, hidePerson: (n) => n === me, near: 1 }]} shadowR={12} sub={1} /><div style={{ position: 'absolute', inset: 0, background: 'rgba(18,22,29,.62)', opacity: o }} /><T x={960} y={470} size={96} w={800} anchor="middle" o={o}>Who are you waiting for?</T><T x={960} y={590} size={40} w={600} color={C.muted} anchor="middle" o={o}>A World in Questions</T><div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: bl }} /></>;
}

// ------------------------------------------------ end screen (11.2 s, no narration; same length and layout as episode 1)
// the full cabin from above, darkened; one line of text on top; a 16:9 video frame on the left and a subscribe circle on the right for YouTube's end-screen elements.
// The frame and circle are faint outlines; the elements are placed on them at upload. LastLook ends on the background colour, and this fades in from it.
export const END_FRAMES = 336;
export const END_SCREEN = { video: { x: 200, y: 380, w: 800, h: 450 }, sub: { cx: 1450, cy: 605, r: 150 } };
export function EndScreen() {
  const f = useCurrentFrame(), v = f / 30, inA = clamp((v - 0.2) / 0.8, 0, 1), { video: bx, sub } = END_SCREEN;
  const cam = { x: MID, y: 0.6, z: 0, yaw: -40 + v * 0.9, pitch: 26, dist: 36, fov: 26 };
  return <><Stage cam={cam} planes={[{ run: ST, t: ST.total, dt: 0, gate: 3, bricks: true, rise: 1 }]} shadowR={12} sub={1} />
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,12,16,.74)' }} />
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: inA }}>
      <rect x={bx.x} y={bx.y} width={bx.w} height={bx.h} rx={12} fill="rgba(8,10,14,.55)" stroke="rgba(255,255,255,.16)" strokeWidth={2} />
      <circle cx={sub.cx} cy={sub.cy} r={sub.r} fill="rgba(8,10,14,.55)" stroke="rgba(255,255,255,.16)" strokeWidth={2} />
    </svg>
    <T x={960} y={190} size={55} w={700} anchor="middle" o={inA}>Board the plane yourself · link in the description</T></>;
}
