import raw from './data.json' with { type: 'json' };
export type Rule = 'best' | 'random' | 'worst' | 'tryout';
export interface Seat { id: number; age: number; score: number }
type Ev = (string | number)[];
export const data = raw as unknown as { seed: number; pip: { id: number; seat: number; bossSeat: number }; hero: Record<Rule, { start: number[][][]; years: Ev[][] }>; strips: Record<string, { rows: number[][]; goodYears: number }>; fifty: number[][]; numbers: any };
/** who sits in the 160 chairs at the end of year y in the main seed */
export function seatsAt(rule: Rule, y: number): Seat[][] {
  const h = data.hero[rule], s = h.start.map((r) => r.map(([id, age, score]) => ({ id, age, score })));
  for (let k = 0; k < y; k++) { for (const r of s) for (const x of r) x.age++; const pre = s.map((r) => r.slice());
    for (const e of h.years[k]) { if (e[0] === 'up') { const [, id, , , to, ts, , after] = e as number[], x = pre.flat().find((q) => q.id === id) ?? s.flat().find((q) => q.id === id)!; s[to][ts] = { id, age: x.age, score: after }; } else if (e[0] === 'hire') { const [, id, l, i, age, score] = e as number[]; s[l][i] = { id, age, score }; } } }
  return s;
}
export const good = (x: number) => x >= 8, bad = (x: number) => x < 6;
/** people with names in the main seed: id to look */
export const NAMED: Record<number, 'pip' | 'flo' | 'robin' | 'kit' | 'gus' | 'mabel'> = { 858: 'pip', 665: 'flo', 861: 'robin', 900: 'kit', 903: 'gus', 760: 'mabel' };
