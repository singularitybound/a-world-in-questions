/**
 * Drawing code shared by the simulation scenes (used by both foraging and the double bridge).
 * The light source is fixed at the top left: every shadow falls toward the bottom right (LIGHT).
 * All textures and decorations use fixed seeds, so the same frame renders identically every time.
 */
import { C } from '../lib/theme.ts';

/** Shadow direction: how far the shadow shifts toward the bottom right per 1 unit of height */
export const LIGHT = { dx: 0.55, dy: 0.85 } as const;

export function hash(n: number): number {
  n = (n ^ 61) ^ (n >>> 16);
  n = (n + (n << 3)) | 0;
  n = n ^ (n >>> 4);
  n = Math.imul(n, 0x27d4eb2d);
  n = n ^ (n >>> 15);
  return (n >>> 0) / 4294967296;
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** How many screen pixels one world unit covers under the current transform */
export function pxPerUnit(ctx: CanvasRenderingContext2D): number {
  const m = ctx.getTransform();
  return Math.hypot(m.a, m.b);
}

// Ground texture: world 1920×1080, generated once at 2× resolution. Very faint large light/dark patches + fine grain
let ground: HTMLCanvasElement | null = null;
export function groundTexture(): HTMLCanvasElement {
  if (ground) return ground;
  const w = 3840, h = 2160;
  ground = document.createElement('canvas');
  ground.width = w;
  ground.height = h;
  const g = ground.getContext('2d')!;
  g.fillStyle = C.bg;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    const x = hash(i * 3 + 1) * w, y = hash(i * 3 + 2) * h, r = 120 + hash(i * 3 + 3) * 520;
    const light = hash(i * 7 + 5) > 0.5;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, light ? 'rgba(120,140,160,0.035)' : 'rgba(0,0,0,0.06)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < w * h; i++) {
    const d = (hash(i + 99991) - 0.5) * 9;
    img.data[i * 4] += d;
    img.data[i * 4 + 1] += d;
    img.data[i * 4 + 2] += d;
  }
  g.putImageData(img, 0, 0);
  return ground;
}

// Wall material: 256 px of fine grain, made into a tileable pattern
let grain: HTMLCanvasElement | null = null;
function grainTile(): HTMLCanvasElement {
  if (grain) return grain;
  const n = 256;
  grain = document.createElement('canvas');
  grain.width = n;
  grain.height = n;
  const g = grain.getContext('2d')!;
  const img = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = hash(i * 13 + 7);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v > 0.5 ? 255 : 0;
    img.data[i * 4 + 3] = Math.round(Math.abs(v - 0.5) * 2 * 22);
  }
  g.putImageData(img, 0, 0);
  return grain;
}

/**
 * A slab with thickness (an obstacle in the arena). footprint is the rectangle it occupies in the model;
 * the slab height is drawn in oblique projection: the top face is raised by height, exposing the south face toward the camera. Right angles, one light, shadow to the bottom right.
 */
export function drawSlab(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, height = 12) {
  // Shadow
  ctx.save();
  ctx.filter = `blur(${Math.max(1, 6 * pxPerUnit(ctx))}px)`;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x + LIGHT.dx * height, y + LIGHT.dy * height * 0.6, w, h);
  ctx.restore();
  const ty = y - height; // top face
  // South face (toward the camera)
  const side = ctx.createLinearGradient(0, ty + h, 0, y + h);
  side.addColorStop(0, '#2A313D');
  side.addColorStop(1, '#171B22');
  ctx.fillStyle = side;
  ctx.fillRect(x, ty + h, w, height);
  // East face: facing away from the light, a darker narrow strip
  ctx.fillStyle = '#1C2129';
  ctx.beginPath();
  ctx.moveTo(x + w, ty);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - Math.min(3, w * 0.08), y + h);
  ctx.lineTo(x + w - Math.min(3, w * 0.08), ty);
  ctx.fill();
  // Top face: darkens from top left (lit) to bottom right, then a layer of material grain
  const top = ctx.createLinearGradient(x, ty, x + w, ty + h);
  top.addColorStop(0, '#46505F');
  top.addColorStop(1, '#2F3744');
  ctx.fillStyle = top;
  ctx.fillRect(x, ty, w, h);
  const pat = ctx.createPattern(grainTile(), 'repeat')!;
  const k = 1 / Math.max(1, pxPerUnit(ctx));
  pat.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
  ctx.fillStyle = pat;
  ctx.fillRect(x, ty, w, h);
  // The two lit edges: a thin highlight line
  ctx.strokeStyle = 'rgba(200,212,230,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, ty + h);
  ctx.lineTo(x, ty);
  ctx.lineTo(x + w, ty);
  ctx.stroke();
}

