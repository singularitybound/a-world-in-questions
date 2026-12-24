/** Chapter 8 The real world (C35, C38, C39, C42–C45; C36 and C37 are in Alanya.tsx, C40 and C41 in Tokens.tsx).
 *  Frame 0 of each shot = start of that paragraph of the final narration; beats are aligned to Whisper word times.
 *  The real world is always labeled in lavender on a warm paper surface; our model is cyan; income amber; losses pink. */
import { useContext } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { Badge, Drift } from '../ui.tsx';
import { DATA } from '../hero.ts';

const FPS = 30;
/** Interpolate between two #RRGGBB colors */
const mix3 = (a: string, b: string, u: number) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
const PAPER = '#E6DFD2', INK = '#1E2228', GREY = '#B9B2A5';

// ── desk + case cards ────────────────────────────────────────────────────────────
export const Desk = () => <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #3A3029 0%, #2A231E 60%, #1C1814 100%)' }}>
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M0,${40 + i * 60} C480,${30 + i * 60 + (i % 3) * 14} 1440,${52 + i * 60 - (i % 2) * 16} 1920,${40 + i * 60}`} stroke="#463A31" strokeWidth={2} fill="none" opacity={0.5} />)}</svg>
</div>;

const CARDS: { place?: string; where?: string; kind: string }[] = [
  { place: 'Alanya', where: 'Turkey', kind: 'inshore fishery' },
  { place: 'Törbel', where: 'Switzerland', kind: 'alpine pasture' },
  { kind: 'irrigation' }, { kind: 'groundwater' }, { kind: 'forest' }, { kind: 'fishery' },
];
export const BIG_CARD = { x: 960, y: 540, w: 900, h: 570 }; // rectangle shared by C35's last frame and C36's frame 0
/** One case card centered at (x, y), base size 300×190, scaled by s */
export function CardFace({ i, x, y, s = 1, rot = 0, o = 1 }: { i: number; x: number; y: number; s?: number; rot?: number; o?: number }) {
  const c = CARDS[i];
  return <div style={{ position: 'absolute', left: x - 150, top: y - 95, width: 300, height: 190, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: '50% 50%', opacity: o, background: PAPER, borderRadius: 6, boxShadow: '0 14px 40px rgba(0,0,0,.45)', padding: '20px 24px', boxSizing: 'border-box', fontFamily: SANS, color: INK }}>
    {c.place ? <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1.05 }}>{c.place}</div> : <div style={{ height: 14, width: '70%', background: GREY, borderRadius: 3, marginTop: 10 }} />}
    {c.where ? <div style={{ fontSize: 28, fontWeight: 600, color: '#4A4F58', marginTop: 4 }}>{c.where}</div> : <div style={{ height: 12, width: '45%', background: GREY, borderRadius: 3, marginTop: 14 }} />}
    <div style={{ position: 'absolute', left: 24, bottom: 18, fontSize: 28, fontWeight: 600, color: '#6B5E8C' }}>{c.kind}</div>
  </div>;
}

/** C35: first half of P35 (0–7.3 s). Case cards are dealt onto the desk one by one; the name appears at "political scientist"; at the end it pushes in on the Alanya card */
export const C35_FRAMES = 220;
export function CaseCards() {
  const f = useCurrentFrame(), push = io(f, 176, 219);
  const grid = (k: number) => ({ x: 620 + (k % 3) * 340, y: 440 + Math.floor(k / 3) * 250, r: [-3, 2, -1.5, 2.5, -2, 1.2][k] });
  return <AbsoluteFill>
    <Desk />
    {CARDS.map((_, k) => { const a = 6 + k * 12, u = io(f, a, a + 18), g = grid(k);
      if (k === 0) return null;
      return <CardFace key={k} i={k} x={mix(960 + (k - 2) * 60, g.x, u)} y={mix(1320, g.y, u)} rot={mix(18 - k * 7, g.r, u)} o={1 - io(f, 174, 196)} />; })}
    {(() => { const g = grid(0), u = io(f, 6, 24); return <CardFace i={0} x={mix(mix(900, g.x, u), BIG_CARD.x, push)} y={mix(mix(1320, g.y, u), BIG_CARD.y, push)} rot={mix(mix(18, g.r, u), 0, push)} s={mix(1, BIG_CARD.w / 300, push)} />; })()}
    <T x={960} y={158} size={48} w={800} anchor="middle" o={io(f, 80, 95) * (1 - io(f, 172, 186))}>Elinor Ostrom · political scientist</T>
    <T x={960} y={215} size={34} color={C.lilac} anchor="middle" o={io(f, 136, 150) * (1 - io(f, 172, 186))}>cases collected from all over the world</T>
    <Badge kind="real" text="Ostrom 1990, Governing the Commons" o={io(f, 20, 35) * (1 - io(f, 180, 195))} />
  </AbsoluteFill>;
}

// ── C38 Törbel alpine pasture ───────────────────────────────────────────────────────
/** P37 (12.7 s): "Törbel" 1.1 s, "1517" 3.0 s, "No one may send more cows…" 4.4–8.4 s, "at least five centuries" 11.4 s */
export const C38_FRAMES = 402;
const HOUSES = [{ x: 1040, hay: 3, cows: 3 }, { x: 1270, hay: 2, cows: 3 }, { x: 1500, hay: 4, cows: 4 }];
// the last stretch of the path ends at the left eave of the middle house, with the bend moved 50 px left to avoid "hay for 2" (it used to be [1270, 740], [1110, 650])
const PATH = [[1222, 744], [1060, 650], [1390, 560], [1190, 470], [1420, 390]] as const;
const along = (u: number) => { const n = PATH.length - 1, k = Math.min(n - 1, Math.floor(u * n)), v = u * n - k; return { x: mix(PATH[k][0], PATH[k + 1][0], v), y: mix(PATH[k][1], PATH[k + 1][1], v) }; };
const Cow = ({ x, y, o = 1, flip = false, step = 0 }: { x: number; y: number; o?: number; flip?: boolean; step?: number }) => <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`} opacity={o}>
  {[-11, 9].map((lx, i) => <rect key={i} x={lx + (i ? -step : step)} y={6} width={4} height={13} fill="#3A332C" />)}
  <ellipse cx={0} cy={0} rx={19} ry={11} fill="#E3D8C6" stroke="#2A2621" strokeWidth={2} /><ellipse cx={-4} cy={-2} rx={6} ry={5} fill="#5A4A3A" />
  <circle cx={20} cy={-7} r={7} fill="#E3D8C6" stroke="#2A2621" strokeWidth={2} /></g>;
