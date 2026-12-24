import '../lib/fonts.ts';
import { TwoLakes, SmallLake, C29_FRAMES, C30_FRAMES } from './shots/Which.tsx';
import { MeetingHut, Watching, StepsShot, FinesAway, C25_FRAMES, C26_FRAMES, C27_FRAMES, C28_FRAMES } from './shots/ChapterC.tsx';
import { AgencyIntro, Scales, Weak, Strong, CostOfChecks, C20_FRAMES, C21_FRAMES, C22_FRAMES, C23_FRAMES, C24_FRAMES } from './shots/ChapterB.tsx';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from 'remotion';
import { C, MONO, SANS, T } from '../ep002c/kit.tsx';
import { SpeedTag } from '../components/Frame.tsx';
import { LakeStage } from './Stage.tsx';
import { Half, Badge } from './ui.tsx';
import { lakeAt } from './hero.ts';
import type { Cam } from './lake.ts';
import { RulerShot, RULER_FRAMES } from './shots/Ruler.tsx';
import { AlanyaShot, FragileShot, ALANYA_FRAMES } from './shots/Alanya.tsx';
import { TokensShot, LabShot, TOKENS_FRAMES, LAB_FRAMES } from './shots/Tokens.tsx';
import { Signature, LimitCards, StepsAgain, YourCommons, ThreeRules, WebPlaceholder, CodReturn, CountBoats, C46_FRAMES, C47_FRAMES, C48_FRAMES, C49_FRAMES, C50_FRAMES, C51_FRAMES, C52_FRAMES, C53_FRAMES } from './shots/Ending.tsx';
import { EndScreen, EndScreenBoxes, END_FRAMES } from './shots/End.tsx';
import { CaseCards, AlpPasture, NobelCard, SameScore, TwoPapers, CatchShares, Keys, C35_FRAMES, C38_FRAMES, C39_FRAMES, C42_FRAMES, C43_FRAMES, C44_FRAMES, C45_FRAMES } from './shots/RealWorld.tsx';
import { ChA, CHA_FRAMES, Fifty, FIFTY_FRAMES } from './shots/ChapterA.tsx';
import { Guess, LockIn, TitleCard, C06_FRAMES, C07_FRAMES, C08_FRAMES } from './shots/Guess.tsx';
import { RuleGrow, RuleCatch, RuleInvest, Hundred, C09_FRAMES, C10_FRAMES, C11_FRAMES, C12_FRAMES } from './shots/Build.tsx';
import { Outsiders, Recognised, C33_FRAMES, C34_FRAMES } from './shots/Outsiders.tsx';
import { ShareSplit, SplitLakes, SPLIT_FRAMES, CostSlider, C17_FRAMES, C19_FRAMES } from './shots/ChapterA2.tsx';
import { Trawl, Harbour, Calendar, Paper, LakeReveal, C01_FRAMES, C02_FRAMES, C03_FRAMES, C04_FRAMES, C05_FRAMES } from './shots/ColdOpen.tsx';
import { Film, SHOTS, TOTAL as FILM_TOTAL } from './Film.tsx';
import { FilmAudit, FrameAudit } from './Audit.tsx';
import { Thumb, THUMBS } from './Thumbs.tsx';
import { Short, ShortAudit, shortMetadata } from './Short.tsx';

export const LAKE_CAM: Cam = { x: 0, y: -0.2, z: -1.0, yaw: 0, pitch: 36, dist: 35, fov: 24 };

