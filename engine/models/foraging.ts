/**
 * Foraging model: a nest, food, a few hundred ants, and a pheromone map.
 *
 * Four rules (switched on one by one in the video's "building the world" section; each maps to a switch in rules):
 *   1. wander   Random walk: each ant moves forward with a little random wobble.
 *   2. carry    Find food, carry it home: ants have a "sense of home direction" (real ants use path integration),
 *      deposit  and lay pheromone along the way: like Argentine ants, they mark lightly while searching (depositSearch)
 *               and more heavily when carrying food home (deposit). Goss 1989 showed that ants marking only on the return trip
 *               cannot pick the short branch of the double bridge, so every model here marks in both directions.
 *   3. follow   Follow the scent: three "antennae" (left, center, right) sense pheromone ahead; the ant tends to turn toward the stronger side.
 *               The turning bias uses Deneubourg's choice function (k + c)^n, the same formula as the double-bridge model.
 *   4. evaporate Scent fades: pheromone evaporates at a fixed rate and diffuses slightly to neighboring cells.
 *
 * Units: 1 world unit = 1 pixel of a 1080p frame (default world 1920×1080). Time unit: seconds.
 * Determinism: all random numbers come from state.rng; the step dt is fixed; ants update in index order.
 */
import { type Rng, makeRng, rand, normal, cloneRng } from '../core/rng.ts';
import { type Field, makeField, cloneField, sample, deposit, evolve, idx } from '../core/field.ts';
import type { Model } from '../core/cursor.ts';

export type Shape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number }
  | { kind: 'circle'; x: number; y: number; r: number };

export interface FoodSpec {
  id: string;
  x: number;
  y: number;
  r: number;
  amount: number;
}

export interface Rules {
  wander: boolean;
  carry: boolean;
  deposit: boolean;
  follow: boolean;
  evaporate: boolean;
}

/** An event executed at step at (all events live in the params, so runs are reproducible) */
export type ForagingEvent =
  | { at: number; type: 'addFood'; food: FoodSpec }
  | { at: number; type: 'removeFood'; id: string }
  | { at: number; type: 'addObstacle'; shape: Shape }
  | { at: number; type: 'rules'; rules: Partial<Rules> }
  | { at: number; type: 'set'; key: 'evaporation' | 'followN' | 'deposit'; value: number };

export interface ForagingParams {
  width: number;
  height: number;
  cell: number; // pheromone grid cell size
  dt: number; // seconds per step
  ants: number;
  releasePerSecond: number; // rate at which ants leave the nest; <=0 means all ants present from the start
  nest: { x: number; y: number; r: number };
  foods: FoodSpec[];
  obstacles: Shape[];
  rules: Rules;
  speed: number; // units/second
  wiggle: number; // random wobble strength, radians/√second
  turnRate: number; // max turning speed, radians/second
  homeBias: number; // strength of turning toward home while carrying food (0–1, multiplied by turnRate)
  sensorAngle: number; // antenna spread angle, radians
  sensorDist: number; // antenna length, units
  followK: number; // k of the choice function (pheromone units)
  followN: number; // n of the choice function (degree of nonlinearity)
  deposit: number; // pheromone laid per second when carrying food home
  depositSearch: number; // pheromone laid per second while searching (Argentine ants also mark outbound, but less)
  evaporation: number; // evaporation rate λ per second: exp(-λ) remains after each second
  diffusion: number; // diffusion mixing rate per second
  events: ForagingEvent[];
}

export const ANT_SEARCH = 0;
export const ANT_CARRY = 1;

export interface ForagingState {
  p: ForagingParams;
  step: number;
  t: number;
  rng: Rng;
  n: number; // number of ants that have left the nest
  x: Float32Array;
  y: Float32Array;
  a: Float32Array; // heading
  mode: Uint8Array; // ANT_SEARCH / ANT_CARRY
  trips: Uint32Array; // food items delivered by each ant
  foods: FoodSpec[]; // current food sources (amount decreases)
  obstacles: Shape[];
  mask: Uint8Array; // obstacle cells
  trail: Field;
  scratch: Float32Array;
  rules: Rules;
  evaporation: number;
  followN: number;
  depositRate: number;
  delivered: number; // total food delivered to the nest
  deliveredBy: Record<string, number>; // per food source
  releaseAcc: number;
  carrySource: Int16Array; // food source (index into foods) the carried food came from; -1 means none
}