const Bale = ({ x, y, o = 1 }: { x: number; y: number; o?: number }) => <g opacity={o}><rect x={x - 24} y={y - 10} width={48} height={20} rx={5} fill="#C9A85A" stroke="#7A6230" strokeWidth={2} /><line x1={x - 8} x2={x - 8} y1={y - 10} y2={y + 10} stroke="#7A6230" strokeWidth={2} /><line x1={x + 8} x2={x + 8} y1={y - 10} y2={y + 10} stroke="#7A6230" strokeWidth={2} /></g>;

export function AlpPasture() {
  const f = useCurrentFrame(), s = f / FPS;
  const page = io(s, 2.2, 3.2), walk0 = 4.4, tags = io(s, 6.2, 6.8), line = io(s, 8.9, 9.4);
  const cows: JSX.Element[] = []; let n = 0;
  HOUSES.forEach((h, hi) => { for (let j = 0; j < h.cows; j++) {
    const up = j < h.hay, d = walk0 + n * 0.32, u = io(s, d, d + 3.0), home = { x: h.x + 34 + j * 30, y: 858 - (j % 2) * 10 };
    let p: { x: number; y: number };
    if (up) { const gate = { x: PATH[0][0], y: PATH[0][1] }, w = clamp(u * 1.25), top = { x: 1330 + ((n * 97) % 300), y: 330 + ((n * 37) % 60) };
      p = w < 0.2 ? { x: mix(home.x, gate.x, w / 0.2), y: mix(home.y, gate.y, w / 0.2) } : w < 0.92 ? along((w - 0.2) / 0.72) : { x: mix(PATH[4][0], top.x, (w - 0.92) / 0.08), y: mix(PATH[4][1], top.y, (w - 0.92) / 0.08) }; }
    else { const v = io(s, d, d + 1.4); p = { x: mix(home.x, 1330, v), y: mix(home.y, 774, v) }; /* the cow that stays down in the valley: same position as before */ }
    const moving = up ? u > 0 && u < 1 : s > d && s < d + 1.4;
    cows.push(<Cow key={`${hi}-${j}`} x={p.x} y={p.y} step={moving ? Math.sin(f * 0.6 + n) * 3 : 0} flip={p.x < home.x - 10} o={up || s < d + 1.4 ? 1 : 0.75} />); n++;
  } });
  const STEPS = [['1224', 'first records'], ['1483', 'association'], ['1517', 'winter rule'], ['1970s', 'still enforced']], SX = (i: number) => 250 + i * 200;
  return <AbsoluteFill style={{ background: '#1C2B2A' }}>
    <Svg o={io(f, 0, 18)}>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A2A30" /><stop offset="1" stopColor="#24382F" /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#sky)" />
      <path d="M880,520 L1060,250 L1180,380 L1330,170 L1500,330 L1640,210 L1920,470 L1920,1080 L880,1080 Z" fill="#2A3F37" />
      <path d="M1330,170 L1370,215 L1345,230 L1310,200 Z M1640,210 L1690,250 L1660,262 L1615,240 Z" fill="#C9D3CF" opacity={0.85} />
      <path d="M880,700 Q1300,600 1920,660 L1920,1080 L880,1080 Z" fill="#33503A" />
      <ellipse cx={1480} cy={355} rx={320} ry={78} fill="#4F7A45" opacity={0.95} />
      <polyline points={PATH.map(p => p.join(',')).join(' ')} fill="none" stroke="#8C7A5E" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
      {HOUSES.map((h, i) => <g key={i}><rect x={h.x - 40} y={760} width={80} height={56} fill="#6B4E36" /><path d={`M${h.x - 52},${762} L${h.x},${722} L${h.x + 52},${762} Z`} fill="#3E2D22" />
        {Array.from({ length: h.hay }, (_, k) => <Bale key={k} x={h.x - 80} y={846 - k * 22} />)}</g>)}
      {cows}
    </Svg>
    <T x={1480} y={246} size={30} color="#D9E3C8" anchor="middle" o={io(s, 0.8, 1.4)}>summer pasture</T>
    {HOUSES.map((h, i) => <T key={i} x={h.x - 40} y={690} size={28} w={700} color="#E8D49A" anchor="middle" o={tags}>{`hay for ${h.hay}`}</T>)}
    <T x={HOUSES[1].x + 40} y={900} size={28} w={700} color={C.ink} anchor="middle" o={io(s, 7.0, 7.5)}>no hay, so one cow stays down</T>
    <div style={{ position: 'absolute', left: 220, top: 220, width: 500, padding: '30px 36px', boxSizing: 'border-box', background: PAPER, color: INK, borderRadius: 6, boxShadow: '0 20px 60px rgba(0,0,0,.45)', transform: `rotate(-1.5deg) translateY(${mix(30, 0, page)}px)`, opacity: page, fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}>
      <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1 }}>1517</div>
      <div style={{ fontSize: 31, lineHeight: 1.3, marginTop: 18 }}>“no citizen could send more cows to the alp than he could feed during the winter”</div>
    </div>
    <T x={220} y={600} size={28} color={C.muted} o={page}>village rule, in Netting's translation</T>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><line x1={SX(0)} x2={SX(0) + 600 * line} y1={690} y2={690} stroke={C.lilac} strokeWidth={4} />
      {STEPS.map((_, i) => <circle key={i} cx={SX(i)} cy={690} r={9} fill={C.lilac} opacity={io(s, 9.0 + i * 0.6, 9.3 + i * 0.6)} />)}</svg>
    {STEPS.map(([y, w], i) => <g key={i}><T x={SX(i)} y={730} size={30} mono w={600} color={C.lilac} anchor="middle" o={io(s, 9.0 + i * 0.6, 9.3 + i * 0.6)}>{y}</T>
      <T x={SX(i)} y={768} size={28} color={C.muted} anchor="middle" o={io(s, 9.0 + i * 0.6, 9.3 + i * 0.6)}>{w}</T></g>)}
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.6, 1.2) * (1 - io(s, 4.0, 4.4))}>Törbel, a village in the Swiss Alps</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 4.2, 4.6) * (1 - io(s, 8.6, 9.0))}>Only as many cows as you can feed all winter</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 8.8, 9.2)}>The same pastures, run this way for centuries</T>
    <Badge kind="real" text="Field case · Törbel (Netting; Ostrom 1990)" />
  </AbsoluteFill>;
}

