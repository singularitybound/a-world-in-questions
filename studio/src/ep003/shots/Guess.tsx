/** Chapter 2 Make your guess (C06–C08).
 *  Frame 0 of each shot = start of that paragraph of the final narration; length = actual paragraph length + 0.7 s between paragraphs (1.5 s at a chapter change; P07 also has the 2.0 s pause written in the script); beats follow Whisper word times.
 *  C06 continues from C05's camera position (LAKE_CAM, early morning, boats at the dock); C07 is C06's last frame plus a progress bar; C08 is the title card, ending with a fade to the background color (chapter change). */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { lakeAt } from '../hero.ts';
import { projector, DOCK, RX, RZ, type Cam, type LakeState } from '../lake.ts';

const FPS = 30;
/** Film title. C08 sets it on two lines without shrinking the font */
export const TITLE_LINES = ['A 500-Year-Old Rule', 'for Sharing Anything'] as const;
export const TITLE = TITLE_LINES.join(' ');
const LAKE_CAM: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: 36, dist: 35, fov: 24 };
/** Leave the right 40% for the option cards */
export const LEFT_CAM: Cam = { x: 9, y: -0.2, z: -1.0, yaw: 0, pitch: 38, dist: 50, fov: 24 }; // lake center x ≈ 510, the agency building on the right shore x ≈ 1035, not covered by the cards
const camMix = (a: Cam, b: Cam, u: number): Cam => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), yaw: mix(a.yaw, b.yaw, u), pitch: mix(a.pitch, b.pitch, u), dist: mix(a.dist, b.dist, u), fov: 24 });

// ── small icons for the option cards (neutral colors, not the film's meaningful ones; C's window light is warm white, like the boat lamps on the lake) ─────────
const Shore = () => <g><path d="M-52,18 Q0,-6 52,18" fill="none" stroke="#43493F" strokeWidth={8} strokeLinecap="round" />
  {[-30, 0, 30].map((x, k) => <path key={k} d={`M${x - 14},${-8 + k * 3} L${x + 8},${-8 + k * 3} Q${x + 15},${-4 + k * 3} ${x + 8},${k * 3} L${x - 14},${k * 3} Z`} fill="#8E9BAE" />)}</g>;
const Agency = () => <g><rect x={-34} y={-22} width={58} height={40} fill="#6A7280" /><rect x={-38} y={-26} width={66} height={6} fill="#4A515C" />
  <line x1={36} x2={36} y1={18} y2={-40} stroke="#9AA2AE" strokeWidth={3} /><rect x={37} y={-40} width={22} height={14} fill="#6F86A6" /></g>;
const Meeting = () => <g><rect x={-34} y={-14} width={68} height={34} fill="#5A5F6B" /><path d="M-44,-12 L0,-42 L44,-12 Z" fill="#7D6A5A" /><rect x={-14} y={-6} width={28} height={14} fill="#FFE9B8" /></g>;
const Lock = ({ x, y, o }: { x: number; y: number; o: number }) => <g opacity={o} transform={`translate(${x},${y})`}>
  <path d="M-12,-4 L-12,-14 A12,12 0 0 1 12,-14 L12,-4" fill="none" stroke={C.ink} strokeWidth={4} /><rect x={-17} y={-5} width={34} height={26} rx={5} fill={C.ink} /></g>;

