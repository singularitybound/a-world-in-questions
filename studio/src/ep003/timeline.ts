/** EP003 timeline: same algorithm as the full narration track: 0.7 s between paragraphs, 1.5 s at a chapter change, post-paragraph pauses added at the paragraph end.
 *  From the third timing pass (a little more pause added) it uses v3: audio/narration-v3.wav, words-v3.json, narration-v3.json (pauses added between and inside paragraphs,
 *  27.9 s added in total). v2 (narration-final.wav, words.json, narration.json) is kept unchanged; to2 / to3 convert film seconds between the two versions.
 *  at('P16','fifty') gives the frame where a given word in a paragraph starts. Changing the narration doesn't require changing the shots. */
import words from '../../../episodes/ep003-commons/audio/words-v3.json' with { type: 'json' };
import paras from '../../../episodes/ep003-commons/audio/narration-v3.json' with { type: 'json' };
import pauses from '../../../episodes/ep003-commons/audio/pauses-v3.json' with { type: 'json' };
export const FPS = 30;
const WD = words as unknown as Record<string, { dur: number; words: [string, number, number][] }>;
const PS = paras as unknown as { id: string; chapter: string; pause: number }[];
export const GAP = 0.7, CHAP_GAP = 1.5;
export const START: Record<string, number> = {};
let t = 0, prev: string | null = null;
for (const p of PS) {
  if (prev !== null) t += p.chapter !== prev ? CHAP_GAP : GAP;
  START[p.id] = t; t += WD[p.id].dur + (p.pause || 0); prev = p.chapter;
}
/** Total narration length (seconds), = length of narration-v3.wav */
export const SPOKEN_S = t;
export const SPOKEN = Math.round(t * FPS);
const ids = PS.map((p) => p.id);
const n = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
/** Frame of a paragraph start (or the start / end of the k-th occurrence of a word in the paragraph) */
export function at(id: string, word?: string, k = 1, edge: 'start' | 'end' = 'start'): number {
  if (!word) return Math.round(START[id] * FPS);
  let c = 0; for (const [w, a, b] of WD[id].words) if (n(w) === n(word) && ++c === k) return Math.round((START[id] + (edge === 'start' ? a : b)) * FPS);
  throw new Error(`${id}  has no occurrence ${k} of "${word}"`);
}
/** Frame of the next paragraph's start (for the last paragraph = end of narration) */
export const next = (id: string) => { const i = ids.indexOf(id); return i + 1 < ids.length ? at(ids[i + 1]) : SPOKEN; };
/** Seconds used inside a shot: from the start of paragraph base to the start (or end) of the k-th word in paragraph id. Lets shots be timed by word, with no stretching */
export const sec = (base: string, id: string, word?: string, k = 1, edge: 'start' | 'end' = 'start') => (at(id, word, k, edge) - at(base)) / FPS;
/** Frames from the start of paragraph first to the start of the paragraph after last = this shot's slot length in the full film */
export const slot = (first: string, last = first) => next(last) - at(first);

/** Added pauses (film seconds): at film_v2 in v2; in v3 it holds for actual seconds starting at film_v3 */
// the picture holds at pic_v2 / pic_v3 (default = the audio cut point; two in P40 and one in P49 are moved earlier, before the transition into the next sentence starts)
const INS = (pauses.inserts as { pic_v2: number; pic_v3: number; actual: number }[]).filter((r) => r.actual > 0)
  .map((r) => ({ film_v2: r.pic_v2, film_v3: r.pic_v3, actual: r.actual })).sort((a, b) => a.film_v3 - b.film_v3);
/** v3 film seconds → v2 film seconds. Inside an added pause it holds at the cut point (that moment in v2) */
export function to2(T: number): number {
  let d = 0;
  for (const r of INS) { if (T >= r.film_v3 + r.actual) d += r.actual; else if (T > r.film_v3) d += T - r.film_v3; }
  return T - d;
}
/** v2 film seconds → v3 film seconds (the moment at a cut point counts as after the pause) */
export function to3(T: number): number {
  let d = 0;
  for (const r of INS) if (T >= r.film_v2) d += r.actual;
  return T + d;
}
/** Inside an added pause? (v3 film seconds) */
export const inPause = (T: number) => INS.some((r) => T > r.film_v3 && T < r.film_v3 + r.actual);
