import { Composition, registerRoot } from 'remotion';
import * as K from './Keyframes.tsx';
import { KfBakery, KfDoors, KfOffice, KfOven } from './Sets.tsx';
import { Film } from './Film.tsx';
import { Short, ShortAudit, shortMetadata } from './Short.tsx';
import { Thumb } from './Thumbs.tsx';
import shots from './shots.json';
const last = shots[shots.length - 1];
registerRoot(() => <><Composition id="Film" component={Film} durationInFrames={Math.round((last.start + last.dur) * 30)} fps={30} width={1920} height={1080} />{Object.entries({ ...K, KfBakery, KfOven, KfOffice, KfDoors }).map(([id, c]) => <Composition key={id} id={id} component={c as any} durationInFrames={30} fps={30} width={1920} height={1080} />)}{Object.entries({ Short, ShortAudit }).map(([id, c]) => <Composition key={id} id={id} component={c} calculateMetadata={shortMetadata} defaultProps={{ pieces: [], title: '', kicker: '', caps: [] }} durationInFrames={1} fps={30} width={1080} height={1920} />)}<Composition id="Thumb" component={Thumb} defaultProps={{ id: 'A' }} durationInFrames={1} fps={30} width={1920} height={1080} /></>);
