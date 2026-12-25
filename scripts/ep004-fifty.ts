/** For each of fifty Gold Star buildings: is the person in every chair good (g), middling (m) or bad (b) in years 0, 10, ..., 100? Same seeds and parameters as "fifty" in ep004-film-data.ts.
 *  Usage: node scripts/ep004-fifty.ts (from the repository root); writes studio/src/ep004/fifty.json: [seed][decade] = 161 letters, floors from the top down */
import { readFileSync, writeFileSync } from 'node:fs';
import { promotion, defaultPromotion as D, skillNow } from '../engine/models/promotion.ts';
const want = JSON.parse(readFileSync('studio/src/ep004/data.json', 'utf8')).fifty as number[][]; let bad = 0;
const out = Array.from({ length: 50 }, (_, k) => {
  const s = promotion.init({ ...D, transfer: { kind: 'corr', rho: 0 }, strategy: 'best' }, k + 1), a = Array(6).fill(0), rows: string[] = [];
  const snap = () => rows.push(s.seats.flatMap((r) => r.map((x) => { const v = Math.round(skillNow(x) * 10) / 10; return v >= 8 ? 'g' : v < 6 ? 'b' : 'm'; })).join(''));
  snap(); for (let y = 1; y <= 100; y++) { promotion.step(s); if (y > 90) s.seats.forEach((row, l) => (a[l] += row.reduce((q, x) => q + skillNow(x), 0) / row.length / 10)); if (y % 10 === 0) snap(); }
  a.forEach((v, l) => { if (Math.abs(v - want[k][l]) > .006) bad++; }); return rows; });
writeFileSync('studio/src/ep004/fifty.json', JSON.stringify(out)); console.log(bad ? `does not match data.json: ${bad} places` : 'all fifty buildings match data.json', out[0][0].length, 'chairs'); if (bad) process.exit(1);
