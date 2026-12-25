import { useLayoutEffect, useRef, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import '../lib/fonts.ts';
import { draw, H, W, type Cam, type Scene } from './world.ts';
/** the canvas is drawn at the device pixel ratio (Remotion scale 2 = true 4K). Text on signs is painted into textures, so wait for the fonts first */
const RES = typeof window !== 'undefined' ? Math.max(1, Math.round(window.devicePixelRatio || 1)) : 1;
(globalThis as any).__ep004Res = RES;
let ready = false; const fonts = typeof document !== 'undefined' ? Promise.all(['800 40px Inter', '600 40px "IBM Plex Mono"'].map((f) => document.fonts.load(f))).then(() => { ready = true; }) : Promise.resolve();
export function Stage({ cam, sc }: { cam: Cam; sc: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null), [ok, setOk] = useState(ready), [h] = useState(() => (ready ? null : delayRender('fonts')));
  useLayoutEffect(() => { if (ok) { draw(ref.current!.getContext('2d')!, cam, sc); if (h !== null) continueRender(h); } else void fonts.then(() => setOk(true)); });
  return <canvas ref={ref} width={W * RES} height={H * RES} style={{ position: 'absolute', inset: 0, width: W, height: H }} />;
}
