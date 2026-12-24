/** C53's end screen (11.2 s = 336 frames, no narration). Based on EP002's EndScreen: the same lake (last year of C's hero seed, at dusk), the camera turning slowly, darkened;
 *  the video box on the left and the subscribe circle on the right are drawn only as very faint outlines, in the same positions as EP001 and EP002 (END_SCREEN, 1080p coordinates).
 *  Lake and camera continue from C53 (dockedLake, END_CAM in Ending.tsx); the darkening fades in with the cards over the first 1 s. No fade to black before that; the film fades out only in the last 0.75 s. With boxes = true the card positions are outlined in thick lines, for self-checks only, not in the final video. */
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, MONO, T, clamp } from '../../ep002c/kit.tsx';
import { END_SCREEN } from '../../ep002c/shots/C.tsx';
import { LakeStage } from '../Stage.tsx';
import { dockedLake, END_CAM } from './Ending.tsx';

export const END_FRAMES = 336;
export function EndScreen({ boxes = false }: { boxes?: boolean }) {
  const f = useCurrentFrame(), v = f / 30, inA = clamp((v - 0.2) / 0.8), out = 1 - clamp((f - (END_FRAMES - 22)) / 22), { video: bx, sub } = END_SCREEN;
  const cam = { ...END_CAM, yaw: END_CAM.yaw + v * 1.2 }; // frame 0 = camera position of C53's last frame
  return <AbsoluteFill style={{ background: '#000' }}><AbsoluteFill style={{ opacity: out }}>
    <LakeStage cam={cam} st={dockedLake(40 + v)} />
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,12,16,.62)', opacity: inA }} />
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: inA }}>
      <rect x={bx.x} y={bx.y} width={bx.w} height={bx.h} rx={12} fill="rgba(8,10,14,.55)" stroke="rgba(255,255,255,.16)" strokeWidth={2} />
      <circle cx={sub.cx} cy={sub.cy} r={sub.r} fill="rgba(8,10,14,.55)" stroke="rgba(255,255,255,.16)" strokeWidth={2} />
      {boxes ? <g stroke={C.coral} strokeWidth={5} fill="none" strokeDasharray="14 10"><rect x={bx.x} y={bx.y} width={bx.w} height={bx.h} /><circle cx={sub.cx} cy={sub.cy} r={sub.r} /></g> : null}
    </svg>
    <T x={960} y={190} size={55} w={700} anchor="middle" o={inA}>Run the lake yourself · link in the description</T>
    {boxes ? <>
      <T x={bx.x} y={bx.y - 28} size={28} mono w={600} color={C.coral}>{`video card  x ${bx.x}  y ${bx.y}  ${bx.w}×${bx.h}`}</T>
      <T x={sub.cx} y={sub.cy - sub.r - 28} size={28} mono w={600} color={C.coral} anchor="middle">{`subscribe  centre (${sub.cx}, ${sub.cy})  r ${sub.r}`}</T>
      <T x={960} y={890} size={28} mono color={C.coral} anchor="middle" style={{ fontFamily: MONO }}>check frame only: boxes mark the end-screen card slots</T>
    </> : null}
  </AbsoluteFill></AbsoluteFill>;
}
export const EndScreenBoxes = () => <EndScreen boxes />;
