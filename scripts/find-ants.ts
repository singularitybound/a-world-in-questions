/**
 * Picks ants for the "follow one ant" shots (C10, C16, C19).
 *   node scripts/find-ants.ts pickups <rules2|hero> [t0] [t1]   ants that first pick up food within [t0, t1] s: id, time, time delivered home
 *   node scripts/find-ants.ts joins <hero> [t0] [t1]           finds ants that "walked off-trail for at least 3 s, stepped onto a faint trail (0.5 < concentration < 15),
 *                                                              followed it, and reached food within 20 s" (the ant in P20)
 * Prints one JSON object per line. Scenario configs come from this episode's build/config.
 */
import { foraging, type ForagingState } from '../engine/models/foraging.ts';
import { sample } from '../engine/core/field.ts';
import { openHero } from '../episodes/ep001-ants/build/config/open-hero.ts';
import { rules2 } from '../episodes/ep001-ants/build/config/rules.ts';

const [mode, which, a0, a1] = process.argv.slice(2);
const params = which === 'rules2' ? rules2 : openHero.params;
const t0 = Number(a0 ?? 0), t1 = Number(a1 ?? 120);
const s: ForagingState = foraging.init(params, openHero.seed);
const dt = params.dt;
const N = params.ants;
const offSince = new Float64Array(N).fill(0);
const join: { t: number; c: number; x: number; y: number }[] = new Array(N);
const picked = new Float64Array(N).fill(-1);
const out: unknown[] = [];
const prevMode = new Uint8Array(N);
while (s.t < t1 + 25) {
  foraging.step(s);
  const t = s.t;
  for (let i = 0; i < s.n; i++) {
    const m = s.mode[i];
    if (mode === 'pickups') {
      if (m !== prevMode[i] && m !== 0 && picked[i] < 0 && t >= t0 && t <= t1) picked[i] = t;
      if (picked[i] >= 0 && m === 0 && prevMode[i] !== 0) {
        out.push({ id: i, pickup: +picked[i].toFixed(2), home: +t.toFixed(2) });
        picked[i] = -2;
      }
    } else {
      const c = sample(s.trail, s.x[i], s.y[i]);
      if (m === 0) {
        if (c < 0.5) { if (!offSince[i]) offSince[i] = t; join[i] = undefined as never; }
        else if (!join[i] && offSince[i] && t - offSince[i] >= 3 && c < 15 && t >= t0 && t <= t1) join[i] = { t, c, x: s.x[i], y: s.y[i] };
        if (c >= 0.5) offSince[i] = 0;
      } else if (prevMode[i] === 0 && join[i]) {
        if (t - join[i].t <= 20) out.push({ id: i, join: +join[i].t.toFixed(2), conc: +join[i].c.toFixed(2), x: Math.round(join[i].x), y: Math.round(join[i].y), food: +t.toFixed(2) });
        join[i] = undefined as never;
      }
    }
    prevMode[i] = m;
  }
}
for (const o of out.slice(0, 40)) console.log(JSON.stringify(o));
