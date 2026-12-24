/** Chapter 9 What this model can't tell you (C46–C48) and chapter 10 Your commons (first part of C49–C53; the end screen is in End.tsx).
 *  Frame 0 of each shot = start of that paragraph of the final narration; length = actual paragraph length + 0.7 s between paragraphs (1.5 s at a chapter change); beats follow Whisper word times.
 *  Colors: model cyan, real world lavender, income amber, losses pink; analogies get a gray corner tag. */
import { useContext } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { SignatureCard } from '../../components/SignatureCard.tsx';
import { Half, Badge, Drift } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { DATA, lakeAt } from '../hero.ts';
import { boatPose, projector, DOCK, FISHERS, type Cam, type LakeState } from '../lake.ts';
import { Steps } from './ChapterC.tsx';
import { sec } from '../timeline.ts';
import { Waves, NET, netX, DOTS, SEA_A, SEA_B } from './ColdOpen.tsx';

const FPS = 30;
const Grey = ({ text, o = 1 }: { text: string; o?: number }) => <div style={{ position: 'absolute', right: 84, top: 70, opacity: o, border: `2px solid ${C.muted}`, color: C.muted, borderRadius: 999, padding: '9px 22px', fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 0.4, background: 'rgba(18,22,29,.6)' }}>{text}</div>;

// ── C46 channel signature card (P45, 4.0 s) ────────────────────────────────────────────
export const C46_FRAMES = 141;
export function Signature() {
  return <AbsoluteFill style={{ background: C.bg }}><Half><SignatureCard start={0} end={C46_FRAMES} /></Half></AbsoluteFill>;
}

// ── C47 what we decided for the model (P46, 24.0 s) ────────────────────────────────
/** "sensible quota" 0–1.8, "Real villages argue" 2.5, "real agencies get the numbers wrong" 4.2, "Newfoundland … too high" 6.2–9.8,
 *  "We picked the costs of watching" 10.4, "trust the direction, not the exact percentages" 12.5–14.8,
 *  "a bigger village only means more people sharing the cost" 15.7–19.0, "more strangers and harder meetings" 19.7–23.3 */
