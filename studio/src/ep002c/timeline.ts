/** Timeline: each narration paragraph starts after the previous ones and their pauses; shots use at('P16','cabin') to get the frame where a word is spoken. Changing the narration does not need shot edits. */
import words from '../../../episodes/ep002-boarding/audio/words.json' with { type: 'json' };
export const FPS = 30;
const WD = words as unknown as Record<string, { dur: number; words: [string, number, number][] }>;
/** pause after each paragraph (s); 0.42 if not listed */
const PAUSE: Record<string, number> = {
  P01: 0.35, P02: 0.9, P03: 1.1, P04: 1.4, P05: 1.5, P06: 0.5, P07: 5.4, P08: 1.0, P09: 0.9, P10: 1.2, P11: 1.0, P12: 1.6, P13: 0.8, P14: 1.3,
  P15: 0.6, P17: 1.6, P18: 1.2, P19: 0.8, P20: 1.2, P21: 0.5, P22: 3.0, P23: 1.2, P24: 1.0, P25: 1.4, P26: 1.6, P27: 1.3, P28: 2.6, P29: 1.4, P30: 1.4, P31: 1.6,
  P32: 1.2, P33: 1.2, P34: 0.7, P35: 0.9, P36: 1.1, P37: 2.8, P38: 1.0, P39: 4.2, P40: 4.2, P41: 2.4, P42: 0.7, P43: 1.0, P44: 0.9, P45: 1.4,
  P46: 1.0, P47: 1.1, P48: 1.6, P49: 0.9, P50: 1.0, P51: 1.6, P52: 0.9, P53: 1.1, P54: 1.4, P55: 1.0, P56: 1.6, P57: 5.5,
};
const LEAD = 0.6;
const ids = Object.keys(WD);
export const START: Record<string, number> = {};
let t = LEAD; for (const id of ids) { START[id] = t; t += WD[id].dur + (PAUSE[id] ?? 0.42); }
export const TOTAL = Math.ceil(t * FPS);
export const PARAS = ids.map((id) => ({ id, start: START[id], dur: WD[id].dur }));
const n = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
/** Frame where the k-th occurrence of a word in a paragraph starts (or ends) */
export function at(id: string, word?: string, k = 1, edge: 'start' | 'end' = 'start'): number {
  if (!word) return Math.round(START[id] * FPS);
  let c = 0; for (const [w, a, b] of WD[id].words) if (n(w) === n(word) && ++c === k) return Math.round((START[id] + (edge === 'start' ? a : b)) * FPS);
  throw new Error(`${id}  has no occurrence ${k} of "${word}"`);
}
export const end = (id: string) => Math.round((START[id] + WD[id].dur) * FPS);
export const next = (id: string) => { const i = ids.indexOf(id); return i + 1 < ids.length ? at(ids[i + 1]) : TOTAL; };