const CARD = { x: 1100, w: 760, h: 186, ys: [330, 545, 760] };
type Opt = { k: string; title: string; sub: string; sub2?: string; icon: () => any };
const OPTS: Opt[] = [
  { k: 'A', title: 'No rules', sub: 'fish as much as you like', icon: Shore },
  { k: 'B', title: 'An outside agency', sub: 'quota per boat · an inspector', icon: Agency },
  { k: 'C', title: 'Their own rules', sub: 'watch each other', sub2: 'small fine first, bigger if again', icon: Meeting },
];
/** slide 0…1 = card slides in; full 0…1 = text and icon appear; hl 0.45…1 = highlight; sub2 = C's second line swaps in */
function Card({ i, slide, full, hl, sub2 = 0, lock = 0 }: { i: number; slide: number; full: number; hl: number; sub2?: number; lock?: number }) {
  const o = OPTS[i], y = CARD.ys[i], x = CARD.x + (1 - slide) * 420, Icon = o.icon;
  if (slide <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: slide * hl }}>
    <div style={{ position: 'absolute', left: x, top: y - CARD.h / 2, width: CARD.w, height: CARD.h, borderRadius: 18, background: 'rgba(26,31,39,.92)', border: `2px solid ${C.line}` }} />
    <T x={x + 70} y={y} size={84} mono w={700} anchor="middle">{o.k}</T>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: full }}><g transform={`translate(${x + 200},${y + 4}) scale(1.3)`}><Icon /></g><Lock x={x + CARD.w - 46} y={y - 50} o={lock} /></svg>
    <T x={x + 300} y={y - 28} size={40} w={750} o={full}>{o.title}</T>
    <T x={x + 300} y={y + 30} size={30} color={C.muted} o={full * (1 - sub2)}>{o.sub}</T>
    {o.sub2 ? <T x={x + 300} y={y + 30} size={30} color={C.muted} o={full * sub2}>{o.sub2}</T> : null}
  </div>;
}

// ── C06 one lake, three ways (P06, 25.4 s) ─────────────────────────────
/** "Here's a lake" 0.0, "20 fishers" 0.9, "grow back every year" 2.7–3.5, "50 years" 4.7, "three different ways" 5.6–6.2, "Make your guess" 6.9,
 *  "Which village earns the most" 7.7, "A. No rules" 10.2–11.1, "B. An outside agency … quota … inspector" 13.3–17.8, "Or C" 18.3,
 *  "make their own rules" 19.1, "watch each other" 20.8, "punish cheaters" 21.8, "a little at first, and more if they do it again" 22.8–24.8 */