// ── C39 Nobel Prize ──────────────────────────────────────────────────────────────
/** P38 (5.9 s): "2009" 0.2 s, "first woman" 2.9 s, "Nobel Prize in Economics" 4.1 s */
export const C39_FRAMES = 198;
export function NobelCard() {
  const f = useCurrentFrame(), s = f / FPS, a = io(s, 0, 0.6), L = (t: number) => io(s, t, t + 0.4);
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', left: 510, top: 250, width: 900, height: 470, background: '#1A1F27', border: `2px solid ${C.lilac}`, borderRadius: 16, transform: `translateY(${mix(40, 0, a)}px)`, opacity: a, boxShadow: '0 30px 90px rgba(0,0,0,.5)' }} />
    <T x={960} y={330} size={96} mono w={600} color={C.lilac} anchor="middle" o={L(0.2)}>2009</T>
    <T x={960} y={430} size={44} w={600} anchor="middle" o={L(0.5)}>Nobel Prize in Economic Sciences</T>
    <T x={960} y={530} size={66} w={800} anchor="middle" o={L(1.0)}>Elinor Ostrom</T>
    <T x={960} y={600} size={32} color={C.muted} anchor="middle" o={L(1.4)}>political scientist · shared with Oliver Williamson</T>
    <T x={960} y={672} size={38} w={700} color={C.lilac} anchor="middle" o={L(2.9)}>the first woman to win it</T>
    <Badge kind="real" text="nobelprize.org" o={a} />
  </AbsoluteFill>;
}

