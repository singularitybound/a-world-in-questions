/** EP003 full film = 53 shots laid out on the final narration + end screen. Frame 0 of each shot = start of its paragraph, played as is.
 *  - The third timing pass added 27.9 s of pauses (timeline.ts switched to v3). Shots timed by word (para: C01–C05, C13–C32) follow the new word times directly;
 *    shots written in v2 seconds (native: C06–C12, C33–C53) first map the film frame back to v2 (to2); during the added pauses their beats hold, while the lake's clk keeps running (Drift in ui.tsx, = total seconds of pause added up to this frame), and so does the slow push-in.
 *  - Shots C01–C05 and C13–C32 were first built on storyboard estimates and stretched linearly between paragraph starts; the seconds in those shots were later rewritten word by word against the final narration,
 *    length = slot length (slot in timeline.ts), the stretching is gone, and the number on the speed badge is the real playback speed.
 *  - A shot shorter than its slot holds its last frame; a longer one has its tail trimmed. knots are kept so a shot can still be stretched temporarily later. */
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { PushZ, Drift, Local } from './ui.tsx';
import type { FC } from 'react';
import { at, next, SPOKEN, FPS, to2, to3 } from './timeline.ts';
import { TwoLakes, SmallLake, C29_FRAMES, C30_FRAMES } from './shots/Which.tsx';
import { MeetingHut, Watching, StepsShot, FinesAway, C25_FRAMES, C26_FRAMES, C27_FRAMES, C28_FRAMES } from './shots/ChapterC.tsx';
import { AgencyIntro, Scales, Weak, Strong, CostOfChecks, C20_FRAMES, C21_FRAMES, C22_FRAMES, C23_FRAMES, C24_FRAMES } from './shots/ChapterB.tsx';
import { RulerShot, RULER_FRAMES } from './shots/Ruler.tsx';
import { AlanyaShot, FragileShot, ALANYA_FRAMES } from './shots/Alanya.tsx';
import { TokensShot, LabShot, TOKENS_FRAMES, LAB_FRAMES } from './shots/Tokens.tsx';
import { Signature, LimitCards, StepsAgain, YourCommons, ThreeRules, WebPlaceholder, CodReturn, CountBoats, C46_FRAMES, C47_FRAMES, C48_FRAMES, C49_FRAMES, C50_FRAMES, C51_FRAMES, C52_FRAMES, C53_FRAMES } from './shots/Ending.tsx';
import { EndScreen, END_FRAMES } from './shots/End.tsx';
import { CaseCards, AlpPasture, NobelCard, SameScore, TwoPapers, CatchShares, Keys, C35_FRAMES, C38_FRAMES, C39_FRAMES, C42_FRAMES, C43_FRAMES, C44_FRAMES, C45_FRAMES } from './shots/RealWorld.tsx';
import { ChA, CHA_FRAMES, Fifty, FIFTY_FRAMES } from './shots/ChapterA.tsx';
import { Guess, LockIn, TitleCard, C06_FRAMES, C07_FRAMES, C08_FRAMES } from './shots/Guess.tsx';
import { RuleGrow, RuleCatch, RuleInvest, Hundred, C09_FRAMES, C10_FRAMES, C11_FRAMES, C12_FRAMES } from './shots/Build.tsx';
import { Outsiders, Recognised, C33_FRAMES, C34_FRAMES } from './shots/Outsiders.tsx';
import { ShareSplit, SplitLakes, SPLIT_FRAMES, CostSlider, C17_FRAMES, C19_FRAMES } from './shots/ChapterA2.tsx';
import { Trawl, Harbour, Calendar, Paper, LakeReveal, C01_FRAMES, C02_FRAMES, C03_FRAMES, C04_FRAMES, C05_FRAMES } from './shots/ColdOpen.tsx';

/** The end screen follows C53: C53 runs 0.7 s past the last narration paragraph (25 frames), and the end screen picks up from the state of its last frame */
export const END_AT = at('P52') + C53_FRAMES;
export const TOTAL = END_AT + END_FRAMES;
/** name, component, composition frames, start (film frame), knots ([film frame, composition frame]; omitted = played as is), cross-fade-in frames at the start */
/** v2: seconds in the shot are written against the v2 narration (C06–C12, C33–C53); playback first maps the frame back to v2 */
type Spec = { id: string; C: FC; frames: number; start: number; knots?: [number, number][]; fade?: number; v2?: boolean };
const native = (id: string, C: FC, frames: number, start: number, fade?: number): Spec => ({ id, C, frames, start, fade, v2: true });
/** One shot per paragraph: frame 0 = start of the paragraph, played as is; seconds by word (v3) */
const para = (id: string, C: FC, frames: number, p: string): Spec => ({ id, C, frames, start: at(p) });

