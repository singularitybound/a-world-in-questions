import './lib/fonts.ts';
import { Composition } from 'remotion';
import { W, H, FPS } from './lib/theme.ts';
import { ForagingTest } from './scenes/ForagingTest.tsx';
import { StyleFrame } from './scenes/StyleFrame.tsx';
import { AntLadder } from './scenes/AntLadder.tsx';
import { Ep001C08, Ep001C09, Ep001C10, Ep001C11, Ep001C13, Ep001C14, Ep001C15, C08_FRAMES, C09_FRAMES, C10_FRAMES, C11_FRAMES, C13_FRAMES, C14_FRAMES, C15_FRAMES } from './episodes/ep001/Ch3.tsx';
import { Ep001C16, Ep001C19, Ep001C20, Ep001C21, C16_FRAMES, C19_FRAMES, C20_FRAMES, C21_FRAMES } from './episodes/ep001/Ch4.tsx';
import { Ep001C27, Ep001C28, Ep001C29, Ep001C30, Ep001C31, Ep001C32, Ep001C33, Ep001C34, Ep001C35, C27_FRAMES, C28_FRAMES, C29_FRAMES, C30_FRAMES, C31_FRAMES, C32_FRAMES, C33_FRAMES, C34_FRAMES, C35_FRAMES } from './episodes/ep001/Ch6.tsx';
import { Ep001C36, Ep001C37, Ep001C38, Ep001C39, Ep001C40, C36_FRAMES, C37_FRAMES, C38_FRAMES, C39_FRAMES, C40_FRAMES } from './episodes/ep001/Ch7.tsx';
import { Ep001C41, Ep001C42, Ep001C43, Ep001C44, Ep001C45, C41_FRAMES, C42_FRAMES, C43_FRAMES, C44_FRAMES, C45_FRAMES } from './episodes/ep001/Ch8.tsx';
import { Ep001C46, Ep001C47, Ep001C48, Ep001C49, Ep001C51, C46_FRAMES, C47_FRAMES, C48_FRAMES, C49_FRAMES, C51_FRAMES } from './episodes/ep001/Ch9.tsx';
import { Ep001C07, C07_FRAMES } from './episodes/ep001/Intro.tsx';
import { Ep001C23, Ep001C24, C23_FRAMES, C24_FRAMES } from './episodes/ep001/Ch5.tsx';
import { Ep001C04, Ep001C05, C04_FRAMES, C05_FRAMES } from './episodes/ep001/Shots.tsx';
import { Ep001C02, Ep001C03, Ep001C06, Ep001C12, Ep001C17, Ep001C18, Ep001C22, Ep001C25, Ep001C26, C02_FRAMES, C03_FRAMES, C06_FRAMES, C12_FRAMES, C17_FRAMES, C18_FRAMES, C22_FRAMES, C25_FRAMES, C26_FRAMES } from './episodes/ep001/Shots.tsx';
import { Ep001RoughCut, roughFrames, Ep001FontAudit, auditFrames } from './episodes/ep001/RoughCut.tsx';
import { Ep001ThumbA, Ep001ThumbB, Ep001ThumbC } from './episodes/ep001/Thumbs.tsx';
import { Ep001Short, shortMetadata, Ep001ShortRefit, refitMetadata, type ShortProps, type RefitProps } from './episodes/ep001/Shorts.tsx';
import { Ep001ColdOpen, Ep001KfClimax, Ep001KfClimaxTilt, Ep001KfLockLoop, Ep001KfLockSplit, COLD_FRAMES } from './episodes/ep001/Keyframes.tsx';

