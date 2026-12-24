import { seatId, type Seat } from '../engine/models/boarding.ts';
import { makeRng, rand } from '../engine/core/rng.ts';
/** 2012 experiment: three parent-and-child pairs, seated together, always first in line */
export function parentsFirst(order: Seat[], seed: number, rows: number): Seat[] {
  const r = makeRng(seed * 911 + 1); const set = new Set<number>(); const first: Seat[] = [];
  while (first.length < 6) { const row = Math.floor(rand(r) * rows), c = [0, 1, 3, 4][Math.floor(rand(r) * 4)]; const a = { row, col: c }, b = { row, col: c + 1 };
    if (set.has(seatId(a)) || set.has(seatId(b))) continue; set.add(seatId(a)); set.add(seatId(b)); first.push(a, b); }
  return [...first, ...order.filter((s) => !set.has(seatId(s)))];
}
