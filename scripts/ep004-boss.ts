/**
 * Episode 4: where do the good bosses go? Usage: node scripts/ep004-boss.ts <group> [output folder]
 * Groups: main grid robust fix switch paper. 50 seeds per cell; everything except paper runs 500 years and uses the last 300.
 * "Direct boss" = the floor just above the bottom one.
 */
import { writeFileSync } from 'node:fs';
import { promotion, efficiency, defaultPromotion as D, skillNow, type PromotionParams, type Strategy } from '../engine/models/promotion.ts';
import { cell } from './ep004-lib.ts';
const group = process.argv[2], out = process.argv[3] ?? 'episodes/ep004-boss/build/data';
const SEEDS = 50, r2 = (x: number) => Math.round(x * 100) / 100;
const save = (n: string, d: unknown) => { writeFileSync(`${out}/${n}.json`, JSON.stringify(d, null, 1)); console.log('saved', n); };
export const redraw = (rho = 0) => ({ transfer: { kind: 'corr' as const, rho } });
export const keep = (rho = 0, carry = 1) => ({ transfer: { kind: 'two' as const, rho, carry } });
/** converts the correlation r of the judges' view into the standard deviation of their error */
export const seeing = (r: number) => D.skillSd * Math.sqrt(1 / (r * r) - 1);

