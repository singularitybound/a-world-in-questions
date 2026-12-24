import { AbsoluteFill, Composition, registerRoot } from 'remotion';
import { FontAudit } from '../components/FontAudit.tsx';
import { Film, SHOTS, TOTAL } from './Film.tsx';
import { Thumb, THUMBS } from './Thumbs.tsx';
import { SpeedAudit } from './SpeedAudit.tsx';
import { Short, shortMetadata } from './Short.tsx';
// Text size audit: the whole film with FontAudit on top. The composition is 1920x1080 design size and 4K is 2x, so 28 px = 56 px at 4K.
const shotAt = (f: number) => { let n = SHOTS[0][0]; for (const [name, , a] of SHOTS) if (f >= a) n = name; return n; };
function FilmAudit() { return <AbsoluteFill><Film /><FontAudit min={28} shotAt={shotAt} /><SpeedAudit /></AbsoluteFill>; }
registerRoot(() => <>
  <Composition id="Film" component={Film} durationInFrames={TOTAL} fps={30} width={1920} height={1080} defaultProps={{}} calculateMetadata={() => ({ props: { shots: SHOTS.map(([n, , a, b]) => [n, a, b]) } as any })} />
  <Composition id="FilmAudit" component={FilmAudit} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
  {Object.keys(THUMBS).map((id) => <Composition key={id} id={`Thumb${id}`} component={Thumb} durationInFrames={TOTAL} fps={30} width={1920} height={1080} defaultProps={{ id }} />)}
  <Composition id="Short" component={Short as any} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ pieces: [], title: '', kicker: '', caps: [] }} calculateMetadata={shortMetadata as any} />
</>);