/** Sample frame 1: A's hero seed, one second per year (frame 0 = start of year 1) */
function LakeA() {
  const f = useCurrentFrame(), t = 1 + f / 30, s = lakeAt('A', t, 'dawn', f / 30);
  return <AbsoluteFill style={{ background: C.bg }}>
    <LakeStage cam={LAKE_CAM} st={s} />
    <Half up><SpeedTag text={`1 year / s · YEAR ${s.year}`} /></Half>
    <Badge kind="model" text="Our model · run 43" />
    <T x={1560} y={840} size={38} mono w={600} color={C.amber} anchor="end">{Math.round(s.rentShare * 100)}% of best income</T>
  </AbsoluteFill>;
}
registerRoot(() => <>
  {/* Rough cut of the full film: rendered by scripts/ep002c-render.mjs (ENTRY=studio/src/ep003/index.tsx) */}
  <Composition id="Short" component={Short as any} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ pieces: [], title: '', kicker: '', caps: [] }} calculateMetadata={shortMetadata as any} />
  <Composition id="ShortAudit" component={ShortAudit as any} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ pieces: [], title: '', kicker: '', caps: [] }} calculateMetadata={shortMetadata as any} />
  <Composition id="Film" component={Film} durationInFrames={FILM_TOTAL} fps={30} width={1920} height={1080} defaultProps={{}} calculateMetadata={() => ({ props: { shots: SHOTS.map((s) => [s.id, s.start, s.end]) } as any })} />
  {/* Full-film audit: font size + label box spacing (scripts/ep003-audit.mjs) */}
  <Composition id="Ep003FilmAudit" component={FilmAudit} durationInFrames={FILM_TOTAL} fps={30} width={1920} height={1080} />
  {Object.keys(THUMBS).map((id) => <Composition key={id} id={`Ep003Thumb${id}`} component={Thumb} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ id }} />)}
      <Composition id="Ep003FrameAudit" component={FrameAudit} durationInFrames={FILM_TOTAL} fps={30} width={1920} height={1080} defaultProps={{ hide: false }} />
  <Composition id="Ep003LakeA" component={LakeA} durationInFrames={30 * 16} fps={30} width={1920} height={1080} />
  <Composition id="Ep003ChA" component={ChA} durationInFrames={CHA_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003Fifty" component={Fifty} durationInFrames={FIFTY_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C01" component={Trawl} durationInFrames={C01_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C02" component={Harbour} durationInFrames={C02_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C03" component={Calendar} durationInFrames={C03_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C04" component={Paper} durationInFrames={C04_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C05" component={LakeReveal} durationInFrames={C05_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C06" component={Guess} durationInFrames={C06_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C07" component={LockIn} durationInFrames={C07_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C08" component={TitleCard} durationInFrames={C08_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C09" component={RuleGrow} durationInFrames={C09_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C10" component={RuleCatch} durationInFrames={C10_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C11" component={RuleInvest} durationInFrames={C11_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C12" component={Hundred} durationInFrames={C12_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C17" component={ShareSplit} durationInFrames={C17_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C18" component={SplitLakes} durationInFrames={SPLIT_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C19" component={CostSlider} durationInFrames={C19_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C20" component={AgencyIntro} durationInFrames={C20_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C21" component={Scales} durationInFrames={C21_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C22" component={Weak} durationInFrames={C22_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C23" component={Strong} durationInFrames={C23_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C24" component={CostOfChecks} durationInFrames={C24_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C25" component={MeetingHut} durationInFrames={C25_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C26" component={Watching} durationInFrames={C26_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C27" component={StepsShot} durationInFrames={C27_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C28" component={FinesAway} durationInFrames={C28_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C29" component={TwoLakes} durationInFrames={C29_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C30" component={SmallLake} durationInFrames={C30_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003Ruler" component={RulerShot} durationInFrames={RULER_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C33" component={Outsiders} durationInFrames={C33_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C34" component={Recognised} durationInFrames={C34_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C35" component={CaseCards} durationInFrames={C35_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003Alanya" component={AlanyaShot} durationInFrames={ALANYA_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C37" component={FragileShot} durationInFrames={210} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C38" component={AlpPasture} durationInFrames={C38_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C39" component={NobelCard} durationInFrames={C39_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C40" component={LabShot} durationInFrames={LAB_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003Tokens" component={TokensShot} durationInFrames={TOKENS_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C42" component={SameScore} durationInFrames={C42_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C43" component={TwoPapers} durationInFrames={C43_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C44" component={CatchShares} durationInFrames={C44_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C45" component={Keys} durationInFrames={C45_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C46" component={Signature} durationInFrames={C46_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C47" component={LimitCards} durationInFrames={C47_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C48" component={StepsAgain} durationInFrames={C48_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C49" component={YourCommons} durationInFrames={C49_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C50" component={ThreeRules} durationInFrames={C50_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C51" component={WebPlaceholder} durationInFrames={C51_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C52" component={CodReturn} durationInFrames={C52_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003C53" component={CountBoats} durationInFrames={C53_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003EndScreen" component={EndScreen} durationInFrames={END_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Ep003EndScreenBoxes" component={EndScreenBoxes} durationInFrames={END_FRAMES} fps={30} width={1920} height={1080} />
</>);
