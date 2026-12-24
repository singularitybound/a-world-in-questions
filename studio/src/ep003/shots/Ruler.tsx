/** C31–C32: the same ruler (one continuous shot = the slots of P31 + P32, 39 s). All beats follow the words of the final narration, no stretching.
 *  P31: on frame 0 the ruler is already fully on screen, slow push-in throughout. At "for neighbors and inspectors alike" a neighbor boat and an inspection boat flash faintly in their positions and fade. Both markers are "walked out" in motion:
 *    "a neighbor who's out there anyway": the neighbor boat glances at the boat beside it, the line of sight flashes, a small timer runs from 0:00 to 2:00 and stops, then turns into "2 hours";
 *    "travel in, board, and count": the inspection boat sets out from the left end of the ruler, lighting up three small labels travel → board → count along the way, trailing a bar that grows longer, and stops right on the 8-week mark at "eight weeks".
 *  P32 (from 15 s): the ruler sinks to the bottom and becomes the x-axis, and the B and C income lines are drawn from left to right;
 *    "same price": a vertical line sweeps across; at the same price the two lines are almost the same height;
 *    "They watch cheaper": the two points for this lake light up (C at 2 hours, B at 8 weeks), each dropping a vertical line to its icon on the ruler;
 *    "open water": the small lake at bottom left turns into open sea, the lines of sight between neighbors break one by one, the neighbor icon slides right along the ruler, and C's point slides down the C line, ending below B.
 *  All numbers come from ruler in data.json (sweep-common: person-weeks spent per catch → long-run income at each regime's best setting, mean of 50 runs). */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { Badge } from '../ui.tsx';
import { DATA } from '../hero.ts';
import { sec, slot } from '../timeline.ts';

const R: { c: number; C: number; B: number }[] = DATA.ruler;
const X0 = 330, X1 = 1590, RULER_Y = 520;
const L0 = Math.log10(0.05), L1 = Math.log10(32);
const lx = (c: number) => X0 + ((Math.log10(c) - L0) / (L1 - L0)) * (X1 - X0);
const cAt = (x: number) => 10 ** (L0 + ((x - X0) / (X1 - X0)) * (L1 - L0));
/** Income at a given price: linear interpolation on log price between the two neighboring data points */
const valAt = (c: number, key: 'B' | 'C') => { let j = 0; while (j < R.length - 2 && R[j + 1].c < c) j++; const a = R[j], b = R[j + 1], u = clamp((Math.log10(c) - Math.log10(a.c)) / (Math.log10(b.c) - Math.log10(a.c))); return mix(a[key], b[key], u); };
const TICKS: [number, string][] = [[0.05, '2 hours'], [1, '1 week'], [8, '8 weeks'], [32, '32 weeks']];
const LAMP = '#FFE9B8';
const FPS = 30;
export const RULER_FRAMES = slot('P31', 'P32');
/** Time points (seconds, frame 0 = start of P31). Words in P32 have P = slot length of P31 added */
const P = slot('P31') / FPS, w31 = (w: string, k = 1, e: 'start' | 'end' = 'start') => sec('P31', 'P31', w, k, e), w32 = (w: string, k = 1, e: 'start' | 'end' = 'start') => sec('P31', 'P32', w, k, e);
const F = {
  nbs: w31('neighbors'), inss: w31('inspectors'), nb: w31('neighbor'), anyway: w31('anyway'), hours: w31('hours', 1, 'end'), insp: w31('inspector'), travel: w31('travel'), board: w31('board'), count: w31('count'), weeks: w31('weeks'),
  morph: P + 0.2, same: w32('same') - 0.2, expEnd: w32('expensive', 1, 'end'), cheap: w32('cheaper'), locals: w32('locals'), open: w32('open'), anybody: w32('anybody', 1, 'end'), spend: w32('spend'), watchEnd: w32('watching', 1, 'end'),
};
const easeOut = (u: number) => 1 - (1 - u) ** 2;
/** Inspection boat position on the ruler: sets out from the left end and slows to a stop at 8 weeks */
const inspX = (s: number) => mix(X0, lx(8), easeOut(lin(s, F.travel - 0.1, F.weeks)));
const NB = { x: X0, y: 390 }, SIDE = { x: X0 + 230, y: 360 }; // during P31: the neighbor boat (above the left end of the ruler) and the boat it looks at

