/** EP003 thumbnails. Designed at 1920×1080, exported at scale 2/3 = 1280×720. Title not decided yet.
 *  Second round: A and C dropped; the image is drawn straight from the 3D lake (lake.ts) using the hero seed's (run 43) yearly numbers instead of grabbing film frames, so no panels or curves from the film linger.
 *  D (main): the same lake split down the middle, left half year 1 (full lake), right half year 17 (empty lake, every boat at the dock). B (backup): the whole lake in year 17, NO RULES. / EMPTY LAKE.
 *  Neither half draws the crates on the dock (just fish and boats). D enlarges the fish dots by fishSize; B does not, since the remaining fish are meant to look small and few, matching EMPTY LAKE (only dot size changes; dot count = stock / 25 stays the same), so they still show at thumbnail size. */
import type { CSSProperties, ReactElement } from 'react';
import { AbsoluteFill } from 'remotion';
import { LakeStage } from './Stage.tsx';
import { lakeAt, DATA } from './hero.ts';
import type { Cam } from './lake.ts';
import { C, SANS } from '../ep002c/kit.tsx';
export const RUN = 'A';               // hero seed with no rules (data.json heroSeed = 43)
export const Y1 = 1.0, Y17 = 17.9;    // start of year 1 (full lake, 10,000); end of year 17 (235 fish, every boat at the dock)
const FS = 1.7;
const CAM_D: Cam = { x: 0, y: -0.2, z: -0.6, yaw: 0, pitch: 42, dist: 25, fov: 24 };
const CAM_B: Cam = { x: 0, y: -0.2, z: -0.8, yaw: 0, pitch: 40, dist: 29, fov: 24 };
const big = (size: number): CSSProperties => ({ position: 'absolute', fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.02, textShadow: '0 6px 30px rgba(5,7,10,.9), 0 2px 6px rgba(5,7,10,.8)', whiteSpace: 'nowrap' });
function SplitD() {
  const a = lakeAt(RUN, Y1, 'day'), b = lakeAt(RUN, Y17, 'day');
  return <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <AbsoluteFill style={{ clipPath: 'inset(0 50% 0 0)', filter: 'brightness(2.3) saturate(1.3)' }}><LakeStage cam={CAM_D} st={{ ...a, crates: 0, fishSize: FS }} /></AbsoluteFill>
    <AbsoluteFill style={{ clipPath: 'inset(0 0 0 50%)', filter: 'grayscale(.9) brightness(1.35) contrast(1.05)' }}><LakeStage cam={CAM_D} st={{ ...b, out: Array(20).fill(0), crates: 0, fishSize: FS }} /></AbsoluteFill>
    <div style={{ position: 'absolute', left: 957, top: 0, width: 6, height: 1080, background: C.ink, boxShadow: '0 0 24px rgba(5,7,10,.9)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,13,18,.72) 0%, rgba(10,13,18,.25) 24%, rgba(10,13,18,0) 38%)' }} />
    <div style={{ ...big(150), left: 70, top: 56, color: C.ink }}>YEAR 1</div>
    <div style={{ ...big(150), right: 70, top: 56, color: C.coral }}>YEAR 17</div>
  </AbsoluteFill>;
}
function EmptyB() {
  const b = lakeAt(RUN, Y17, 'day');
  return <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <AbsoluteFill style={{ filter: 'brightness(1.65) contrast(1.2) saturate(1.15)' }}><LakeStage cam={CAM_B} st={{ ...b, out: Array(20).fill(0), crates: 0 }} /></AbsoluteFill>
    <AbsoluteFill style={{ background: 'linear-gradient(0deg, rgba(10,13,18,.85) 0%, rgba(10,13,18,.45) 30%, rgba(10,13,18,0) 50%)' }} />
    <div style={{ ...big(150), left: 80, bottom: 64 }}><div style={{ color: C.ink }}>NO RULES.</div><div style={{ color: C.coral }}>EMPTY LAKE.</div></div>
  </AbsoluteFill>;
}
export const THUMBS: Record<string, () => ReactElement> = { D: SplitD, B: EmptyB };
export function Thumb({ id }: { id: string }) { const F = THUMBS[id]; return <F />; }
export const THUMB_FACTS = () => ({ heroSeed: DATA.heroSeed, y1: lakeAt(RUN, Y1).stock, y17: lakeAt(RUN, Y17).stock });