// ── C42 same score, different setup ────────────────────────────────────────────────
/** P41 (13.0 s): "same score … different setup" 0–3.0 s, "our simulated fishers don't care" 5.4 s, "Her real people did." 8.0 s, "chose their own punishments" 11.4 s */
export const C42_FRAMES = 411;
const LAB = [{ v: 0.21, l: ['no talking,', 'no punishing'] }, { v: 0.09, l: ['punishing,', 'no talking'] }, { v: 0.90, l: ['talked, own', 'punishments'] }]; // same wording as C40 / C41
const MODEL = [{ k: 'A', v: Math.max(0, DATA.seeds50.A.longRent), l: 'no rules' }, { k: 'B', v: DATA.seeds50.B.longRent, l: 'agency' }, { k: 'C', v: DATA.seeds50.C.longRent, l: 'own rules' }];
export function SameScore() {
  const f = useCurrentFrame(), s = f / FPS, BASE = 760, H = 400, glow = io(s, 8.0, 8.6);
  const LX = [400, 610, 820], RX = [1100, 1300, 1500];
  return <AbsoluteFill style={{ background: C.bg }}>
    <Svg>
      <line x1={960} x2={960} y1={260} y2={840} stroke={C.line} strokeWidth={3} strokeDasharray="8 10" />
      <line x1={300} x2={900} y1={BASE + 2} y2={BASE + 2} stroke="#4A505C" strokeWidth={3} /><line x1={1010} x2={1600} y1={BASE + 2} y2={BASE + 2} stroke="#4A505C" strokeWidth={3} />
      <line x1={300} x2={1600} y1={BASE - H} y2={BASE - H} stroke="#3A3F49" strokeWidth={2} strokeDasharray="4 10" />
      {LAB.map((c, i) => { const n = Math.round(c.v * 50), TH = H / 50; return <g key={i}>
        {i === 2 ? <rect x={LX[i] - 74} y={BASE - n * TH - 14} width={148} height={n * TH + 22} rx={14} fill="none" stroke={C.lilac} strokeWidth={4} opacity={glow} /> : null}
        {Array.from({ length: n }, (_, k) => <rect key={k} x={LX[i] - 60} y={BASE - (k + 1) * TH + 1} width={120} height={TH - 2} rx={TH / 2 - 1} fill={C.lilac} opacity={i === 2 ? 1 : mix(1, 0.55, glow)} />)}</g>; })}
      {MODEL.map((c, i) => { const n = c.v * 10, CH = H / 10, a = io(s, 0.6 + i * 0.3, 1.2 + i * 0.3); return <g key={i}>
        {Array.from({ length: Math.ceil(n - 1e-6) }, (_, k) => { const part = Math.min(1, n - k); return <g key={k} opacity={a}><rect x={RX[i] - 60} y={BASE - k * CH - CH * part + 2} width={120} height={CH * part - 4} rx={4} fill={C.amber} opacity={0.9} /><line x1={RX[i] - 60} x2={RX[i] + 60} y1={BASE - k * CH - CH * part / 2} y2={BASE - k * CH - CH * part / 2} stroke="#8A6420" strokeWidth={2} opacity={part > 0.5 ? 0.6 : 0} /></g>; })}</g>; })}
    </Svg>
    <T x={610} y={255} size={30} w={700} color={C.lilac} anchor="middle">REAL EXPERIMENT · groups of eight</T>
    <T x={1300} y={255} size={30} w={700} color={C.teal} anchor="middle">OUR MODEL · 50 lakes each</T>
    <T x={1625} y={BASE - H} size={28} mono color={C.muted} anchor="start">100%</T>
    {LAB.map((c, i) => <g key={i}><T x={LX[i]} y={BASE - c.v * H - 48} size={40} mono w={600} color={C.ink} anchor="middle">{Math.round(c.v * 100)}%</T>
      {[0, 1].map(j => <T key={j} x={LX[i]} y={BASE + 36 + j * 34} size={28} w={i === 2 ? mix(400, 800, io(s, 11.2, 11.7)) : 400} color={i === 2 ? mix3(C.muted, C.lilac, io(s, 11.2, 11.7)) : C.muted} anchor="middle">{c.l[j]}</T>)}</g>)}
    {MODEL.map((c, i) => { const a = io(s, 0.6 + i * 0.3, 1.2 + i * 0.3); return <g key={i}><T x={RX[i]} y={BASE - c.v * H - 34} size={40} mono w={600} color={C.ink} anchor="middle" o={a}>{Math.round(c.v * 100)}%</T>
      <T x={RX[i]} y={BASE + 36} size={30} mono w={700} color={C.ink} anchor="middle" o={a}>{c.k}</T><T x={RX[i]} y={BASE + 70} size={28} color={C.muted} anchor="middle" o={a}>{c.l}</T></g>; })}
    <T x={960} y={150} size={44} w={800} anchor="middle" o={1 - io(s, 5.0, 5.4)}>Same score, different setup</T>
    <T x={960} y={204} size={28} color={C.muted} anchor="middle" o={1 - io(s, 5.0, 5.4)}>lab: groups of eight, tokens, one session · model: 20 boats, 50 years</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 5.2, 5.6) * (1 - io(s, 7.8, 8.2))}>Our fishers don't care who wrote the rules</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 8.0, 8.4)}>Her real people did</T>
    <T x={960} y={890} size={28} color={C.muted} anchor="middle">lab: Ostrom, Gardner & Walker 1994 · model: each regime at its best setting</T>
  </AbsoluteFill>;
}

