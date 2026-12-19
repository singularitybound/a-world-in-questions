import type { BridgeState, BridgeLayout, BridgeAnt } from '../../../engine/models/bridge.ts';
import { antPoint, SHORT, LONG } from '../../../engine/models/bridge.ts';
import type { Polyline } from '../../../engine/core/geom.ts';
import { C } from '../lib/theme.ts';
import { groundTexture, drawNest, drawFood, drawAnt, LIGHT, lerp, smooth } from './common.ts';

export interface BridgeLook {
  scale: number; // world → canvas
  trailScale: number; // normalization floor (per cm), so a tiny bit of early pheromone isn't drawn at full color
  antRadius: number;
  showShort: boolean; // in the shortcut variant, don't draw the short branch before it opens
  outlineShort?: boolean; // dashed outline around the short-branch deck (same dash as the "NEW SHORT" tick in LockGauges: #8A93A3, 8 px wide on the 4K canvas, 26/20 px dash/gap)
  /** For the thumbnail: dashed outline color and 4K line width (default C.muted, 8 px) */
  outlineColor?: string;
  outlineWidth?: number;
  /** For the thumbnail: an extra color layer on the top face of the short-branch deck (default: same as the other decks) */
  shortDeck?: string;
  labels: boolean;
  antScale?: number; // drawn body-length multiplier, default 1.8 (same as foraging)
  /** Pheromone normalization: 'max' = relative to the larger of the two branches (without evaporation it only grows, so use a relative scale); a number = fixed scale */
  norm?: 'max' | number;
  pulse?: number;
  /** Brightness curve exponent: default 0.6 (faint trails stay visible); C33 uses 1 (linear), otherwise the long branch at 15% scent looks nearly as bright as the short one, which misleads */
  gamma?: number;
  camera?: { x: number; y: number; zoom: number }; // omit for the full view
}

const DECK = 34; // deck width (world units)
const DECK_H = 8; // deck thickness

function strokePath(ctx: CanvasRenderingContext2D, pl: Polyline) {
  ctx.beginPath();
  ctx.moveTo(pl.pts[0].x, pl.pts[0].y);
  for (let i = 1; i < pl.pts.length; i++) ctx.lineTo(pl.pts[i].x, pl.pts[i].y);
}

/** Draw pheromone per cell along a polyline: whiter where dense, with an outer glow (same colors as the foraging view) */
function drawPher(ctx: CanvasRenderingContext2D, pl: Polyline, arr: Float32Array, norm: number, glow: boolean, gamma = 0.6) {
  const n = arr.length;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const t = Math.min(1, arr[i] / norm);
    const a = Math.pow(t, gamma);
    if (a < 0.01) continue;
    const hot = 0.45 * smooth(0.8, 1, t); // on the bridge it is normalized by the max, so the whole branch is near 1; the core only turns slightly white
    const r = Math.round(lerp(63, 214, hot)), g = Math.round(lerp(193, 252, hot)), b = Math.round(lerp(201, 255, hot));
    const p0 = pl.at(i / n);
    const p1 = pl.at((i + 1) / n);
    ctx.strokeStyle = `rgba(${r},${g},${b},${((glow ? 0.22 : 0.9) * a).toFixed(3)})`;
    ctx.lineWidth = glow ? 70 : 22;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
}

function antHeading(s: BridgeState, L: BridgeLayout, a: BridgeAnt) {
  const p = antPoint(s, L, a);
  const q = antPoint(s, L, { ...a, s: a.s + 0.15 });
  const ang = Math.atan2(q.y - p.y, q.x - p.x);
  return a.dir === 1 ? ang : ang + Math.PI;
}

