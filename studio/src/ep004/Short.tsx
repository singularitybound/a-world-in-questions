/**
 * EP004 Shorts: same layout as the third version for EP003 (vertical 1080×1920; small topic line and title on top, a 1080×900 box in the middle, captions right below the box, channel name on the last line). Narration and music are cut from the locked mix.
 * Unlike EP003, no tiles are stitched together. Each shot calls the film's own shot function, draws one whole picture and crops it by the key points in scripts/ep004-shorts-cut.py (following the people).
 * Badges that sit in the corners of the film frame (year, source, analogy) are not cropped with it: they move to the top left and top right corners of the box. Text attached to people and things (scores, building names, counts) stays in the picture.
 */
import { Children, cloneElement, Fragment, isValidElement, useEffect, type ReactElement, type ReactNode } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, type CalculateMetadataFunction } from 'remotion';
import { Badge, C, MONO, SANS } from '../ep002c/kit.tsx';
import * as Ch1 from './Ch1.tsx';
import * as Ch4 from './Ch4.tsx';
import * as Ch5 from './Ch5.tsx';
import * as Ch6 from './Ch6.tsx';
import * as Ch9 from './Ch9.tsx';
import * as Doors from './Doors.tsx';
import * as Tower from './Tower.tsx';
import * as Trio from './Trio.tsx';
import { Stage } from './Stage.tsx';

/** Key points: [film second, left edge x of the crop, crop width w, 'cut'?]; those with 'cut' switch hard at that time, the others move smoothly */
export type Key = [number, number, number] | [number, number, number, string];
export interface Piece { from: number; n: number; shot: string; keys: Key[] }
export interface ShortProps { pieces: Piece[]; title: string; kicker: string; caps: { s: number; e: number; t: string }[]; titleSize?: number; [key: string]: unknown }
export const shortMetadata: CalculateMetadataFunction<ShortProps> = ({ props }) => ({ durationInFrames: Math.max(1, props.pieces.reduce((a, p) => a + p.n, 0)) });
const BOX = 1080, BH = 900, VY = 300, PAD = 28;
const FNS: Record<string, unknown> = { ...Ch1, ...Ch4, ...Ch5, ...Ch6, ...Ch9, ...Doors, ...Tower, ...Trio };

/** same as view in ep004-shorts-cut.py */
export function viewAt(keys: Key[], t: number): [number, number] {
  let i = 0; keys.forEach((k, j) => { if (k[0] <= t + 1e-4) i = j; });
  const a = keys[i]!, b = keys[i + 1]; if (t <= a[0] || !b || b.length > 3) return [a[1], a[2]];
  const q = (t - a[0]) / (b[0] - a[0]), u = q * q * (3 - 2 * q); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}

/** Splits the film's overlay text in two: tags = corner badges, stay = text that belongs in the picture */
export function split(node: ReactNode, tags: ReactElement[], stay: ReactNode[]): void {
  Children.forEach(node, (c) => {
    if (!isValidElement(c)) { if (c !== null && c !== undefined) stay.push(c); return; }
    const p = c.props as { children?: ReactNode; cam?: unknown; style?: { left?: unknown; right?: unknown; top?: unknown } };
    if (c.type === Fragment) return split(p.children, tags, stay);
    if (c.type === 'div' && p.style?.right === 80 && p.children === undefined) return;   // background block behind the badge in C43: the badge has moved, so the block is not needed
    const rule = c.type === 'div' && p.style?.left === 96 && p.style?.top === 184;        // C47 "good: 8 or higher · bad: below 6"
    const gray = typeof c.type === 'function' && p.cam === undefined && typeof p.children === 'string';   // the Analogy badge in Ch6
    if (c.type === Ch1.Label) tags.push(cloneElement(c as ReactElement<{ x?: number; y?: number }>, { x: PAD, y: 24 }));
    else if (rule) tags.push(cloneElement(c as ReactElement<{ style: object }>, { style: { ...p.style, left: PAD, top: 122 } }));
    else if (c.type === Badge || gray) tags.push(<div style={{ position: 'absolute', left: 84 - PAD, top: 28 - 70, width: BOX, height: BH }}>{c}</div>);
    else stay.push(c);
  });
}

