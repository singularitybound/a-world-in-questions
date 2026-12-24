/** Chapter 1 Thirty-two years (cold open) C01–C05.
 *  C01–C04 are the real world (lavender = real data), drawn in SVG; C05 is the first appearance of the lake world.
 *  Numbers: F05 (1968 810,014 t; 1991 172,012 t), F01, F03, F09, F20, F22.
 *  We have not checked the yearly catches against the original tables, so C01 draws only two nets: 1968 and 1991, with no shapes for the years in between (no made-up data). */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { Badge } from '../ui.tsx';
import { LakeStage } from '../Stage.tsx';
import { lakeAt } from '../hero.ts';
import type { Cam } from '../lake.ts';
import { sec, slot } from '../timeline.ts';

const FPS = 30;
/** Each shot's length = its slot in the full film; beats follow the words of the final narration (sec in timeline.ts), no stretching */
export const C01_FRAMES = slot('P01'), C02_FRAMES = slot('P02'), C03_FRAMES = slot('P03'), C04_FRAMES = slot('P04'), C05_FRAMES = slot('P05');
/** Slow push-in: where the picture is still while narration plays, scale 1 → 1+k */
const push = (s: number, a: number, b: number, k = 0.03) => `scale(${1 + k * io(s, a, b)})`;
function rng(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const SEA_A = '#1A2733', SEA_B = '#223848';

/** The North Atlantic surface: a few slowly moving wave lines */
export const Waves = ({ s, n = 22, c = '#2C4558' }: { s: number; n?: number; c?: string }) => <g>{Array.from({ length: n }, (_, i) => {
  const y = 40 + ((i * 97) % 1000), x = ((i * 263) % 1920) + ((s * (14 + (i % 5) * 4)) % 220) - 110;
  return <path key={i} d={`M${x},${y} q45,-14 90,0 t90,0`} stroke={c} strokeWidth={3} fill="none" opacity={0.7} />; })}</g>;

// ── C01 Trawl: top view, stern at the top, the net hauled up out of the water; 1 dot = 2,000 tonnes ─────────────────
export const NET = { cx: 960, top: 250, bot: 860, w: 560 }; // the cod end of the net (wide at the top, narrow at the bottom)
export const netX = (y: number, side: -1 | 1) => NET.cx + side * mix(NET.w / 2, 70, ((y - NET.top) / (NET.bot - NET.top)) ** 1.4);
export const DOTS = (() => { const r = rng(5), a: { x: number; y: number; k: number }[] = [];
  while (a.length < 405) { const y = mix(NET.top + 40, NET.bot - 30, r()), half = netX(y, 1) - NET.cx - 26, x = NET.cx + (r() * 2 - 1) * half; a.push({ x, y, k: r() }); }
  return a; })();
const HAUL = [{ year: 1968, t: 810014 }, { year: 1991, t: 172012 }];
// "In 1968" 0.0, "810,000 tons" 2.7–4.7, "of northern cod out of the sea" 4.7–6.6: after 810,000 tonnes is said, flip to 1991, and the fish in the net drop to 86 dots
const W1 = { n810: sec('P01', 'P01', '810'), tons: sec('P01', 'P01', 'tons', 1, 'end'), sea: sec('P01', 'P01', 'sea', 1, 'end') };
export function Trawl() {
  const f = useCurrentFrame(), s = f / FPS, T0 = W1.tons + 0.1, D0 = T0 + 1.2;
  const tick = io(s, T0, T0 + 1.2), year = Math.round(mix(1968, 1991, tick)); // 1968 → 1991 (172,012 t is the 1991 figure; don't flip to 1992, so it isn't pinned on the wrong year)
  const keep = Math.round(HAUL[1].t / 2000), drop = io(s, D0, D0 + 0.6), lift = -40 * s; // the net keeps being hauled up
  const shown = s < D0 ? HAUL[0] : HAUL[1];
  const outline = (side: -1 | 1) => Array.from({ length: 25 }, (_, i) => { const y = mix(NET.top, NET.bot, i / 24); return `${netX(y, side).toFixed(1)},${(y + lift).toFixed(1)}`; });
  const bag = 'M' + outline(-1).join('L') + 'L' + outline(1).reverse().join('L') + 'Z';
  return <AbsoluteFill style={{ background: SEA_A }}>
    <Svg>
      <defs><linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA_B} /><stop offset="1" stopColor={SEA_A} /></linearGradient></defs>
      <rect width={1920} height={1080} fill="url(#sea1)" />
      <Waves s={s} />
      {/* stern (top, dark) and the two tow lines */}
      <path d={`M700,-20 L1220,-20 L1180,${70 + lift * 0.2} Q960,${120 + lift * 0.2} 740,${70 + lift * 0.2} Z`} fill="#3A4350" stroke="#151B22" strokeWidth={4} />
      <line x1={880} y1={90} x2={netX(NET.top, -1)} y2={NET.top + lift} stroke="#8A93A0" strokeWidth={4} />
      <line x1={1040} y1={90} x2={netX(NET.top, 1)} y2={NET.top + lift} stroke="#8A93A0" strokeWidth={4} />
      {/* cod end: semi-transparent dark fill + mesh */}
      <path d={bag} fill="rgba(10,16,22,.45)" stroke="#8A93A0" strokeWidth={4} />
      <clipPath id="bag"><path d={bag} /></clipPath>
      <g clipPath="url(#bag)" opacity={0.5}>{Array.from({ length: 30 }, (_, i) => <line key={'a' + i} x1={600 + i * 30} y1={0} x2={600 + i * 30 - 300} y2={1080} stroke="#6E7885" strokeWidth={1.5} />)}
        {Array.from({ length: 30 }, (_, i) => <line key={'b' + i} x1={400 + i * 30} y1={0} x2={400 + i * 30 + 300} y2={1080} stroke="#6E7885" strokeWidth={1.5} />)}</g>
      {/* cod (off-white dots): a full net in 1968; in 1991 only 172,012 / 2,000 ≈ 86 */}
      {DOTS.map((d, i) => { const o = i < keep ? 1 : 1 - clamp(drop * 1.6 - d.k * 0.6); return o > 0.01 ? <circle key={i} cx={d.x} cy={d.y + lift} r={7} fill={C.ink} opacity={o * (s < D0 ? mix(1, 0.6, tick) : 1)} /> : null; })}
    </Svg>
    <T x={150} y={740} size={96} mono w={600} color={C.ink} anchor="start">{year}</T>
    <T x={150} y={826} size={56} mono w={600} color={C.lilac} anchor="start" o={(1 - lin(s, T0 - 0.3, T0)) * io(s, W1.n810 - 0.2, W1.n810 + 0.3) + io(s, D0 + 0.4, D0 + 0.9)}>{(Math.round(shown.t / 1000) * 1000).toLocaleString('en-US')} t</T>
    <T x={150} y={880} size={30} color={C.muted} anchor="start" o={(1 - lin(s, T0 - 0.3, T0)) * io(s, W1.n810 - 0.2, W1.n810 + 0.3) + io(s, D0 + 0.4, D0 + 0.9)}>northern cod landed</T>
    <Badge kind="real" text="Real data · DFO" />
  </AbsoluteFill>;
}