export function Root() {
  return (
    <>
      <Composition id="ForagingTest" component={ForagingTest} durationInFrames={FPS * 20} fps={FPS} width={W} height={H} />
      <Composition id="AntLadder" component={AntLadder} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="StyleFrame" component={StyleFrame} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="Ep001ColdOpen" component={Ep001ColdOpen} durationInFrames={COLD_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C02" component={Ep001C02} durationInFrames={C02_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C03" component={Ep001C03} durationInFrames={C03_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C04" component={Ep001C04} durationInFrames={C04_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C05" component={Ep001C05} durationInFrames={C05_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C06" component={Ep001C06} durationInFrames={C06_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C07" component={Ep001C07} durationInFrames={C07_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C08" component={Ep001C08} durationInFrames={C08_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C09" component={Ep001C09} durationInFrames={C09_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C10" component={Ep001C10} durationInFrames={C10_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C11" component={Ep001C11} durationInFrames={C11_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C12" component={Ep001C12} durationInFrames={C12_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ res: 1 }} />
      <Composition id="Ep001C13" component={Ep001C13} durationInFrames={C13_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C14" component={Ep001C14} durationInFrames={C14_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C15" component={Ep001C15} durationInFrames={C15_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C16" component={Ep001C16} durationInFrames={C16_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C17" component={Ep001C17} durationInFrames={C17_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ res: 1 }} />
      <Composition id="Ep001C18" component={Ep001C18} durationInFrames={C18_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C19" component={Ep001C19} durationInFrames={C19_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C20" component={Ep001C20} durationInFrames={C20_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C21" component={Ep001C21} durationInFrames={C21_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C22" component={Ep001C22} durationInFrames={C22_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ res: 1 }} />
      <Composition id="Ep001C23" component={Ep001C23} durationInFrames={C23_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C24" component={Ep001C24} durationInFrames={C24_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C25" component={Ep001C25} durationInFrames={C25_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ res: 1 }} />
      <Composition id="Ep001C26" component={Ep001C26} durationInFrames={C26_FRAMES} fps={FPS} width={W} height={H} defaultProps={{ res: 1 }} />
      <Composition id="Ep001C27" component={Ep001C27} durationInFrames={C27_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C28" component={Ep001C28} durationInFrames={C28_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C29" component={Ep001C29} durationInFrames={C29_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C30" component={Ep001C30} durationInFrames={C30_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C31" component={Ep001C31} durationInFrames={C31_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C32" component={Ep001C32} durationInFrames={C32_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C33" component={Ep001C33} durationInFrames={C33_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C34" component={Ep001C34} durationInFrames={C34_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C35" component={Ep001C35} durationInFrames={C35_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C36" component={Ep001C36} durationInFrames={C36_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C37" component={Ep001C37} durationInFrames={C37_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C38" component={Ep001C38} durationInFrames={C38_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C39" component={Ep001C39} durationInFrames={C39_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C40" component={Ep001C40} durationInFrames={C40_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C41" component={Ep001C41} durationInFrames={C41_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C42" component={Ep001C42} durationInFrames={C42_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C43" component={Ep001C43} durationInFrames={C43_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C44" component={Ep001C44} durationInFrames={C44_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C45" component={Ep001C45} durationInFrames={C45_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C46" component={Ep001C46} durationInFrames={C46_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C47" component={Ep001C47} durationInFrames={C47_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C48" component={Ep001C48} durationInFrames={C48_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C49" component={Ep001C49} durationInFrames={C49_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001C51" component={Ep001C51} durationInFrames={C51_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Ep001G5Main" component={Ep001RoughCut} durationInFrames={roughFrames('main')} fps={FPS} width={W} height={H} defaultProps={{ part: 'main' as const }} />
      <Composition id="Ep001FontAudit" component={Ep001FontAudit} durationInFrames={auditFrames} fps={FPS} width={W} height={H} />
      <Composition id="Ep001G5Tail" component={Ep001RoughCut} durationInFrames={roughFrames('tail')} fps={FPS} width={W} height={H} defaultProps={{ part: 'tail' as const }} />
      <Composition id="Ep001Short" component={Ep001Short} durationInFrames={30} fps={FPS} width={1080} height={1920} calculateMetadata={shortMetadata} defaultProps={{ pieces: [], title: 'TITLE', kicker: 'kicker', caps: [] } as ShortProps} />
      <Composition id="Ep001ShortRefit" component={Ep001ShortRefit} durationInFrames={30} fps={FPS} width={W} height={H} calculateMetadata={refitMetadata} defaultProps={{ comp: 'Ep001C02', start: 0, n: 30, k: 0.62, sx: 960, sy: 540 } as RefitProps} />
      <Composition id="Ep001ThumbA" component={Ep001ThumbA} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Ep001ThumbB" component={Ep001ThumbB} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Ep001ThumbC" component={Ep001ThumbC} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Ep001KfClimax" component={Ep001KfClimax} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="Ep001KfClimaxTilt" component={Ep001KfClimaxTilt} durationInFrames={90} fps={FPS} width={W} height={H} />
      <Composition id="Ep001KfLockLoop" component={Ep001KfLockLoop} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="Ep001KfLockSplit" component={Ep001KfLockSplit} durationInFrames={120} fps={FPS} width={W} height={H} />
    </>
  );
}
