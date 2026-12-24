/**
 * Episode 2 Shorts: vertical 1080x1920, using the main video's narration and music (cut from the final mix).
 * Layout: kicker and title on top; a 1080x900 box in the middle; captions right below it; channel name at the bottom.
 * The box is not a hard crop of the wide frame: each piece rearranges a few tiles (clock and counters cut out and enlarged, the whole plane scaled down).
 * Tiles re-render the film live (the 3D is drawn in real time, not cut from a video file).
 */
import { AbsoluteFill, Sequence, useCurrentFrame, type CalculateMetadataFunction } from 'remotion';
import { Film } from './Film.tsx';
import { C, MONO, SANS } from './kit.tsx';

/** c: a region of the film frame (1920x1080 design coords); d: (x, y, scale) in the box; f: edge feather in px (default 48, 0 = hard edge) */
export interface Tile { c: [number, number, number, number]; d: [number, number, number]; f?: number }
export interface Piece { from: number; n: number; tiles: Tile[] }
export interface ShortProps { pieces: Piece[]; title: string; kicker: string; caps: { s: number; e: number; t: string }[]; [key: string]: unknown }
export const shortMetadata: CalculateMetadataFunction<ShortProps> = ({ props }) => ({ durationInFrames: props.pieces.reduce((a, p) => a + p.n, 0) });
const BOX = 1080, BH = 900, VY = 300; // box 1080x900 (most shots are the whole, wide plane, so a shorter box keeps captions close)

function TileView({ from, t }: { from: number; t: Tile }) {
  const [cx, cy, cw, ch] = t.c, [dx, dy, s] = t.d, f = t.f ?? 48;
  const fx = `linear-gradient(to right, transparent, #000 ${f}px, #000 calc(100% - ${f}px), transparent)`, fy = `linear-gradient(to bottom, transparent, #000 ${f}px, #000 calc(100% - ${f}px), transparent)`;
  const mask = f > 0 ? { WebkitMaskImage: `${fx}, ${fy}`, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' } : {};
  return <div style={{ position: 'absolute', left: dx, top: dy, width: cw * s, height: ch * s, overflow: 'hidden', ...mask } as any}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${-cx * s}px, ${-cy * s}px) scale(${s})`, transformOrigin: '0 0' }}>
      <Sequence from={-from} layout="none"><Film /></Sequence>
    </div>
  </div>;
}

export function Short({ pieces, title, kicker, caps }: ShortProps) {
  const t = useCurrentFrame() / 30, cap = caps.find((c) => t >= c.s && t < c.e); let at = 0;
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 128, fontFamily: MONO, fontSize: 32, letterSpacing: 3, color: C.amber, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{kicker}</div>
    <div style={{ position: 'absolute', left: 56, right: 40, top: 172, fontFamily: SANS, fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: -3, color: C.ink, whiteSpace: 'nowrap' }}>{title}</div>
    <div style={{ position: 'absolute', left: 0, top: VY, width: BOX, height: BH, overflow: 'hidden', background: C.bg }}>
      {pieces.map((p, i) => { const st = at; at += p.n; return <Sequence key={i} from={st} durationInFrames={p.n}>{p.tiles.map((tl, j) => <TileView key={j} from={p.from} t={tl} />)}</Sequence>; })}
    </div>
    {cap && <div style={{ position: 'absolute', left: 60, right: 60, top: VY + BH + 34, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 60, lineHeight: 1.18, color: C.ink, whiteSpace: 'pre-line' }}>{cap.t}</div>}
    <div style={{ position: 'absolute', left: 60, top: 1612, fontFamily: MONO, fontSize: 30, color: C.muted }}>A World in Questions · full video on the channel</div>
  </AbsoluteFill>;
}
