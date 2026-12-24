/** C41: Ostrom's lab experiment. On the left a table (8 seats, a shared pool in the middle), on the right three columns - built from tokens stacked one by one, not a bar chart.
 *  Numbers: 21% (no talking, no punishing), 37% → 9% after the cost of punishing (punishing only), 93% → 90% after costs (talking + choosing their own punishments). F10 F12 F14. Real data in lavender. */
import { useContext } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { Badge, Drift } from '../ui.tsx';

const ROUNDS: { gross: number; net: number; label: string[]; a: number; fill: number; cut: number; slow?: boolean }[] = [
  { gross: 0.21, net: 0.21, label: ['no talking,', 'no punishing'], a: 0, fill: 90, cut: 30 },
  { gross: 0.37, net: 0.09, label: ['punishing,', 'no talking'], a: 160, fill: 90, cut: 30 },
  // third column: it stacks more and more slowly, the last few tokens dropping one at a time, and is full at "kept 90%" (15.0 s = frame 450); after that a 3% slow push-in on the whole picture
  { gross: 0.93, net: 0.90, label: ['talked, and chose', 'their own punishments'], a: 340, fill: 110, cut: 0, slow: true },
];
// each round: a = start frame (against P40's word times: "21%" 2.7 s, "could punish" 5.3 s, "after paying for it" 9.2 s, "kept 9%" 10.6 s, "But groups that talked" 11.3 s, "kept 90%" 15.0 s), fill = frames to fill the column, cut = delay after filling before the cost of punishing is taken out
export const TOKENS_FRAMES = 555;
const COLX = [1060, 1330, 1600], BASE = 800, TOP = 300, TW = 150, TH = (BASE - TOP) / 50; // one token = 2%
const TABLE = { x: 470, y: 520, r: 250 };
const LAB = '#20242B';

function Column({ i, f }: { i: number; f: number }) {
  const R = ROUNDS[i], t = f - R.a, u = clamp(t / R.fill), fill = (R.slow ? 1 - (1 - u) ** 2.2 : u) * R.gross, cut = R.gross > R.net ? io(t, R.fill + R.cut, R.fill + R.cut + 40) : 0;
  const n = Math.ceil(fill * 50 - 1e-6), keep = Math.round(R.net * 50);
  return <g>
    <rect x={COLX[i] - TW / 2 - 10} y={TOP - 10} width={TW + 20} height={BASE - TOP + 20} rx={10} fill="none" stroke="#3A3F49" strokeWidth={3} strokeDasharray="6 10" />
    {Array.from({ length: n }, (_, k) => { const spent = k >= keep; // tokens spent on punishing turn into pink outlines in place, leaving a shadow of "how much there was"
      return spent && cut > 0 ? <rect key={k} x={COLX[i] - TW / 2 + 2} y={BASE - (k + 1) * TH + 2} width={TW - 4} height={TH - 4} rx={TH / 2 - 2} fill="none" stroke={C.coral} strokeWidth={2} opacity={mix(1, 0.55, cut)} />
        : <rect key={k} x={COLX[i] - TW / 2} y={BASE - (k + 1) * TH + 1} width={TW} height={TH - 2} rx={TH / 2 - 1} fill={spent && cut > 0 ? C.coral : C.lilac} />; })}
  </g>;
}

