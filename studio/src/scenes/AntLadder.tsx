/**
 * For inspection: how ants are drawn at different on-screen sizes (LOD). Top row on dark ground, bottom row on bright trail; body length (4K canvas pixels) from small to large.
 * Render: npx remotion still studio/src/index.ts AntLadder out.png --frame=0
 */
import { AbsoluteFill } from 'remotion';
import { SimCanvas } from '../components/SimCanvas.tsx';
import { drawAnt } from '../draw/common.ts';
import { C } from '../lib/theme.ts';

const SIZES = [20, 30, 40, 55, 70, 90, 120, 160, 240, 420];

export function AntLadder() {
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas
        draw={(ctx) => {
          ctx.fillStyle = C.bg;
          ctx.fillRect(0, 0, 3840, 2160);
          ctx.fillStyle = 'rgba(63,193,201,0.85)';
          ctx.fillRect(0, 1200, 3840, 500);
          let x = 140;
          SIZES.forEach((px, i) => {
            for (const [y, a] of [[700, -0.35], [1450, 0.2]] as const) {
              drawAnt(ctx, x, y, a, px, C.ant, i % 3 === 1, i * 1.7);
            }
            ctx.fillStyle = '#8A93A3';
            ctx.font = '40px sans-serif';
            ctx.fillText(String(px), x - 30, 1900);
            x += px * 0.6 + 200;
          });
        }}
      />
    </AbsoluteFill>
  );
}
