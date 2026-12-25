/** Three EP004 thumbnails (designed at 1920×1080, exported at scale 2/3 = 1280×720): Kit is gone, the chair is empty, the cake is still there.
 *  They use the film's sets and people with new camera positions, not screenshots of the film. A: empty chair and cake; B: the cake up close; C: before and after (the film never names a weekday, so no MON / TUE, only 8.0).
 *  The calendar is removed from all three: it blocks the back of the cake in A, overlaps the big text in B, and is cropped to half a word in C. */
import type { CSSProperties, ReactElement } from 'react';
import { AbsoluteFill } from 'remotion';
import { C, SANS } from '../ep002c/kit.tsx';
import { idle, who } from './act.ts';
import { base } from './Ch1.tsx';
import { Score } from './Ch2.tsx';
import { UP } from './nook.ts';
import type { Person } from './people.ts';
import { Stage } from './Stage.tsx';
import { projector, type Cam, type Prop, type Scene } from './world.ts';

const big = (size: number): CSSProperties => ({ position: 'absolute', fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: .98, letterSpacing: -size * .02, color: C.ink, textShadow: '0 6px 30px rgba(5,7,10,.9), 0 2px 6px rgba(5,7,10,.8)', whiteSpace: 'nowrap' });
const LOOK = 'brightness(1.28) saturate(1.18) contrast(1.05)';
const noCal = (ps: Prop[]) => ps.filter((p) => p.text !== 'DEC' && !(p.k === 'block' && p.c === '#8C4A3C'));   // removes the calendar and the red strip above it
const scene = (props: Prop[], people: Person[], lamps: Scene['lamps']): Scene => ({ tone: 'dawn', props, people, lamps, glow: 1 });

// Pip's feet are out of frame, so the whole figure is raised to show the head and hands (in A, B and C)
const noCord = (ps: Prop[], up = false) => ps.filter((p) => p.k !== 'pendant' || (up && (p.y ?? 0) > UP));   // the cord of the downstairs lamp goes through the floor and shows as a black rod; up = keep the lamp upstairs
/* A: close view of two floors. The chair is enlarged and placed in front of the desk, with 8.0 on its back; only Kit's feet and hem are left at the top of the stairs; Pip looks up and waves downstairs */
export const CAM_A: Cam = { x: .5, y: 2.86, z: 0, yaw: -4, pitch: 2, dist: 7.7 };
export const CH_A = { x: .5, y: UP, z: .8, s: 1.72, turn: .32 };
export function sceneA(): Scene {
  const n = base({ noChair: true, noPlant: true, spins: [0, 0, 0] }), { x, y, z, s, turn } = CH_A, d = .12 * s;
  const props: Prop[] = [...noCal(n.props), { k: 'cake', x: -.86, y: UP + .6, z: .14, s: 1.95 }, { k: 'chair', x, y, z, s, turn }, { k: 'sign', x: x - d * Math.sin(turn), y: y + .74 * s, z: z - d * Math.cos(turn), yaw: turn, w: .54, h: .34, text: '8.0', bg: '#12161D', fg: '#C8740F', size: .74 }];
  const kit = who('kit', 3.0, UP + 1.36, -.42, idle(0, 7), { s: 1.3, yaw: .9, walk: 1.2, glow: 1 }), pip = who('pip', -1.32, .84, 1.25, idle(0, 1), { s: 1.5, yaw: .55, gx: .8, gy: 1, lean: -.14, aR: [2.95, .6], aL: [.12, .25], mouth: 'o', eye: 1.3, brow: -.9, blink: 0 });
  return scene(props, [kit, pip], [...n.lamps.slice(0, 3), [.3, UP + 1.7, 1.5, 7], [-.9, 2.3, 2.6, 2.2]]);
}
function A() {
  const P = projector(CAM_A), q = P(CH_A.x, UP + .5, CH_A.z), u = P(CH_A.x + 1, UP + .5, CH_A.z).x - q.x;   // pixels per metre
  const arc = (r: number, y: number, a0: number, a1: number) => { const p = (a: number) => `${q.x + r * u * Math.cos(a)} ${q.y + y * u + r * u * .2 * Math.sin(a)}`; return `M ${p(a0)} A ${r * u} ${r * u * .2} 0 0 ${a1 > a0 ? 1 : 0} ${p(a1)}`; };
  return <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <AbsoluteFill style={{ filter: LOOK }}><Stage cam={CAM_A} sc={sceneA()} /></AbsoluteFill>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><g fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" opacity={.85}><path d={arc(.62, .1, -.5, .9)} /><path d={arc(.62, .1, Math.PI - .5, Math.PI + .9)} /></g></svg>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 75% at 46% 50%, rgba(10,13,18,0) 60%, rgba(10,13,18,.45) 100%)' }} />
  </AbsoluteFill>;
}