/** Table: 8 seats, the shared pool in the middle; a small stack of tokens in front of each seat. x = table center, pool = pool size, stack = tokens in front of each person, dim = tokens dimmed, take = arrows from each seat reaching into the pool */
function Table({ x, pool = 1, stack = 4, dim = 0, take = 0, seats = 1 }: { x: number; pool?: number; stack?: number; dim?: number; take?: number; seats?: number }) {
  const y = TABLE.y, r = TABLE.r;
  return <g>
    <circle cx={x} cy={y} r={r} fill="#2A2F38" stroke="#3B414C" strokeWidth={4} />
    <circle cx={x} cy={y} r={92 * pool} fill="#1B1F25" stroke={C.lilac} strokeWidth={4} strokeDasharray="8 8" />
    {Array.from({ length: 8 }, (_, s) => { const a = (s / 8) * Math.PI * 2 - Math.PI / 2, sx = x + Math.cos(a) * (r + 52), sy = y + Math.sin(a) * (r + 52), px = x + Math.cos(a) * (r - 62), py = y + Math.sin(a) * (r - 62), so = clamp(seats * 8 - s);
      return <g key={s} opacity={so}><circle cx={sx} cy={sy} r={30} fill="#4A505C" />
        {take > 0 ? <line x1={x + Math.cos(a) * (r - 100)} y1={y + Math.sin(a) * (r - 100)} x2={x + Math.cos(a) * mix(r - 100, 96 * pool, take)} y2={y + Math.sin(a) * mix(r - 100, 96 * pool, take)} stroke={C.coral} strokeWidth={6} strokeLinecap="round" /> : null}
        <g>{Array.from({ length: Math.ceil(stack) }, (_, k) => <ellipse key={k} cx={px} cy={py - k * 7} rx={20} ry={8} fill={C.lilac} opacity={0.85 * mix(1, 0.4, dim) * clamp(stack - k)} />)}</g></g>; })}
  </g>;
}

/** C40: P39 (7.9 s) "She also tested it in a lab" 0–1.3 s, "Groups of eight shared a pool of money that worked like our lake" 1.8–4.5 s,
 *  "Take too much together and everyone earns less" 5.0–7.2 s. Illustration: everyone takes more from the pool (pink arrows), the pool shrinks, and the tokens in front of each person actually get fewer and dimmer.
 *  In the last 0.6 s the table slides to its C41 position (x 470), continuing into C41's frame 0. */
export const LAB_FRAMES = 258;
export function LabShot() {
  const f = useCurrentFrame(), s = f / 30, take = io(s, 5.0, 6.0), shrink = io(s, 5.6, 7.0), slide = io(f, LAB_FRAMES - 20, LAB_FRAMES - 1);
  const x = mix(960, TABLE.x, slide), flow = lin(s, 2.6, 4.6);
  return <AbsoluteFill style={{ background: LAB }}>
    <Svg>
      <Table x={x} seats={io(s, 1.6, 2.4)} pool={mix(1, 0.55, shrink * (1 - slide))} stack={mix(4, 1.5, shrink * (1 - slide))} dim={shrink * (1 - slide)} take={take * (1 - slide)} />
      {/* the pool pays out: tokens go from the pool back to each seat */}
      {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, u = (flow * 2 + k / 16) % 1, show = flow > 0 && flow < 1;
        return show ? <ellipse key={k} cx={x + Math.cos(a) * mix(40, TABLE.r - 62, u)} cy={TABLE.y + Math.sin(a) * mix(40, TABLE.r - 62, u)} rx={16} ry={7} fill={C.lilac} opacity={0.9} /> : null; })}
    </Svg>
    <T x={x} y={TABLE.y} size={30} mono w={600} color={C.lilac} anchor="middle" o={io(s, 2.6, 3.0)}>pool</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.2, 0.6) * (1 - io(s, 1.7, 2.0))}>The same idea, in a lab</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 1.9, 2.3) * (1 - io(s, 4.8, 5.1))}>Groups of eight share a pool of real money</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 5.0, 5.4) * (1 - slide)}>Take too much together: everyone earns less</T>
    <T x={x} y={150} size={40} w={800} anchor="middle" o={slide}>groups of eight, real money</T>
    <T x={1500} y={TABLE.y} size={30} color={C.lilac} anchor="middle" o={io(s, 3.6, 4.1) * (1 - slide)}>works like our lake</T>
    <Badge kind="real" text="Real experiment · Ostrom, Gardner & Walker 1994" o={io(s, 0.3, 0.8)} />
  </AbsoluteFill>;
}