export const C06_FRAMES = 782;
const guessState = (s: number): { cam: Cam; st: LakeState } => {
  const L = lakeAt('A', 1, 'dawn', s);
  const out = L.out.map((_, i) => io(s, 0.9 + i * 0.07, 2.0 + i * 0.07));
  const grow = io(s, 2.4, 2.9) * (1 - io(s, 2.95, 3.8)); // the fish drop a bit, then grow back
  const ag = io(s, 14.2, 15.4) * (1 - io(s, 18.4, 19.2)), ins = io(s, 17.0, 18.0) * (1 - io(s, 18.4, 19.0));
  const meet = io(s, 19.0, 19.9) * (1 - io(s, 24.9, 25.8)), lampOn = io(s, 20.8, 21.6) * (1 - io(s, 24.9, 25.6));
  const lamps = out.map((_, i) => (i % 3 === 0 ? lampOn : 0)), cheat = out.map((_, i) => (i === 9 ? io(s, 21.8, 22.3) * (1 - io(s, 23.6, 24.2)) : 0));
  const st: LakeState = { ...L, stock: L.stock * (1 - 0.38 * grow), out, crates: 0, agency: ag, inspectors: ins > 0 ? [{ i: 9, u: ins, a: Math.min(1, ins * 3) }] : [], lamps, cheat,
    ...(meet > 0.001 ? { meeting: meet, meetingRise: meet } : {}) };
  return { cam: camMix(LAKE_CAM, LEFT_CAM, io(s, 5.5, 7.0)), st };
};
function GuessScene({ s, lock = 0 }: { s: number; lock?: number }) {
  const { cam, st } = guessState(s);
  return <><LakeStage cam={cam} st={st} /><GuessOverlay s={s} lock={lock} /></>;
}
/** The layer above the lake: text, three cards, the question; C08 uses it at the start to slide the cards away */
function GuessOverlay({ s, lock = 0, cardsOut = 0 }: { s: number; lock?: number; cardsOut?: number }) {
  const { cam } = guessState(s), p = projector(cam), dock = p(DOCK.x, 0.3, DOCK.z + DOCK.len / 2);
  // highlight: whichever option is being named, its card is fully lit and the other two dimmed; at the start and end all three are equally lit
  const ease = (k: number) => { const a = [10.2, 13.3, 18.3][k], b = [13.3, 18.3, 99][k], on = io(s, a - 0.1, a + 0.3) * (1 - io(s, b - 0.1, b + 0.3));
    const pre = 1 - io(s, 10.1, 10.5), all = io(s, 24.9, 25.5); return Math.max(on, pre, all) * 0.55 + 0.45; };
  return <>
    <T x={dock.x} y={dock.y + 70} size={36} w={700} anchor="middle" o={io(s, 1.0, 1.6) * (1 - io(s, 4.4, 5.0))}>20 fishers</T>
    <T x={p(-RX * 0.45, 0, RZ * 0.2).x} y={p(-RX * 0.45, 0, RZ * 0.2).y} size={36} w={700} color={C.ink} anchor="middle" o={io(s, 2.6, 3.1) * (1 - io(s, 4.4, 5.0))}>fish grow back</T>
    <T x={96} y={150} size={72} mono w={700} o={io(s, 4.6, 5.0) * (1 - io(s, 6.6, 7.2))}>50 years</T>
    <T x={96} y={214} size={36} color={C.muted} o={io(s, 5.6, 6.0) * (1 - io(s, 6.6, 7.2))}>three different ways</T>
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - cardsOut, transform: `translateX(${cardsOut * 500}px)` }}>
      {OPTS.map((_, k) => <Card key={k} i={k} slide={io(s, 5.6 + k * 0.3, 6.3 + k * 0.3)} full={io(s, [10.2, 13.3, 18.3][k], [10.2, 13.3, 18.3][k] + 0.5)} hl={ease(k)} sub2={k === 2 ? io(s, 22.8, 23.3) : 0} lock={lock} />)}
    </div>
    <T x={960} y={140} size={50} w={750} anchor="middle" o={io(s, 7.6, 8.2) * (1 - cardsOut)}>Which village earns the most from its lake?</T>
    <Badge kind="model" text="Our model" o={io(s, 0.3, 1.0) * (1 - io(s, 7.2, 7.6))} />
  </>;
}
export function Guess() {
  const f = useCurrentFrame(), s = f / FPS;
  return <AbsoluteFill style={{ background: C.bg }}><GuessScene s={s} /></AbsoluteFill>;
}

// ── C07 Lock it in (P07 1.0 s + 2.0 s pause) ────────────────────────
export const C07_FRAMES = 110;
const C06_END = C06_FRAMES / FPS;
export function LockIn() {
  const f = useCurrentFrame(), s = f / FPS, bar = lin(s, 0.4, 3.0);
  return <AbsoluteFill style={{ background: C.bg }}>
    <GuessScene s={C06_END + s} lock={io(s, 3.0, 3.3)} />
    <div style={{ position: 'absolute', left: 660, top: 196, width: 600, height: 10, borderRadius: 9, background: C.line, opacity: io(s, 0, 0.3) }}><div style={{ width: `${100 * bar}%`, height: 10, borderRadius: 9, background: C.ink }} /></div>
  </AbsoluteFill>;
}

// ── C08 title card (P08, 10.2 s + 1.5 s chapter change) ─────────────────────────
/** "build this lake in code" 0.4–1.4, "run it hundreds of times" 2.1–3.0, "check … against real villages" 3.6–5.6, "a Nobel Prize" 6.4–6.7,
 *  "a lab full of people playing for real money" 7.6–9.6 */