// ── C43 Hardin 1968 and 1998 ──────────────────────────────────────────────────
/** P42 (13.0 s): "one word" 5.0 s, "Unmanaged" 6.3 s, "Free-for-all … ruined" 7.1–8.7 s, "Managed ones … may fail" 9.4–12.3 s */
export const C43_FRAMES = 411;
export function TwoPapers() {
  const f = useCurrentFrame(), s = f / FPS, p2 = io(s, 0.3, 1.4), mark = io(s, 4.4, 4.9), fly = io(s, 5.9, 6.6), ins = io(s, 6.5, 7.0);
  const page = (left: number, o = 1, dx = 0, rot = 0): React.CSSProperties => ({ position: 'absolute', left: left + dx, top: 200, width: 640, height: 470, background: PAPER, color: INK, borderRadius: 6, padding: '50px 56px', boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,.45)', opacity: o, transform: `rotate(${rot}deg)`, fontFamily: SANS });
  const W0 = { x: 1290, y: 560 }, W1 = { x: 560, y: 368 }; // position of "unmanaged" on the 1998 page → where it is inserted into the 1968 title
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={page(240, 1, 0, -1.2)}>
      <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 2, color: '#5A5F68' }}>SCIENCE · 1968</div>
      <div style={{ height: 4, background: INK, margin: '18px 0 30px' }} />
      <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.06, letterSpacing: -1 }}>The Tragedy of the <span style={{ display: 'inline-block', maxWidth: mix(0, 360, ins), overflow: 'hidden', verticalAlign: 'bottom', whiteSpace: 'nowrap', color: '#6B4FC0' }}>Unmanaged&nbsp;</span>Commons</div>
      <div style={{ fontSize: 30, fontWeight: 600, marginTop: 26 }}>Garrett Hardin</div>
    </div>
    <div style={page(1040, p2, mix(700, 0, p2), mix(8, 1.4, p2))}>
      <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 2, color: '#5A5F68' }}>SCIENCE · 1998</div>
      <div style={{ height: 4, background: INK, margin: '18px 0 30px' }} />
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1 }}>Extensions of “The Tragedy of the Commons”</div>
      <div style={{ fontSize: 30, fontWeight: 600, marginTop: 20 }}>Garrett Hardin</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 30 }}><div style={{ height: 12, width: 120, background: GREY, borderRadius: 3 }} />
        <div style={{ fontSize: 34, fontWeight: 700, padding: '2px 10px', border: `3px solid ${mark > 0 ? '#6B4FC0' : 'transparent'}`, borderRadius: 6, opacity: 1 - fly * 0.7 }}>unmanaged</div><div style={{ height: 12, flex: 1, background: GREY, borderRadius: 3 }} /></div>
      {[100, 84].map((w, i) => <div key={i} style={{ height: 12, background: GREY, marginTop: 18, width: `${w}%`, borderRadius: 3 }} />)}
    </div>
    <T x={mix(W0.x, W1.x, fly)} y={mix(W0.y, W1.y, fly) - Math.sin(fly * Math.PI) * 120} size={mix(34, 60, fly)} w={800} color={C.lilac} anchor="middle" o={fly > 0 && ins < 1 ? 1 - ins : 0}>Unmanaged</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 2.6, 3.0) * (1 - io(s, 6.8, 7.1))}>His biggest mistake: leaving out one word</T>
    <T x={560} y={760} size={36} w={700} color={C.coral} anchor="middle" o={io(s, 7.1, 7.6)}>free-for-all: ruined</T>
    <T x={1360} y={760} size={36} w={700} color={C.ink} anchor="middle" o={io(s, 9.4, 9.9)}>managed:</T>
    <T x={1360} y={812} size={32} color={C.ink} anchor="middle" o={io(s, 10.6, 11.1)}>“Either one may work; either one may fail.”</T>
    <Badge kind="real" text="Hardin 1968, 1998 · Science" />
  </AbsoluteFill>;
}

