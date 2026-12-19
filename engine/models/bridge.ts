/**
 * Double-bridge model: reproduces the experiment of Goss, Aron, Deneubourg & Pasteels (1989), plus a "shortcut" variant.
 *
 * Layout: nest —(stem 1)— fork A —[short branch / long branch]— fork B —(stem 2)— food.
 * Rules (the same as the Monte Carlo model in Goss 1989):
 *   1. departRate ants per second enter the bridge at the nest end; with entry='both', ants also enter at the food end at the same rate (as in the paper:
 *      the flow in each direction is Φ) and leave the bridge on reaching the other end. With entry='nest', ants start at the nest, turn at the food, and leave on returning home.
 *   2. An ant passing a fork leaves 1 unit of pheromone there (once when leaving the fork onto a branch, again on reaching the other fork),
 *      so marking happens on both the outbound and the return trip.
 *   3. At a fork, the ant chooses by the pheromone on that fork's two branches (Deneubourg choice function; the paper fits k = 20, n = 2):
 *        P(short) = (k + S)^n / ((k + S)^n + (k + L)^n)
 *   4. (Optional) evaporation. The paper has none: mean pheromone lifetime is about 30 min, the same order as the experiment. Off by default.
 *
 * A separate per-cell pheromone record along the branches (pher) is for drawing only and does not affect choices. Units: cm, seconds.
 */
import { type Rng, makeRng, rand, cloneRng } from '../core/rng.ts';
import type { Model } from '../core/cursor.ts';

export type BranchId = 0 | 1; // 0 = short branch, 1 = long branch
export const SHORT: BranchId = 0;
export const LONG: BranchId = 1;

export interface BridgeEvent {
  at: number; // step
  type: 'openShort' | 'closeShort' | 'setEvaporation';
  value?: number;
}

export interface BridgeParams {
  dt: number;
  stem: number; // stem length (nest to A, and B to food, one segment each), cm
  shortLen: number; // short branch length, cm
  ratio: number; // long branch / short branch
  speed: number; // cm/second
  speedJitter: number; // individual speed variation (fraction)
  departRate: number; // ants entering the bridge per second (paper: Φ = 0.5)
  entry: 'both' | 'nest';
  k: number;
  n: number;
  deposit: number; // pheromone laid per ant per cm
  cell: number; // cm
  evaporation: number; // evaporation rate λ per second
  shortOpen: boolean; // whether the short branch is open at the start (false for the shortcut variant)
  maxAnts: number;
  events: BridgeEvent[];
}

export const defaultBridge: BridgeParams = {
  dt: 0.1,
  stem: 3,
  shortLen: 12,
  ratio: 2,
  speed: 0.6, // the 12 cm short branch takes 20 s, matching the paper's model
  speedJitter: 0.1,
  departRate: 0.5,
  entry: 'both',
  k: 20,
  n: 2,
  deposit: 1,
  cell: 0.5,
  evaporation: 0,
  shortOpen: true,
  maxAnts: 2000,
  events: [],
};

// Segment the ant is on: 0 stem 1, 1 bridge (the branch field says which branch), 2 stem 2
export interface BridgeAnt {
  seg: 0 | 1 | 2;
  branch: BranchId;
  s: number; // distance traveled on the current segment (measured in the outbound direction)
  dir: 1 | -1; // 1 = toward food, -1 = toward nest
  v: number;
  id: number;
}

export interface Crossing {
  t: number;
  branch: BranchId;
  dir: 1 | -1;
}

export interface BridgeState {
  p: BridgeParams;
  step: number;
  t: number;
  rng: Rng;
  ants: BridgeAnt[];
  nextId: number;
  departAcc: number;
  pher: [Float32Array, Float32Array]; // for drawing
  marks: [[number, number], [number, number]]; // [branch][fork 0=A 1=B], used for choices
  shortOpen: boolean;
  evaporation: number;
  crossings: Crossing[]; // every choice made at a fork
  delivered: number;
}

export function branchLength(p: BridgeParams, b: BranchId): number {
  return b === SHORT ? p.shortLen : p.shortLen * p.ratio;
}

export function initBridge(params: BridgeParams, seed: number): BridgeState {
  const p = structuredClone(params);
  const cells = (b: BranchId) => Math.ceil(branchLength(p, b) / p.cell);
  return {
    p,
    step: 0,
    t: 0,
    rng: makeRng(seed),
    ants: [],
    nextId: 0,
    departAcc: 0,
    pher: [new Float32Array(cells(SHORT)), new Float32Array(cells(LONG))],
    marks: [
      [0, 0],
      [0, 0],
    ],
    shortOpen: p.shortOpen,
    evaporation: p.evaporation,
    crossings: [],
    delivered: 0,
  };
}

