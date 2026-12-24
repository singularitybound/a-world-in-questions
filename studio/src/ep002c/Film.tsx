import { AbsoluteFill, useCurrentFrame } from 'remotion';
import '../lib/fonts.ts';
import * as A from './shots/A.tsx';
import * as B from './shots/B.tsx';
import * as D from './shots/C.tsx';
import { at, end, next, TOTAL as SPOKEN } from './timeline.ts';
/** Whole film = narration timeline + end screen */
export const TOTAL = SPOKEN + D.END_FRAMES;
export type Shot = [string, () => any, number, number, number?]; // name, component, start, end, fade-in frames
export const SHOTS: Shot[] = [
  ['ColdOpen', A.ColdOpen, 0, at('P04') - 6], ['OffChain', A.OffChain, at('P04') - 6, at('P05') - 8, 8], ['Tease', A.Tease, at('P05') - 8, at('P06') - 8, 8],
  ['Guess', A.Guess, at('P06') - 8, A.STING_AT(), 10], ['Sting', A.Sting, A.STING_AT(), at('P08') - 4], ['Title', A.Title, at('P08') - 4, at('P09') - 8, 12],
  ['Build', A.Build, at('P09') - 8, at('P10') - 6, 14], ['Rule1', A.Rule1, at('P10') - 6, at('P11') - 6, 8], ['Rule2', A.Rule2, at('P11') - 6, at('P12') - 6, 8], ['Rule3', A.Rule3, at('P12') - 6, at('P13') - 6, 8],
  ['ModelSum', A.ModelSum, at('P13') - 6, at('P14') - 6, 8], ['Pile', A.Pile, at('P14') - 6, at('P15') - 6, 10],
  ['Zones', B.Zones, at('P15') - 6, at('P16') - 6, 8],
  ['ZonesRun', B.ZonesRun, at('P16') - 6, at('P19') - 6, 0],
  ['AirTime', B.AirTime, at('P19') - 6, at('P20') - 6, 0],
  ['Corner', B.Corner, at('P20') - 6, at('P21') - 6, 10],
  ['RandomRun', B.RandomRun, at('P21') - 6, at('P23') + 24, 10],
  ['TwoTowers', B.TwoTowers, at('P23') + 24, at('P24') - 6, 8],
  ['Dots', B.Dots, at('P24') - 6, at('P25') - 6, 10],
  ['ChainsAB', B.ChainsAB, at('P25') - 6, at('P26') - 6, 10],
  ['TwoPeople', B.TwoPeople, at('P26') - 6, at('P27') - 6, 10],
  ['Lines', B.Lines, at('P27') - 6, at('P28') - 6, 10],
  ['TenGroups', B.TenGroups, at('P28') - 6, at('P29') - 6, 10],
  ['Groups', B.Groups, at('P29') - 6, at('P30') - 6, 8],
  ['Breakers', B.Breakers, at('P30') - 6, at('P31') - 6, 10],
  ['NoBags', B.NoBags, at('P31') - 6, at('P32') - 6, 10],
  ['WilmaRun', B.WilmaRun, at('P32') - 6, at('P33') - 6, 10],
  ['ChainsBC', B.ChainsBC, at('P33') - 6, at('P34') - 6, 8],
  ['Swaps', B.Swaps, at('P34') - 6, at('P35') - 6, 10],
  ['Climb', B.Climb, at('P35') - 6, at('P36') - 6, 10],
  ['Gaps', B.Gaps, at('P36') - 6, at('P37') - 6, 10],
  ['AskOrder', B.AskOrder, at('P37') - 6, at('P38') - 6, 10],
  ['SteffenSeats', B.SteffenSeats, at('P38') - 6, at('P39') - 6, 10],
  ['Climax', B.Climax, at('P39') - 6, at('P42') - 6, 8],
  ['RealCabin', D.RealCabin, at('P42') - 6, at('P43') - 6, 12],
  ['Experiment', D.Experiment, at('P43') - 6, at('P46') - 6, 8],
  ['Airlines', D.Airlines, at('P46') - 6, at('P47') - 6, 10],
  ['Fragile', D.Fragile, at('P47') - 6, at('P48') - 6, 10],
  ['Priority', D.Priority, at('P48') - 6, at('P49') - 6, 10],
  ['Limits', D.Limits, at('P49') - 6, at('P51') - 6, 10],
  ['BagSweep', D.BagSweep, at('P51') - 6, at('P52') - 6, 10],
  ['Critical', D.Critical, at('P52') - 6, at('P53') - 6, 10],
  ['TwoOddities', D.TwoOddities, at('P53') - 6, at('P54') - 6, 10],
  ['Lesson', D.Lesson, at('P54') - 6, at('P55') - 6, 10],
  ['Web', D.Web, at('P55') - 6, at('P56') - 6, 10],
  ['FourLines', D.FourLines, at('P56') - 6, at('P57') - 6, 10],
  ['LastLook', D.LastLook, at('P57') - 6, SPOKEN, 10],
  ['EndScreen', D.EndScreen, SPOKEN, TOTAL, 8],
];
void end; void next;
export function Film() {
  const f = useCurrentFrame();
  const on = SHOTS.filter(([, , a, b], i) => f >= a && f < b + (SHOTS[i + 1]?.[2] === b ? SHOTS[i + 1]?.[4] ?? 0 : 0));
  return <AbsoluteFill style={{ background: '#12161D' }}>{on.map(([name, S, a, , d]) => <AbsoluteFill key={name} style={{ background: '#12161D', opacity: d ? Math.min(1, (f - a + 1) / d) : 1 }}><S /></AbsoluteFill>)}</AbsoluteFill>;
}
