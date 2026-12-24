/** C36: the rotation of fishing spots in Alanya (illustration, not data). Top view of a warm coastline; named fishing spots line the coast; lots are drawn in September, then every day all boats move one spot east.
 *  The real names of the spots could not be found, so the picture shows no names, only dashed circles; boats are numbered so you can see who rotates.
 *  At the end a boat shows up on someone else's spot, and that spot's owner turns toward it. The number of spots is a secondhand figure (◐), so only one stretch of coast is drawn and no total is labeled.
 *  Timing follows the second half of P35 in the final narration (from "One was Alanya"): the draw "drew lots" around 8.2 s, "moved one spot along" 11.3 s, "Anyone fishing out of place" 15.5 s.
 *  It opens by expanding from the Alanya card in C35 (the same rectangle scaled up to full screen).
 *  C37 (FragileShot): the same coast, a few boats from elsewhere come in from the open sea, and a lavender FRAGILE appears over it. */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, T, Svg, io, lin, mix, clamp } from '../../ep002c/kit.tsx';
import { Half, Badge } from '../ui.tsx';
import { SpeedTag } from '../../components/Frame.tsx';
import { Desk, CardFace, BIG_CARD } from './RealWorld.tsx';

const SEA = '#17304A', SEA2 = '#1D3A57', LAND = '#5A4A3A', SAND = '#B89670', WARM = '#F2DDB8';
const N = 9; // spots on this stretch of coast in the picture
const coast = (u: number) => ({ x: 170 + u * 1580, y: 330 + 70 * Math.sin(u * Math.PI * 1.3) }); // coastline (u: 0 west … 1 east)
const spot = (i: number) => { const u = (i + 0.5) / N, p = coast(u); return { x: p.x, y: p.y + 190 }; };
export const ALANYA_FRAMES = 612;
const F = { open: 24, lots: 250, day0: 335, dayLen: 30, days: 4, intr: 465 };
// before the draw, boats are scattered at sea (fixed positions, no random numbers)
const LOOSE = Array.from({ length: N - 1 }, (_, b) => ({ x: 260 + ((b * 523) % 1400), y: 640 + ((b * 211) % 220), r: (b * 47) % 360 }));

const Boat = ({ x, y, rot = 0, c = '#D9D2C4', o = 1 }: { x: number; y: number; rot?: number; c?: string; o?: number }) =>
  <g transform={`translate(${x},${y}) rotate(${rot})`} opacity={o}><path d="M-30,-11 L14,-11 Q30,-9 36,0 Q30,9 14,11 L-30,11 Z" fill={c} stroke="#0D1520" strokeWidth={3} /><rect x={-14} y={-5} width={18} height={10} rx={2} fill="#0D1520" opacity={0.35} /></g>;

function Bay({ f }: { f: number }) {
  const coastD = 'M0,0 L0,' + coast(0).y + ' ' + Array.from({ length: 61 }, (_, i) => { const p = coast(i / 60); return `L${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ') + ' L1920,' + coast(1).y + ' L1920,0 Z';
  return <>
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA2} /><stop offset="1" stopColor={SEA} /></linearGradient></defs>
    <rect width={1920} height={1080} fill="url(#sea)" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${(i * 157) % 1920},${560 + (i * 53) % 330} q40,-12 80,0 t80,0`} stroke="#2B4C6C" strokeWidth={3} fill="none" opacity={0.6} transform={`translate(${(f * 0.4 + i * 30) % 60},0)`} />)}
    <path d={coastD} fill={LAND} />
    <path d={'M0,' + (coast(0).y + 10) + ' ' + Array.from({ length: 61 }, (_, i) => { const p = coast(i / 60); return `L${p.x.toFixed(1)},${(p.y + 10).toFixed(1)}`; }).join(' ') + ' L1920,' + (coast(1).y + 10)} stroke={SAND} strokeWidth={14} fill="none" />
    {Array.from({ length: N }, (_, i) => { const s = spot(i); return <circle key={i} cx={s.x} cy={s.y} r={46} fill="none" stroke={WARM} strokeWidth={4} strokeDasharray="10 8" opacity={0.85} />; })}
  </>;
}

/** Local boats: scattered at sea before the draw; after it each boat faces its own spot and moves one east every day (the easternmost wraps to the west end) */
function LocalBoats({ f, sh, lots, intr }: { f: number; sh: number; lots: number; intr: number }) {
  return <>{Array.from({ length: N - 1 }, (_, b) => {
    const pos = (b + sh) % N, i0 = Math.floor(pos), u = pos - i0, a = spot(i0), c = spot((i0 + 1) % N), wrap = i0 === N - 1;
    let x = wrap ? mix(a.x, a.x + 160, u) : mix(a.x, c.x, u), y = wrap ? a.y : mix(a.y, c.y, u); const o = wrap ? 1 - u : 1;
    const L = LOOSE[b], bob = Math.sin(f / 23 + b) * 6; // slow drift before the draw
    x = mix(L.x + Math.sin(f / 41 + b * 2) * 30, x, lots); y = mix(L.y + bob, y, lots);
    const rot = mix(L.r + f * 0.15, 0, lots) + (intr > 0 && Math.round(pos) % N === 5 ? 140 * intr : 0); // the owner of the occupied spot turns toward the outside boat
    return <g key={b}><Boat x={x} y={y} rot={rot} o={o} /><text x={x} y={y + 82} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={32} fill={C.lilac} opacity={o * lots}>{b + 1}</text></g>; })}</>;
}

