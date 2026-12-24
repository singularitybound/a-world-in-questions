import { useContext, useLayoutEffect, useRef } from 'react';
import { Drift } from './ui.tsx';
import { draw, H, W, type Cam, type LakeState } from './lake.ts';
/** The lake canvas is drawn at the device pixel ratio (Remotion scale 2 = a true 4K render, not upscaled 1080p) */
const RES = typeof window !== 'undefined' ? Math.max(1, Math.round(window.devicePixelRatio || 1)) : 1;
(globalThis as any).__ep003Res = RES;
export function LakeStage({ cam, st }: { cam: Cam; st: LakeState }) {
  const ref = useRef<HTMLCanvasElement>(null), dz = useContext(Drift);
  useLayoutEffect(() => { draw(ref.current!.getContext('2d')!, cam, dz ? { ...st, clk: (st.clk ?? 0) + dz } : st); });
  return <canvas ref={ref} width={W * RES} height={H * RES} style={{ position: 'absolute', inset: 0, width: W, height: H }} />;
}
