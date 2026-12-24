import { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import { draw, H, W, type Cam, type PlaneView } from './world.ts';
/** In the film the canvas follows the device pixel ratio (Remotion scale 2 = 4K); world.ts reads this before its first draw */
const RES = typeof window !== 'undefined' ? Math.max(1, Math.round(window.devicePixelRatio || 1)) : 1;
(globalThis as any).__ep002cRes = RES;
export function Stage({ cam, planes, sub, shadowR, opacity = 1 }: { cam: Cam; planes: PlaneView[]; sub?: number; shadowR?: number; opacity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  useLayoutEffect(() => { draw(ref.current!.getContext('2d')!, cam, planes, { clk: f / 30, sub, shadowR }); });
  return <canvas ref={ref} width={W * RES} height={H * RES} style={{ position: 'absolute', inset: 0, width: W, height: H, opacity }} />;
}