export const SPECS: Spec[] = [
  para('C01', Trawl, C01_FRAMES, 'P01'), para('C02', Harbour, C02_FRAMES, 'P02'), para('C03', Calendar, C03_FRAMES, 'P03'),
  para('C04', Paper, C04_FRAMES, 'P04'), para('C05', LakeReveal, C05_FRAMES, 'P05'),
  native('C06', Guess, C06_FRAMES, at('P06')), native('C07', LockIn, C07_FRAMES, at('P07')), native('C08', TitleCard, C08_FRAMES, at('P08')),
  native('C09', RuleGrow, C09_FRAMES, at('P09')), native('C10', RuleCatch, C10_FRAMES, at('P10')), native('C11', RuleInvest, C11_FRAMES, at('P11')),
  native('C12', Hundred, C12_FRAMES, at('P12')),
  para('C13-15', ChA, CHA_FRAMES, 'P13'),
  para('C16', Fifty, FIFTY_FRAMES, 'P16'),
  para('C17', ShareSplit, C17_FRAMES, 'P17'), para('C18', SplitLakes, SPLIT_FRAMES, 'P18'), para('C19', CostSlider, C19_FRAMES, 'P19'),
  // C19 → C20 is an abrupt jump: 12-frame cross-dissolve
  { ...para('C20', AgencyIntro, C20_FRAMES, 'P20'), fade: 12 },
  para('C21', Scales, C21_FRAMES, 'P21'), para('C22', Weak, C22_FRAMES, 'P22'), para('C23', Strong, C23_FRAMES, 'P23'),
  para('C24', CostOfChecks, C24_FRAMES, 'P24'), para('C25', MeetingHut, C25_FRAMES, 'P25'), para('C26', Watching, C26_FRAMES, 'P26'),
  para('C27', StepsShot, C27_FRAMES, 'P27'), para('C28', FinesAway, C28_FRAMES, 'P28'), para('C29', TwoLakes, C29_FRAMES, 'P29'),
  para('C30', SmallLake, C30_FRAMES, 'P30'),
  para('C31-32', RulerShot, RULER_FRAMES, 'P31'),
  native('C33', Outsiders, C33_FRAMES, at('P33')), native('C34', Recognised, C34_FRAMES, at('P34')),
  native('C35', CaseCards, C35_FRAMES, at('P35')), native('C36', AlanyaShot, ALANYA_FRAMES, at('P35') + C35_FRAMES),
  native('C37', FragileShot, 210, at('P36')), native('C38', AlpPasture, C38_FRAMES, at('P37')), native('C39', NobelCard, C39_FRAMES, at('P38')),
  native('C40', LabShot, LAB_FRAMES, at('P39')), native('C41', TokensShot, TOKENS_FRAMES, at('P40')), native('C42', SameScore, C42_FRAMES, at('P41')),
  native('C43', TwoPapers, C43_FRAMES, at('P42')), native('C44', CatchShares, C44_FRAMES, at('P43')), native('C45', Keys, C45_FRAMES, at('P44')),
  native('C46', Signature, C46_FRAMES, at('P45')), native('C47', LimitCards, C47_FRAMES, at('P46')), native('C48', StepsAgain, C48_FRAMES, at('P47')),
  native('C49', YourCommons, C49_FRAMES, at('P48')), native('C50', ThreeRules, C50_FRAMES, at('P49')), native('C51', WebPlaceholder, C51_FRAMES, at('P50')),
  native('C52', CodReturn, C52_FRAMES, at('P51')), native('C53', CountBoats, C53_FRAMES, at('P52')),
  native('End', EndScreen, END_FRAMES, END_AT),
];
/** Slow push-in (where the narration runs and the picture stays still for 3 s or more, add a 2–4% slow push-in). Shots C06–C12 and C33–C53 get it at this film level, shot code untouched:
 *  [start s in the shot, end s, how much to zoom], segments add up. The segments are where two frames 3 s apart were nearly identical while narration plays.
 *  Shots C01–C05 and C13–C32 have their slow push-ins in their own shot code; the empty lake in C13–C15 is left still on purpose. */
