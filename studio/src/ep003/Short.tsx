/**
 * EP003 Shorts: based on EP002's Short.tsx (vertical 1080×1920, narration and music cut from the locked mix, no new voice-over), with the EP003 film redrawn inside the box.
 * Layout: kicker and title on top; a 1080x900 box in the middle; captions right below it; channel name at the bottom.
 * The box is not a hard crop of the wide frame: each piece rearranges a few tiles (clock and counters cut out and enlarged, the whole plane scaled down).
 * Each cut redraws the film directly (the 3D lake is drawn live, not cut from a video file).
 */
import { useEffect } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, type CalculateMetadataFunction } from 'remotion';
import { Film } from './Film.tsx';
import { C, MONO, SANS } from '../ep002c/kit.tsx';

/** c: a region of the film frame (1920x1080 design coords); d: (x, y, scale) in the box; f: edge feather in px (default 48, 0 = hard edge) */
export interface Tile { c: [number, number, number, number]; d: [number, number, number]; f?: number }
export interface Piece { from: number; n: number; tiles: Tile[] }
export interface ShortProps { pieces: Piece[]; title: string; kicker: string; caps: { s: number; e: number; t: string }[]; titleSize?: number; [key: string]: unknown }
export const shortMetadata: CalculateMetadataFunction<ShortProps> = ({ props }) => ({ durationInFrames: props.pieces.reduce((a, p) => a + p.n, 0) });
const BOX = 1080, BH = 900, VY = 300; // box 1080×900, same as EP002

function TileView({ from, t }: { from: number; t: Tile }) {
  const [cx, cy, cw, ch] = t.c, [dx, dy, s] = t.d, f = t.f ?? 48;
  const fx = `linear-gradient(to right, transparent, #000 ${f}px, #000 calc(100% - ${f}px), transparent)`, fy = `linear-gradient(to bottom, transparent, #000 ${f}px, #000 calc(100% - ${f}px), transparent)`;
  const mask = f > 0 ? { WebkitMaskImage: `${fx}, ${fy}`, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' } : {};
  return <div data-tile={f} style={{ position: 'absolute', left: dx, top: dy, width: cw * s, height: ch * s, overflow: 'hidden', ...mask } as any}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${-cx * s}px, ${-cy * s}px) scale(${s})`, transformOrigin: '0 0' }}>
      <Sequence from={-from} layout="none"><Film /></Sequence>
    </div>
  </div>;
}

export function Short({ pieces, title, kicker, caps, titleSize = 100 }: ShortProps) {
  const t = useCurrentFrame() / 30, cap = caps.find((c) => t >= c.s && t < c.e); let at = 0;
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 128, fontFamily: MONO, fontSize: 32, letterSpacing: 3, color: C.amber, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{kicker}</div>
    <div style={{ position: 'absolute', left: 56, right: 40, top: 172, fontFamily: SANS, fontWeight: 900, fontSize: titleSize, lineHeight: 1, letterSpacing: -3, color: C.ink, whiteSpace: 'nowrap' }}><span data-title>{title}</span></div>
    <div data-box style={{ position: 'absolute', left: 0, top: VY, width: BOX, height: BH, overflow: 'hidden', background: C.bg }}>
      {pieces.map((p, i) => { const st = at; at += p.n; return <Sequence key={i} from={st} durationInFrames={p.n}>{p.tiles.map((tl, j) => <TileView key={j} from={p.from} t={tl} />)}</Sequence>; })}
    </div>
    {cap && <div style={{ position: 'absolute', left: 60, right: 60, top: VY + BH + 34, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 60, lineHeight: 1.18, color: C.ink, whiteSpace: 'pre-line' }}>{cap.t}</div>}
    <div style={{ position: 'absolute', left: 60, top: 1612, fontFamily: MONO, fontSize: 30, color: C.muted }}>A World in Questions · full video on the channel</div>
  </AbsoluteFill>;
}

/** Tile edge audit (Shorts): on every frame, measure the actual extent of each text run inside each tile (slow push-in included).
 *  A tile's "clear area" is the tile minus the feather on all four sides (f px), intersected with the frame box. A run that is partly visible (inside the tile and the box) but not wholly inside the clear area
 *  is half-cut or eaten by the feather: log one EDGEAUDIT {frame, shot, text, side}. Text fully covered by a later tile does not count.
 *  Also checks whether the title runs past the frame (24 px kept free on the right). The lines go to the render log. */
export function ShortAudit(props: ShortProps) {
  const frame = useCurrentFrame();
  useEffect(() => {
    const box = document.querySelector('[data-box]')!.getBoundingClientRect(), tiles = [...document.querySelectorAll('[data-tile]')] as HTMLElement[];
    const isect = (a: R, b: R): R => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
    const area = (r: R) => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]);
    const inside = (r: R, c: R) => r[0] >= c[0] - 1 && r[1] >= c[1] - 1 && r[2] <= c[2] + 1 && r[3] <= c[3] + 1;
    const B: R = [box.left, box.top, box.right, box.bottom];
    const clear = tiles.map((el) => { const q = el.getBoundingClientRect(), f = Number(el.dataset.tile); return { vis: isect([q.left, q.top, q.right, q.bottom], B), clr: isect([q.left + f, q.top + f, q.right - f, q.bottom - f], B) }; });
    let at = 0, shot = ''; for (const p of props.pieces) { if (frame >= at) shot = String((p as any).shot ?? ''); at += p.n; }
    tiles.forEach((el, i) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const text = (n.textContent ?? '').trim(), pe = n.parentElement; if (!text || !pe) continue;
        let o = 1; for (let e: Element | null = pe; e && e !== el; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') o = 0; o *= Number(cs.opacity); }
        if (o < 0.15) continue;
        let rs: R[];
        if (pe instanceof SVGElement) { const q = pe.getBoundingClientRect(); rs = [[q.left, q.top, q.right, q.bottom]]; }
        else { const rg = document.createRange(); rg.selectNodeContents(n); rs = [...rg.getClientRects()].map((q) => [q.left, q.top, q.right, q.bottom] as R); }
        for (const r of rs) {
          if (area(r) < 4 || area(isect(r, clear[i].vis)) < 4 || inside(r, clear[i].clr)) continue;
          if (clear.slice(i + 1).some((c) => inside(r, c.clr))) continue;   // fully covered by a later tile
          const c = clear[i].clr, side = [r[0] < c[0] - 1 && 'left', r[1] < c[1] - 1 && 'top', r[2] > c[2] + 1 && 'right', r[3] > c[3] + 1 && 'bottom'].filter(Boolean).join('+');
          const px = Math.max(c[0] - r[0], c[1] - r[1], r[2] - c[2], r[3] - c[3]);   // how far past the clear area (box pixels; the text box includes line height)
          console.log('EDGEAUDIT ' + JSON.stringify({ frame, shot, tile: i, text: text.slice(0, 60), side, px: Math.round(px), o: Math.round(o * 100) / 100 }));
        }
      }
    });
    const t = document.querySelector('[data-title]')!.getBoundingClientRect();
    if (t.right > 1080 - 24 || t.left < 24) console.log('EDGEAUDIT ' + JSON.stringify({ frame, shot: 'title', tile: -1, text: props.title, side: `title ${Math.round(t.left)}–${Math.round(t.right)}`, px: Math.round(Math.max(t.right - 1056, 24 - t.left)), o: 1 }));
  }, [frame]);
  return <Short {...props} />;
}
type R = [number, number, number, number];