// ── C02 EmptyHarbour: side view, cold light; boats tied up and still, the fish plant's roller door comes down ───────────────────
// "July 2, 1992" 0–1.5, "Canada closed the fishery" 2.3–3.7, "About 30,000 people" 3.8–5.5, "lost their work" 6.1–6.9, "For years, the quotas had been set too high" 7.2–9.9
const W2 = { closed: sec('P02', 'P02', 'closed'), fishery: sec('P02', 'P02', 'fishery', 1, 'end'), n30: sec('P02', 'P02', '30'), lost: sec('P02', 'P02', 'lost'), years: sec('P02', 'P02', 'years') };
export function Harbour() {
  const f = useCurrentFrame(), s = f / FPS, door = io(s, W2.closed, W2.fishery), lightsOff = lin(s, W2.fishery - 0.2, W2.fishery + 0.1);
  const boats = [260, 470, 690, 1520, 1720];
  return <AbsoluteFill style={{ background: '#1B232C' }}>
    {/* nothing new on screen during the second half "quotas had been set too high": 3% slow push-in */}
    <AbsoluteFill style={{ transform: push(s, W2.lost, C02_FRAMES / FPS) }}>
    <Svg>
      <defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A3541" /><stop offset="1" stopColor="#3B4652" /></linearGradient></defs>
      <rect width={1920} height={640} fill="url(#sky2)" />
      {/* distant hills and water */}
      <path d="M0,560 L220,470 L420,530 L640,440 L900,520 L1180,450 L1460,520 L1700,460 L1920,520 L1920,640 L0,640 Z" fill="#26303A" />
      <rect y={640} width={1920} height={440} fill="#1C2A35" />
      <Waves s={s} n={10} c="#2A3D4B" />
      {/* fish plant (back right): window lights go out, roller door comes down */}
      <rect x={1080} y={330} width={560} height={310} fill="#3A424C" stroke="#151B22" strokeWidth={4} />
      <path d="M1060,330 L1360,240 L1660,330 Z" fill="#454E59" stroke="#151B22" strokeWidth={4} />
      {[1130, 1230, 1330, 1430, 1530].map((x) => <rect key={x} x={x} y={370} width={60} height={50} fill={lightsOff > 0 ? '#20272F' : '#C9B88F'} opacity={1 - 0.8 * lightsOff} />)}
      <rect x={1270} y={460} width={190} height={180} fill="#151B22" />
      <rect x={1270} y={460} width={190} height={180 * door} fill="#5A626C" />
      {Array.from({ length: Math.floor(12 * door) }, (_, i) => <line key={i} x1={1270} x2={1460} y1={460 + i * 15} y2={460 + i * 15} stroke="#454C55" strokeWidth={2} />)}
      {/* dock */}
      <rect x={0} y={630} width={1920} height={30} fill="#4A3F35" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={i * 82 + 20} y={655} width={16} height={120} fill="#3A3129" />)}
      {/* boats tied up: only rocking gently with the water */}
      {boats.map((x, i) => { const b = 3 * Math.sin(s * 1.3 + i); return <g key={x} transform={`translate(${x},${700 + b})`}>
        <path d="M-90,0 L90,0 L70,42 L-70,42 Z" fill="#5C6672" stroke="#151B22" strokeWidth={4} /><rect x={-30} y={-46} width={54} height={46} fill="#6B7480" stroke="#151B22" strokeWidth={3} />
        <line x1={-80} y1={0} x2={-110} y2={-60} stroke="#8A93A0" strokeWidth={2} /></g>; })}
    </Svg>
    <T x={150} y={180} size={44} mono w={600} color={C.ink} anchor="start">July 2, 1992</T>
    <T x={960} y={170} size={30} color={C.muted} anchor="middle" o={io(s, W2.fishery, W2.fishery + 0.5)}>Newfoundland</T>
    <T x={960} y={280} size={110} mono w={600} color={C.lilac} anchor="middle" o={io(s, W2.n30 - 0.1, W2.n30 + 0.6)}>30,000</T>
    <T x={960} y={350} size={38} w={600} color={C.lilac} anchor="middle" o={io(s, W2.lost - 0.1, W2.lost + 0.6)}>people out of work</T>
    </AbsoluteFill>
    <Badge kind="real" text="Real data · Govt. of NL" />
  </AbsoluteFill>;
}

