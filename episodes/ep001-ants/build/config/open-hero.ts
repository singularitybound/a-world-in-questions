/**
 * C16–C19, C47, C49: main free-foraging shot (open field).
 * Without obstacles the trail is a dead-straight line, like a laser. Rocks are added so the trail bends naturally around them (the wall scene has none; SIM-wall is unaffected).
 *
 * Rock positions are given relative to the nest→food line: t = fraction along the line, o = perpendicular offset (positive = right of the line, lower in frame), r = radius (world units).
 * - One big rock sits on the middle of the line, offset 95 downward: its near edge is only 35 from the line, its far edge needs a detour beyond 225, so the trail goes over the top and bends once;
 * - a medium rock leans against it from behind, lengthening the far-side detour (with only one rock, a faint residual trail often remains on the far side and `lanes` counts 2);
 * - four pebbles are scattered far from the line, purely ground detail, not touching the trail.
 * Other layouts tried (results recorded under SIM-emergence):
 *   pebbles scattered on the line → the trail just runs over them and stays straight;
 *   pebbles in two walls with a gap off the line → with a gap offset under 50 there is one trail but barely any bend, larger offsets split it; only 70% of 50 seeds give one trail;
 *   big rock offset less from the line (55–80) → residual trail on the far side.
 * Seed 4: of 50 seeds, from 90 s on every snapshot shows only one trail; same-path fraction 0.75 at 120 s (highest of all) and 0.858 at 150 s.
 */
import { defaultForaging, type ForagingParams, type Shape } from '../../../../engine/models/foraging.ts';

const NEST = defaultForaging.nest;
const FOOD = defaultForaging.foods[0];

/** Place a round rock along the nest→food line */
function rock(t: number, o: number, r: number): Shape {
  const dx = FOOD.x - NEST.x, dy = FOOD.y - NEST.y;
  const L = Math.hypot(dx, dy);
  return { kind: 'circle', x: Math.round(NEST.x + dx * t - (dy / L) * o), y: Math.round(NEST.y + dy * t + (dx / L) * o), r };
}

export const OPEN_ROCKS: Shape[] = [
  rock(0.47, 95, 130), // big rock
  rock(0.6, 170, 70), // the one leaning against it from behind
  rock(0.22, -150, 12), // pebble (decoration)
  rock(0.3, 170, 15),
  rock(0.78, 150, 11),
  rock(0.84, -140, 14),
];

export const openHero: { params: ForagingParams; seed: number } = {
  params: { ...defaultForaging, obstacles: OPEN_ROCKS },
  seed: 4,
};