export function AlanyaShot() {
  const f = useCurrentFrame();
  const day = clamp((f - F.day0) / F.dayLen, 0, F.days), d0 = Math.floor(day), sh = io(day - d0, 0.55, 1) + d0; // move only in the second half of each day
  const lots = io(f, F.lots, F.lots + 30), intr = io(f, F.intr, F.intr + 30);
  // opening: expand from C35's big card rectangle to full screen
  const u = io(f, 0, F.open), r = BIG_CARD, L = mix(r.x - r.w / 2, 0, u), Tp = mix(r.y - r.h / 2, 0, u), R = mix(1920 - (r.x + r.w / 2), 0, u), B = mix(1080 - (r.y + r.h / 2), 0, u);
  const after = lin(f, F.open, F.open + 1) > 0;
  return <AbsoluteFill style={{ background: C.bg }}>
    {!after ? <Desk /> : null}
    <AbsoluteFill style={{ clipPath: after ? undefined : `inset(${Tp}px ${R}px ${B}px ${L}px round ${mix(14, 0, u)}px)` }}>
      <Svg>
        <Bay f={f} />
        <LocalBoats f={f} sh={sh} lots={lots} intr={intr} />
        {/* the outside boat: stops on someone else's spot and is seen by that spot's owner */}
        <g opacity={intr}><Boat x={spot(5).x + 30} y={spot(5).y - 30} rot={-150} c="#8E8A84" /><line x1={spot(5).x - 6} y1={spot(5).y + 2} x2={spot(5).x + 22} y2={spot(5).y - 24} stroke={C.lilac} strokeWidth={4} strokeDasharray="4 8" /></g>
      </Svg>
      <T x={960} y={150} size={44} w={800} anchor="middle" o={lin(f, 40, 60) * (1 - lin(f, 110, 125))}>Alanya, on Turkey's south coast</T>
      <T x={960} y={150} size={44} w={800} anchor="middle" o={lin(f, 125, 140) * (1 - lin(f, F.lots - 25, F.lots - 10))}>About 100 local fishers, a decade to work it out</T>
      <T x={960} y={150} size={44} w={800} anchor="middle" o={lin(f, F.lots - 10, F.lots + 5) * (1 - lin(f, F.day0 - 15, F.day0))}>September: draw lots for named spots</T>
      <T x={960} y={150} size={44} w={800} anchor="middle" o={lin(f, F.day0 - 15, F.day0) * (1 - lin(f, F.intr - 20, F.intr))}>Every day, everyone moves one spot east</T>
      <T x={960} y={150} size={44} w={800} anchor="middle" o={lin(f, F.intr - 20, F.intr)}>Fishing out of place? The spot's owner sees you.</T>
      <T x={1500} y={830} size={34} mono w={600} color={WARM} anchor="middle" o={lin(f, F.day0, F.day0 + 15)}>day {Math.min(F.days, d0) + 1}</T>
      {f >= F.day0 && f < F.intr ? <Half up><SpeedTag text="sped up" /></Half> : null}
      <Badge kind="real" text="Field case · Alanya, Turkey (Berkes; Ostrom 1990)" o={lin(f, F.open, F.open + 15)} />
      <T x={960} y={890} size={28} color={C.muted} anchor="middle" o={lin(f, F.open, F.open + 15)}>schematic: one stretch of the coast</T>
    </AbsoluteFill>
    {/* the card face fades out as it expands, continuing from C35's last frame */}
    {!after ? <div style={{ opacity: 1 - io(f, 2, 16) }}><CardFace i={0} x={r.x} y={r.y} s={r.w / 300} /></div> : null}
  </AbsoluteFill>;
}

/** C37: P36 "But Ostrom rated Alanya fragile … It never settled who's allowed in." (6.3 s) */
export function FragileShot() {
  const f = useCurrentFrame(), s = f / 30, st = io(s, 1.2, 1.6), out = io(s, 0.3, 3.2);
  return <AbsoluteFill style={{ background: SEA }}>
    <Svg>
      <Bay f={f + ALANYA_FRAMES} />
      <LocalBoats f={f + ALANYA_FRAMES} sh={F.days} lots={1} intr={0} />
      {/* boats from elsewhere come in from the open sea (bottom edge of the frame) and stop between the spots */}
      {[[420, 0], [880, 0.15], [1240, 0.3], [1620, 0.1]].map(([x, d], k) => { const u = io(s, 0.3 + d * 3, 3.2 + d * 3); return <Boat key={k} x={x + Math.sin(k) * 40 * u} y={mix(1160, 690 + (k % 2) * 70, u)} rot={-90 + 20 * Math.sin(k * 2)} c="#8E8A84" />; })}
    </Svg>
    <div style={{ position: 'absolute', left: 960, top: 300, transform: `translate(-50%,-50%) rotate(-7deg) scale(${mix(1.5, 1, st)})`, opacity: st, border: `8px solid ${C.lilac}`, borderRadius: 14, padding: '10px 44px', color: C.lilac, fontFamily: MONO, fontWeight: 700, fontSize: 110, letterSpacing: 8, background: 'rgba(23,48,74,.55)' }}>FRAGILE</div>
    <T x={960} y={430} size={30} color={C.lilac} anchor="middle" o={io(s, 1.8, 2.3)}>Ostrom's own rating</T>
    <T x={960} y={150} size={44} w={800} anchor="middle" o={io(s, 3.9, 4.4) * out}>It never settled who's allowed in.</T>
    <Badge kind="real" text="Ostrom 1990, Governing the Commons" />
    <T x={960} y={890} size={28} color={C.muted} anchor="middle">outside boats: illustration</T>
  </AbsoluteFill>;
}