// ── C03 Calendar: calendar pages flip, "2 YEARS" is crossed out, stopping at 2024 / 32 YEARS ───────────
// "meant to last two years" 0.6–1.9: cross out 2 YEARS; "The moratorium lasted" 2.2–3.7 pages flip; "32" 3.7 stops at 32 YEARS
const W3 = { two: sec('P03', 'P03', 'two'), mor: sec('P03', 'P03', 'moratorium'), n32: sec('P03', 'P03', '32') };
export function Calendar() {
  const f = useCurrentFrame(), s = f / FPS, flip = io(s, W3.mor - 0.2, W3.n32 - 0.1), year = Math.round(mix(1992, 2024, flip)), strike = io(s, W3.two, W3.two + 0.5);
  const sub = (flip * 32) % 1; // how far the current page has lifted
  return <AbsoluteFill style={{ background: C.bg }}>
    <Svg>
      <rect x={760} y={260} width={400} height={440} rx={18} fill="#2A313B" />
      <rect x={760} y={260} width={400} height={90} rx={18} fill="#3B4450" />
      {[820, 900, 1020, 1100].map((x) => <circle key={x} cx={x} cy={262} r={12} fill={C.bg} stroke="#5B6678" strokeWidth={4} />)}
      {/* the page being flipped away */}
      {flip > 0 && flip < 1 ? <rect x={760} y={350} width={400} height={350 * (1 - sub)} fill="#323A45" opacity={0.9} /> : null}
    </Svg>
    <T x={960} y={530} size={120} mono w={600} color={C.ink} anchor="middle">{year}</T>
    <T x={960} y={830} size={56} mono w={600} color={C.muted} anchor="middle" o={1 - io(s, W3.n32 - 0.3, W3.n32)}>planned: 2 YEARS</T>
    <Svg o={strike * (1 - io(s, W3.n32 - 0.3, W3.n32))}><line x1={740} x2={mix(740, 1180, strike)} y1={812} y2={812} stroke={C.coral} strokeWidth={8} strokeLinecap="round" /></Svg>
    <T x={960} y={850} size={84} mono w={600} color={C.lilac} anchor="middle" o={io(s, W3.n32 - 0.1, W3.n32 + 0.3)}>32 YEARS</T>
    <Badge kind="real" text="Real data · DFO" />
  </AbsoluteFill>;
}