export function probShort(s: BridgeState, atA: boolean): number {
  if (!s.shortOpen) return 0;
  const j = atA ? 0 : 1;
  const S = s.marks[SHORT][j];
  const L = s.marks[LONG][j];
  const ws = Math.pow(s.p.k + S, s.p.n);
  const wl = Math.pow(s.p.k + L, s.p.n);
  return ws / (ws + wl);
}

function choose(s: BridgeState, atA: boolean, dir: 1 | -1): BranchId {
  const pS = probShort(s, atA);
  const b: BranchId = rand(s.rng) < pS ? SHORT : LONG;
  s.crossings.push({ t: s.t, branch: b, dir });
  s.marks[b][atA ? 0 : 1] += s.p.deposit; // mark once when leaving the fork
  return b;
}

export function stepBridge(s: BridgeState): void {
  const p = s.p;
  for (const e of p.events) {
    if (e.at !== s.step) continue;
    if (e.type === 'openShort') s.shortOpen = true;
    if (e.type === 'closeShort') s.shortOpen = false;
    if (e.type === 'setEvaporation') s.evaporation = e.value ?? 0;
  }
  const dt = p.dt;

  // Leave the nest (exactly 1 random number per step is consumed for speed, for reproducibility)
  s.departAcc += p.departRate * dt;
  while (s.departAcc >= 1) {
    s.departAcc -= 1;
    const v1 = p.speed * (1 + p.speedJitter * (rand(s.rng) * 2 - 1));
    const v2 = p.speed * (1 + p.speedJitter * (rand(s.rng) * 2 - 1));
    if (s.ants.length < p.maxAnts) s.ants.push({ seg: 0, branch: SHORT, s: 0, dir: 1, v: v1, id: s.nextId++ });
    if (p.entry === 'both' && s.ants.length < p.maxAnts) s.ants.push({ seg: 2, branch: SHORT, s: p.stem, dir: -1, v: v2, id: s.nextId++ });
  }

  const keep: BridgeAnt[] = [];
  for (const a of s.ants) {
    let move = a.v * dt;
    let alive = true;
    while (move > 0 && alive) {
      const segLen = a.seg === 1 ? branchLength(p, a.branch) : p.stem;
      if (a.dir === 1) {
        const room = segLen - a.s;
        const d = Math.min(room, move);
        if (a.seg === 1) lay(s, a.branch, a.s, a.s + d);
        a.s += d;
        move -= d;
        if (a.s >= segLen - 1e-9) {
          if (a.seg === 0) {
            a.seg = 1;
            a.branch = choose(s, true, 1);
            a.s = 0;
          } else if (a.seg === 1) {
            s.marks[a.branch][1] += p.deposit; // mark once on reaching fork B
            a.seg = 2;
            a.s = 0;
          } else if (p.entry === 'both') {
            alive = false; // as in the paper: leave the bridge on reaching the other end
          } else {
            a.dir = -1; // reached the food, turn around
          }
        }
      } else {
        const d = Math.min(a.s, move);
        if (a.seg === 1) lay(s, a.branch, a.s - d, a.s);
        a.s -= d;
        move -= d;
        if (a.s <= 1e-9) {
          if (a.seg === 2) {
            a.seg = 1;
            a.branch = choose(s, false, -1);
            a.s = branchLength(p, a.branch);
          } else if (a.seg === 1) {
            s.marks[a.branch][0] += p.deposit; // mark once on reaching fork A
            a.seg = 0;
            a.s = p.stem;
          } else {
            alive = false; // back in the nest
            s.delivered++;
          }
        }
      }
    }
    if (alive) keep.push(a);
  }
  s.ants = keep;

  if (s.evaporation > 0) {
    const k = Math.exp(-s.evaporation * dt);
    for (const arr of s.pher) for (let i = 0; i < arr.length; i++) arr[i] *= k;
    for (const m of s.marks) {
      m[0] *= k;
      m[1] *= k;
    }
  }
  s.step++;
  s.t = s.step * dt;
}

function lay(s: BridgeState, b: BranchId, from: number, to: number): void {
  const arr = s.pher[b];
  const c = s.p.cell;
  const amt = s.p.deposit;
  let x = from;
  while (x < to - 1e-9) {
    const i = Math.min(arr.length - 1, Math.floor(x / c));
    const next = Math.min(to, (i + 1) * c);
    arr[i] += amt * (next - x);
    x = next;
  }
}