export function TokensShot() {
  const f = useCurrentFrame();
  const active = ROUNDS.reduce((a, r, i) => (f >= r.a ? i : a), 0), R = ROUNDS[active], t = f - R.a;
  const flow = lin(t, 0, R.fill); // tokens flow from the pool to the column
  const fly = (t + 30 * useContext(Drift)) / R.fill; // tokens in flight follow real time: during the pause added inside P40 the column stops growing but tokens keep flying one by one (before this fix they hung in mid-air during the pause)
  const R3 = ROUNDS[2], z = 1 + 0.03 * io(f, R3.a + R3.fill, TOKENS_FRAMES);
  return <AbsoluteFill style={{ background: LAB }}>
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
    <Svg>
      <Table x={TABLE.x} />
      {/* tokens go from the seats into the pool, then fly from the pool to the current column */}
      {Array.from({ length: 10 }, (_, k) => { const u = (fly * 3 + k / 10) % 1, show = flow > 0 && flow < 1; const sx = TABLE.x, sy = TABLE.y, ex = COLX[active], ey = BASE - 40;
        const x = mix(sx, ex, u), y = mix(sy, ey, u) - Math.sin(u * Math.PI) * 160; return show ? <ellipse key={k} cx={x} cy={y} rx={16} ry={7} fill={C.lilac} opacity={0.9} /> : null; })}
      <g opacity={lin(f, 0, 12)}><line x1={COLX[0] - 110} x2={COLX[2] + 110} y1={BASE + 2} y2={BASE + 2} stroke="#4A505C" strokeWidth={3} />
      <line x1={COLX[0] - 110} x2={COLX[2] + 110} y1={TOP} y2={TOP} stroke="#3A3F49" strokeWidth={2} strokeDasharray="4 10" />
      {ROUNDS.map((_, i) => <Column key={i} i={i} f={f} />)}</g>
    </Svg>
    <T x={TABLE.x} y={TABLE.y} size={30} mono w={600} color={C.lilac} anchor="middle">pool</T>
    <T x={TABLE.x} y={150} size={40} w={800} anchor="middle">groups of eight, real money</T>
    <T x={COLX[2] + 120} y={TOP} size={28} mono color={C.muted} anchor="start" o={lin(f, 0, 12)}>100%</T>
    {ROUNDS.map((r, i) => { const t2 = f - r.a, FILL = r.fill, CUT = r.cut, shown = lin(t2, FILL - 10, FILL) > 0; return <g key={i}>
      <T x={r.gross - r.net > 0.1 ? COLX[i] + TW / 2 + 22 : COLX[i]} y={BASE - r.net * (BASE - TOP) - (r.gross - r.net > 0.1 ? 14 : 40)} size={44} mono w={600} color={C.ink} anchor={r.gross - r.net > 0.1 ? 'start' : 'middle'} o={r.gross > r.net ? lin(t2, FILL + CUT + 40, FILL + CUT + 55) : lin(t2, FILL - 10, FILL)}>{Math.round(r.net * 100)}%</T>
      {r.gross - r.net > 0.1 ? <T x={COLX[i]} y={BASE - r.gross * (BASE - TOP) - 30} size={28} w={700} color={C.coral} anchor="middle" o={lin(t2, FILL + CUT, FILL + CUT + 20)}>spent on punishing</T> : null}
      <T x={COLX[i]} y={BASE + 40} size={28} color={C.muted} anchor="middle" o={shown ? 1 : 0}>{r.label[0]}</T>
      <T x={COLX[i]} y={BASE + 76} size={28} color={C.muted} anchor="middle" o={shown ? 1 : 0}>{r.label[1]}</T></g>; })}
    <T x={1330} y={230} size={30} color={C.muted} anchor="middle" o={lin(f, 0, 12)}>share of what the pool could have paid, after costs</T>
    </AbsoluteFill>
    <Badge kind="real" text="Real experiment · Ostrom, Gardner & Walker 1994" />
  </AbsoluteFill>;
}