export const defaultForaging: ForagingParams = {
  width: 1920,
  height: 1080,
  cell: 6,
  dt: 1 / 30,
  ants: 400,
  releasePerSecond: 40,
  nest: { x: 360, y: 540, r: 34 },
  foods: [{ id: 'A', x: 1500, y: 420, r: 46, amount: 1e9 }],
  obstacles: [],
  rules: { wander: true, carry: true, deposit: true, follow: true, evaporate: true },
  speed: 90,
  wiggle: 1.0,
  turnRate: 7,
  // Tuned values: homeBias 0.55→1.3, antennae 16→26 / 0.6→0.7, outbound marking 0.5→0.25.
  // With the old values, outbound and homebound ants each formed their own lane, enclosing a "lens" that looked like two trails;
  // with a stronger homing sense and longer antennae, the two streams merge into one trail (checked by scripts/lane-check.ts).
  // Longer antennae amplify the faint outbound scent, so trails appear even without food; hence outbound marking is halved (guarded by test 4).
  homeBias: 1.3,
  sensorAngle: 0.7,
  sensorDist: 26,
  followK: 0.5,
  followN: 2,
  deposit: 20,
  depositSearch: 0.25,
  evaporation: 0.035,
  diffusion: 0.3,
  events: [],
};

function inShape(s: Shape, x: number, y: number): boolean {
  if (s.kind === 'rect') return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
  const dx = x - s.x;
  const dy = y - s.y;
  return dx * dx + dy * dy <= s.r * s.r;
}

function rasterize(state: ForagingState, s: Shape): void {
  const f = state.trail;
  for (let gy = 0; gy < f.h; gy++) {
    for (let gx = 0; gx < f.w; gx++) {
      const cx = (gx + 0.5) * f.cell;
      const cy = (gy + 0.5) * f.cell;
      if (inShape(s, cx, cy)) {
        state.mask[gy * f.w + gx] = 1;
        f.v[gy * f.w + gx] = 0;
      }
    }
  }
}

function blocked(state: ForagingState, x: number, y: number): boolean {
  const p = state.p;
  if (x < 2 || y < 2 || x > p.width - 2 || y > p.height - 2) return true;
  const i = idx(state.trail, x, y);
  return i < 0 || state.mask[i] === 1;
}

