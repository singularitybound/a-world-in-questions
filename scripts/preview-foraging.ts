/**
 * Low-res foraging model preview: node scripts/preview-foraging.ts <config.json|-> <out.mp4> [seconds] [steps per frame] [seed]
 * config.json only lists values that differ from the defaults (shallow merge).
 * Also writes a per-second stats CSV next to out, with the same name.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { foraging, defaultForaging, foragingStats, ANT_CARRY, type ForagingParams } from '../engine/models/foraging.ts';
import { Raster, ffmpegWriter, writeFrame, finish } from './lib/raster.ts';

const [cfgPath, out, secArg, spfArg, seedArg] = process.argv.slice(2);
const over = cfgPath && cfgPath !== '-' ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {};
const params: ForagingParams = { ...defaultForaging, ...over };
const seconds = Number(secArg ?? 60);
const spf = Number(spfArg ?? 2); // simulation steps per frame = time speed-up factor
const seed = Number(seedArg ?? 1);
const W = 960, H = 540, sc = W / params.width;
const r = new Raster(W, H);
const ff = ffmpegWriter(out, W, H, 30);
const s = foraging.init(params, seed);
const csv = ['t,out,carrying,onTrailFrac,delivered'];
const BG: [number, number, number] = [18, 22, 29];
const TRAIL: [number, number, number] = [63, 193, 201];
const ANT: [number, number, number] = [233, 228, 218];
const FOOD: [number, number, number] = [245, 184, 65];
const frames = Math.round(seconds * 30);
for (let fr = 0; fr < frames; fr++) {
  for (let k = 0; k < spf; k++) foraging.step(s);
  r.clear(BG);
  const f = s.trail;
  for (let py = 0; py < H; py++)
    for (let px = 0; px < W; px++) {
      const gx = Math.floor(px / sc / f.cell), gy = Math.floor(py / sc / f.cell);
      const v = f.v[gy * f.w + gx];
      if (s.mask[gy * f.w + gx]) r.blend(px, py, [42, 49, 64], 1);
      else if (v > 0.01) r.blend(px, py, TRAIL, Math.min(0.85, 1 - Math.exp(-v / 1.5)));
    }
  r.disc(s.p.nest.x * sc, s.p.nest.y * sc, s.p.nest.r * sc, [201, 183, 156], 0.5);
  for (const fd of s.foods) if (fd.amount > 0) r.disc(fd.x * sc, fd.y * sc, fd.r * sc, FOOD, 0.6);
  for (let i = 0; i < s.n; i++) {
    r.disc(s.x[i] * sc, s.y[i] * sc, 1.3, ANT, 0.95);
    if (s.mode[i] === ANT_CARRY) r.disc(s.x[i] * sc + 1, s.y[i] * sc, 1, FOOD, 1);
  }
  await writeFrame(ff, r);
  if (fr % 30 === 0) {
    const st = foragingStats(s);
    csv.push([st.t.toFixed(1), st.out, st.carrying, st.onTrailFrac.toFixed(3), st.delivered].join(','));
  }
}
await finish(ff);
writeFileSync(out.replace(/\.mp4$/, '.csv'), csv.join('\n'));
console.log('wrote', out, 'sim seconds', s.t.toFixed(1), 'delivered', s.delivered);