// ── C44 tradable catch shares ─────────────────────────────────────────────────────
/** P43 (15.3 s): "private shares of the catch" 2.9 s, "bought and sold" 4.7 s, "about half as likely to have collapsed" 7.4–8.6 s,
 *  "the authors warn" 9.6 s, "Our model doesn't test that idea" 12.9 s. Bar length only means "about half", no scale drawn (the paper's exact ratio is not recorded in our facts). */
export const C44_FRAMES = 480;
export function CatchShares() {
  const f = useCurrentFrame(), s = f / FPS, tiles = io(s, 0.6, 1.4), sold = io(s, 4.6, 5.6), bars = io(s, 6.0, 6.8), half = io(s, 7.4, 8.4), warn = io(s, 9.5, 10.0), ours = io(s, 12.9, 13.4);
  const TX = (k: number) => 600 + k * 74, OWN = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
  return <AbsoluteFill style={{ background: C.bg }}>
    <Svg>
      <rect x={TX(0) - 40} y={262} width={74 * 10 + 6} height={76} rx={10} fill="none" stroke={C.line} strokeWidth={3} opacity={tiles} />
      {OWN.map((_, k) => { const moving = k === 3, y = 300 - (moving ? Math.sin(sold * Math.PI) * 70 : 0);
        return <rect key={k} x={TX(k) - 32} y={y - 30} width={64} height={60} rx={8} fill={moving && sold > 0 && sold < 1 ? '#F4EFE6' : '#E9E4DA'} opacity={tiles * 0.92} />; })}
      {/* one quota share sold to boat 5: the share lifts up and changes owner, and the amber money moves the other way */}
      <circle cx={mix(TX(9), TX(3), sold)} cy={390 - Math.sin(sold * Math.PI) * 40} r={16} fill={C.amber} opacity={sold > 0 && sold < 1 ? 1 : 0} />
      <rect x={720} y={512} width={620 * bars} height={44} rx={6} fill={C.coral} opacity={0.9} />
      <rect x={720} y={592} width={620 * bars * mix(1, 0.5, half)} height={44} rx={6} fill={C.coral} opacity={0.9} />
      <rect x={720} y={592} width={620 * bars} height={44} rx={6} fill="none" stroke={C.coral} strokeWidth={2} strokeDasharray="6 8" opacity={half * 0.6 * (1 - warn * 0.4)} />
    </Svg>
    {OWN.map((o, k) => <T key={k} x={TX(k)} y={370} size={28} mono w={600} color={C.lilac} anchor="middle" o={tiles}>{k === 3 ? (sold > 0.5 ? 5 : o) : o}</T>)}
    <T x={TX(0) - 60} y={300} size={28} color={C.muted} anchor="end" o={tiles}>catch</T>
    <T x={700} y={534} size={30} color={C.ink} anchor="end" o={bars}>without catch shares</T>
    <T x={700} y={614} size={30} color={C.ink} anchor="end" o={bars}>with catch shares</T>
    <T x={720 + 310 + 20} y={614} size={30} w={700} color={C.coral} anchor="start" o={half}>about half</T>
    <T x={960} y={690} size={28} color={C.muted} anchor="middle" o={bars}>share of fisheries collapsed by 2003 · 11,135 fisheries, 1950–2003</T>
    <T x={960} y={770} size={32} color={C.lilac} anchor="middle" o={warn}>The authors' warning: they may have been in better shape to begin with</T>
    <div style={{ position: 'absolute', left: 960, top: 850, transform: 'translate(-50%,-50%)', opacity: ours, border: `3px solid ${C.teal}`, borderRadius: 999, padding: '6px 26px', color: C.teal, fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>not tested in our model</div>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 2.8, 3.2) * (1 - io(s, 6.6, 7.0))}>Private shares of the catch, bought and sold</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 6.8, 7.2)}>About half as likely to have collapsed</T>
    <Badge kind="real" text="Costello, Gaines & Lynham 2008, Science" />
  </AbsoluteFill>;
}