export function cloneBridge(s: BridgeState): BridgeState {
  return {
    ...s,
    rng: cloneRng(s.rng),
    ants: s.ants.map((a) => ({ ...a })),
    pher: [s.pher[0].slice(), s.pher[1].slice()],
    marks: [
      [s.marks[0][0], s.marks[0][1]],
      [s.marks[1][0], s.marks[1][1]],
    ],
    crossings: s.crossings.slice(),
  };
}

export const bridge: Model<BridgeParams, BridgeState> = {
  id: 'bridge',
  init: initBridge,
  step: stepBridge,
  clone: cloneBridge,
};

/** Fraction of fork choices taking the short branch over the last window seconds (the y-axis of the paper's figure) */
export function shortShare(s: BridgeState, window: number, untilT = s.t): { share: number; n: number } {
  let n = 0;
  let short = 0;
  for (let i = s.crossings.length - 1; i >= 0; i--) {
    const c = s.crossings[i];
    if (c.t > untilT) continue;
    if (c.t < untilT - window) break;
    n++;
    if (c.branch === SHORT) short++;
  }
  return { share: n ? short / n : NaN, n };
}

/** Scored as in the paper: fraction of fork choices #from to #to that took the short branch (paper: choices 501–1000) */
export function scoreCrossings(s: BridgeState, from = 500, to = 1000): number {
  const cs = s.crossings.slice(from, to);
  if (!cs.length) return NaN;
  return cs.filter((c) => c.branch === SHORT).length / cs.length;
}

/** Fraction of all choices taking the short branch (after from seconds) */
export function cumulativeShortShare(s: BridgeState, from = 0): number {
  let n = 0;
  let short = 0;
  for (const c of s.crossings) {
    if (c.t < from) continue;
    n++;
    if (c.branch === SHORT) short++;
  }
  return n ? short / n : NaN;
}

// ---------------------------------------------------------------------------
// Screen layout (1920×1080 world coordinates). The model only cares about lengths; the layout only decides where to draw.
// Both branches leave the fork at the same angle (±30°), so ants cannot "see" which is shorter, matching the experimental design.
// The long branch is drawn ratio times as long as the short one (the vertical segment length is solved from ratio).
// ---------------------------------------------------------------------------
import { Polyline, type Pt } from '../core/geom.ts';

export interface BridgeLayout {
  nest: Pt;
  food: Pt;
  A: Pt;
  B: Pt;
  stem1: Polyline; // nest → A
  stem2: Polyline; // B → food
  branches: [Polyline, Polyline]; // [short, long], both directed A → B
}

export function bridgeLayout(ratio: number, opts?: { ax?: number; bx?: number; y?: number; nestX?: number; foodX?: number; flip?: boolean }): BridgeLayout {
  const y = opts?.y ?? 600;
  const ax = opts?.ax ?? 720;
  const bx = opts?.bx ?? 1200;
  const c = bx - ax;
  const t30 = Math.tan(Math.PI / 6);
  const c30 = Math.cos(Math.PI / 6);
  const s30 = 0.5;
  const sg = opts?.flip ? -1 : 1; // flip: short branch on top
  const A = { x: ax, y };
  const B = { x: bx, y };
  const short = new Polyline([A, { x: ax + c / 2, y: y + sg * (c / 2) * t30 }, B]);
  const shortLen = c / c30;
  // Long branch: 30° up-slope d → vertical v → horizontal → vertical v → 30° down-slope d
  const d = c * 0.3;
  const v = Math.max(0, (ratio * shortLen - 2 * d - (c - 2 * d * c30)) / 2);
  const p1 = { x: ax + d * c30, y: y - sg * d * s30 };
  const p2 = { x: p1.x, y: p1.y - sg * v };
  const p4 = { x: bx - d * c30, y: y - sg * d * s30 };
  const p3 = { x: p4.x, y: p2.y };
  const long = new Polyline([A, p1, p2, p3, p4, B]);
  const nest = { x: opts?.nestX ?? 380, y };
  const food = { x: opts?.foodX ?? 1540, y };
  return {
    nest,
    food,
    A,
    B,
    stem1: new Polyline([nest, A]),
    stem2: new Polyline([B, food]),
    branches: [short, long],
  };
}

/** Position of an ant on screen */
export function antPoint(s: BridgeState, L: BridgeLayout, a: BridgeAnt): Pt {
  if (a.seg === 0) return L.stem1.at(a.s / s.p.stem);
  if (a.seg === 2) return L.stem2.at(a.s / s.p.stem);
  return L.branches[a.branch].at(a.s / branchLength(s.p, a.branch));
}
