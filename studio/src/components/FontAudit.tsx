import { useEffect } from 'react';
import { useCurrentFrame } from 'remotion';

/**
 * Text-size audit, run before every final render: body text must be at least 56 px (actual pixel height on the 4K frame).
 * Placed as the top layer of the full-film composition; after each frame is drawn it measures the rendered size of all text:
 *   - HTML text: computed font-size × the element's actual scale (getBoundingClientRect height / offsetHeight)
 *   - SVG <text>: font-size × the vertical scale of getScreenCTM() (includes the viewBox)
 *   - canvas text: wraps fillText / strokeText; font size × current transform × canvas CSS size / pixel size
 * Only text below the threshold with opacity > 0.05 is recorded; the same string in the same shot (digits normalised) is reported once.
 * Results are printed with console.log('FONTAUDIT ' + JSON) and collected into a report by scripts/font-audit.ts.
 */

type Hit = { kind: 'html' | 'svg' | 'canvas'; text: string; px: number };

declare global {
  interface Window { __fontAuditCanvas?: Hit[]; __fontAuditSeen?: Set<string> }
}

function installCanvasHook() {
  const P = CanvasRenderingContext2D.prototype as CanvasRenderingContext2D & { __audited?: boolean };
  if (P.__audited) return;
  P.__audited = true;
  for (const name of ['fillText', 'strokeText'] as const) {
    const orig = P[name];
    P[name] = function (this: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth?: number) {
      const m = /(\d+(?:\.\d+)?)px/.exec(this.font);
      if (m && this.globalAlpha > 0.05) {
        const t = this.getTransform();
        const sy = Math.hypot(t.b, t.d);
        const c = this.canvas as HTMLCanvasElement;
        const css = c.clientHeight > 0 ? c.clientHeight / c.height : 1;
        (window.__fontAuditCanvas ??= []).push({ kind: 'canvas', text: String(text), px: Number(m[1]) * sy * css });
      }
      return maxWidth === undefined ? orig.call(this, text, x, y) : orig.call(this, text, x, y, maxWidth);
    } as typeof orig;
  }
}

function opacityChain(el: Element | null): number {
  let o = 1;
  for (let e = el; e && e instanceof Element; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
    o *= Number(cs.opacity);
  }
  return o;
}

function scanDom(): Hit[] {
  const hits: Hit[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.textContent ?? '').trim();
    const el = n.parentElement as Element | null;
    if (!text || !el || opacityChain(el) <= 0.05) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (el instanceof SVGElement) {
      const m = (el as unknown as SVGGraphicsElement).getScreenCTM?.();
      hits.push({ kind: 'svg', text, px: fs * (m ? Math.hypot(m.b, m.d) : 1) });
    } else {
      const h = (el as HTMLElement).offsetHeight;
      const k = h > 0 ? el.getBoundingClientRect().height / h : 1;
      hits.push({ kind: 'html', text, px: fs * k });
    }
  }
  return hits;
}

/** shotAt(frame) → shot id, used in the report */
export function FontAudit({ min = 56, shotAt }: { min?: number; shotAt: (f: number) => string }) {
  const frame = useCurrentFrame();
  installCanvasHook();
  useEffect(() => {
    const hits = [...scanDom(), ...(window.__fontAuditCanvas ?? [])];
    window.__fontAuditCanvas = [];
    const seen = (window.__fontAuditSeen ??= new Set());
    const shot = shotAt(frame);
    for (const h of hits) {
      if (h.px >= min - 0.5) continue;
      const key = `${shot}|${h.kind}|${h.text.replace(/[0-9.,]+/g, '#').slice(0, 60)}|${Math.round(h.px)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      console.log('FONTAUDIT ' + JSON.stringify({ frame, shot, ...h, px: Math.round(h.px * 10) / 10 }));
    }
  });
  return null;
}