export function boss(over: Partial<PromotionParams>, seeds = SEEDS, years = 500, tail = 300) {
  const p = { ...D, ...over }, n = p.sizes.length, B = n - 2;
  const eff: number[] = [], bossMean: number[] = [], lv = p.sizes.map(() => 0);
  let low = 0, seatYears = 0;
  const day = [0, 0, 0], arrive = [0, 0, 0], band = (x: number) => (x >= 8 ? 0 : x >= 6 ? 1 : 2);
  // the direct-boss floor: score on arrival, years in the chair, how they left
  const T = { good: [0, 0], mid: [0, 0], poor: [0, 0] } as Record<string, [number, number]>; // [people, total years]
  const exits: Record<string, Record<string, number>> = { good: {}, mid: {}, poor: {} };
  let inN = 0, inSum = 0, befSum = 0, newAll = 0, newAllN = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    const s = promotion.init(p, seed); let e = 0, b = 0;
    const since = new Map<number, [number, number]>();
    for (let y = 1; y <= years; y++) {
      promotion.step(s);
      const on = y > years - tail;
      for (const ev of s.events) {
        const gone = ev.kind !== 'hire' && (ev.kind === 'promote' ? ev.from === B : ev.level === B);
        if (gone && since.has(ev.id)) {
          const [y0, sc] = since.get(ev.id)!; since.delete(ev.id);
          if (y0 > years - tail - 45 && y0 <= years - 45) { const k = sc >= 8 ? 'good' : sc >= 6 ? 'mid' : 'poor'; T[k][0]++; T[k][1] += y - y0; exits[k][ev.kind] = (exits[k][ev.kind] ?? 0) + 1; }
        }
        if (ev.kind === 'promote') {
          if (on) { newAll += ev.after; newAllN++; }
          if (ev.to === B) { since.set(ev.id, [y, ev.after]); if (on) { arrive[band(ev.after)]++; inN++; inSum += ev.after; befSum += ev.before; } }
        }
      }
      if (!on) continue;
      e += efficiency(s);
      s.seats.forEach((row, l) => (lv[l] += row.reduce((a, x) => a + skillNow(x), 0) / row.length / tail / seeds));
      b += s.seats[B].reduce((a, x) => a + skillNow(x), 0) / s.seats[B].length;
      for (const x of s.seats[B]) { seatYears++; day[band(skillNow(x))]++; if (skillNow(x) < 5.5) low++; }
    }
    eff.push(e / tail); bossMean.push(b / tail);
  }
  const m = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  return { eff: r2(m(eff)), effLo: r2(Math.min(...eff)), effHi: r2(Math.max(...eff)), boss: r2(m(bossMean)), bossLo: r2(Math.min(...bossMean)), bossHi: r2(Math.max(...bossMean)),
    levels: lv.map(r2), bossBelow55: r2(low / seatYears),
    // good (>= 8) / middle / bad (< 6): share among new arrivals, and share on any ordinary day
    arriveShare: arrive.map((x) => r2(x / inN)), dayShare: day.map((x) => r2(x / seatYears)), newBoss: r2(inSum / inN), newBossBefore: r2(befSum / inN), newAnyFloor: r2(newAll / newAllN),
    stay: Object.fromEntries(Object.entries(T).map(([k, [c, y]]) => [k, { people: c, years: r2(y / Math.max(1, c)), left: exits[k] }])), bossSeeds: bossMean.map(r2) };
}
const slim = (x: ReturnType<typeof boss>) => { const { bossSeeds: _, ...r } = x; return r; };
const MODELS = { redraw: redraw(0), keep: keep(0, 1) };
if (group === 'main') {
  const o: Record<string, unknown> = {};
  for (const [k, t] of Object.entries(MODELS)) for (const strategy of ['best', 'random', 'worst'] as Strategy[]) o[`${k}-${strategy}`] = slim(boss({ ...t, strategy }));
  for (const [k, t] of Object.entries(MODELS)) o[`${k}-manage42`] = slim(boss({ ...t, strategy: 'potential', judgeNoise: seeing(0.42) }));
  for (const v of [0.3, 0.6]) for (const strategy of ['best', 'random'] as Strategy[]) o[`keep-rho${v}-${strategy}`] = slim(boss({ ...keep(v, 1), strategy }));
  save('boss-main', { seeds: SEEDS, cells: o });
}
if (group === 'grid') {
  // rows: correlation between fixing and leading; columns: how much leading skill carries up. Looks at "best minus random": score of the whole building, score of the direct bosses
  const rhos = process.argv[4] ? process.argv[4].split(',').map(Number) : [0, 0.2, 0.4, 0.6, 0.7, 0.8, 0.9, 1], carries = [0, 0.25, 0.5, 0.75, 1], rows: unknown[] = [];
  for (const rho of rhos) for (const carry of carries) {
    const a = boss({ ...keep(rho, carry), strategy: 'best' }, 25), b = boss({ ...keep(rho, carry), strategy: 'random' }, 25);
    rows.push({ rho, carry, effGap: r2(a.eff - b.eff), bossBest: a.boss, bossRandom: b.boss, bossGap: r2(a.boss - b.boss), lowBest: a.bossBelow55, lowRandom: b.bossBelow55 });
  }
  save(`boss-grid-${rhos[0]}`, { seeds: 25, rows });
}
if (group === 'robust') {
  const V: Record<string, Partial<PromotionParams>> = {
    default: {}, neverFired: { fireBelow: 0 }, fireBelow5: { fireBelow: 5 }, smallSpread: { skillSd: 1 }, threeFloors: { sizes: [4, 20, 100], weights: [1, 0.6, 0.2] },
    span5: { sizes: [1, 5, 25, 125], weights: [1, 0.73, 0.47, 0.2] }, pool5: { pool: 5 }, pool2: { pool: 2 }, quit10: { quit: 0.1 }, quit20: { quit: 0.2 }, judge2: { judgeNoise: 2 }, judge4: { judgeNoise: 4 },
    retire45: { retireAge: 45 }, byFloor: { leaveByFloor: true },
  };
  const names = process.argv[4].split(','), o: Record<string, unknown> = {};
  for (const v of names) for (const [k, t] of Object.entries(MODELS)) {
    const a = boss({ ...t, ...V[v], strategy: 'best' }, 25, 400, 200), b = boss({ ...t, ...V[v], strategy: 'random' }, 25, 400, 200);
    o[`${v}-${k}`] = { effGap: r2(a.eff - b.eff), bossBest: a.boss, bossRandom: b.boss, stayGood: a.stay.good.years, stayPoor: a.stay.poor.years, arrive: a.arriveShare, dayBest: a.dayShare, dayRandom: b.dayShare };
    // the correlation from which the direct-boss floor no longer loses out
    let prev = a.boss - b.boss, at: number | null = prev >= 0 ? 0 : null;
    for (const rho of [0.3, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
      if (at !== null) break;
      const tr = k === 'redraw' ? redraw(rho) : keep(rho, 1), d = boss({ ...tr, ...V[v], strategy: 'best' }, 15, 400, 200).boss - boss({ ...tr, ...V[v], strategy: 'random' }, 15, 400, 200).boss;
      const step = rho === 0.3 ? 0.3 : rho === 0.5 ? 0.2 : 0.1;
      if (d >= 0) at = r2(rho - step + (step * -prev) / (d - prev));
      prev = d;
    }
    (o[`${v}-${k}`] as Record<string, unknown>).bossFlipRho = at;
  }
  save(`boss-robust-${names[0]}`, { seeds: 25, cells: o });
}
if (group === 'fix') {
  const o: Record<string, unknown> = {};
  for (const m of ['redraw', 'keep'] as const) for (const rho of (process.argv[4] ?? '0,0.3,0.5,0.7,0.9,1').split(',').map(Number)) {
    const t = m === 'redraw' ? redraw(rho) : keep(rho, 1);
    for (const [k, x] of Object.entries({ best: { strategy: 'best' }, random: { strategy: 'random' }, manage42: { strategy: 'potential', judgeNoise: seeing(0.42) }, manage19: { strategy: 'potential', judgeNoise: seeing(0.19) }, manage100: { strategy: 'potential' } } as Record<string, Partial<PromotionParams>>)) {
      const c = boss({ ...t, ...x }, 25); o[`${m}-${rho}-${k}`] = { eff: c.eff, effLo: c.effLo, effHi: c.effHi, boss: c.boss, levels: c.levels, newBoss: c.newBoss, below55: c.bossBelow55 };
    }
  }
  save(`boss-fix-${(process.argv[4] ?? 'all').split(',')[0]}`, { seeds: 25, cells: o });
}
if (group === 'switch') {
  // a company that promoted at random for 150 years switches to another rule in year 0
  const o: Record<string, unknown> = {};
  for (const [m, t] of Object.entries(MODELS)) for (const [k, x] of Object.entries({ best: { strategy: 'best' }, random: { strategy: 'random' }, manage42: { strategy: 'potential', judgeNoise: seeing(0.42) } } as Record<string, Partial<PromotionParams>>)) {
    const eff = Array(61).fill(0), bs = Array(61).fill(0);
    for (let seed = 1; seed <= SEEDS; seed++) { const s = promotion.init({ ...D, ...t, strategy: 'random' }, seed); for (let y = 0; y < 150; y++) promotion.step(s); s.p = { ...s.p, ...x };
      for (let y = 0; y <= 60; y++) { if (y) promotion.step(s); eff[y] += efficiency(s) / SEEDS; bs[y] += s.seats[4].reduce((a, q) => a + skillNow(q), 0) / 41 / SEEDS; } }
    o[`${m}-${k}`] = { eff: eff.map(r2), boss: bs.map(r2) };
  }
  save('boss-switch', { seeds: SEEDS, burnIn: 150, cells: o });
}
if (group === 'paper') {
  const o: Record<string, unknown> = {};
  for (const by of [false, true]) for (const [k, t] of [['CS', { transfer: { kind: 'delta' as const, delta: 1 } }], ['PH', redraw(0)]] as const) for (const strategy of ['best', 'worst', 'random'] as Strategy[]) o[`${by ? 'byFloor' : 'together'}-${k}-${strategy}`] = r2(cell({ ...t, strategy, leaveByFloor: by }).mean - 69.68);
  save('paper-table1', { seeds: 50, relativeTo: 69.68, cells: o });
}
if (group === 'span') {
  // five people per boss: 1 / 5 / 25 / 125. The biggest weakness of the result, so it is saved separately
  const P = { sizes: [1, 5, 25, 125], weights: [1, 0.73, 0.47, 0.2] }, o: Record<string, unknown> = {};
  for (const [m, f] of [['redraw', (r: number) => redraw(r)], ['keep', (r: number) => keep(r, 1)]] as const) for (const rho of [0, 0.1, 0.2, 0.3, 0.5]) for (const [k, x] of Object.entries({ best: { strategy: 'best' }, random: { strategy: 'random' }, manage42: { strategy: 'potential', judgeNoise: seeing(0.42) } } as Record<string, Partial<PromotionParams>>)) {
    const c = boss({ ...P, ...f(rho), ...x }); o[`${m}-${rho}-${k}`] = { eff: c.eff, boss: c.boss, bossLo: c.bossLo, bossHi: c.bossHi, levels: c.levels, arrive: c.arriveShare, day: c.dayShare, stayGood: c.stay.good.years, stayPoor: c.stay.poor.years };
  }
  save('boss-span5', { seeds: SEEDS, cells: o });
}
if (group === 'year100') {
  // the end of the first hundred years (mean of years 91–100), starting from the paper's opening state; also given for a company switching over from random promotion
  const o: Record<string, unknown> = {};
  for (const [m, t] of Object.entries(MODELS)) for (const from of ['paperStart', 'fromRandom']) for (const strategy of ['best', 'random'] as Strategy[]) {
    const lv = Array(6).fill(0); let eff = 0, worst = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = promotion.init({ ...D, ...t, strategy: from === 'fromRandom' ? 'random' : strategy }, seed);
      if (from === 'fromRandom') { for (let y = 0; y < 150; y++) promotion.step(s); s.p = { ...s.p, strategy }; }
      const a = Array(6).fill(0);
      for (let y = 1; y <= 100; y++) { promotion.step(s); if (y > 90) { eff += efficiency(s) / 10 / SEEDS; s.seats.forEach((row, l) => (a[l] += row.reduce((q, x) => q + skillNow(x), 0) / row.length / 10)); } }
      a.forEach((x, l) => (lv[l] += x / SEEDS)); if (Math.min(...a.slice(0, 5)) === a[4]) worst++;
    }
    o[`${m}-${from}-${strategy}`] = { eff: r2(eff), levels: lv.map(r2), bossFloorIsWorstManagerFloorIn: `${worst}/${SEEDS}` };
  }
  save('boss-year100', { seeds: SEEDS, cells: o });
}
if (group === 'years') {
  // 41 years at the same workbench: how many of them have a good boss in the chair above (displayed score >= 8.0)? Counted from the year a lottery company changes its rule; settled = counted after 100 years under the new rule
  const o: Record<string, unknown> = {}, five = { sizes: [1, 5, 25, 125], weights: [1, 0.73, 0.47, 0.2] };
  for (const [m, t] of Object.entries({ redraw: redraw(0), keep: keep(0, 1), 'redraw-five': { ...redraw(0), ...five }, 'keep-five': { ...keep(0, 1), ...five } } as Record<string, Partial<PromotionParams>>)) for (const wait of [0, 100]) for (const [k, x] of Object.entries({ best: { strategy: 'best' }, random: { strategy: 'random' }, worst: { strategy: 'worst' }, manage42: { strategy: 'potential', judgeNoise: seeing(0.42) } } as Record<string, Partial<PromotionParams>>)) {
    const all: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = promotion.init({ ...D, ...t, strategy: 'random' }, seed), B = s.seats.length - 2; for (let y = 0; y < 150; y++) promotion.step(s); s.p = { ...s.p, ...x };
      for (let y = 0; y < wait; y++) promotion.step(s);
      const n = s.seats[B].map(() => 0);
      for (let y = 0; y < 41; y++) { s.seats[B].forEach((q, i) => { if (Math.round(skillNow(q) * 10) >= 80) n[i]++; }); promotion.step(s); }
      all.push(...n);
    }
    o[`${m}-${k}${wait ? '-settled' : ''}`] = { meanYears: r2(all.reduce((a, b) => a + b, 0) / all.length), allGood: r2(all.filter((v) => v === 41).length / all.length), none: r2(all.filter((v) => v === 0).length / all.length) };
  }
  save('boss-years', { seeds: SEEDS, cells: o });
}