/* B: close view of the desk. Cake on the left, the empty chair a head taller in the middle, half of Pip's face at the bottom right */
export const CAM_B: Cam = { x: -.3, y: UP + .98, z: 0, yaw: -8, pitch: 5, dist: 3.7 };
export function sceneB(): Scene {
  const n = base({ noChair: true, noPlant: true, spins: [0, 0, 0] }), props: Prop[] = [...noCord(noCal(n.props), true).filter((p) => p.k !== 'phone'), { k: 'cake', x: -.88, y: UP + .6, z: .2, s: 1.55 }, { k: 'chair', x: -.12, y: UP, z: -.42, s: 1.45, turn: -.3 }];
  return scene(props, [who('pip', .52, UP - .3, .55, idle(0, 1), { s: 1.35, yaw: -.75, gx: -.8, gy: .1, mouth: 'flat', eye: 1.35, brow: -.95, blink: 0 })], [[-.2, UP + 1.7, .8, 4]]);
}
const B = () => <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
  <AbsoluteFill style={{ filter: LOOK }}><Stage cam={CAM_B} sc={sceneB()} /></AbsoluteFill>
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,13,18,.75) 0%, rgba(10,13,18,.35) 24%, rgba(10,13,18,0) 40%)' }} />
  <div style={{ ...big(196), left: 76, top: 52 }}>TOO GOOD</div>
</AbsoluteFill>;

/* C: the same desk, with Kit on the left and only the cake on the right. Both halves use the same camera, are drawn once each and keep the middle 960 px */
export const CAM_C: Cam = { x: -.35, y: UP + .94, z: 0, yaw: -4, pitch: 3, dist: 4.4 };
export function sceneC(gone: boolean): Scene {
  const n = base({ noChair: true, noPlant: true, spins: [0, 0, 0] }), props: Prop[] = [...noCord(noCal(n.props)).filter((p) => !gone || p.k !== 'phone'), { k: 'chair', x: gone ? -.18 : -.25, y: UP, z: -.35, s: gone ? 1.28 : 1.2, turn: gone ? .4 : 0 }]; if (gone) props.push({ k: 'cake', x: -.8, y: UP + .6, z: .2, s: 1.02 });
  const kit = who('kit', -.25, UP + .25, -.22, idle(0, 7), { s: 1.3, sit: 1, glow: 1, mouth: 'grin', aL: [1.0, .3], aR: [2.85, .5], gx: .1, blink: 0 }), pip = who('pip', .12, UP - .33, 1.0, idle(0, 1), { s: 1.3, yaw: -.4, gx: -.5, gy: .9, aR: [2.9, .4], mouth: 'o', eye: 1.3, brow: -.9, blink: 0 });
  return scene(props, gone ? [pip] : [kit], gone ? [[-.6, UP + 1.65, .8, 2.2, '#BFD2FF'], [-.12, UP + 1.0, .45, 3.2, '#FFF1E6']] : [[-.35, UP + 1.65, .6, 3.6]]);
}
const Half = ({ gone }: { gone: boolean }) => <div style={{ position: 'absolute', left: gone ? 960 : 0, top: 0, width: 960, height: 1080, overflow: 'hidden' }}><div style={{ position: 'absolute', left: -480, top: 0, width: 1920, height: 1080, filter: gone ? 'saturate(1) brightness(1.06) contrast(1.08)' : 'brightness(1.08) saturate(1.15) contrast(1.05)' }}><Stage cam={CAM_C} sc={sceneC(gone)} />{!gone && <Score cam={CAM_C} p={[-.25, UP + 1.74, -.2]} v="8.0" size={104} />}</div></div>;
const Split = () => <AbsoluteFill style={{ background: C.bg }}><Half gone={false} /><Half gone /><div style={{ position: 'absolute', left: 956, top: 0, width: 8, height: 1080, background: C.ink }} /></AbsoluteFill>;

export const THUMBS: Record<string, () => ReactElement> = { A, B, C: Split };
export function Thumb({ id }: { id: string }) { const F = THUMBS[id]; if (!F) throw new Error(`no thumbnail ${id}`); return <F />; }
