import type { ForagingState } from '../../../engine/models/foraging.ts';
import { ANT_CARRY } from '../../../engine/models/foraging.ts';
import { C, RGB } from '../lib/theme.ts';
import { lerp, smooth, hash, groundTexture, drawSlab, drawPebble, drawNest, drawFood, drawAnt } from './common.ts';

export interface Camera {
  x: number; // world coordinate at the center of the frame
  y: number;
  zoom: number; // 1 = wide shot (the 1920-wide world fills the canvas)
}

export interface ForagingLook {
  trailScale: number; // pheromone level at which the color nears saturation
  trailAlpha: number;
  antRadius: number; // world units
  showTrail: boolean;
  showAnts: boolean;
  highlight?: number[]; // ids of ants to emphasize: draw a thin white ring (no color change, no enlargement; pink is reserved for "loss")
  dimOthers?: number; // opacity of the other ants
  antScale?: number; // drawn body-length multiplier (drawing only, not the simulation). Default 1.8: still recognizable as ants on a phone
  pulse?: number; // video time (seconds); when given, the food glow slowly breathes
  underlay?: (ctx: CanvasRenderingContext2D) => void; // drawn above the pheromone and below walls and ants (world coords)
  antAlpha?: (i: number) => number; // per-ant opacity (e.g. show only the hero ant in a close-up)
  trailOpacity?: number; // overall pheromone opacity (0–1, default 1). C19 "from the ant's point of view there is no trail": 0 in close-up, fades in as the camera pulls out
}

export const defaultLook: ForagingLook = {
  trailScale: 3,
  trailAlpha: 0.9,
  antRadius: 2.6,
  showTrail: true,
  showAnts: true,
};

// Pheromone: colored by concentration (dark cyan where faint, near-white bright cyan where strong), computed at field resolution, then blurred and upscaled
let off: HTMLCanvasElement | null = null;
const HOT = [214, 252, 255] as const;

function trailImage(s: ForagingState, look: ForagingLook): HTMLCanvasElement {
  const f = s.trail;
  if (!off || off.width !== f.w || off.height !== f.h) {
    off = document.createElement('canvas');
    off.width = f.w;
    off.height = f.h;
  }
  const ctx = off.getContext('2d')!;
  const img = ctx.createImageData(f.w, f.h);
  const [r, g, b] = RGB.trail;
  for (let i = 0; i < f.v.length; i++) {
    const t = 1 - Math.exp(-f.v[i] / look.trailScale);
    const hot = 0.6 * smooth(0.86, 1, t); // only the strongest core shifts toward white, and never pure white (so it doesn't look like a light beam)
    const mottle = 0.78 + 0.22 * hash(i * 0.37 + 5.1); // slight per-cell variation, so after blurring it reads as mottled scent, not an even band of light
    img.data[i * 4] = lerp(r, HOT[0], hot);
    img.data[i * 4 + 1] = lerp(g, HOT[1], hot);
    img.data[i * 4 + 2] = lerp(b, HOT[2], hot);
    img.data[i * 4 + 3] = Math.round(255 * Math.pow(t, 0.85) * look.trailAlpha * mottle);
  }
  ctx.putImageData(img, 0, 0);
  return off;
}

export function drawForaging(
  ctx: CanvasRenderingContext2D,
  s: ForagingState,
  cam: Camera,
  look: ForagingLook = defaultLook,
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const scale = (cw / s.p.width) * cam.zoom;
  ctx.save();
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, cw, ch);
  ctx.translate(cw / 2, ch / 2);
  ctx.scale(scale, scale);
  ctx.translate(-cam.x, -cam.y);
  // The ground texture is 2× resolution and shows pixels when zoomed in too far: fade it out in close-ups and hand over to screen-space grain (Grain)
  const groundA = 1 - smooth(3, 8, cam.zoom);
  if (groundA > 0) {
    ctx.globalAlpha = groundA;
    ctx.drawImage(groundTexture(), 0, 0, s.p.width, s.p.height);
    ctx.globalAlpha = 1;
  }

  // Pheromone: outer soft glow (additive blend) + the blurred body inside
  const tOp = look.trailOpacity ?? 1;
  if (look.showTrail && tOp > 0.002) {
    const img = trailImage(s, look);
    const W = s.trail.w * s.trail.cell, H = s.trail.h * s.trail.cell;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5 * tOp;
    ctx.filter = `blur(${16 * scale}px)`;
    ctx.drawImage(img, 0, 0, W, H);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.9 * tOp;
    ctx.filter = `blur(${2.2 * scale}px)`;
    ctx.drawImage(img, 0, 0, W, H);
    ctx.restore();
  }

  look.underlay?.(ctx);
  s.obstacles.forEach((o, k) => {
    if (o.kind === 'rect') drawSlab(ctx, o.x, o.y, o.w, o.h);
    else drawPebble(ctx, o.x, o.y, o.r, k + 1);
  });
  drawNest(ctx, s.p.nest.x, s.p.nest.y, s.p.nest.r);
  s.foods.forEach((f, k) => {
    if (f.amount <= 0) return;
    const init = s.p.foods.find((x) => x.id === f.id)?.amount ?? f.amount;
    const q = init > 1e6 ? 1 : Math.sqrt(f.amount / init);
    drawFood(ctx, f.x, f.y, Math.max(6, f.r * q), k + 1, look.pulse);
  });

  if (look.showAnts) {
    const len = look.antRadius * 4 * (look.antScale ?? 1.8);
    const hi = look.highlight ? new Set(look.highlight) : null;
    for (let i = 0; i < s.n; i++) {
      const isHi = hi?.has(i);
      ctx.globalAlpha = (hi && !isHi ? (look.dimOthers ?? 0.35) : 1) * (look.antAlpha ? look.antAlpha(i) : 1);
      if (ctx.globalAlpha <= 0.002) continue;
      drawAnt(ctx, s.x[i], s.y[i], s.a[i], len, C.ant, s.mode[i] === ANT_CARRY, s.t * 14 + i * 2.3);
    }
    ctx.globalAlpha = 1;
    if (hi) {
      // Hero ring: about 5 px wide on screen, radius about 0.9 body lengths (at least 26 screen pixels, so it can be found in the wide shot)
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 5 / scale;
      for (const i of hi) {
        if (i >= s.n) continue;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(s.x[i], s.y[i], Math.max(len * 0.9, 26 / scale), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

/** World coords → canvas pixels (same camera transform as drawForaging), for positioning overlays (arrows, labels) */
export function worldToScreen(cam: Camera, worldW: number, canvasW: number, canvasH: number, x: number, y: number): [number, number] {
  const scale = (canvasW / worldW) * cam.zoom;
  return [canvasW / 2 + (x - cam.x) * scale, canvasH / 2 + (y - cam.y) * scale];
}

/** Transition between two cameras: position linear, zoom interpolated logarithmically; with arc > 0 it pulls out midway (so long-distance hero switches don't blur into a smear) */
export function blendCam(a: Camera, b: Camera, u: number, arc = 0): Camera {
  const e = u * u * (3 - 2 * u);
  const z = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * e) / (1 + arc * Math.sin(Math.PI * e));
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, zoom: z };
}
