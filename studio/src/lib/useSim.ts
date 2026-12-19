/**
 * Fetch the simulation state for a frame in Remotion.
 * Each render tab caches one Cursor per key; frame number → step = startStep + frame × stepsPerFrame.
 * The engine is deterministic, so parallel rendering and out-of-order frame fetches are fine (see the cursor tests in engine/test).
 */
import { Cursor, type Model } from '../../../engine/core/cursor.ts';

const cache = new Map<string, Cursor<any, any>>();

export function simAt<P, S>(key: string, model: Model<P, S>, params: P, seed: number, step: number): S {
  let c = cache.get(key) as Cursor<P, S> | undefined;
  if (!c) {
    c = new Cursor(model, params, seed, 600);
    cache.set(key, c);
  }
  return c.seek(step);
}