/** Small boat icons: neighbor = light boat + small warm-white lamp; inspection boat = dark boat + a flag */
function BoatIcon({ x, y, kind, o = 1, s = 1 }: { x: number; y: number; kind: 'hood' | 'insp'; o?: number; s?: number }) {
  const hull = kind === 'hood' ? '#8E9BAE' : '#3E4A5C';
  return <g opacity={o} transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-46,-14L40,-14L52,-30L-56,-30Z" fill={hull} stroke="#C5CCD6" strokeWidth={kind === 'insp' ? 2 : 0} />
    {kind === 'hood' ? <><line x1={0} y1={-30} x2={0} y2={-52} stroke="#C5CCD6" strokeWidth={3} /><circle cx={0} cy={-58} r={9} fill={LAMP} /><circle cx={0} cy={-58} r={18} fill={LAMP} opacity={0.25} /></>
      : <><line x1={-10} y1={-30} x2={-10} y2={-76} stroke="#C5CCD6" strokeWidth={3} /><rect x={-8} y={-76} width={34} height={20} fill="#6F86A6" /></>}
  </g>;
}

/** Small chart at bottom left: boats close together on a small lake, with lines of sight between them; at "open water" the boats spread out to sea and the lines of sight break one by one */
const NET = Array.from({ length: 9 }, (_, i) => ({ a: (i * 2.39996) % (2 * Math.PI), r: 0.35 + 0.6 * ((i * 0.618) % 1) }));
function OpenWater({ x, y, w, h, spread, o }: { x: number; y: number; w: number; h: number; spread: number; o: number }) {
  const cx = x + w / 2, cy = y + h / 2, rx = mix(150, w / 2 - 30, spread), ry = mix(80, h / 2 - 30, spread);
  const pts = NET.map((p) => ({ x: cx + Math.cos(p.a) * p.r * rx, y: cy + Math.sin(p.a) * p.r * ry }));
  const links: [number, number][] = []; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if ((i + j) % 3 !== 0) links.push([i, j]);
  return <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={18} fill="#1A2533" stroke={C.line} strokeWidth={2} />
    <ellipse cx={cx} cy={cy} rx={mix(190, w / 2 + 40, spread)} ry={mix(110, h / 2 + 40, spread)} fill="#203247" opacity={1 - spread} stroke="#4A5747" strokeWidth={mix(10, 0, spread)} />
    {links.map(([i, j], k) => { const cut = io(spread, 0.15 + (k % 9) * 0.07, 0.25 + (k % 9) * 0.07); return <line key={k} x1={pts[i].x} y1={pts[i].y} x2={mix(pts[j].x, pts[i].x, cut)} y2={mix(pts[j].y, pts[i].y, cut)} stroke={C.teal} strokeWidth={2} opacity={0.6 * (1 - cut)} />; })}
    {pts.map((p, i) => <g key={i}><rect x={p.x - 18} y={p.y - 7} width={36} height={14} rx={5} fill="#8E9BAE" /><circle cx={p.x} cy={p.y - 14} r={6} fill={LAMP} /></g>)}
  </g>;
}

