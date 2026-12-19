import { useContext, useLayoutEffect, useRef } from 'react';
import { W, H, C } from '../lib/theme.ts';
import { ReframeCtx } from './Reframe.ts';

/** One 4K canvas; draw runs synchronously each frame (always finished before Remotion takes the screenshot) */
export function SimCanvas({ draw }: { draw: (ctx: CanvasRenderingContext2D) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const rf = useContext(ReframeCtx);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    if (!rf) {
      draw(ctx);
      return;
    }
    // Shorts: fill the background first, then push the whole picture back (see Reframe.ts)
    ctx.save();
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.translate(rf.dx, rf.dy);
    ctx.scale(rf.k, rf.k);
    ctx.translate(-rf.sx, -rf.sy);
    draw(ctx);
    ctx.restore();
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
}