const PUSH: Record<string, [number, number, number][]> = {
  C36: [[11.0, 20.3, 0.03]], C38: [[9.0, 13.4, 0.03]], C39: [[0.3, 6.6, 0.03]], C42: [[1.5, 5.3, 0.02], [8.1, 13.7, 0.02]],
  C43: [[2.6, 13.6, 0.03]], C44: [[2.9, 6.4, 0.02], [9.5, 16.0, 0.02]], C46: [[0.5, 4.7, 0.03]],
  C47: [[0.7, 4.5, 0.02], [6.4, 10.8, 0.02], [20.6, 24.7, 0.02]], C48: [[0.2, 4.6, 0.02], [9.5, 14.8, 0.02]], C49: [[7.8, 12.5, 0.03]],
  C50: [[3.0, 6.5, 0.015], [6.5, 9.7, 0.015], [9.8, 14.6, 0.015], [16.4, 21.4, 0.01]],
};
/** The slow push-in is centered on the title line (y = 150): the title stays put, the top-right label scales back to its place (PushZ in ui.tsx), the gap between them stays the same, and the label stays inside the 4% safe area */
export const PUSH_ORIGIN = '960px 150px';
const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
/** Slow push-ins run on v3 seconds within the shot: start and end seconds written in v2 are first mapped to v3 (a segment that gained a pause gets longer), and the push keeps going during pauses */
const pushAt = (s: Spec, sec: number) => { const s3 = s.start / FPS, s2 = to2(s3), m = (x: number) => (s.v2 ? to3(s2 + x) - s3 : x);
  return 1 + (PUSH[s.id] ?? []).reduce((z, [a, b, k]) => { const A = m(a), B = m(b); return z + k * ease((sec - A) / (B - A)); }, 0); };
/** Each shot ends where the next one starts */
export const SHOTS = SPECS.map((s, i) => ({ ...s, end: i + 1 < SPECS.length ? SPECS[i + 1].start : TOTAL }));

/** Film frame f → the shot's own frame: linear between knots; past the composition length it holds the last frame */
export function localFrame(s: Spec, f: number): number {
  let m = s.v2 ? Math.round(to2(f / FPS) * FPS) - Math.round(to2(s.start / FPS) * FPS) : f - s.start;
  if (s.knots) {
    const k = s.knots; m = k[k.length - 1][1];
    for (let i = 0; i + 1 < k.length; i++) if (f < k[i + 1][0]) { const [a, x] = k[i], [b, y] = k[i + 1]; m = x + ((f - a) * (y - x)) / (b - a); break; }
    m = Math.floor(m);
  }
  return Math.max(0, Math.min(s.frames - 1, m));
}

export function Film() {
  const f = useCurrentFrame();
  // A shot that is fading in sits on top of the previous one; the previous shot keeps running on its own mapping during the fade
  const on = SHOTS.filter((s, i) => f >= s.start && f < s.end + (SHOTS[i + 1]?.fade ?? 0));
  return <AbsoluteFill style={{ background: '#12161D' }}>
    {on.map((s) => { const lf = localFrame(s, f), z = pushAt(s, (f - s.start) / FPS), dz = s.v2 ? (f - Math.round(to2(f / FPS) * FPS)) / FPS : 0;   // total seconds of pause added so far in the film: shots that keep drawing the same lake (C06→C07→C08, C53→end screen) keep their clk continuous
      return <AbsoluteFill key={s.id} style={{ background: '#12161D', opacity: s.fade ? Math.min(1, (f - s.start + 1) / s.fade) : 1 }}>
      <AbsoluteFill style={PUSH[s.id] ? { transform: `scale(${z})`, transformOrigin: PUSH_ORIGIN } : undefined}><PushZ.Provider value={z}><Drift.Provider value={dz}><Local.Provider value={(f - s.start) / FPS}><Freeze frame={lf}><s.C /></Freeze></Local.Provider></Drift.Provider></PushZ.Provider></AbsoluteFill></AbsoluteFill>; })}
  </AbsoluteFill>;
}