function wrapAngle(a: number): number {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

export function initForaging(params: ForagingParams, seed: number): ForagingState {
  const p = structuredClone(params);
  const trail = makeField(p.width, p.height, p.cell);
  const N = p.ants;
  const s: ForagingState = {
    p,
    step: 0,
    t: 0,
    rng: makeRng(seed),
    n: 0,
    x: new Float32Array(N),
    y: new Float32Array(N),
    a: new Float32Array(N),
    mode: new Uint8Array(N),
    trips: new Uint32Array(N),
    foods: p.foods.map((f) => ({ ...f })),
    obstacles: p.obstacles.map((o) => ({ ...o })),
    mask: new Uint8Array(trail.w * trail.h),
    trail,
    scratch: new Float32Array(trail.w * trail.h),
    rules: { ...p.rules },
    evaporation: p.evaporation,
    followN: p.followN,
    depositRate: p.deposit,
    delivered: 0,
    deliveredBy: {},
    releaseAcc: 0,
    carrySource: new Int16Array(N).fill(-1),
  };
  for (const o of s.obstacles) rasterize(s, o);
  for (const f of s.foods) s.deliveredBy[f.id] = 0;
  for (let i = 0; i < N; i++) {
    s.x[i] = p.nest.x;
    s.y[i] = p.nest.y;
    s.a[i] = rand(s.rng) * 2 * Math.PI - Math.PI;
  }
  if (p.releasePerSecond <= 0) s.n = N;
  return s;
}

function applyEvents(s: ForagingState): void {
  for (const e of s.p.events) {
    if (e.at !== s.step) continue;
    switch (e.type) {
      case 'addFood':
        s.foods.push({ ...e.food });
        if (!(e.food.id in s.deliveredBy)) s.deliveredBy[e.food.id] = 0;
        break;
      case 'removeFood':
        for (const f of s.foods) if (f.id === e.id) f.amount = 0;
        break;
      case 'addObstacle':
        s.obstacles.push({ ...e.shape });
        rasterize(s, e.shape);
        break;
      case 'rules':
        Object.assign(s.rules, e.rules);
        break;
      case 'set':
        if (e.key === 'evaporation') s.evaporation = e.value;
        if (e.key === 'followN') s.followN = e.value;
        if (e.key === 'deposit') s.depositRate = e.value;
        break;
    }
  }
}

/** Choice function: weight (k + c)^n for each of the three directions; returns the expected turn (-1 left … +1 right) */
function choose(k: number, n: number, l: number, c: number, r: number): number {
  const wl = Math.pow(k + l, n);
  const wc = Math.pow(k + c, n);
  const wr = Math.pow(k + r, n);
  return (wr - wl) / (wl + wc + wr);
}

export function stepForaging(s: ForagingState): void {
  applyEvents(s);
  const p = s.p;
  const dt = p.dt;
  const rules = s.rules;
  const rng = s.rng;

  // Release ants from the nest gradually
  if (s.n < p.ants) {
    s.releaseAcc += p.releasePerSecond * dt;
    while (s.releaseAcc >= 1 && s.n < p.ants) {
      s.releaseAcc -= 1;
      s.n++;
    }
  }

  const sd = p.sensorDist;
  const sa = p.sensorAngle;
  const wig = rules.wander ? p.wiggle * Math.sqrt(dt) : 0;
  const nestR2 = p.nest.r * p.nest.r;

  for (let i = 0; i < s.n; i++) {
    let a = s.a[i];
    const x = s.x[i];
    const y = s.y[i];
    const carrying = s.mode[i] === ANT_CARRY;

    // Rule 1: random wobble (each ant consumes exactly 2 random numbers per step, for reproducibility)
    const noise = normal(rng);
    const coin = rand(rng);
    a += wig * noise;

    // Rule 3: sense left/center/right ahead and turn toward the stronger side
    if (rules.follow) {
      const l = sample(s.trail, x + sd * Math.cos(a - sa), y + sd * Math.sin(a - sa));
      const c = sample(s.trail, x + sd * Math.cos(a), y + sd * Math.sin(a));
      const r = sample(s.trail, x + sd * Math.cos(a + sa), y + sd * Math.sin(a + sa));
      if (l + c + r > 1e-4) a += p.turnRate * dt * choose(p.followK, s.followN, l, c, r);
    }

    // Rule 2: while carrying food, turn toward home
    if (carrying && rules.carry) {
      const want = Math.atan2(p.nest.y - y, p.nest.x - x);
      const d = wrapAngle(want - a);
      a += Math.max(-1, Math.min(1, d)) * p.turnRate * p.homeBias * dt;
    }

    // Move; on hitting an obstacle or the border, search along the wall for a walkable direction
    const step = p.speed * dt;
    let nx = x + step * Math.cos(a);
    let ny = y + step * Math.sin(a);
    if (blocked(s, nx, ny)) {
      let side = coin < 0.5 ? -1 : 1;
      if (carrying && rules.carry) {
        const want = Math.atan2(p.nest.y - y, p.nest.x - x);
        side = wrapAngle(want - a) < 0 ? -1 : 1;
      }
      let found = false;
      for (let k = 1; k <= 12 && !found; k++) {
        for (const sgn of [side, -side]) {
          const b = a + sgn * k * (Math.PI / 12);
          const tx = x + step * Math.cos(b);
          const ty = y + step * Math.sin(b);
          if (!blocked(s, tx, ty)) {
            a = b;
            nx = tx;
            ny = ty;
            found = true;
            break;
          }
        }
      }
      if (!found) {
        a += Math.PI;
        nx = x;
        ny = y;
      }
    }
    s.x[i] = nx;
    s.y[i] = ny;
    s.a[i] = wrapAngle(a);

    // Rule 2: lay pheromone along the way, more heavily on the way home
    if (rules.deposit) {
      if (carrying) deposit(s.trail, nx, ny, s.depositRate * dt);
      else if (p.depositSearch > 0) deposit(s.trail, nx, ny, p.depositSearch * dt);
    }

    if (!carrying && rules.carry) {
      for (let f = 0; f < s.foods.length; f++) {
        const food = s.foods[f];
        if (food.amount <= 0) continue;
        const dx = nx - food.x;
        const dy = ny - food.y;
        if (dx * dx + dy * dy <= food.r * food.r) {
          food.amount -= 1;
          s.mode[i] = ANT_CARRY;
          s.carrySource[i] = f;
          s.a[i] = wrapAngle(s.a[i] + Math.PI);
          break;
        }
      }
    } else if (carrying) {
      const dx = nx - p.nest.x;
      const dy = ny - p.nest.y;
      if (dx * dx + dy * dy <= nestR2) {
        s.mode[i] = ANT_SEARCH;
        s.trips[i]++;
        s.delivered++;
        const src = s.foods[s.carrySource[i]];
        if (src) s.deliveredBy[src.id] = (s.deliveredBy[src.id] ?? 0) + 1;
        s.carrySource[i] = -1;
        s.a[i] = wrapAngle(s.a[i] + Math.PI); // turn around and head back to the food just found
      }
    }
  }

  // Rule 4: evaporation (when disabled, only diffusion remains)
  evolve(s.trail, dt, rules.evaporate ? s.evaporation : 0, p.diffusion, s.mask, s.scratch);

  s.step++;
  s.t = s.step * dt;
}

export function cloneForaging(s: ForagingState): ForagingState {
  return {
    ...s,
    rng: cloneRng(s.rng),
    x: s.x.slice(),
    y: s.y.slice(),
    a: s.a.slice(),
    mode: s.mode.slice(),
    trips: s.trips.slice(),
    foods: s.foods.map((f) => ({ ...f })),
    obstacles: s.obstacles.map((o) => ({ ...o })),
    mask: s.mask.slice(),
    trail: cloneField(s.trail),
    scratch: new Float32Array(s.scratch.length),
    rules: { ...s.rules },
    deliveredBy: { ...s.deliveredBy },
    carrySource: s.carrySource.slice(),
  };
}

export const foraging: Model<ForagingParams, ForagingState> = {
  id: 'foraging',
  init: initForaging,
  step: stepForaging,
  clone: cloneForaging,
};

/** Stats: fraction of ants carrying food, and fraction standing on noticeable pheromone */
export function foragingStats(s: ForagingState, threshold = 0.5) {
  let carrying = 0;
  let onTrail = 0;
  for (let i = 0; i < s.n; i++) {
    if (s.mode[i] === ANT_CARRY) carrying++;
    if (sample(s.trail, s.x[i], s.y[i]) > threshold) onTrail++;
  }
  return {
    t: s.t,
    out: s.n,
    carrying,
    onTrail,
    onTrailFrac: s.n ? onTrail / s.n : 0,
    delivered: s.delivered,
    deliveredBy: { ...s.deliveredBy },
  };
}

// ---------------------------------------------------------------------------
// Editing operations for the interactive web page (they mutate state; video rendering never uses them: every change in the video is written as events)
// ---------------------------------------------------------------------------
export function addObstacle(s: ForagingState, shape: Shape): void {
  s.obstacles.push({ ...shape });
  rasterize(s, shape);
}

export function addFood(s: ForagingState, food: FoodSpec): void {
  s.foods.push({ ...food });
  if (!(food.id in s.deliveredBy)) s.deliveredBy[food.id] = 0;
}

/** Remove obstacles and food within radius r of (x,y), and rebuild the obstacle grid */
export function eraseNear(s: ForagingState, x: number, y: number, r: number): void {
  s.obstacles = s.obstacles.filter((o) => {
    const cx = o.kind === 'rect' ? o.x + o.w / 2 : o.x;
    const cy = o.kind === 'rect' ? o.y + o.h / 2 : o.y;
    const rr = o.kind === 'rect' ? Math.max(o.w, o.h) / 2 : o.r;
    return Math.hypot(cx - x, cy - y) > r + rr * 0.5;
  });
  for (const f of s.foods) if (Math.hypot(f.x - x, f.y - y) < r + f.r) f.amount = 0;
  s.mask.fill(0);
  for (const o of s.obstacles) rasterize(s, o);
}
