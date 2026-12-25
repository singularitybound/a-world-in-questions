/** Every number the episode 4 shots need, straight from the model, none copied by hand. Usage: node scripts/ep004-film-data.ts (from the repository root)
 *  Writes studio/src/ep004/data.json:
 *  hero     the main character's seed 40 (redraw setup) in four buildings, years 0–45: the 160 opening seats + what happened each year, replayed by the shots
 *  strips   scores of whoever sits in the chair above one workbench for 41 years: four buildings × two kinds of stairs × two shapes, 48 strips per cell taken evenly from 50 seeds
 *  fifty    mean score per floor in years 91–100 of fifty Gold Star buildings
 *  numbers  the averages used in the narration and corner labels, taken from the sweep results in build/data
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { promotion, defaultPromotion as D, skillNow, type PromotionParams, type PromotionState } from '../engine/models/promotion.ts';
const DIR = 'episodes/ep004-boss/build/data', read = (n: string) => JSON.parse(readFileSync(`${DIR}/${n}.json`, 'utf8'));
const r1 = (x: number) => Math.round(x * 10) / 10, noise = 2 * Math.sqrt(1 / 0.42 ** 2 - 1);
const RULE: Record<string, Partial<PromotionParams>> = { best: { strategy: 'best' }, random: { strategy: 'random' }, worst: { strategy: 'worst' }, tryout: { strategy: 'potential', judgeNoise: noise } };
const STAIRS: Record<string, Partial<PromotionParams>> = { redraw: { transfer: { kind: 'corr', rho: 0 } }, keep: { transfer: { kind: 'two', rho: 0, carry: 1 } } };
const SHAPE: Record<string, Partial<PromotionParams>> = { two: {}, five: { sizes: [1, 5, 25, 125], weights: [1, 0.73, 0.47, 0.2] } };
const YEARS = 45, HERO = 40, PIP = 858;
const start = (over: Partial<PromotionParams>, seed: number, rule: string): PromotionState => {
  const s = promotion.init({ ...D, ...over, strategy: 'random' }, seed); for (let y = 0; y < 150; y++) promotion.step(s); s.p = { ...s.p, ...RULE[rule] }; return s;
};
// main character's seed: people in seats [id, age, score]; events [kind, id, from floor, from seat, to floor, to seat, score before, score after]; floor 0 = top
const hero: Record<string, unknown> = {};
for (const rule of Object.keys(RULE)) {
  const s = start(STAIRS.redraw, HERO, rule), at = s.seats.map((row) => row.map((x) => [x.id, x.age, r1(skillNow(x))]));
  const years: unknown[] = [];
  for (let y = 1; y <= YEARS; y++) {
    promotion.step(s);
    years.push(s.events.map((e) => e.kind === 'promote' ? ['up', e.id, e.from, e.fromSeat, e.to, e.toSeat, r1(e.before), r1(e.after)]
      : e.kind === 'hire' ? ((x) => ['hire', e.id, e.level, e.seat, x?.age ?? 0, x ? r1(x.skill[e.level]) : 0])(s.seats.flat().find((q) => q.id === e.id)) : [e.kind, e.id, e.level, e.seat]));
  }
  hero[rule] = { start: at, years };
}
const pipSeat = (hero.best as { start: number[][][] }).start[5].findIndex((x) => x[0] === PIP);
const strips: Record<string, { rows: number[][]; goodYears: number }> = {};
for (const [st, t] of Object.entries(STAIRS)) for (const [sh, z] of Object.entries(SHAPE)) for (const rule of Object.keys(RULE)) {
  const all: number[][] = [];
  for (let seed = 1; seed <= 50; seed++) { const s = start({ ...t, ...z }, seed, rule), B = s.seats.length - 2, n = s.seats[B].map(() => [] as number[]);
    for (let y = 0; y < 41; y++) { s.seats[B].forEach((q, i) => n[i].push(r1(skillNow(q)))); promotion.step(s); } all.push(...n); }
  strips[`${st}-${sh}-${rule}`] = { rows: Array.from({ length: 48 }, (_, k) => all[Math.floor(((k + 0.5) * all.length) / 48)]), goodYears: r1(all.reduce((a, q) => a + q.filter((v) => v >= 8).length, 0) / all.length) };
}
const fifty = Array.from({ length: 50 }, (_, k) => { const s = promotion.init({ ...D, ...STAIRS.redraw, strategy: 'best' }, k + 1), a = Array(6).fill(0);
  for (let y = 1; y <= 100; y++) { promotion.step(s); if (y > 90) s.seats.forEach((row, l) => (a[l] += row.reduce((q, x) => q + skillNow(x), 0) / row.length / 10)); } return a.map((x) => Math.round(x * 100) / 100); });
const main = read('boss-main').cells, y100 = read('boss-year100').cells['redraw-paperStart-best'], span = read('boss-span5').cells, sw = read('boss-switch').cells['keep-best'], years = read('boss-years').cells;
const numbers = {
  floors100: y100.levels, grade: { redraw: ['best', 'random', 'worst'].map((k) => main[`redraw-${k}`].eff), keep: ['best', 'random', 'worst'].map((k) => main[`keep-${k}`].eff) },
  bossFloor: { redraw: ['best', 'random', 'worst', 'manage42'].map((k) => main[`redraw-${k}`].boss), keep: ['best', 'random', 'worst', 'manage42'].map((k) => main[`keep-${k}`].boss) },
  keepLevels: { best: main['keep-best'].levels, worst: main['keep-worst'].levels }, newBoss: main['redraw-best'].newBoss, arrive: main['redraw-best'].arriveShare, day: main['redraw-best'].dayShare,
  stay: { best: main['redraw-best'].stay, worst: main['redraw-worst'].stay }, switchKeep: { eff: sw.eff.slice(0, 41), boss: sw.boss.slice(0, 41) },
  five: { best: span['keep-0-best'], random: span['keep-0-random'] }, goodYears: Object.fromEntries(Object.entries(years).filter(([k]) => !k.endsWith('settled')).map(([k, v]) => [k, (v as { meanYears: number }).meanYears])),
};
writeFileSync('studio/src/ep004/data.json', JSON.stringify({ seed: HERO, pip: { id: PIP, seat: pipSeat, bossSeat: Math.min(40, pipSeat >> 1) }, hero, strips, fifty, numbers }));
// self-check: replay the main seed, and the chair above Pip must match pip-redraw-40-858.json; strip averages must match boss-years; the fifty-building average must match boss-year100
const P = read('pip-redraw-40-858'), bs = Math.min(40, pipSeat >> 1); let bad = 0;
for (const rule of ['best', 'random', 'tryout']) {
  const h = hero[rule] as { start: number[][][]; years: (string | number)[][][] }, seats = h.start.map((r) => r.map((x) => ({ id: x[0], sc: x[2] }))), seen: [number, number, number][] = [[0, seats[4][bs].id, seats[4][bs].sc]];
  h.years.forEach((ev, k) => { for (const e of ev) { if (e[0] === 'up') seats[e[4] as number][e[5] as number] = { id: e[1] as number, sc: e[7] as number }; if (e[0] === 'hire') seats[e[2] as number][e[3] as number] = { id: e[1] as number, sc: e[5] as number }; }
    const x = seats[4][bs]; if (k + 1 < P[rule].year && x.id !== seen[seen.length - 1][1]) seen.push([k + 1, x.id, x.sc]); });
  const want = P[rule].bosses.map((b: { from: number; id: number; score: number }) => [b.from, b.id, b.score]); const ok = JSON.stringify(want) === JSON.stringify(seen); if (!ok) { bad++; console.log(rule, seen, want); }
}
for (const [k, v] of Object.entries(strips)) { const [st, sh, r] = k.split('-'), w = years[`${st}${sh === 'five' ? '-five' : ''}-${r === 'tryout' ? 'manage42' : r}`]?.meanYears; if (Math.abs(w - v.goodYears) > 0.06) { bad++; console.log(k, v.goodYears, w); } }
const f = [0, 1, 2, 3, 4, 5].map((l) => fifty.reduce((a, q) => a + q[l], 0) / 50); f.forEach((x, l) => { if (Math.abs(x - y100.levels[l]) > 0.02) { bad++; console.log('fifty', l, x, y100.levels[l]); } });
console.log(bad ? `mismatch ${bad} places` : 'self-check: everything matches', 'Pip seat', pipSeat, Object.fromEntries(Object.entries(strips).map(([k, v]) => [k, v.goodYears]))); if (bad) process.exit(1);
