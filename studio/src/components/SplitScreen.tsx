/**
 * Split screen: 2 or 3 simulations side by side (C12 follow on/off, C25 evaporation on/off, C26 n = 1/2/4).
 * Each panel has a label above it (monospace + color dot), and the panel outline uses the same color. The left (the "normal" side of the comparison) is cyan, the contrast group uses `lilac` (left cyan, right lilac).
 * Simulations are drawn with SimGrid underneath; draw(ctx, i) draws on panel i's offscreen canvas.
 */
import type { ReactNode } from 'react';
import { SimGrid, gridCells, type GridLayout } from './SimGrid.tsx';
import { C, FONT } from '../lib/theme.ts';

export interface Panel { label: ReactNode; color: string }

/** n panels in a row, 16:9; without top, centered vertically above the subtitle area (bottom 324), leaving 110 above for labels */
export function splitLayout(n: number, top?: number): GridLayout {
  const margin = 90, gap = n === 2 ? 70 : 60;
  const cellW = Math.floor((3840 - 2 * margin - (n - 1) * gap) / n);
  const cellH = Math.round((cellW * 9) / 16);
  const y = top ?? Math.round((2160 - 324 - cellH) / 2 + 55);
  return { x: margin, y, cols: n, rows: 1, cellW, cellH, gap };
}

/** focus(i): 0–1, how strongly panel i is "named"; defaults to 1 for all. Panels below 1 are dimmed (down to 35% brightness), and their label and outline fade too */
export function SplitScreen({ panels, draw, layout, res = 1, focus }: { panels: Panel[]; draw: (ctx: CanvasRenderingContext2D, i: number) => void; layout?: GridLayout; res?: number; focus?: (i: number) => number }) {
  const g = layout ?? splitLayout(panels.length);
  const cells = gridCells(g);
  return (
    <>
      <SimGrid layout={g} n={panels.length} draw={draw} res={res} />
      {panels.map((p, i) => {
        const k = focus ? focus(i) : 1;
        return (
        <div key={i}>
          {k < 1 && <div style={{ position: 'absolute', left: cells[i].x, top: cells[i].y, width: cells[i].w, height: cells[i].h, borderRadius: 18, background: C.bg, opacity: 0.65 * (1 - k) }} />}
          <div style={{ position: 'absolute', left: cells[i].x, top: cells[i].y, width: cells[i].w, height: cells[i].h, borderRadius: 18, border: `5px solid ${p.color}`, opacity: 0.55 * (0.35 + 0.65 * k) + 0.35 * k * (focus ? 1 : 0), boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: cells[i].x + 6, top: cells[i].y - 124, display: 'flex', alignItems: 'center', gap: 22, fontFamily: FONT.mono, fontSize: 78, fontWeight: 600, color: p.color, letterSpacing: 2, opacity: 0.4 + 0.6 * k }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, background: p.color }} />
            {p.label}
          </div>
        </div>
        );
      })}
    </>
  );
}