export const C08_FRAMES = 350;
const C07_END = C06_END + C07_FRAMES / FPS;
const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TILE = { cols: 12, rows: 7, w: 140, h: 84, gx: 16, gy: 18 };
const tileXY = (k: number) => { const c = k % TILE.cols, r = Math.floor(k / TILE.cols), W = TILE.cols * (TILE.w + TILE.gx) - TILE.gx, H = TILE.rows * (TILE.h + TILE.gy) - TILE.gy;
  return { x: 960 - W / 2 + c * (TILE.w + TILE.gx) + TILE.w / 2, y: 540 - H / 2 + r * (TILE.h + TILE.gy) + TILE.h / 2 }; };
const CENTER = 3 * TILE.cols + 6; // the center cell (row 4, 7th)
/** One small lake tile: water + some off-white dots (each tile has a fixed outcome, some full, some empty) */
function MiniLake({ k, o }: { k: number; o: number }) {
  const { x, y } = tileXY(k), fill = k === CENTER ? 1 : rnd(k) ** 0.7, n = Math.round(fill * 24);
  return <g opacity={o} transform={`translate(${x},${y})`}>
    <ellipse rx={TILE.w / 2 - 6} ry={TILE.h / 2 - 8} fill="#1C3446" stroke="#3A4038" strokeWidth={5} />
    {Array.from({ length: n }, (_, j) => <circle key={j} cx={(rnd(k * 31 + j) - 0.5) * (TILE.w - 40)} cy={(rnd(k * 17 + j * 3) - 0.5) * (TILE.h - 34)} r={2.6} fill={C.ink} opacity={0.9} />)}
  </g>;
}
export function TitleCard() {
  const f = useCurrentFrame(), s = f / FPS, base = guessState(C07_END + s);
  // cards slide away, camera returns to the lake center
  const back = io(s, 0, 1.0), cam = camMix(LEFT_CAM, LAKE_CAM, back);
  // code grid: sweeps across the lake from left to right (cyan = our model)
  const p = projector(cam), sweep = io(s, 0.5, 1.8), grid = (1 - io(s, 2.0, 2.6));
  const rim = Array.from({ length: 64 }, (_, k) => { const a = (k / 64) * Math.PI * 2, q = p(Math.cos(a) * RX, 0, Math.sin(a) * RZ); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(' ');
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let gx = -RX; gx <= RX + 1e-6; gx += 1.5) { const a = p(gx, 0, -RZ), b = p(gx, 0, RZ); lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }); }
  for (let gz = -RZ; gz <= RZ + 1e-6; gz += 1.5) { const a = p(-RX, 0, gz), b = p(RX, 0, gz); lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }); }
  const sx = mix(0, 1920, sweep);
  // the lake shrinks into the center cell and the cells around it grow out one by one (many runs)
  const shrink = io(s, 2.0, 3.0), tc = tileXY(CENTER), k = mix(1, TILE.w / 1300, shrink);
  // before shrinking, mask out the shore and trees and keep only the water (an elliptical mask closes in from outside the frame to the lake edge)
  const c0 = p(0, 0, 0), ex = Math.abs(p(RX, 0, 0).x - c0.x) * 1.03, ez = Math.abs(p(0, 0, RZ).y - p(0, 0, -RZ).y) / 2 * 1.06, ecy = (p(0, 0, RZ).y + p(0, 0, -RZ).y) / 2, m = io(s, 1.9, 2.4);
  const mask = `radial-gradient(ellipse ${mix(1900, ex, m)}px ${mix(1300, ez, m)}px at ${c0.x}px ${ecy}px, #000 97%, transparent 100%)`;
  const many = (j: number) => { const d = Math.hypot((j % TILE.cols) - 6, Math.floor(j / TILE.cols) - 3); return io(s, 2.5 + d * 0.09, 2.8 + d * 0.09); };
  const dim = mix(1, 0.22, io(s, 3.5, 4.2)), title = io(s, 3.6, 4.3), end = 1 - io(s, C08_FRAMES / FPS - 0.7, C08_FRAMES / FPS);
  const tags: [string, number][] = [['real villages', 5.0], ['a Nobel Prize', 6.4], ['a lab, real money', 7.8]];
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', inset: 0, opacity: (1 - io(s, 2.7, 3.1)) * end, WebkitMaskImage: mask, maskImage: mask, transformOrigin: `${c0.x}px ${ecy}px`, transform: `translate(${(tc.x - c0.x) * shrink}px, ${(tc.y - ecy) * shrink}px) scale(${k})` }}>
      <LakeStage cam={cam} st={{ ...base.st, out: base.st.out, agency: 0, inspectors: [], lamps: [], cheat: [] }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: grid }}>
        <defs><clipPath id="c08lake"><polygon points={rim} /></clipPath><clipPath id="c08sweep"><rect x={0} y={0} width={sx} height={1080} /></clipPath></defs>
        <g clipPath="url(#c08sweep)"><g clipPath="url(#c08lake)">{lines.map((l, j) => <line key={j} {...l} stroke={C.teal} strokeWidth={2} opacity={0.75} />)}</g><polygon points={rim} fill="none" stroke={C.teal} strokeWidth={3} /></g>
        {sweep > 0 && sweep < 1 ? <line x1={sx} x2={sx} y1={180} y2={900} stroke={C.teal} strokeWidth={4} opacity={0.9} /> : null}
      </svg>
    </div>
    {s < 1.0 ? <GuessOverlay s={C07_END} lock={1} cardsOut={io(s, 0, 0.8)} /> : null}
    <div style={{ position: 'absolute', left: 660, top: 196, width: 600, height: 10, borderRadius: 9, background: C.ink, opacity: 1 - io(s, 0, 0.6) }} />
    <T x={960} y={140} size={48} w={750} color={C.teal} anchor="middle" o={io(s, 0.5, 1.0) * (1 - io(s, 2.0, 2.4))}>the lake, in code</T>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: dim * end, transformOrigin: '960px 540px', transform: `scale(${mix(1, 1.06, io(s, 3.5, C08_FRAMES / FPS))})` }}>
      {Array.from({ length: TILE.cols * TILE.rows }, (_, j) => <MiniLake key={j} k={j} o={j === CENTER ? io(s, 2.6, 3.0) : many(j)} />)}
    </svg>
    <T x={960} y={140} size={48} w={750} color={C.teal} anchor="middle" o={io(s, 2.3, 2.8) * (1 - io(s, 3.5, 3.9))}>run again and again</T>
    <div style={{ position: 'absolute', inset: 0, opacity: end }}>
      {/* two-line title: block center y 400 (about 268–532), ≥ 40 px from the small text below */}
      <T x={960} y={400} size={112} w={800} anchor="middle" o={title} style={{ letterSpacing: -3, textAlign: 'center', transform: `translate(-50%, -50%) translateY(${(1 - title) * 24}px) scale(${mix(1, 1.035, io(s, 4.3, C08_FRAMES / FPS))})` }}>{TITLE_LINES[0]}<br />{TITLE_LINES[1]}</T>
      <T x={960} y={600} size={36} color={C.muted} anchor="middle" o={io(s, 3.7, 4.4)}>then we check it against</T>
      {tags.map(([t, a], j) => { const o = io(s, a, a + 0.4), x = 960 + (j - 1) * 400; return <div key={t} style={{ position: 'absolute', left: x, top: 690, transform: `translate(-50%, -50%) translateY(${(1 - o) * 16}px)`, opacity: o, border: `2px solid ${C.lilac}`, color: C.lilac, borderRadius: 999, padding: '10px 28px', fontFamily: SANS, fontWeight: 700, fontSize: 34, whiteSpace: 'nowrap', background: 'rgba(18,22,29,.7)' }}>{t}</div>; })}
    </div>
  </AbsoluteFill>;
}
void MONO; void clamp;
