/** Checks the bars on the web page against the video: runs goodYears for every setting; the four settings quoted in the video must rank the same and differ by at most 2. Usage: node scripts/ep004-webyears.ts (from the repository root) */
import { goodYears, type Rule, type Shape, type Stairs } from '../web/ep004/sim.ts';
const ORDER: Rule[] = ['best', 'random', 'tryout', 'worst'];
/** numbers shown in shots C96, C97 and C99. C99 shows the range over both kinds of stairs */
const FILM: Record<string, [number, number][]> = { 'two-redraw': [[3, 3], [14, 14], [19, 19], [23, 23]], 'two-keep': [[4, 4], [14, 14], [14, 14], [22, 22]], 'five-redraw': [[9, 9], [14, 14], [20, 23], [16, 17]], 'five-keep': [[9, 9], [14, 14], [20, 23], [16, 17]] };
const rank = (v: number[]) => v.map((_, i) => i).sort((a, b) => v[b] - v[a]).map((i) => ORDER[i]).join(' > '); let bad = 0;
for (const shape of ['two', 'three', 'five'] as Shape[]) for (const stairs of ['redraw', 'keep'] as Stairs[]) {
  const t = performance.now(), g = goodYears(shape, stairs), v = ORDER.map((r) => g[r]), ms = performance.now() - t, f = FILM[`${shape}-${stairs}`]; let note = 'not quoted in the video';
  if (f) { const off = v.map((x, i) => Math.max(0, f[i][0] - Math.round(x), Math.round(x) - f[i][1])), mid = f.map(([a, b]) => (a + b) / 2), film = rank(mid), tie = (i: number, j: number) => mid[i] === mid[j]; let same = true; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!tie(i, j) && mid[i] > mid[j] !== v[i] > v[j]) same = false;
    if (!same || Math.max(...off) > 2) bad++; note = `video ranking ${film}; ranking${same ? ' matches' : ' differs'}; largest gap ${Math.max(...off)}`; }
  console.log(`${shape}-${stairs}`, ORDER.map((r, i) => `${r} ${v[i].toFixed(2)}`).join('  '), `| page ${rank(v)} | ${note} | ${ms.toFixed(0)} ms`);
}
console.log(bad ? `mismatch ${bad} settings do not match` : 'everything matches'); if (bad) process.exit(1);
