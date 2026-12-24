/** EP003 full-film audit: FontAudit (font size) + BoxAudit (label boxes too close to other text). scripts/ep003-audit.mjs renders Ep003FilmAudit and collects the report.
 *  BoxAudit: a "box" on screen = an element with corner radius ≥ 20 px, a border and text inside (the Our model label top right, the speed badge top left).
 *  Every frame it measures the box's actual position (including slow push-ins and zoom) and the actual extent of each piece of text outside it; a gap < 24 px (overlap included) logs one entry: BOXAUDIT {frame, shot, box, text, gap}. */
import { useEffect } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FontAudit } from '../components/FontAudit.tsx';
import { Film, SHOTS } from './Film.tsx';

export const shotAt = (f: number) => { let n = SHOTS[0].id; for (const s of SHOTS) if (f >= s.start) n = s.id; return n; };

function visible(el: Element | null): boolean {
  let o = 1;
  for (let e = el; e && e instanceof Element; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; o *= Number(cs.opacity); }
  return o > 0.05;
}
const gapOf = (a: DOMRect, b: DOMRect) => Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);

export function BoxAudit({ min = 24 }: { min?: number }) {
  const frame = useCurrentFrame();
  useEffect(() => {
    const boxes = Array.from(document.querySelectorAll('div')).filter((d) => {
      const cs = getComputedStyle(d);
      return parseFloat(cs.borderTopLeftRadius) >= 20 && parseFloat(cs.borderTopWidth) >= 2 && (d.textContent ?? '').trim() && visible(d);
    });
    if (!boxes.length) return;
    const texts: { text: string; r: DOMRect; el: Element }[] = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const text = (n.textContent ?? '').trim(), el = n.parentElement;
      if (!text || !el || !visible(el)) continue;
      let r: DOMRect;
      if (el instanceof SVGElement) r = el.getBoundingClientRect(); else { const g = document.createRange(); g.selectNodeContents(n); r = g.getBoundingClientRect(); }
      if (r.width > 0 && r.height > 0) texts.push({ text, r, el });
    }
    const shot = shotAt(frame);
    for (const b of boxes) {
      const br = b.getBoundingClientRect();
      for (const t of texts) {
        if (b.contains(t.el)) continue;
        const g = gapOf(br, t.r);
        if (g < min) console.log('BOXAUDIT ' + JSON.stringify({ frame, shot, box: (b.textContent ?? '').trim().slice(0, 50), text: t.text.slice(0, 60), gap: Math.round(g) }));
      }
    }
  });
  return null;
}

/** Compositions are designed at 1080p and 4K is 2x, so the 28 px font-size floor = 56 px at 4K */
export function FilmAudit() { return <AbsoluteFill><Film /><FontAudit min={28} shotAt={shotAt} /><BoxAudit /></AbsoluteFill>; }

/** Last-frame check: each piece of visible text (opacity ≥ 0.5) logs one entry TEXTRECT {frame, shot, text, l, t, r, b} (screen coordinates, slow push-in included).
 *  With hide = true all text turns transparent and loses its shadow, so the render shows "what is behind the text"; scripts/ep003-lastframe.mjs compares the two images: ≥ 4% from the edges, and text never touches graphics. */
export function TextRects() {
  const frame = useCurrentFrame();
  useEffect(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), shot = shotAt(frame);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const text = (n.textContent ?? '').trim(), el = n.parentElement;
      if (!text || !el) continue;
      let o = 1, hidden = false;
      for (let e: Element | null = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') hidden = true; o *= Number(cs.opacity); }
      if (hidden || o < 0.5) continue;
      let r: DOMRect;
      if (el instanceof SVGElement) r = el.getBoundingClientRect(); else { const g = document.createRange(); g.selectNodeContents(n); r = g.getBoundingClientRect(); }
      if (r.width > 0 && r.height > 0) console.log('TEXTRECT ' + JSON.stringify({ frame, shot, text: text.slice(0, 60), l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }));
    }
  });
  return null;
}
const HIDE = '* { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; } svg text { fill: transparent !important; stroke: transparent !important; }';
export function FrameAudit({ hide = false }: { hide?: boolean }) {
  return <AbsoluteFill><Film />{hide ? <style>{HIDE}</style> : <TextRects />}</AbsoluteFill>;
}