export function RulerShot() {
  const f = useCurrentFrame(), s = f / FPS;
  const m = io(s, F.morph, F.morph + 1.3); // ruler → chart x-axis
  const axisY = mix(RULER_Y, 860, m), top = 300;
  const yv = (v: number) => axisY - Math.max(0, v) * (axisY - top);
  const k = lin(s, F.same, F.expEnd); // both lines are drawn from left to right; the drawing head is the "same price" vertical line
  const path = (key: 'B' | 'C') => { const pts = R.filter((r) => lx(r.c) <= mix(X0, X1, k) + 1).map((r) => `${lx(r.c).toFixed(1)},${yv(r[key]).toFixed(1)}`); const hx = mix(X0, X1, k);
    if (k > 0 && k < 1) pts.push(`${hx.toFixed(1)},${yv(valAt(cAt(hx), key)).toFixed(1)}`); return pts.length > 1 ? 'M' + pts.join('L') : ''; };
  // P31: neighbor
  const blip = (w: number) => io(s, w - 0.15, w + 0.25) * (1 - io(s, w + 0.9, w + 1.5)); // preview: flashes when the word is spoken, then fades
  const preH = blip(F.nbs), preI = blip(F.inss);
  const hood = io(s, F.nb - 0.2, F.nb + 0.3), look = io(s, F.anyway - 0.1, F.anyway + 0.3), glow = look * (1 - io(s, F.anyway + 0.3, F.anyway + 0.9)); // the line of sight flares up, then settles into a thin line
  const t0 = F.anyway + 0.2, mins = 120 * lin(s, t0, F.hours - 0.1), done = io(s, F.hours - 0.1, F.hours + 0.3);
  const nbP = 1 - io(s, F.morph - 0.6, F.morph + 0.2); // P31's small scene and text leave before the ruler becomes the x-axis, so they don't overlap the chart text
  // P31: inspection boat
  const insp = io(s, F.insp - 0.2, F.insp + 0.3), ix0 = inspX(s), stopped = io(s, F.weeks - 0.1, F.weeks + 0.3);
  const step = (w: number) => io(s, w - 0.1, w + 0.3);
  // P32
  const sx = mix(X0, X1, k), sameO = Math.min(io(s, F.same, F.same + 0.3), 1 - io(s, F.expEnd, F.expEnd + 0.4));
  const cheap = io(s, F.cheap - 0.2, F.cheap + 0.4), slide = io(s, F.spend - 0.2, F.watchEnd), cH = 10 ** mix(Math.log10(0.05), Math.log10(16), slide);
  const hx = lx(cH), ix = lx(8), hv = valAt(cH, 'C'), iv = valAt(8, 'B');
  const openO = io(s, F.locals, F.locals + 0.6), spread = io(s, F.open + 0.1, F.anybody);
  const iconY = axisY - 22;
  // slow push-in: the ruler is still for the first 5 s of P31 (2%, pulled back when it becomes the x-axis); the chart is still for a few seconds during P32 "a small lake, a single bay, a village pasture" (2.5%)
  const z = 1 + 0.035 * lin(s, 0, F.weeks) * (1 - m) + 0.025 * io(s, F.locals + 0.6, F.open); // 3.5% slow push-in over all of paragraph 31 (during the timer only the numbers change)
  const hoodX = mix(NB.x, hx, m), hoodY = mix(NB.y, iconY, m);
  return <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
    <Svg>
      {/* the ruler itself: becomes the x-axis in the chart stage */}
      <rect x={X0 - 30} y={axisY - 8} width={X1 - X0 + 60} height={16} rx={8} fill="#2C3645" opacity={1 - 0.6 * m} />
      {/* the bar growing behind the inspection boat */}
      <rect x={X0} y={axisY - 8} width={Math.max(0, ix0 - X0)} height={16} rx={8} fill="#6F86A6" opacity={insp * nbP} />
      <line x1={X0 - 30} x2={X1 + 30} y1={axisY} y2={axisY} stroke={C.muted} strokeWidth={3} />
      {Array.from({ length: 31 }, (_, i) => { const c = 0.05 * 640 ** (i / 30); return <line key={i} x1={lx(c)} x2={lx(c)} y1={axisY - (i % 5 ? 10 : 20)} y2={axisY} stroke={C.muted} strokeWidth={2} />; })}
      <line x1={X0} x2={X1} y1={yv(1)} y2={yv(1)} stroke="#2C3645" strokeWidth={2} strokeDasharray="6 10" opacity={m} />
      <line x1={X0} x2={X1} y1={yv(0.5)} y2={yv(0.5)} stroke="#2C3645" strokeWidth={2} strokeDasharray="6 10" opacity={m} />
      {/* P31 neighbor's small scene: the boat beside it, the glance, and a thin line from the marker to the left end of the ruler */}
      <g opacity={hood * nbP}>
        <path d={`M${SIDE.x - 40},${SIDE.y - 10}L${SIDE.x + 34},${SIDE.y - 10}L${SIDE.x + 44},${SIDE.y - 24}L${SIDE.x - 48},${SIDE.y - 24}Z`} fill="#6B7480" />
        <line x1={NB.x} y1={NB.y - 58} x2={mix(NB.x, SIDE.x - 20, look)} y2={mix(NB.y - 58, SIDE.y - 20, look)} stroke={LAMP} strokeWidth={mix(3, 7, glow)} opacity={0.35 + 0.6 * glow} strokeLinecap="round" />
        <line x1={NB.x} y1={NB.y + 8} x2={NB.x} y2={RULER_Y - 12} stroke={C.muted} strokeWidth={2} strokeDasharray="3 7" opacity={done} />
      </g>
      {/* P31 three small labels that light up as the inspection boat passes (below the ruler), each with a short vertical tick */}
      {([['travel', F.travel], ['board', F.board], ['count', F.count]] as [string, number][]).map(([, w]) => <line key={w} x1={inspX(w)} x2={inspX(w)} y1={axisY + 70} y2={axisY + 84} stroke={C.ink} strokeWidth={2} opacity={step(w) * nbP} />)}
      {/* small chart at bottom left (drawn behind the lines) */}
      <OpenWater x={X0 + 10} y={560} w={520} h={230} spread={spread} o={openO} />
      {/* same price vertical line = drawing head */}
      <line x1={sx} x2={sx} y1={top - 10} y2={axisY} stroke={C.muted} strokeWidth={3} strokeDasharray="4 8" opacity={sameO} />
      {/* two lines: C solid (neighbors), B dashed (inspectors). Both are our model, so both are cyan, told apart by line style and direct labels */}
      <path d={path('C')} stroke={C.teal} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={path('B')} stroke={C.teal} strokeWidth={6} fill="none" strokeDasharray="2 16" strokeLinecap="round" opacity={0.95} />
      {k >= 1 && R.map((r) => <g key={r.c} opacity={1 - 0.6 * cheap}><circle cx={lx(r.c)} cy={yv(r.C)} r={8} fill={C.teal} /><circle cx={lx(r.c)} cy={yv(r.B)} r={8} fill={C.bg} stroke={C.teal} strokeWidth={4} /></g>)}
      {sameO > 0 ? <><circle cx={sx} cy={yv(valAt(cAt(sx), 'C'))} r={12} fill={C.teal} opacity={sameO} /><circle cx={sx} cy={yv(valAt(cAt(sx), 'B'))} r={12} fill={C.bg} stroke={C.teal} strokeWidth={5} opacity={sameO} /></> : null}
      {/* the two points for this lake: vertical lines drop to the ruler */}
      <g opacity={cheap}>
        <line x1={hx} x2={hx} y1={yv(hv)} y2={axisY - 40} stroke={C.ink} strokeWidth={2} strokeDasharray="3 7" />
        <line x1={ix} x2={ix} y1={yv(iv)} y2={axisY - 40} stroke={C.ink} strokeWidth={2} strokeDasharray="3 7" />
        <circle cx={hx} cy={yv(hv)} r={16} fill={C.teal} stroke={C.ink} strokeWidth={4} />
        <circle cx={ix} cy={yv(iv)} r={16} fill={C.bg} stroke={C.ink} strokeWidth={5} />
      </g>
      {/* two icons: in P31 the neighbor sits above the left end of the ruler and the inspection boat sails along the ruler to 8 weeks; after that they follow the x-axis, and the neighbor slides right at open water */}
      {/* "neighbors and inspectors alike": both boats first flash in their positions (glow + a faint boat), then fade */}
      <circle cx={NB.x} cy={NB.y - 30} r={70} fill={LAMP} opacity={0.16 * preH} /><circle cx={X0} cy={iconY - 30} r={70} fill="#6F86A6" opacity={0.3 * preI} />
      <BoatIcon x={hoodX} y={hoodY} kind="hood" o={Math.max(hood, 0.6 * preH)} />
      <BoatIcon x={m > 0 ? mix(ix0, ix, m) : ix0} y={iconY} kind="insp" o={Math.max(insp, 0.6 * preI)} />
    </Svg>
    <T x={960} y={mix(170, 190, m)} size={44} w={800} anchor="middle">weeks of work to catch one cheater</T>
    {TICKS.map(([c, t]) => <T key={c} x={lx(c)} y={axisY + 46} size={30} mono color={(c === 0.05 ? done : c === 8 ? stopped : 0) * nbP > 0.5 ? C.ink : C.muted} anchor="middle">{t}</T>)}
    <T x={NB.x - 10} y={NB.y - 100} size={38} w={700} anchor="start" o={hood * nbP}>a neighbour, already out there</T>
    {/* small timer: runs from 0:00 to 2:00 and stops, then turns into "2 hours" */}
    <T x={SIDE.x + 80} y={SIDE.y - 4} size={34} mono w={600} color={LAMP} anchor="start" o={io(s, t0 - 0.2, t0) * (1 - done) * nbP}>{`${Math.floor(mins / 60)}:${String(Math.floor(mins % 60)).padStart(2, '0')}`}</T>
    <T x={SIDE.x + 80} y={SIDE.y - 4} size={34} mono w={600} color={LAMP} anchor="start" o={done * nbP}>2 hours</T>
    {/* "an inspector" follows the inspection boat, on its right side (while the boat is at the left end of the ruler, the neighbor boat is above it) */}
    <T x={ix0 + 72} y={iconY - 40} size={38} w={700} anchor="start" o={insp * nbP}>an inspector</T>
    {([['travel', F.travel], ['board', F.board], ['count', F.count]] as [string, number][]).map(([t, w]) => <T key={t} x={inspX(w)} y={axisY + 118} size={30} mono w={600} color={C.ink} anchor="middle" o={step(w) * nbP}>{t}</T>)}
    {/* chart stage */}
    <T x={960} y={245} size={30} color={C.muted} anchor="middle" o={m}>income, as a share of the best possible · each at its best setting</T>
    <T x={X0 - 40} y={yv(1) + 10} size={30} mono color={C.muted} anchor="end" o={m}>100%</T>
    <T x={X0 - 40} y={yv(0.5) + 10} size={30} mono color={C.muted} anchor="end" o={m}>50%</T>
    {/* right edge aligned at X1 + 210: after a 2.5% push-in it is still ≥ 4% from the right edge of the frame (left-aligned at the line end it was only 1% from the edge) */}
    <T x={X1 + 210} y={yv(valAt(32, 'C')) + 56} size={38} w={800} color={C.teal} anchor="end" o={io(s, F.expEnd - 0.5, F.expEnd)}>C · neighbours</T>
    <T x={lx(16) + 24} y={yv(valAt(16, 'B')) - 40} size={38} w={800} color={C.teal} anchor="start" o={io(s, F.expEnd - 0.5, F.expEnd)}>B · inspector</T>
    <T x={sx + 20} y={yv(0.25) + 10} size={34} w={700} anchor="start" o={sameO * (sx < 1150 ? 1 : 0)}>same price: about the same</T>
    <T x={sx - 20} y={yv(0.25) + 10} size={34} w={700} anchor="end" o={sameO * (sx >= 1150 ? 1 : 0)}>expensive: B ahead</T>
    <T x={hx + 30} y={yv(hv) + 64} size={34} w={700} anchor="start" o={cheap * (1 - slide)}>our lake: C {Math.round(valAt(0.05, 'C') * 100)}%</T>
    <T x={ix - 30} y={yv(iv) + 64} size={34} w={700} anchor="end" o={cheap}>our lake: B {Math.round(iv * 100)}%</T>
    {/* right edge at most 30 px left of B's vertical line, aligned with "our lake: B" (the dashed vertical line at 8 weeks used to run through it) */}
    <T x={Math.min(Math.max(hx - 30, X0 + 300), ix - 30)} y={yv(hv) + 64} size={34} w={700} anchor="end" o={slide}>open water: C {Math.round(hv * 100)}%</T>
    {/* the small chart's text sits above its frame (inside the frame it covered the boats once they spread out) */}
    <T x={X0 + 14} y={530} size={30} color={C.muted} anchor="start" o={openO * (1 - io(s, F.open - 0.2, F.open + 0.4))}>small lake: everyone in sight</T>
    <T x={X0 + 14} y={530} size={30} color={C.muted} anchor="start" o={io(s, F.open - 0.2, F.open + 0.4)}>open water: nobody in sight</T>
    </AbsoluteFill>
    <Badge kind="model" text="Our model · 50 runs per point" o={m} />
  </AbsoluteFill>;
}
