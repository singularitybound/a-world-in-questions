/**
 * EP001 Shorts: vertical 1080×1920, reusing the main video's narration and music (no separate voice-over).
 *
 * Layout: small topic kicker + title at top; a 1080×1080 square frame in the middle (56% of height); captions right below the frame; channel name on the bottom line.
 * The square frame is not a crude crop of the landscape video: each shot is recomposed following the Shorts layout script:
 *   - Full-screen sims (C01, C02, C05, C16): re-rendered with Ep001ShortRefit with the camera pulled back (Reframe) so nest and food both fit in the frame;
 *   - Diagrams, two-column comparisons, cards: a few tiles cut from the 4K frame and restacked vertically (two columns stacked, three cards in a column);
 *   - Identity tags (OUR MODEL / REAL EXPERIMENT) and the speed tag are cut out separately and placed top-left / top-right of the frame, at original size or enlarged, ≥ 44 px on a phone.
 * Clips, layout and captions are precomputed by the Shorts layout script and passed in as props; all source footage lives in --public-dir.
 */
import type { CSSProperties } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, type CalculateMetadataFunction } from 'remotion';
import { C, FONT } from '../../lib/theme.ts';
import { ReframeCtx } from '../../components/Reframe.ts';
import { SHOTS } from './RoughCut.tsx';

/** c: a tile of the source frame (1920×1080 coordinates; the source is 4K so pixels ×2); d: position and scale in the frame (frame 1080×1080) */
/** c: crop from the source frame (1920 coordinates); d: position and scale inside the square; f: edge feather in px (default 24; 0 = hard edge, used to cover text) */
export interface Tile { c: [number, number, number, number]; d: [number, number, number]; f?: number }
export interface Piece { src: string; from: number; n: number; tiles: Tile[] }
export interface ShortProps {
  pieces: Piece[];
  title: string;
  kicker: string;
  caps: { s: number; e: number; t: string }[]; // seconds within the Short
  [key: string]: unknown;
}

export const shortMetadata: CalculateMetadataFunction<ShortProps> = ({ props }) => ({
  durationInFrames: props.pieces.reduce((a, s) => a + s.n, 0),
});

const BOX = 1080;
const BG = '#0D1417'; // matches the 4K frame background so tile seams are invisible
const VY = 300;

function TileView({ src, from, t }: { src: string; from: number; t: Tile }) {
  const [cx, cy, cw, ch] = t.c;
  const [dx, dy, s] = t.d;
  // Feather edges by 24 px so tiles blend together without visible boxes
  const f = t.f ?? 24;
  const fx = `linear-gradient(to right, transparent, #000 ${f}px, #000 calc(100% - ${f}px), transparent)`;
  const fy = `linear-gradient(to bottom, transparent, #000 ${f}px, #000 calc(100% - ${f}px), transparent)`;
  const mask: CSSProperties = f > 0 ? { WebkitMaskImage: `${fx}, ${fy}`, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' } : {};
  const box: CSSProperties = { position: 'absolute', left: dx, top: dy, width: cw * s, height: ch * s, overflow: 'hidden', ...mask };
  return (
    <div style={box}>
      <OffthreadVideo src={staticFile(src)} startFrom={from} muted style={{ position: 'absolute', left: -cx * s, top: -cy * s, width: 1920 * s, height: 1080 * s, maxWidth: 'none' }} />
    </div>
  );
}

export function Ep001Short({ pieces, title, kicker, caps }: ShortProps) {
  const f = useCurrentFrame();
  const t = f / 30;
  let at = 0;
  const cap = caps.find((c) => t >= c.s && t < c.e);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 128, fontFamily: FONT.mono, fontSize: 32, letterSpacing: 3, color: C.trail, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{kicker}</div>
      <div style={{ position: 'absolute', left: 56, right: 40, top: 172, fontFamily: FONT.sans, fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: -3, color: C.ink, whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ position: 'absolute', left: 0, top: VY, width: BOX, height: BOX, overflow: 'hidden', background: BG }}>
        {pieces.map((p, i) => {
          const start = at;
          at += p.n;
          return (
            <Sequence key={i} from={start} durationInFrames={p.n}>
              {p.tiles.map((tl, j) => <TileView key={j} src={p.src} from={p.from} t={tl} />)}
            </Sequence>
          );
        })}
      </div>
      {cap && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: VY + BOX + 34, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 60, lineHeight: 1.18, color: C.ink, whiteSpace: 'pre-line' }}>{cap.t}</div>
      )}
      <div style={{ position: 'absolute', left: 60, top: 1612, fontFamily: FONT.mono, fontSize: 30, color: C.muted }}>A World in Questions · full video on the channel</div>
    </AbsoluteFill>
  );
}

/**
 * "Pulled-back" version of full-screen sim shots: 4K canvas, renders n frames of shot comp from frame start, shrinking the canvas content k times around (sx, sy) (1920 coordinates) and centering it.
 * Used only by Shorts (the main video doesn't go through here).
 */
export interface RefitProps { comp: string; start: number; n: number; k: number; sx: number; sy: number; [key: string]: unknown }
export const refitMetadata: CalculateMetadataFunction<RefitProps> = ({ props }) => ({ durationInFrames: props.n });
export function Ep001ShortRefit({ comp, start, k, sx, sy }: RefitProps) {
  const Comp = SHOTS[comp];
  return (
    <ReframeCtx.Provider value={{ k, sx: sx * 2, sy: sy * 2, dx: 1920, dy: 1080 }}>
      <Sequence from={-start}>
        <Comp />
      </Sequence>
    </ReframeCtx.Provider>
  );
}
