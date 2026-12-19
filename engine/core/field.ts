/**
 * 2D scalar field (pheromone map), stored per cell; cell size = cell world units.
 * Evaporation: decays by exp(-evap·dt) each step (evap is per second). Diffusion: each step blends linearly with the 3×3 neighborhood mean.
 * mask (optional) marks obstacle cells; obstacle cells are always 0 and diffusion does not cross them.
 */
export interface Field {
  w: number;
  h: number;
  cell: number;
  v: Float32Array;
}

export function makeField(width: number, height: number, cell: number): Field {
  const w = Math.ceil(width / cell);
  const h = Math.ceil(height / cell);
  return { w, h, cell, v: new Float32Array(w * h) };
}

export function cloneField(f: Field): Field {
  return { w: f.w, h: f.h, cell: f.cell, v: f.v.slice() };
}

export function idx(f: Field, x: number, y: number): number {
  const gx = Math.floor(x / f.cell);
  const gy = Math.floor(y / f.cell);
  if (gx < 0 || gy < 0 || gx >= f.w || gy >= f.h) return -1;
  return gy * f.w + gx;
}

export function sample(f: Field, x: number, y: number): number {
  const i = idx(f, x, y);
  return i < 0 ? 0 : f.v[i];
}

export function deposit(f: Field, x: number, y: number, amount: number): void {
  const i = idx(f, x, y);
  if (i >= 0) f.v[i] += amount;
}

/** Evaporation + diffusion. scratch is a same-size temp array, to avoid allocating every step. */
export function evolve(
  f: Field,
  dt: number,
  evap: number,
  diffusion: number,
  mask: Uint8Array | null,
  scratch: Float32Array,
): void {
  const { w, h, v } = f;
  const keep = Math.exp(-evap * dt);
  const mix = Math.min(1, diffusion * dt);
  if (mix > 0) {
    // Separable 3×3 box blur (horizontal then vertical); obstacle cells are excluded from the average.
    // No object allocation in the inner loop: this runs every step and is the hottest code in the engine.
    const m = mask;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x;
        if (m && m[i]) {
          scratch[i] = 0;
          continue;
        }
        let sum = v[i];
        let n = 1;
        if (x > 0 && !(m && m[i - 1])) {
          sum += v[i - 1];
          n++;
        }
        if (x < w - 1 && !(m && m[i + 1])) {
          sum += v[i + 1];
          n++;
        }
        scratch[i] = sum / n;
      }
    }
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x;
        if (m && m[i]) {
          v[i] = 0;
          continue;
        }
        let sum = scratch[i];
        let n = 1;
        if (y > 0 && !(m && m[i - w])) {
          sum += scratch[i - w];
          n++;
        }
        if (y < h - 1 && !(m && m[i + w])) {
          sum += scratch[i + w];
          n++;
        }
        v[i] = (v[i] * (1 - mix) + (sum / n) * mix) * keep;
      }
    }
  } else if (keep !== 1) {
    for (let i = 0; i < v.length; i++) v[i] *= keep;
  }
}
