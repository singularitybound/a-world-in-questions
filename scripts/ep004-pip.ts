/** Episode 4 main character: the bosses of Pip, who works on the ground floor. The company promotes at random for 150 years, then changes its rule in year 0; the direct boss of seat i is seat floor(i/2) one floor up.
 *  Usage: node scripts/ep004-pip.ts <redraw|keep> scan | node scripts/ep004-pip.ts <model> show <seed> <id> */
import { promotion, defaultPromotion as D, skillNow, efficiency, type PromotionParams } from '../engine/models/promotion.ts';
const [, , model, what, a3, a4] = process.argv;
const T: Record<string, Partial<PromotionParams>> = { redraw: { transfer: { kind: 'corr', rho: 0 } }, keep: { transfer: { kind: 'two', rho: 0, carry: 1 } } };
const RULE: Record<string, Partial<PromotionParams>> = { best: { strategy: 'best' }, random: { strategy: 'random' }, tryout: { strategy: 'potential', judgeNoise: 2 * Math.sqrt(1 / 0.42 ** 2 - 1) } };
const r1 = (x: number) => Math.round(x * 10) / 10;
export function career(seed: number, rule: string, id: number, m = model) {
  const s = promotion.init({ ...D, ...T[m], strategy: 'random' }, seed); for (let y = 0; y < 150; y++) promotion.step(s);
  s.p = { ...s.p, ...RULE[rule] };
  const seat = s.seats[5].findIndex((x) => x.id === id); if (seat < 0) return null;
  const me = s.seats[5][seat], b = Math.min(40, seat >> 1); const bosses: { id: number; score: number; from: number; to: number; left: string; next?: number }[] = [];
  let cur = s.seats[4][b]; bosses.push({ id: cur.id, score: r1(skillNow(cur)), from: 0, to: -1, left: '' });
  for (let y = 1; y <= 60; y++) {
    promotion.step(s);
    const mine = s.events.find((e) => e.id === id && e.kind !== 'hire');
    if (s.seats[4][b] !== cur || mine) {
      const e = s.events.find((q) => q.id === cur.id && q.kind !== 'hire'); const last = bosses[bosses.length - 1];
      last.to = y; last.left = e?.kind ?? 'pip'; if (e?.kind === 'promote') last.next = r1(e.after);
      if (mine) return { age: me.age, my: r1(me.skill[5]), end: mine.kind, year: y, bosses, eff: r1(efficiency(s)) };
      cur = s.seats[4][b]; bosses.push({ id: cur.id, score: r1(skillNow(cur)), from: y, to: -1, left: '' });
    }
  }
  return null;
}
const line = (c: NonNullable<ReturnType<typeof career>>) => `${c.my}points ${c.end}@${c.year} ` + c.bosses.map((b) => `${b.score}(${b.to - b.from}y ${b.left}${b.next ? '→' + b.next : ''})`).join(' ');
if (what === 'scan') {
  for (let seed = 1; seed <= 50; seed++) {
    const s = promotion.init({ ...D, ...T[model], strategy: 'random' }, seed); for (let y = 0; y < 150; y++) promotion.step(s);
    for (const x of s.seats[5]) {
      if (x.age > 27 || x.skill[5] < 5.5 || x.skill[5] > 8.2) continue;
      const c = career(seed, 'best', x.id); if (!c || c.end !== 'retire' || c.year < 30) continue;
      const g = c.bosses.filter((b) => b.score >= 8 && b.to - b.from <= 4), p = c.bosses.filter((b) => b.score < 6 && b.to - b.from >= 18);
      if (c.bosses[0].score < 8 || c.bosses[0].to > 3 || g.length < 2 || p.length < 1 || c.bosses.length > 6) continue;
      const t = career(seed, 'tryout', x.id), r = career(seed, 'random', x.id);
      
      console.log(seed, x.id, x.age, '| best', line(c), '| tryout', t ? line(t) : '-', '| random', r ? line(r) : '-');
    }
  }
} else if (what === 'show') for (const k of Object.keys(RULE)) console.log(k, JSON.stringify(career(+a3, k, +a4)));
/** story: writes one main character's whole career to a data file: each boss's score before, during and after; number of good / middling / bad bosses on that floor in years 0, 10, 20 and 40 */
if (what === 'story') {
  const { writeFileSync } = await import('node:fs'); const out: Record<string, unknown> = {};
  for (const rule of Object.keys(RULE)) {
    const s = promotion.init({ ...D, ...T[model], strategy: 'random' }, +a3); for (let y = 0; y < 150; y++) promotion.step(s);
    s.p = { ...s.p, ...RULE[rule] };
    const c = career(+a3, rule, +a4)!; const count = () => { const v = s.seats[4].map(skillNow); return { good: v.filter((x) => x >= 8).length, mid: v.filter((x) => x >= 6 && x < 8).length, poor: v.filter((x) => x < 6).length, mean: r1(v.reduce((a, b) => a + b, 0) / 41), eff: r1(efficiency(s)) }; };
    const floor: Record<string, unknown> = { 0: count() }; const log: unknown[] = []; let firstFloorBest = 0;
    const ids = new Set(c.bosses.map((b) => b.id));
    for (let y = 1; y <= 45; y++) { promotion.step(s); for (const e of s.events) if (ids.has(e.id)) log.push({ y, ...e, before: e.kind === 'promote' ? r1(e.before) : undefined, after: e.kind === 'promote' ? r1(e.after) : undefined }); if ([5, 10, 20, 30, 40].includes(y)) floor[y] = count(); }
    out[rule] = { ...c, floor, log };
  }
  writeFileSync(`episodes/ep004-boss/build/data/pip-${model}-${a3}-${a4}.json`, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
}
/** cast: the lives of a few people from the story in each of the three buildings */
if (what === 'cast') for (const rule of Object.keys(RULE)) {
  const s = promotion.init({ ...D, ...T[model], strategy: 'random' }, +a3); for (let y = 0; y < 150; y++) promotion.step(s);
  s.p = { ...s.p, ...RULE[rule] };
  for (const id of a4.split(',').map(Number)) { const x = s.seats.flat().find((q) => q.id === id); if (x) console.log(rule, id, 'year0 floor', 6 - x.level, 'age', x.age, x.skill.map(r1).join('/')); }
  for (let y = 1; y <= 75; y++) { promotion.step(s); for (const e of s.events) if (a4.split(',').map(Number).includes(e.id)) { const x = s.seats.flat().find((q) => q.id === e.id); console.log(rule, e.id, 'y' + y, e.kind, e.kind === 'promote' ? `floor ${6 - e.from}->${6 - e.to} ${r1(e.before)}->${r1(e.after)}` : 'floor ' + (6 - (e as { level: number }).level), x ? 'age ' + x.age : ''); } }
}