// ── C45 three keys ─────────────────────────────────────────────────────────────
/** P44 (11.6 s): "private, government and community" 2.3–4.1 s, "all succeeded" 4.9–5.1 s, "all failed" 6.3–6.7 s, "any single cure" 9.0 s, "including her own" 10.4 s */
export const C45_FRAMES = 393; // includes the 1.5 s between chapters 8 and 9
const Key = ({ x, y, o = 1, sw = 0 }: { x: number; y: number; o?: number; sw?: number }) => <g transform={`translate(${x},${y}) rotate(${sw})`} opacity={o} stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round">
  <circle cx={0} cy={-90} r={46} /><line x1={0} y1={-44} x2={0} y2={120} /><line x1={0} y1={80} x2={30} y2={80} /><line x1={0} y1={110} x2={24} y2={110} /></g>;
export function Keys() {
  const f = useCurrentFrame(), fa = f + 30 * useContext(Drift), s = f / FPS, KX = [560, 960, 1360], NAMES = ['private', 'government', 'community'], ok = io(s, 4.9, 5.3), bad = io(s, 6.3, 6.7), none = io(s, 8.8, 9.4);
  return <AbsoluteFill style={{ background: C.bg }}>
    <Svg>
      {KX.map((x, i) => <Key key={i} x={x} y={430} o={io(s, 2.2 + i * 0.6, 2.6 + i * 0.6) * mix(1, 0.45, none)} sw={Math.sin(fa / 20 + i) * 3} />)}
      {KX.map((x, i) => <g key={i}><path d={`M${x - 78},${700} l16,18 l30,-38`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ok * mix(1, 0.45, none)} />
        <path d={`M${x + 40},${682} l32,32 M${x + 72},${682} l-32,32`} stroke={C.coral} strokeWidth={8} strokeLinecap="round" opacity={bad * mix(1, 0.45, none)} /></g>)}
    </Svg>
    {KX.map((x, i) => <T key={i} x={x} y={620} size={36} w={700} anchor="middle" o={io(s, 2.2 + i * 0.6, 2.6 + i * 0.6) * mix(1, 0.45, none)}>{NAMES[i]}</T>)}
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 1.6, 2.0) * (1 - io(s, 4.6, 4.9))}>Who should own a commons?</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 4.8, 5.1) * (1 - io(s, 8.6, 8.9))}>All have succeeded. All have failed.</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 8.8, 9.2)}>No single cure</T>
    <T x={960} y={820} size={38} w={700} color={C.lilac} anchor="middle" o={io(s, 10.3, 10.8)}>including her own</T>
    <Badge kind="real" text="Feeny et al. 1990 · Ostrom, Janssen & Anderies 2007" />
  </AbsoluteFill>;
}
