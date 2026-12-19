/** C01–C05, C20–C21: main shot of the wall scene. Seed 9: took the short side 0.937 in a 50-run parameter sweep of the v1.3 model; at 180 s, 92.5% are on the same trail */
import { defaultForaging, type ForagingParams } from '../../../../engine/models/foraging.ts';

export const wallHero: { params: ForagingParams; seed: number } = {
  params: { ...defaultForaging, obstacles: [{ kind: 'rect', x: 900, y: 120, w: 40, h: 580 }] },
  seed: 9,
};
