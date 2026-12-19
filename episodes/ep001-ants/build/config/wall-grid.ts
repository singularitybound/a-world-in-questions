/**
 * C22 (P29): 8-panel wall scene, one seed per panel.
 * The seeds are not cherry-picked: 8 were drawn at random from seeds 1–50 of the wall-scenario runs,
 * `python3 -c "import random; print(sorted(random.Random(20261218).sample(range(1,51),8)))"` → [1, 3, 18, 19, 25, 29, 37, 47].
 * That is what the caption "each panel = one random seed" at the bottom refers to. All 50 runs take the short side, so all 8 panels do too.
 */
import { wallHero } from './wall-hero.ts';

export const wallGrid = { params: wallHero.params, seeds: [1, 3, 18, 19, 25, 29, 37, 47] };
