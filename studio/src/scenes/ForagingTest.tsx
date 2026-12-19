import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { foraging, defaultForaging } from '../../../engine/models/foraging.ts';
import { SimCanvas } from '../components/SimCanvas.tsx';
import { drawForaging } from '../draw/foraging.ts';
import { simAt } from '../lib/useSim.ts';

const params = { ...defaultForaging };

export function ForagingTest() {
  const frame = useCurrentFrame();
  const s = simAt('test', foraging, params, 1, frame * 3);
  return (
    <AbsoluteFill>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, { x: 960, y: 540, zoom: 1 })} />
    </AbsoluteFill>
  );
}
