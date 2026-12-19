/**
 * Grid: several simulations playing at once (C22: 4×2, one seed per panel).
 * The whole 4K canvas has a single <canvas>; each panel is drawn on its own offscreen canvas (resolution = panel pixels × res) and then composited in,
 * with rounded corners and a thin border. res < 1 trades resolution for speed (a fallback if rendering is too slow); offscreen canvases are cached by panel index, not recreated each frame.
 * draw(ctx, i): draws on panel i's offscreen canvas (its size is ctx.canvas.width/height; drawForaging scales to it automatically).
 */
import { SimCanvas } from './SimCanvas.tsx';
import { C } from '../lib/theme.ts';

export interface GridLayout { x: number; y: number; cols: number; rows: number; cellW: number; cellH: number; gap: number }

export function gridCells(g: GridLayout) {
  const out: { x: number; y: number; w: number; h: number }[] = [];
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) out.push({ x: g.x + c * (g.cellW + g.gap), y: g.y + r * (g.cellH + g.gap), w: g.cellW, h: g.cellH });
  return out;
}

const offs: HTMLCanvasElement[] = [];

export function SimGrid({ layout, n, draw, res = 1, radius = 18 }: { layout: GridLayout; n: number; draw: (ctx: CanvasRenderingContext2D, i: number) => void; res?: number; radius?: number }) {
  return (
    <SimCanvas
      draw={(ctx) => {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        gridCells(layout).slice(0, n).forEach((cell, i) => {
          const w = Math.round(cell.w * res), h = Math.round(cell.h * res);
          let off = offs[i];
          if (!off || off.width !== w || off.height !== h) {
            off = document.createElement('canvas');
            off.width = w;
            off.height = h;
            offs[i] = off;
          }
          const octx = off.getContext('2d')!;
          octx.setTransform(1, 0, 0, 1, 0, 0);
          draw(octx, i);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(cell.x, cell.y, cell.w, cell.h, radius);
          ctx.clip();
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(off, cell.x, cell.y, cell.w, cell.h);
          ctx.restore();
          ctx.strokeStyle = C.grid;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect(cell.x, cell.y, cell.w, cell.h, radius);
          ctx.stroke();
        });
      }}
    />
  );
}
