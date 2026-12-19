/** Visual system style frame: rule cards, parameter labels, pointer markers and sim view in a single frame */
import { AbsoluteFill } from 'remotion';
import { foraging, defaultForaging } from '../../../engine/models/foraging.ts';
import { SimCanvas } from '../components/SimCanvas.tsx';
import { RuleCard, Param, Callout } from '../components/Overlays.tsx';
import { drawForaging, defaultLook } from '../draw/foraging.ts';
import { simAt } from '../lib/useSim.ts';
import { C } from '../lib/theme.ts';

const params = { ...defaultForaging, obstacles: [{ kind: 'rect' as const, x: 900, y: 120, w: 40, h: 580 }] };

export function StyleFrame() {
  const s = simAt('style', foraging, params, 1, 30 * 150);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, { x: 960, y: 540, zoom: 1 }, { ...defaultLook, trailScale: 7 })} />
      <RuleCard n={3} text="Follow the stronger scent" />
      <Param name="evaporation" value="half-life 20 s" x={150} y={1700} />
      <Callout x={920 * 2} y={735 * 2} r={110} label="the colony goes around" />
    </AbsoluteFill>
  );
}