/**
 * A pebble (top view, slight thickness): same lighting as the walls - lit from the top left, shadow to the bottom right, side visible toward the camera, material grain on top.
 * The outline is slightly irregular per key (±8%); the mean radius equals the collision radius r in the simulation.
 */
export function drawPebble(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, key: number) {
  const height = Math.min(10, r * 0.32);
  const N = Math.max(18, Math.round(r * 0.7)); // more points for big stones so the outline has no corners
  const outline = (ox: number, oy: number, grow = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI * 2;
      const j = 1 + 0.08 * Math.sin(t * 2 + key * 1.7) + 0.05 * Math.sin(t * 3 + key * 4.1);
      const rr = r * j + grow;
      const px = ox + Math.cos(t) * rr, py = oy + Math.sin(t) * rr * 0.96;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  // Shadow
  ctx.save();
  ctx.filter = `blur(${Math.max(1, 5 * pxPerUnit(ctx))}px)`;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  outline(x + LIGHT.dx * height, y + LIGHT.dy * height * 0.7);
  ctx.fill();
  ctx.restore();
  // Side (top face raised by height, exposing the lower half-ring toward the camera)
  const ty = y - height;
  const side = ctx.createLinearGradient(0, ty, 0, y + r);
  side.addColorStop(0, '#2A313D');
  side.addColorStop(1, '#161A21');
  ctx.fillStyle = side;
  outline(x, y);
  ctx.fill();
  // Top face
  const top = ctx.createLinearGradient(x - r, ty - r, x + r, ty + r);
  top.addColorStop(0, '#525C6B');
  top.addColorStop(1, '#2E3643');
  ctx.fillStyle = top;
  outline(x, ty);
  ctx.fill();
  const pat = ctx.createPattern(grainTile(), 'repeat')!;
  const k = 1 / Math.max(1, pxPerUnit(ctx));
  pat.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
  ctx.fillStyle = pat;
  ctx.fill();
  // A touch of volume toward the top left of the top face + a thin highlight on the lit edge
  const g = ctx.createRadialGradient(x - r * 0.35, ty - r * 0.35, 0, x, ty, r * 1.1);
  g.addColorStop(0, 'rgba(210,220,235,0.18)');
  g.addColorStop(0.6, 'rgba(210,220,235,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,212,230,0.35)';
  ctx.lineWidth = 2.4;
  outline(x + 0.8, ty + 0.8);
  ctx.stroke();
  ctx.restore();
}

export function drawNest(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  // Excavated soil grains scattered around the entrance
  ctx.fillStyle = 'rgba(201,183,156,0.55)';
  for (let i = 0; i < 70; i++) {
    const a = hash(i * 5 + 11) * Math.PI * 2;
    const d = r * (1.05 + Math.pow(hash(i * 5 + 12), 2) * 0.9);
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.8 + hash(i * 5 + 13) * 1.6, 0, Math.PI * 2);
    ctx.globalAlpha = 0.25 + 0.5 * (1 - (d / r - 1.05) / 0.9);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Entrance: darkest in the middle, a ring of light-colored soil at the rim
  const grd = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 1.1);
  grd.addColorStop(0, '#05070A');
  grd.addColorStop(0.72, '#0B0E13');
  grd.addColorStop(0.9, 'rgba(201,183,156,0.35)');
  grd.addColorStop(1, 'rgba(201,183,156,0)');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.1, 0, Math.PI * 2);
  ctx.fill();
}