function View({ p }: { p: Piece }) {
  const t = (p.from + useCurrentFrame()) / 30, fn = FNS[p.shot]; if (typeof fn !== 'function') throw new Error(`Short: no shot ${p.shot}`);
  const r = (fn as Ch1.ShotFn)(t), [x, w] = viewAt(p.keys, t), s = BOX / w, tags: ReactElement[] = [], stay: ReactNode[] = []; split(r.over, tags, stay);
  return <>
    <div data-stage style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${-x * s}px, ${BH / 2 - 540 * s}px) scale(${s})`, transformOrigin: '0 0' }}><Stage cam={r.cam} sc={r.sc} />{stay.map((c, i) => <Fragment key={i}>{c}</Fragment>)}</div>
    {tags.map((c, i) => <div key={i} data-tag>{c}</div>)}
  </>;
}

export function Short({ pieces, title, kicker, caps, titleSize = 100 }: ShortProps) {
  const t = useCurrentFrame() / 30, cap = caps.find((c) => t >= c.s && t < c.e); let at = 0;
  return <AbsoluteFill style={{ background: C.bg }}>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 128, fontFamily: MONO, fontSize: 32, letterSpacing: 3, color: C.amber, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{kicker}</div>
    <div style={{ position: 'absolute', left: 56, right: 40, top: 172, height: 104, display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 800, fontSize: titleSize, lineHeight: 1, letterSpacing: -3, color: C.ink, whiteSpace: 'nowrap' }}><span data-title>{title}</span></div>
    <div data-box style={{ position: 'absolute', left: 0, top: VY, width: BOX, height: BH, overflow: 'hidden', background: C.bg }}>
      {pieces.map((p, i) => { const st = at; at += p.n; return <Sequence key={i} from={st} durationInFrames={p.n} layout="none"><View p={p} /></Sequence>; })}
    </div>
    {cap && <div data-cap style={{ position: 'absolute', left: 60, right: 60, top: VY + BH + 34, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 60, lineHeight: 1.18, color: C.ink, whiteSpace: 'pre-line' }}>{cap.t}</div>}
    <div style={{ position: 'absolute', left: 60, top: 1612, fontFamily: MONO, fontSize: 30, color: C.muted }}>A World in Questions · full video on the channel</div>
  </AbsoluteFill>;
}

type R = [number, number, number, number];
/** Box check (after EP003's ShortAudit): measures every piece of text in the picture on every frame, and logs an EDGEAUDIT entry for each one that is partly cut by the edge of the box or overlaps a corner badge; also for titles and captions that leave the frame.
 *  Text inside the 3D picture (signs, calendar) is painted into textures and cannot be measured: check the stills. */
export function ShortAudit(props: ShortProps) {
  const frame = useCurrentFrame();
  useEffect(() => {
    const box = document.querySelector('[data-box]')!.getBoundingClientRect(), B: R = [box.left, box.top, box.right, box.bottom]; let at = 0, shot = ''; for (const p of props.pieces) { if (frame >= at) shot = p.shot; at += p.n; }
    const log = (o: object) => console.log('EDGEAUDIT ' + JSON.stringify({ frame, shot, tile: 0, o: 1, ...o }));
    const hit = (a: R, b: R) => Math.min(Math.min(a[2], b[2]) - Math.max(a[0], b[0]), Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const texts = (root: Element) => { const out: { text: string; r: R }[] = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) { const text = (n.textContent ?? '').trim(); if (!text) continue; let o = 1; for (let e = n.parentElement; e && e !== root; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); if (o < .15) continue; const g = document.createRange(); g.selectNodeContents(n); for (const q of Array.from(g.getClientRects())) if (q.width * q.height > 4) out.push({ text: text.slice(0, 60), r: [q.left, q.top, q.right, q.bottom] }); } return out; };
    const tags = Array.from(document.querySelectorAll('[data-tag]')).flatMap(texts), body = Array.from(document.querySelectorAll('[data-stage]')).flatMap(texts);
    for (const { text, r } of [...body, ...tags]) { if (hit(r, B) <= 0) continue; const over = { left: B[0] - r[0], top: B[1] - r[1], right: r[2] - B[2], bottom: r[3] - B[3] }, side = Object.entries(over).filter(([, v]) => v > 1).map(([k]) => k).join('+'); if (side) log({ text, side, px: Math.round(Math.max(...Object.values(over))) }); }
    for (const a of tags) for (const b of body) { const px = hit(a.r, b.r); if (px > 2) log({ text: `${b.text} × ${a.text}`, side: 'tag', px: Math.round(px) }); }
    for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) { const px = hit(tags[i]!.r, tags[j]!.r); if (px > 2) log({ text: `${tags[i]!.text} × ${tags[j]!.text}`, side: 'tag', px: Math.round(px) }); }
    for (const [k, lim] of [['title', 24], ['cap', 40]] as const) for (const e of Array.from(document.querySelectorAll(`[data-${k}]`))) for (const { text, r } of texts(e)) { const px = Math.max(lim - r[0], r[2] - (1080 - lim)); if (px > 0) log({ shot: k, text, side: k, px: Math.round(px) }); }
  }, [frame]);
  return <Short {...props} />;
}
