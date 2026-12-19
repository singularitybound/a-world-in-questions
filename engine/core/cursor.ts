/**
 * Cursor: makes "the state at step N" randomly accessible.
 * Remotion requests frames out of order and in parallel across tabs; each tab holds its own cursor:
 * a later frame keeps stepping forward; an earlier frame goes back to the nearest checkpoint and steps again.
 * Because the engine is deterministic, step N is identical in every tab regardless of request order.
 */
export interface Model<P, S> {
  id: string;
  init(params: P, seed: number): S;
  step(state: S): void;
  clone(state: S): S;
}

export class Cursor<P, S> {
  // Note: Node's type stripping doesn't support constructor parameter properties (private x: T), so fields are declared explicitly.
  private model: Model<P, S>;
  private every: number;
  private state: S;
  private at = 0;
  private checkpoints = new Map<number, S>();

  constructor(model: Model<P, S>, params: P, seed: number, every = 900) {
    this.model = model;
    this.every = every;
    this.state = model.init(params, seed);
    this.checkpoints.set(0, model.clone(this.state));
  }

  get step(): number {
    return this.at;
  }

  /** Returns the state at step n (read-only: do not modify it). */
  seek(n: number): S {
    n = Math.max(0, Math.floor(n));
    if (n < this.at) {
      let best = 0;
      for (const k of this.checkpoints.keys()) if (k <= n && k > best) best = k;
      this.state = this.model.clone(this.checkpoints.get(best)!);
      this.at = best;
    }
    while (this.at < n) {
      this.model.step(this.state);
      this.at++;
      if (this.at % this.every === 0 && !this.checkpoints.has(this.at)) {
        this.checkpoints.set(this.at, this.model.clone(this.state));
      }
    }
    return this.state;
  }
}

/** Runs straight to step n, calling back every `every` steps (for data export and tests). */
export function run<P, S>(
  model: Model<P, S>,
  params: P,
  seed: number,
  steps: number,
  every: number,
  onSample: (s: S, step: number) => void,
): S {
  const s = model.init(params, seed);
  onSample(s, 0);
  for (let i = 1; i <= steps; i++) {
    model.step(s);
    if (i % every === 0) onSample(s, i);
  }
  return s;
}