/** Food: a pile of seeds + a golden glow. When pulse (seconds) is given the glow slowly breathes, period 3 s */
export function drawFood(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, key: number, pulse?: number) {
  const b = pulse === undefined ? 0.5 : 0.5 + 0.5 * Math.sin((pulse / 3) * Math.PI * 2);
  const gr = r * (2.2 + 0.5 * b);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, gr);
  glow.addColorStop(0, `rgba(245,184,65,${(0.18 + 0.12 * b).toFixed(3)})`);
  glow.addColorStop(1, 'rgba(245,184,65,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, gr, 0, Math.PI * 2);
  ctx.fill();
  const n = Math.round(14 + (r * r) / 18);
  const seeds: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = hash(key * 1000 + i * 3) * Math.PI * 2;
    const d = Math.sqrt(hash(key * 1000 + i * 3 + 1)) * r * 0.92;
    seeds.push([x + Math.cos(a) * d, y + Math.sin(a) * d, hash(key * 1000 + i * 3 + 2) * Math.PI]);
  }
  // Draw the seed shadows first, then the seeds
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  for (const [sx, sy, rot] of seeds) {
    ctx.beginPath();
    ctx.ellipse(sx + LIGHT.dx * 1.6, sy + LIGHT.dy * 1.6, 3.4, 2.1, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  seeds.forEach(([sx, sy, rot], i) => {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 3.4, 2.1, rot, 0, Math.PI * 2);
    ctx.fillStyle = i % 5 === 0 ? '#FFD98A' : C.food;
    ctx.globalAlpha = 0.75 + 0.25 * hash(i + 7);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/**
 * One ant (top view). len is body length (world units), phase is the gait phase (radians, increasing over time).
 * Two levels of detail (LOD), chosen by on-screen body length:
 * - Small (body < ~55 px on the 4K canvas): a "three beads" silhouette - gaster, thorax, head as three ellipses in a row, gaster largest, dark gaps between beads;
 *   3 very short legs per side and two short antennae in front, all short bristles; no separate long thin lines (from afar they look like tadpoles).
 * - Large (body > ~100 px): anatomical drawing. Head; thorax (wide in front, narrowing behind); a petiole node clearly thinner than the thorax; gaster.
 *   All six legs grow from the thorax (fore, mid and hind coxae sit on the front, middle and rear of the thorax, hind coxae ahead of the petiole),
 *   each leg has femur, tibia and tarsus with a bend at knee and ankle; antennae extend the scape forward-outward, then bend forward at the elbow.
 * The two levels blend smoothly by body length (body shape interpolates, bristles fade out, full legs and shading fade in).
 */
type Seg = [number, number, number]; // [position along the body k, half-length rx, half-width ry], in body lengths
const BODY_FULL: Seg[] = [
  [-0.33, 0.19, 0.13], // gaster: -0.52 … -0.14
  [-0.12, 0.026, 0.03], // petiole node: width 0.06, thorax width ~0.13
  [-0.02, 0.07, 0.048], // rear thorax (propodeum)
  [0.1, 0.08, 0.066], // front thorax
  [0.28, 0.1, 0.09], // head: 0.18 … 0.38
];
const BODY_BEAD: Seg[] = [
  [-0.3, 0.18, 0.135], // gaster bead
  [-0.1, 0, 0], // (no petiole in the small version)
  [0.02, 0.1, 0.07], // thorax bead (two segments merged into one)
  [0.05, 0.08, 0.068],
  [0.26, 0.1, 0.095], // head bead
];
// Full legs: [coxa, knee, ankle, tarsus tip], local coords (x forward, y right); the left side negates y. All coxae are on the thorax (k −0.09 … 0.18),
// rooted near the midline (0.02) so the leg bases sit under the thorax and the legs appear to come from beneath the body (roots at the thorax edge looked like legs crossing the body)
const LEGS: [number, number][][] = [
  [[0.15, 0.02], [0.23, 0.17], [0.33, 0.22], [0.4, 0.235]], // foreleg
  [[0.07, 0.02], [0.1, 0.2], [0.05, 0.29], [0.0, 0.33]], // midleg
  [[0.0, 0.02], [-0.03, 0.19], [-0.18, 0.27], [-0.3, 0.3]], // hindleg
];
// Short bristles for the small version: [root, tip]
const STUBS: [number, number][][] = [
  [[0.08, 0.06], [0.17, 0.19]],
  [[0.03, 0.065], [0.03, 0.21]],
  [[-0.02, 0.06], [-0.12, 0.19]],
];
const ANTENNA_STUB: [number, number][] = [[0.33, 0.04], [0.44, 0.12]];
const LEG_COLOR = '#B9B2A5';
const MANDIBLE_COLOR = '#A39684';

export function drawAnt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  a: number,
  len: number,
  color: string,
  carrying: boolean,
  phase = 0,
) {
  const ppu = pxPerUnit(ctx);
  const px = len * ppu;
  const bead = 1 - smooth(55, 100, px); // 1 = three beads
  const detail = smooth(55, 150, px); // full legs, antennae, shading, shadow
  const body: Seg[] = BODY_FULL.map((f, i) => [lerp(f[0], BODY_BEAD[i][0], bead), lerp(f[1], BODY_BEAD[i][1], bead), lerp(f[2], BODY_BEAD[i][2], bead)]);
  const c = Math.cos(a), s = Math.sin(a);
  const P = (k: number, side = 0): [number, number] => [x + c * k * len - s * side * len, y + s * k * len + c * side * len];
  const seg = (k: number, rx: number, ry: number, grow = 0) => {
    if (rx <= 0.001) return;
    const [sx, sy] = P(k);
    ctx.beginPath();
    ctx.ellipse(sx, sy, (rx + grow) * len, (ry + grow) * len, a, 0, Math.PI * 2);
    ctx.fill();
  };
  const line = (pts: [number, number][], side: number, w: number) => {
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach(([k, d], j) => {
      const [qx, qy] = P(k, side * d);
      if (j === 0) ctx.moveTo(qx, qy);
      else ctx.lineTo(qx, qy);
    });
    ctx.stroke();
  };

  if (detail > 0) {
    // Shadow (light at top left, shadow falls to the bottom right)
    ctx.save();
    ctx.globalAlpha *= 0.35 * detail;
    ctx.fillStyle = '#000';
    ctx.translate(LIGHT.dx * len * 0.09, LIGHT.dy * len * 0.09);
    for (const [k, rx, ry] of body) seg(k, rx, ry);
    ctx.restore();

    // Legs: tripod gait (left fore, right mid, left hind in phase). While swinging, knee, ankle and foot move back and forth along the body in turn
    ctx.save();
    ctx.globalAlpha *= detail;
    ctx.strokeStyle = LEG_COLOR; // one shade darker than the body, so the body reads as on top of the legs
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    LEGS.forEach((L, li) => {
      for (const side of [-1, 1]) {
        const inPhase = (li % 2 === 0) === (side === -1);
        const sw = Math.sin(phase + (inPhase ? 0 : Math.PI)) * 0.05;
        const [h, k, an, f] = L;
        const pts: [number, number][] = [h, [k[0] + sw * 0.4, k[1]], [an[0] + sw * 0.8, an[1]], [f[0] + sw, f[1]]];
        line(pts.slice(0, 2), side, len * 0.026); // femur (thick)
        line(pts.slice(1, 3), side, len * 0.017); // tibia
        line(pts.slice(2, 4), side, len * 0.011); // tarsus
      }
    });
    // Antennae: scape forward-outward, bent forward at the elbow, funiculus slightly thicker at the tip (club) and swaying gently with the gait
    for (const side of [-1, 1]) {
      const wig = 0.025 * Math.sin(phase * 0.5 + side);
      const b = P(0.34, side * 0.045);
      const e = P(0.42, side * 0.13);
      const m = P(0.51, side * (0.15 + wig));
      const t = P(0.59, side * (0.13 + wig * 1.5));
      ctx.lineWidth = len * 0.016;
      ctx.beginPath();
      ctx.moveTo(b[0], b[1]);
      ctx.lineTo(e[0], e[1]);
      ctx.quadraticCurveTo(m[0], m[1], t[0], t[1]);
      ctx.stroke();
      ctx.fillStyle = LEG_COLOR;
      ctx.beginPath();
      ctx.ellipse(t[0], t[1], 0.026 * len, 0.016 * len, a + side * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Mandibles: a pair of small inward-curving pincers, bases hidden under the head, tips crossing slightly in front of it
    ctx.fillStyle = MANDIBLE_COLOR;
    for (const side of [-1, 1]) {
      const r0 = P(0.33, side * 0.05);
      const r1 = P(0.41, side * 0.06);
      const tip = P(0.445, side * 0.008);
      const in0 = P(0.42, side * 0.02);
      const in1 = P(0.36, side * 0.025);
      ctx.beginPath();
      ctx.moveTo(r0[0], r0[1]);
      ctx.quadraticCurveTo(r1[0], r1[1], tip[0], tip[1]);
      ctx.quadraticCurveTo(in0[0], in0[1], in1[0], in1[1]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  if (bead > 0) {
    // Short bristles for the small version: dark underlay first so they stay visible on bright trails; at least 1.4 px wide
    ctx.save();
    ctx.globalAlpha *= bead;
    ctx.lineCap = 'round';
    const w = Math.max(len * 0.05, 1.4 / ppu);
    for (const [col, ww] of [['rgba(8,10,14,0.6)', w + 1.6 / ppu], ['#CFC8BB', w]] as const) {
      ctx.strokeStyle = col;
      STUBS.forEach((st, li) => {
        for (const side of [-1, 1]) {
          const sw = Math.sin(phase + ((li % 2 === 0) === (side === -1) ? 0 : Math.PI)) * 0.03;
          line([st[0], [st[1][0] + sw, st[1][1]]], side, ww);
        }
      });
      for (const side of [-1, 1]) line(ANTENNA_STUB, side, ww);
    }
    ctx.restore();
  }

  // Body: each segment gets a dark outline, then a fill; each outline overlaps the previous segment, leaving a dark gap between segments
  // (keeps distant ants visible on bright trails; the outline thins in close-ups)
  // The front and rear thorax form one group (no gap between them): gaster | petiole | thorax | head
  // Shading: each segment is lighter toward the top left of center and darker at the edges, for volume (no glassy highlights)
  const shade = ([k, rx, ry]: Seg) => {
    if (rx <= 0.001) return;
    const [sx, sy] = P(k);
    const g = ctx.createRadialGradient(sx - rx * len * 0.3, sy - ry * len * 0.35, 0, sx, sy, Math.max(rx, ry) * len * 1.05);
    g.addColorStop(0, `rgba(255,253,248,${0.35 * detail})`);
    g.addColorStop(0.55, 'rgba(255,253,248,0)');
    g.addColorStop(1, `rgba(70,60,48,${0.45 * detail})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx * len, ry * len, a, 0, Math.PI * 2);
    ctx.fill();
  };
  const grow = 0.06 * (1 - 0.86 * detail); // close-up outline ≈ 0.008 body lengths (thinner once opaque, so it does not look cartoonish)
  for (const group of [[0], [1], [2, 3], [4]]) {
    ctx.fillStyle = `rgba(8,10,14,${0.75 + 0.25 * detail})`; // opaque outline in close-ups, so the leg roots do not show through it
    for (const i of group) seg(body[i][0], body[i][1], body[i][2], grow);
    for (const i of group) {
      ctx.fillStyle = color;
      seg(body[i][0], body[i][1], body[i][2]);
      // Shade right after this segment's fill: the next segment's fill then covers its dark edge;
      // otherwise the next segment's dark edge shows where two segments meet, like a translucent ghost ring (e.g. between the two thorax beads)
      if (detail > 0) shade(body[i]);
    }
  }

  if (detail > 0) {
    ctx.save();
    ctx.globalAlpha *= detail;
    // Segment lines on the gaster
    const [gk, grx, gry] = body[0];
    ctx.strokeStyle = 'rgba(90,80,66,0.35)';
    ctx.lineWidth = len * 0.008;
    for (const dk of [0.08, -0.01, -0.09]) {
      const k = gk + dk;
      const w = gry * Math.sqrt(Math.max(0, 1 - (dk / grx) ** 2));
      const l = P(k, -w * 0.92), r = P(k, w * 0.92), m = P(k - 0.03, 0);
      ctx.beginPath();
      ctx.moveTo(l[0], l[1]);
      ctx.quadraticCurveTo(m[0], m[1], r[0], r[1]);
      ctx.stroke();
    }
    // Compound eyes: small, on both sides of the head
    ctx.fillStyle = '#2E2924';
    for (const side of [-1, 1]) {
      const [ex, ey] = P(body[4][0] + 0.005, side * 0.078);
      ctx.beginPath();
      ctx.ellipse(ex, ey, 0.024 * len, 0.014 * len, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (carrying) {
    const [fx, fy] = P(0.48);
    ctx.fillStyle = C.food;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 0.11 * len, 0.075 * len, a + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
