import type { ComponentType } from 'react';
import { AbsoluteFill, Series } from 'remotion';
import { FontAudit } from '../../components/FontAudit.tsx';
import timeline from '../../../../episodes/ep001-ants/build/data/ep001-timeline.json';
import { Ep001ColdOpen } from './Keyframes.tsx';
import { Ep001C02, Ep001C03, Ep001C04, Ep001C05, Ep001C06, Ep001C12, Ep001C17, Ep001C18, Ep001C22, Ep001C25, Ep001C26 } from './Shots.tsx';
import { Ep001C07 } from './Intro.tsx';
import { Ep001C08, Ep001C09, Ep001C10, Ep001C11, Ep001C13, Ep001C14, Ep001C15 } from './Ch3.tsx';
import { Ep001C16, Ep001C19, Ep001C20, Ep001C21 } from './Ch4.tsx';
import { Ep001C23, Ep001C24 } from './Ch5.tsx';
import { Ep001C27, Ep001C28, Ep001C29, Ep001C30, Ep001C31, Ep001C32, Ep001C33, Ep001C34, Ep001C35 } from './Ch6.tsx';
import { Ep001C36, Ep001C37, Ep001C38, Ep001C39, Ep001C40 } from './Ch7.tsx';
import { Ep001C41, Ep001C42, Ep001C43, Ep001C44, Ep001C45 } from './Ch8.tsx';
import { Ep001C46, Ep001C47, Ep001C48, Ep001C49, Ep001C51 } from './Ch9.tsx';

// ---------------------------------------------------------------------------
// EP001 full cut: lays the shots end to end on the narration timeline (build/data/ep001-timeline.json).
// Since the 4K rewrite, seconds in shot code are seconds on the narration timeline directly; there is no longer a <Freeze> time-remapping layer from the rough cut;
// each shot's length (*_FRAMES) also comes from the same timeline file (timing.ts), so it always matches the shot's own length.
// C50 is a screen recording of the web page; it is not in here, but recorded separately and joined with ffmpeg.
// ---------------------------------------------------------------------------

type Shot = { id: string; comp: string; frames: number; start: number };

export const SHOTS: Record<string, ComponentType<Record<string, unknown>>> = {
  Ep001ColdOpen, Ep001C02, Ep001C03, Ep001C04, Ep001C05, Ep001C06, Ep001C07, Ep001C08, Ep001C09, Ep001C10, Ep001C11,
  Ep001C12, Ep001C13, Ep001C14, Ep001C15, Ep001C16, Ep001C17, Ep001C18, Ep001C19, Ep001C20, Ep001C21, Ep001C22,
  Ep001C23, Ep001C24, Ep001C25, Ep001C26, Ep001C27, Ep001C28, Ep001C29, Ep001C30, Ep001C31, Ep001C32, Ep001C33,
  Ep001C34, Ep001C35, Ep001C36, Ep001C37, Ep001C38, Ep001C39, Ep001C40, Ep001C41, Ep001C42, Ep001C43, Ep001C44,
  Ep001C45, Ep001C46, Ep001C47, Ep001C48, Ep001C49, Ep001C51,
};

const PART: Record<string, Shot[]> = {
  main: (timeline.shots as Shot[]).filter((s) => s.id !== 'C50' && s.id !== 'C51'),
  tail: (timeline.shots as Shot[]).filter((s) => s.id === 'C51'),
};
export const roughFrames = (part: 'main' | 'tail') => PART[part].reduce((a, s) => a + s.frames, 0);

export function Ep001RoughCut({ part }: { part: 'main' | 'tail' }) {
  return (
    <Series>
      {PART[part].map((s) => {
        const Comp = SHOTS[s.comp];
        return (
          <Series.Sequence key={s.id} durationInFrames={s.frames}>
            <Comp />
          </Series.Sequence>
        );
      })}
    </Series>
  );
}

// For the text-size audit: main film + end screen (without the C50 screen recording) in one sequence, with FontAudit on top. Rendered by scripts/font-audit.ts.
const AUDIT: Shot[] = [...PART.main, ...PART.tail];
export const auditFrames = AUDIT.reduce((a, s) => a + s.frames, 0);
const auditShotAt = (f: number) => {
  let a = 0;
  for (const s of AUDIT) {
    if (f < a + s.frames) return s.id;
    a += s.frames;
  }
  return '?';
};
export function Ep001FontAudit() {
  return (
    <AbsoluteFill>
      <Series>
        {AUDIT.map((s) => {
          const Comp = SHOTS[s.comp];
          return (
            <Series.Sequence key={s.id} durationInFrames={s.frames}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>
      <FontAudit shotAt={auditShotAt} />
    </AbsoluteFill>
  );
}