// ── C04 PaperPage: a typeset reconstruction of the 1968 Science page (no scan) ────
// 6% slow push-in throughout; the quote appears when the narration reads "Freedom in a commons" (11.3) and stays until the shot ends (it used to be at 5–9 s, 6 s off the narration)
const W4 = { freedom: sec('P04', 'P04', 'freedom') };
export function Paper() {
  const f = useCurrentFrame(), s = f / FPS, z = mix(1, 1.06, lin(s, 0, C04_FRAMES / FPS)), q = io(s, W4.freedom - 0.2, W4.freedom + 0.6);
  const PAPER = '#D8D2C6', INK = '#1E2228';
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', left: 560, top: 120, width: 800, height: 560, background: PAPER, borderRadius: 6, transform: `scale(${z}) rotate(-1.2deg)`, boxShadow: '0 30px 80px rgba(0,0,0,.45)', opacity: io(s, 0, 0.8), padding: '64px 70px', boxSizing: 'border-box', color: INK, fontFamily: SANS }}>
      <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 2, color: '#5A5F68' }}>SCIENCE · 13 DECEMBER 1968</div>
      <div style={{ height: 4, background: INK, margin: '22px 0 40px' }} />
      <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.04, letterSpacing: -1 }}>The Tragedy of the Commons</div>
      <div style={{ fontSize: 34, fontWeight: 600, marginTop: 34 }}>Garrett Hardin</div>
      {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ height: 12, background: '#B9B2A5', marginTop: i ? 16 : 40, width: `${[100, 96, 100, 88, 62][i]}%`, borderRadius: 3 }} />)}
    </div>
    <T x={960} y={800} size={48} w={600} color={C.ink} anchor="middle" o={q}>“Freedom in a commons brings ruin to all.”</T>
    <Badge kind="real" text="Hardin 1968, Science" o={io(s, 0.4, 1)} />
  </AbsoluteFill>;
}

// ── C05: after the title, the lake emerges from the dark (early morning), the camera pushing down from above ─────────────────────
const LAKE_CAM: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: 36, dist: 35, fov: 24 };
export function LakeReveal() {
  const f = useCurrentFrame(), s = f / FPS, u = io(s, 0, C05_FRAMES / FPS - 0.3);
  const cam: Cam = { ...LAKE_CAM, pitch: mix(62, 36, u), dist: mix(52, 35, u), yaw: mix(-14, 0, u) };
  const st = { ...lakeAt('A', 1, 'dawn', s), out: Array(20).fill(0), crates: 0 };
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={cam} st={st} />
    <AbsoluteFill style={{ background: C.bg, opacity: 1 - io(s, 0, 1.6) }} />
  </AbsoluteFill>;
}