export const C47_FRAMES = 741;
const PANEL_X = [360, 960, 1560], PW = 520, PH = 330, PY = 500;
function Panel({ i, o, children, ours, real }: { i: number; o: number; children: any; ours: string; real?: string; ro?: number }) {
  const x = PANEL_X[i];
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${mix(30, 0, clamp(o * 1.2))}px)` }}>
    <div style={{ position: 'absolute', left: x - PW / 2, top: PY - PH / 2, width: PW, height: PH, borderRadius: 14, background: '#1A1F27', border: `2px solid ${C.line}` }} />
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><g transform={`translate(${x},${PY})`}>{children}</g></svg>
    <T x={x} y={PY + PH / 2 + 44} size={30} w={700} color={C.teal} anchor="middle">{ours}</T>
  </div>;
}
const Bubble = ({ x, y, w = 90, flip = false, o = 1, c = C.ink }: { x: number; y: number; w?: number; flip?: boolean; o?: number; c?: string }) => <g opacity={o} transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}>
  <rect x={-w / 2} y={-26} width={w} height={44} rx={14} fill="#2C3340" stroke={c} strokeWidth={3} /><path d={`M${-w / 4},18 l-12,18 l26,-18`} fill="#2C3340" stroke={c} strokeWidth={3} strokeLinejoin="round" />
  {[0, 1].map(k => <line key={k} x1={-w / 2 + 14} x2={w / 2 - 14 - k * 22} y1={-10 + k * 14} y2={-10 + k * 14} stroke={c} strokeWidth={3} opacity={0.7} />)}</g>;
const Hut = ({ x = 0, y = 0, s = 1, lit = 1 }: { x?: number; y?: number; s?: number; lit?: number }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-60} y={-30} width={120} height={80} fill="#5A5F6B" /><path d="M-76,-28 L0,-82 L76,-28 Z" fill="#7D6A5A" /><rect x={-18} y={-8} width={36} height={30} fill="#FFE9B8" opacity={0.4 + 0.6 * lit} /></g>;

export function LimitCards() {
  const f = useCurrentFrame(), s = f / FPS;
  const p1 = io(s, 0.4, 1.0), p2 = io(s, 4.2, 4.8), p3 = io(s, 10.4, 11.0), dir = io(s, 12.4, 13.0), big = io(s, 15.6, 16.2);
  const scrim = dir;
  // C47's three cards
  const argue = io(s, 2.5, 3.2), wrong = io(s, 6.2, 6.8);
  const crate = (x: number, v: number, label: string, blur: number) => <g>
    {Array.from({ length: Math.ceil(v * 10 - 1e-6) }, (_, k) => { const part = Math.min(1, v * 10 - k); return <rect key={k} x={x - 70} y={760 - (k + part) * 42 + 3} width={140} height={part * 42 - 6} rx={5} fill={C.amber} opacity={0.9} />; })}
    <text x={x} y={760 + 46} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={34} fill={C.ink}>{label}</text>
    <text x={x} y={760 - v * 420 - 26} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={46} fill={C.ink} style={{ filter: `blur(${blur * 12}px)` }} opacity={1 - blur * 0.75}>{Math.round(v * 100)}%</text></g>;
  // bigger village: 20 people → 40 people
  const grow = io(s, 16.8, 17.8), cost = io(s, 17.6, 19.0), strangers = io(s, 19.7, 20.6), meet = io(s, 21.8, 23.0);
  const B = DATA.seeds50.B.longRent, Cc = DATA.seeds50.C.longRent;
  return <AbsoluteFill style={{ background: C.bg }}>
    <Panel i={0} o={p1} ours="ours: one sensible quota">
      <Hut y={30} lit={1} />
      <Bubble x={-110} y={-90} o={argue} c={C.lilac} /><Bubble x={110} y={-100} flip o={argue} c={C.lilac} /><Bubble x={-20} y={-140 + Math.sin(s * 6) * 4} w={110} o={argue} c={C.lilac} />
      <text x={0} y={120} textAnchor="middle" fontFamily={MONO} fontSize={30} fontWeight={600} fill={C.ink}>quota: 2,392 fish</text>
    </Panel>
    <Panel i={1} o={p2} ours="ours: the agency knows the stock">
      {/* estimate (tall dashed bar) and actual (short solid bar): illustration only, no numbers */}
      <rect x={-120} y={-120} width={100} height={220} rx={6} fill="none" stroke={C.lilac} strokeWidth={4} strokeDasharray="10 8" opacity={wrong} />
      <rect x={20} y={-20 - 100 * (1 - wrong)} width={100} height={120 + 100 * (1 - wrong)} rx={6} fill={C.lilac} opacity={0.85} />
      <text x={-70} y={135} textAnchor="middle" fontFamily={SANS} fontSize={28} fontWeight={600} fill={C.muted} opacity={wrong}>estimate</text>
      <text x={70} y={135} textAnchor="middle" fontFamily={SANS} fontSize={28} fontWeight={600} fill={C.muted}>{wrong > 0.5 ? 'actual' : 'stock'}</text>
    </Panel>
    <Panel i={2} o={p3} ours="ours: we picked these costs">
      <line x1={-200} x2={200} y1={20} y2={20} stroke={C.muted} strokeWidth={4} />
      {[[-120, '2 hours'], [110, '8 weeks']].map(([x, l], k) => <g key={k}><line x1={x as number} x2={x as number} y1={0} y2={40} stroke={C.ink} strokeWidth={4} />
        <text x={x as number} y={-24} textAnchor="middle" fontFamily={MONO} fontSize={30} fontWeight={600} fill={C.ink}>{l as string}</text>
        <text x={x as number} y={96} textAnchor="middle" fontFamily={SANS} fontSize={56} fontWeight={800} fill={C.teal} opacity={io(s, 11.0 + k * 0.4, 11.4 + k * 0.4)}>?</text></g>)}
      <text x={0} y={-110} textAnchor="middle" fontFamily={SANS} fontSize={28} fontWeight={600} fill={C.muted}>cost of watching</text>
    </Panel>
    <T x={PANEL_X[0]} y={PY + PH / 2 + 84} size={30} w={700} color={C.lilac} anchor="middle" o={argue * p1}>real: villages argue</T>
    <T x={PANEL_X[1]} y={PY + PH / 2 + 84} size={30} w={700} color={C.lilac} anchor="middle" o={wrong * p2}>real: cod stock overestimated</T>
    <T x={PANEL_X[2]} y={PY + PH / 2 + 84} size={30} color={C.muted} anchor="middle" o={io(s, 11.6, 12.0) * p3}>a guess, not a measurement</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.2, 0.6) * (1 - io(s, 12.2, 12.5))}>What we handed the model</T>
    <T x={PANEL_X[1]} y={PY - PH / 2 - 30} size={28} color={C.lilac} anchor="middle" o={wrong * p2 * (1 - dir)}>Newfoundland</T>
    {/* direction, not numbers */}
    <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: scrim }} />
    <Svg o={dir * (1 - big)}>
      {crate(800, B, 'B', io(s, 14.1, 14.8))}{crate(1120, Cc, 'C', io(s, 14.1, 14.8))}
      <path d={`M800,${760 - B * 420 - 80} Q960,${760 - Cc * 420 - 200} 1100,${760 - Cc * 420 - 84}`} fill="none" stroke={C.teal} strokeWidth={8} strokeLinecap="round" opacity={io(s, 13.2, 13.7)} strokeDasharray={`${io(s, 13.2, 13.9) * 500} 600`} />
      <path d={`M1100,${760 - Cc * 420 - 84} l-30,-6 m30,6 l-12,-28`} stroke={C.teal} strokeWidth={8} strokeLinecap="round" opacity={io(s, 13.8, 14.0)} />
    </Svg>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={dir * (1 - big)}>Trust the direction, not the exact percentages</T>
    <T x={1280} y={300} size={30} w={700} color={C.teal} anchor="start" o={io(s, 13.6, 14.1) * (1 - big)}>C ahead of B</T>
    {/* bigger village */}
    <Svg o={big}>
      <Hut x={960} y={540} s={0.9} lit={1} />
      {meet > 0 ? [[-150, -100, false], [150, -110, true], [-40, -170, false], [60, -60, true]].map(([dx, dy, fl], k) => <Bubble key={k} x={960 + (dx as number)} y={480 + (dy as number) + Math.sin(s * 5 + k) * 6} flip={fl as boolean} o={meet} c={C.lilac} />) : null}
      {Array.from({ length: 40 }, (_, k) => { const old = k < FISHERS, a = (k / (old ? FISHERS : 40)) * Math.PI * 2, a2 = (k / 40) * Math.PI * 2, r0 = 230, r1 = 300;
        const ang = old ? mix(a, (k * 2 / 40) * Math.PI * 2, grow) : mix(a2, ((k - FISHERS) * 2 + 1) / 40 * Math.PI * 2, 1), r = old ? mix(r0, r1, grow) : r1;
        const x = 960 + Math.cos(ang - Math.PI / 2) * r * 1.5, y = 560 + Math.sin(ang - Math.PI / 2) * r * 0.85, o = old ? 1 : grow, str = !old && k % 2 === 0 ? strangers : 0;
        return <g key={k} opacity={o}><circle cx={x} cy={y - 16} r={11} fill={str > 0.5 ? 'none' : C.teal} stroke={str > 0.5 ? C.lilac : 'none'} strokeWidth={3} strokeDasharray="5 5" />
          <rect x={x - 11} y={y - 2} width={22} height={24} rx={8} fill={str > 0.5 ? 'none' : C.teal} stroke={str > 0.5 ? C.lilac : 'none'} strokeWidth={3} strokeDasharray="5 5" opacity={0.85} /></g>; })}
    </Svg>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={big}>A bigger village</T>
    <T x={360} y={830} size={30} w={700} color={C.teal} anchor="middle" o={io(s, 17.6, 18.1)}>our model: more people</T>
    <T x={360} y={870} size={30} w={700} color={C.teal} anchor="middle" o={io(s, 17.6, 18.1)}>{`to share the cost`}</T>
    <T x={1560} y={830} size={30} w={700} color={C.lilac} anchor="middle" o={io(s, 20.6, 21.1)}>real life: more strangers,</T>
    <T x={1560} y={870} size={30} w={700} color={C.lilac} anchor="middle" o={io(s, 20.6, 21.1)}>harder meetings</T>
    <Svg o={big * io(s, 17.6, 18.1)}>
      <text x={310} y={640} textAnchor="middle" fontFamily={SANS} fontSize={28} fontWeight={600} fill={C.muted}>watching cost, each</text>
      <rect x={210} y={670} width={200} height={40} rx={6} fill="none" stroke={C.coral} strokeWidth={2} strokeDasharray="6 8" />
      <rect x={210} y={670} width={200 * mix(1, 0.5, cost)} height={40} rx={6} fill={C.coral} opacity={0.9} />
    </Svg>
    <Badge kind="model" text="Our model's limits" o={io(s, 0.2, 0.6)} />
  </AbsoluteFill>;
}

// ── C48 fines from small to large (P47, 13.3 s + 1.5 s chapter change) ────────────────────────────
/** "start with small penalties and step them up" 2.7–4.8, "In our model, a gentle first fine and a harsh one" 5.2–7.8, "worked equally well" 8.1,
 *  "The case for starting small comes from the field, not from this simulation" 9.3–12.4 */
export const C48_FRAMES = 444;
export function StepsAgain() {
  const f = useCurrentFrame(), s = f / FPS, model = io(s, 5.0, 5.4), same = io(s, 8.0, 8.5), field = io(s, 9.3, 9.8);
  const harsh = s > 6.0 && s < 8.6 ? Math.floor((s - 6.0) / 0.65) % 2 === 1 : false; // the first step switches back and forth between 1× and 3×
  const CH = DATA.seeds50.CharshFirst.longRent, CG = DATA.seeds50.C.longRent;
  return <AbsoluteFill style={{ background: C.bg }}>
    <Steps o={io(s, 0, 0.5)} x0={-300} y0={20} lit={[io(s, 2.7, 3.0), io(s, 3.6, 3.9), io(s, 4.3, 4.6)]} boat={io(s, 9.8, 10.8) + io(s, 11.6, 12.6)} labels={[harsh ? '3×' : '1×', '3×', 'SIT OUT / A YEAR']} />
    <T x={960} y={150} size={44} w={800} anchor="middle" o={1 - model}>Real communities start small, then step up</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={model * (1 - field)}>Our model: gentle or harsh first fine</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={field}>Starting small: the case comes from the field</T>
    {[['first fine 1×', CG], ['first fine 3×', CH]].map(([l, v], k) => <g key={k}>
      <T x={1180} y={470 + k * 120} size={34} mono w={600} color={C.ink} anchor="start" o={model * io(s, 5.6 + k * 1.2, 6.0 + k * 1.2)}>{l as string}</T>
      <T x={1680} y={470 + k * 120} size={46} mono w={700} color={C.amber} anchor="end" o={same}>{Math.round((v as number) * 100)}%</T></g>)}
    <T x={1430} y={720} size={30} color={C.amber} anchor="middle" o={same}>of best income, 50 lakes each</T>
    <T x={960} y={212} size={32} w={700} color={C.lilac} anchor="middle" o={field}>so the case for starting small isn't from our model</T>
    <Badge kind="real" text="Field cases · Ostrom 1990; Cox et al. 2010" o={1 - model} />
    <Badge kind="model" text="Our model · first-fine test" o={model} />
  </AbsoluteFill>;
}

// ── C49 the commons around you (P48, 11.8 s) ────────────────────────────────────────
/** "You probably don't fish" 0–1.0, "but you share things" 1.7–2.5, "A fridge at work" 3.1, "a kitchen" 4.2, "a group chat" 5.1,
 *  "the same two questions apply" 6.1–7.0, "Can people see what everyone else is doing?" 7.7–9.4, "is it clear who's in?" 9.9–11.3 */
export const C49_FRAMES = 375;
const LINE = { stroke: C.ink, strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const Fridge = () => <g {...LINE}><rect x={-80} y={-150} width={160} height={290} rx={14} /><line x1={-80} x2={80} y1={-50} y2={-50} /><line x1={-56} x2={-56} y1={-120} y2={-80} /><line x1={-56} x2={-56} y1={-20} y2={40} />
  {[[10, -110], [30, 10], [-20, 70]].map(([x, y], k) => <rect key={k} x={x} y={y} width={40} height={30} rx={3} stroke={C.amber} strokeWidth={3} />)}</g>;
const Kitchen = () => <g {...LINE}><line x1={-150} x2={150} y1={60} y2={60} /><rect x={-150} y={60} width={300} height={80} /><rect x={-60} y={-10} width={110} height={70} rx={10} /><line x1={-80} x2={-60} y1={10} y2={10} />
  <line x1={-150} x2={150} y1={-110} y2={-110} />{[-120, -70, -20, 40, 100].map((x, k) => <rect key={k} x={x} y={-160} width={30} height={50} rx={6} />)}
  {[0, 1, 2].map(k => <path key={k} d={`M${-25 + k * 20},-30 q-8,-14 0,-28`} strokeWidth={3} opacity={0.6} />)}</g>;
const Chat = () => <g {...LINE}><rect x={-130} y={-150} width={200} height={70} rx={20} /><rect x={-60} y={-55} width={200} height={70} rx={20} stroke={C.teal} /><rect x={-130} y={40} width={170} height={70} rx={20} />
  {[[-110, -115, 150], [-40, -20, 150], [-110, 75, 120]].map(([x, y, w], k) => <line key={k} x1={x} x2={x + w - 30} y1={y} y2={y} strokeWidth={4} opacity={0.6} />)}</g>;
export function YourCommons() {
  const f = useCurrentFrame(), s = f / FPS, lake = 1 - io(s, 1.8, 2.6), XS = [480, 960, 1440];
  const items = [{ a: 3.1, n: 'a fridge at work', el: <Fridge /> }, { a: 4.2, n: 'a shared kitchen', el: <Kitchen /> }, { a: 5.1, n: 'a group chat', el: <Chat /> }];
  return <AbsoluteFill style={{ background: C.bg }}>
    <Svg>
      <g opacity={lake * io(s, 0, 0.4)}><ellipse cx={960} cy={480} rx={420} ry={190} fill="#233448" stroke="#47403F" strokeWidth={8} />
        {Array.from({ length: 6 }, (_, k) => <path key={k} d="M-26,-9 L12,-9 Q26,-7 30,0 Q26,7 12,9 L-26,9 Z" transform={`translate(${760 + k * 80},${440 + (k % 2) * 60}) rotate(${k * 40})`} fill="#8E9BAE" />)}</g>
      {items.map((it, k) => { const u = io(s, it.a, it.a + 0.5); return <g key={k} transform={`translate(${XS[k]},${mix(500, 470, u)})`} opacity={u}>{it.el}</g>; })}
    </Svg>
    {items.map((it, k) => <T key={k} x={XS[k]} y={660} size={32} w={600} color={C.muted} anchor="middle" o={io(s, it.a + 0.2, it.a + 0.6)}>{it.n}</T>)}
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.1, 0.5) * (1 - io(s, 2.9, 3.2))}>You probably don't fish, but you share things</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 6.0, 6.4)}>The same two questions</T>
    <T x={960} y={770} size={40} w={800} color={C.ink} anchor="middle" o={io(s, 7.6, 8.0)}>Can people see what everyone else is doing?</T>
    <T x={960} y={845} size={40} w={800} color={C.ink} anchor="middle" o={io(s, 9.8, 10.2)}>Is it clear who's in?</T>
    <Grey text="Analogy" o={io(s, 2.8, 3.2)} />
  </AbsoluteFill>;
}

// ── C50 three rules (P49, 24.7 s) ────────────────────────────────────────────
/** "three rules" 0.3, "1. Decide the rules together…" 2.7–5.8, "In the lab … kept 90%" 6.3–8.4, "2. Make slips easy to see…" 9.4–13.8,
 *  "In our lake, that's where neighbours win" 14.4–16.1, "3. Start small, then step up" 16.8–19.0, "Ostrom's field cases and a review of 91 studies" 19.4–24.0 */
export const C50_FRAMES = 762;
const RULES = [
  { a: 2.7, n: '1', t: 'Decide the rules with the people they apply to', src: 'lab: groups that chose their own punishments kept 90%', c: C.lilac, sa: 6.3 },
  { a: 9.4, n: '2', t: 'Make slips easy to see, and let locals notice', src: 'our lake: that is where the neighbours win', c: C.teal, sa: 14.4 },
  { a: 16.8, n: '3', t: 'Start small, then step up', src: "field: Ostrom's cases, and a review of 91 studies", c: C.lilac, sa: 19.4 },
];
export function ThreeRules() {
  const f = useCurrentFrame(), s = f / FPS;
  // the source for the second rule, "our lake…", appears when the narration says "In our lake" (14.4, already in sync); for the few still seconds between the title appearing and the source, the slow push-in is in the PUSH table in Film.tsx
  return <AbsoluteFill style={{ background: C.bg }}>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.2, 0.6)}>Three rules from all this</T>
    {RULES.map((r, i) => { const y = 330 + i * 200, u = io(s, r.a, r.a + 0.5), dim = i < RULES.length - 1 ? 1 - 0.45 * io(s, RULES[i + 1].a, RULES[i + 1].a + 0.5) : 1; // dims over 0.5 s when the next one appears (it used to dim in a single frame, caught by a flash-frame scan)
      return <div key={i} style={{ opacity: u * dim }}>
        <T x={300} y={y} size={72} mono w={700} color={C.ink} anchor="middle">{r.n}</T>
        <T x={380} y={y - 16} size={46} w={800} color={C.ink} anchor="start" style={{ transform: `translate(${mix(20, 0, u)}px, -50%)` }}>{r.t}</T>
        <T x={380} y={y + 44} size={30} w={600} color={r.c} anchor="start" o={io(s, r.sa, r.sa + 0.5)}>{r.src}</T></div>; })}
    {/* "a review of 91 studies": 91 small squares appear one by one (F31) */}
    <Svg>{Array.from({ length: 91 }, (_, k) => <rect key={k} x={1250 + (k % 23) * 19} y={706 + Math.floor(k / 23) * 19} width={14} height={14} rx={3} fill={C.lilac} opacity={io(s, 21.4 + k * 0.022, 21.7 + k * 0.022)} />)}</Svg>
    <T x={1250 + 11 * 19 + 7} y={808} size={28} color={C.lilac} anchor="middle" o={io(s, 23.4, 23.8)}>91 studies</T>
  </AbsoluteFill>;
}

// ── C51: screen recording of the interactive page (P50, 9.2 s) ───────────────────────────────────────
// recording: a script drives episodes/ep003-commons/web/index.html (a local file, not published) in headless Chrome with real mouse actions,
// 1600×900 frame-by-frame screenshots into public/web/ (not in git), frame 0 = start of P50; scaled here to 1440×810 inside a rounded frame
export const C51_FRAMES = 297;
export function WebPlaceholder() {
  const f = useCurrentFrame(), i = Math.max(0, Math.min(C51_FRAMES - 1, f)), z = mix(0.94, 1, clamp(f / 30, 0, 1) ** 0.5), w = (x: string) => Math.round(sec('P50', 'P50', x) * 30);
  // a line of large text above the recording frame, changing with the mouse actions (the page's small text is hard to read on a phone); frame numbers follow the recorded mouse actions:
  // click B = rules − 8, drag inspection rate = inspector − 4, click C = how + 2, drag outside boats = who's − 6, the start of link switches to the last line. The numbers in the text match the numbers on the page in the recording
  const cap: [string, number, number][] = [['B · an agency', w('rules') - 8, w('inspector') - 4], ['inspector checks 30% → 10%', w('inspector') - 4, w('how') + 2],
    ['C · how far people can see', w('how') + 2, w("who's") - 6], ['8 outside boats arrive', w("who's") - 6, w('link')], ['Try it yourself: link in the description', w('link'), C51_FRAMES]];
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', left: 240, top: 112, width: 1440, height: 810, borderRadius: 18, overflow: 'hidden', transform: `scale(${z})`, boxShadow: '0 30px 90px rgba(0,0,0,.6)', border: `2px solid ${C.line}` }}><Img src={staticFile(`web/${String(i).padStart(4, '0')}.jpg`)} style={{ width: 1440, height: 810, display: 'block' }} /></div>
    {cap.map(([t, a, b], k) => <T key={k} x={960} y={66} size={44} w={700} anchor="middle" color={k < cap.length - 1 ? C.amber : C.ink} o={lin(f, a, a + 6) * (b < C51_FRAMES ? 1 - lin(f, b - 5, b) : 1)}>{t}</T>)}
  </AbsoluteFill>;
}

// ── C52 back to the North Atlantic (P51, 10.6 s) ────────────────────────────────────────
/** "And Newfoundland's cod?" 0–0.8, "In 2024, Canada ended the moratorium with a first-year catch limit of 18,000 tons" 1.1–6.6,
 *  "In 1968, they took 810,000" 7.2–9.9. One dot = 2,000 tonnes, same as the cold open: 9 dots for 2024; the 405 dots for 1968 are drawn only as faint hollow dots */
export const C52_FRAMES = 339;
export function CodReturn() {
  const f = useCurrentFrame(), s = f / FPS, sa = s + useContext(Drift), bob = Math.sin(sa * 0.9) * 6, now = io(s, 1.0, 1.6), lim = io(s, 4.4, 5.0), then = io(s, 7.2, 8.4); // sa: the waves and the net's gentle rocking keep moving during the added pauses
  const outline = (side: -1 | 1) => Array.from({ length: 25 }, (_, i) => { const y = mix(NET.top, NET.bot, i / 24); return `${netX(y, side).toFixed(1)},${(y + bob).toFixed(1)}`; });
  const bag = 'M' + outline(-1).join('L') + 'L' + outline(1).reverse().join('L') + 'Z', keep = 18000 / 2000;
  return <AbsoluteFill style={{ background: SEA_A }}>
    <Svg>
      <defs><linearGradient id="sea52" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA_B} /><stop offset="1" stopColor={SEA_A} /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#sea52)" />
      <Waves s={sa} />
      <path d={`M700,-20 L1220,-20 L1180,${70 + bob * 0.2} Q960,${120 + bob * 0.2} 740,${70 + bob * 0.2} Z`} fill="#3A4350" stroke="#151B22" strokeWidth={4} />
      <line x1={880} y1={90} x2={netX(NET.top, -1)} y2={NET.top + bob} stroke="#8A93A0" strokeWidth={4} />
      <line x1={1040} y1={90} x2={netX(NET.top, 1)} y2={NET.top + bob} stroke="#8A93A0" strokeWidth={4} />
      <path d={bag} fill="rgba(10,16,22,.45)" stroke="#8A93A0" strokeWidth={4} opacity={now} />
      {DOTS.map((d, i) => i < keep
        ? <circle key={i} cx={d.x} cy={d.y + bob} r={10} fill={C.ink} opacity={io(s, 4.4 + i * 0.05, 4.7 + i * 0.05)} />
        : <circle key={i} cx={d.x} cy={d.y + bob} r={6} fill="none" stroke={C.lilac} strokeWidth={2} opacity={then * clamp(then * 2.5 - d.k * 1.5) * 0.38} />)}
    </Svg>
    <T x={150} y={560} size={96} mono w={600} color={C.ink} o={now}>2024</T>
    <T x={150} y={646} size={56} mono w={600} color={C.lilac} o={lim}>18,000 t</T>
    <T x={150} y={698} size={30} color={C.muted} o={lim}>first-year catch limit</T>
    <T x={150} y={790} size={64} mono w={600} color={C.muted} o={then}>1968</T>
    <T x={150} y={856} size={48} mono w={600} color={C.lilac} o={io(s, 8.8, 9.3)}>810,000 t landed</T>
    <T x={1500} y={860} size={28} color={C.muted} anchor="middle" o={lim}>1 dot = 2,000 t</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 0.1, 0.5) * (1 - io(s, 3.6, 4.0))}>The moratorium ended in 2024</T>
    <Badge kind="real" text="Real data · DFO" />
  </AbsoluteFill>;
}

// ── C53 counting the boats (P52, 6.9 s), leading into the end screen ────────────────────────────────────────
/** "A commons doesn't have to end in tragedy" 0–1.8, "but it doesn't look after itself either" 2.6–4.4, "Someone has to count the boats" 5.0–6.2.
 *  Dusk, all twenty boats at the dock; a person stands at the end of the dock, and a small warm-white light hops from boat to boat starting at 2.4 s, reaching 20 at 6.3 s. The camera ends on the end screen's frame-0 position. */
export const C53_FRAMES = 231;
export const END_CAM: Cam = { x: 0, y: -0.2, z: -0.6, yaw: -18, pitch: 34, dist: 30, fov: 26 };
export const dockedLake = (clk: number): LakeState => { const st = lakeAt('C', 50.9, 'dusk', clk); return { ...st, out: Array(FISHERS).fill(0), meeting: 1 }; };
export function CountBoats() {
  const f = useCurrentFrame(), s = f / FPS, u = io(f, 0, C53_FRAMES - 1), gone = 1 - io(s, 7.0, 7.6); // text fades before the end screen takes over
  const cam: Cam = { x: 0, y: -0.2, z: mix(-3.2, END_CAM.z, u), yaw: mix(-4, END_CAM.yaw, u), pitch: mix(30, END_CAM.pitch, u), dist: mix(19, END_CAM.dist, u), fov: 26 };
  const st = dockedLake(40 + s - 231 / 30), P = projector(cam);
  const order = Array.from({ length: FISHERS }, (_, i) => i).map(i => ({ i, p: P(boatPose(i, st).x, 0.15, boatPose(i, st).z) })).sort((a, b) => a.p.x - b.p.x);
  const n = clamp((s - 2.4) / 3.9) * FISHERS, k = Math.min(FISHERS - 1, Math.floor(n)), cur = order[k].p, who = P(DOCK.x, 0.2, DOCK.z + DOCK.len - 0.3);
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={st} />
    <Svg>
      {order.map((b, j) => j < n ? <circle key={j} cx={b.p.x} cy={b.p.y - 26} r={5} fill="#FFE9B8" opacity={0.8 * gone} /> : null)}
      {s > 2.4 && s < 6.6 ? <circle cx={cur.x} cy={cur.y - 26} r={12} fill="none" stroke="#FFE9B8" strokeWidth={4} /> : null}
      <g transform={`translate(${who.x},${who.y})`} opacity={gone}><circle cx={0} cy={-46} r={9} fill={C.ink} /><rect x={-8} y={-36} width={16} height={34} rx={6} fill={C.ink} /></g>
    </Svg>
    <T x={150} y={820} size={30} color={C.muted} o={io(s, 2.4, 2.8) * gone}>boats counted</T>
    <T x={150} y={870} size={56} mono w={600} color={C.ink} o={io(s, 2.4, 2.8) * gone}>{Math.round(n)}</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 4.9, 5.3) * gone}>Someone has to count the boats</T>
  </AbsoluteFill>;
}