export function drawBridge(ctx: CanvasRenderingContext2D, s: BridgeState, L: BridgeLayout, look: BridgeLook) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  ctx.save();
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, cw, ch);
  if (look.camera) {
    const k = look.scale * look.camera.zoom;
    ctx.translate(cw / 2, ch / 2);
    ctx.scale(k, k);
    ctx.translate(-look.camera.x, -look.camera.y);
  } else ctx.scale(look.scale, look.scale);
  ctx.drawImage(groundTexture(), 0, 0, 1920, 1080);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Bridge deck: shadow, side, top face (same lighting as the walls)
  const paths: Polyline[] = [L.stem1, L.stem2, L.branches[LONG]];
  if (look.showShort || s.shortOpen) paths.push(L.branches[SHORT]);
  ctx.save();
  ctx.filter = `blur(${6 * look.scale * (look.camera?.zoom ?? 1)}px)`;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = DECK;
  ctx.translate(LIGHT.dx * DECK_H, LIGHT.dy * DECK_H * 0.6);
  for (const pl of paths) { strokePath(ctx, pl); ctx.stroke(); }
  ctx.restore();
  ctx.save();
  ctx.translate(0, DECK_H * 0.5);
  ctx.strokeStyle = '#1B2028';
  ctx.lineWidth = DECK;
  for (const pl of paths) { strokePath(ctx, pl); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#333B49';
  ctx.lineWidth = DECK;
  for (const pl of paths) { strokePath(ctx, pl); ctx.stroke(); }
  ctx.strokeStyle = '#2A313D';
  ctx.lineWidth = DECK - 6;
  for (const pl of paths) { strokePath(ctx, pl); ctx.stroke(); }
  if (look.shortDeck && (look.showShort || s.shortOpen)) {
    ctx.strokeStyle = look.shortDeck;
    strokePath(ctx, L.branches[SHORT]);
    ctx.stroke();
  }

  // Short branch not yet open: dashed outline
  if (!s.shortOpen && !look.showShort) {
    strokePath(ctx, L.branches[SHORT]);
    ctx.setLineDash([10, 14]);
    ctx.strokeStyle = C.obstacleEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Pheromone
  let norm: number;
  if (typeof look.norm === 'number') norm = look.norm;
  else {
    norm = look.trailScale * s.p.cell;
    for (const arr of s.pher) for (let i = 0; i < arr.length; i++) if (arr[i] > norm) norm = arr[i];
  }
  for (const glow of [true, false]) {
    if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = `blur(${10 * look.scale * (look.camera?.zoom ?? 1)}px)`; }
    for (const b of [SHORT, LONG] as const) {
      if (b === SHORT && !s.shortOpen && !look.showShort) continue;
      drawPher(ctx, L.branches[b], s.pher[b], norm, glow, look.gamma);
    }
    if (glow) ctx.restore();
  }

  if (look.outlineShort) {
    // One dashed line on each side of the deck, with a small gap from the edge; both ends stay clear of the stem decks
    const k = look.scale * (look.camera?.zoom ?? 1); // world → 4K canvas
    const pts = L.branches[SHORT].pts;
    const gap = DECK / 2 + 12 / k + 4 / k;
    ctx.save();
    ctx.strokeStyle = look.outlineColor ?? C.muted;
    ctx.lineWidth = (look.outlineWidth ?? 8) / k;
    ctx.setLineDash([26 / k, 20 / k]);
    ctx.lineCap = 'butt';
    for (const side of [-1, 1]) {
      const off: { x: number; y: number }[] = [];
      for (let i = 0; i < pts.length; i++) {
        // Average the normals of adjacent segments (scaled by miter length at sharp corners) to get the offset polyline
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const n1 = i > 0 ? segNormal(pts[i - 1], pts[i]) : segNormal(pts[i], b);
        const n2 = i < pts.length - 1 ? segNormal(pts[i], pts[i + 1]) : segNormal(a, pts[i]);
        let nx = n1.x + n2.x, ny = n1.y + n2.y;
        const m = Math.hypot(nx, ny);
        nx /= m; ny /= m;
        const miter = 1 / Math.max(0.3, nx * n1.x + ny * n1.y);
        off.push({ x: pts[i].x + side * nx * gap * miter, y: pts[i].y + side * ny * gap * miter });
      }
      // Pull back gap + DECK/2 at each end so the line doesn't overlap the stem
      const trim = (p: { x: number; y: number }, q: { x: number; y: number }, d: number) => {
        const l = Math.hypot(q.x - p.x, q.y - p.y);
        return { x: p.x + ((q.x - p.x) / l) * d, y: p.y + ((q.y - p.y) / l) * d };
      };
      const cut = gap + DECK / 2;
      off[0] = trim(off[0], off[1], cut);
      off[off.length - 1] = trim(off[off.length - 1], off[off.length - 2], cut);
      ctx.beginPath();
      off.forEach((p, j) => (j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }
    ctx.restore();
  }

  drawNest(ctx, L.nest.x, L.nest.y, 40);
  drawFood(ctx, L.food.x, L.food.y, 40, 1, look.pulse);

  // Ants: a fixed lateral offset per index so they don't all crowd the centerline; homebound ants carry a food grain
  const len = look.antRadius * 4 * (look.antScale ?? 1.8);
  for (const a of s.ants) {
    const p = antPoint(s, L, a);
    const ang = antHeading(s, L, a);
    const jitter = (((a.id * 7919) % 17) - 8) * 0.9;
    drawAnt(ctx, p.x - Math.sin(ang) * jitter, p.y + Math.cos(ang) * jitter, ang, len, C.ant, a.dir === -1, s.t * 14 + a.id * 2.3);
  }
  ctx.restore();
}

function segNormal(a: { x: number; y: number }, b: { x: number; y: number }) {
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
}
