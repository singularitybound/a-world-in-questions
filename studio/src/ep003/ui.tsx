import { createContext, useContext } from 'react';
import { C, SANS } from '../ep002c/kit.tsx';
/** Zoom factor of the film-level slow push-in (PUSH in Film.tsx, centered at 960, 150). Badge reads it and scales back around the same center, so the label is not pushed out of the 4% safe area at the frame edge */
export const PushZ = createContext(1);
/** Added pauses: shots written in v2 seconds (C06–C12, C33–C53) hold their beats during the added pauses (text and numbers stay on screen),
 *  this value is the total seconds the shot has held so far; LakeStage adds it to the lake's clk so the boats and fish keep moving and the picture never freezes (Film.tsx) */
export const Drift = createContext(0);
/** Real seconds elapsed in the shot (v3, pauses included): C12 uses it so the lake on its last frame matches frame 0 of C13 */
export const Local = createContext(0);
/** EP003 helper: components written to the 4K spec (EP001's SpeedTag is written for 3840 wide) placed in the 1920 design canvas, scaled down by half */
/** up: when the speed badge is shown, shift everything up 16 px (1080p) so the badge's bottom edge stays at least 24 px from the title at y=150 below */
export const Half = ({ children, up }: { children: any; up?: boolean }) => <div style={{ position: 'absolute', left: 0, top: 0, width: 3840, height: 2160, transform: `${up ? 'translateY(-16px) ' : ''}scale(.5)`, transformOrigin: '0 0' }}>{children}</div>;
/** Top-right "Our model / Real experiment / Field case" label: same as Badge in ep002c/kit.tsx, except the top-right kind is moved up to top 38 (originally 70, then 42, now 38: text ≥ 4% from the top edge and ≥ 24 px from the title),
 *  bottom edge at about 98, at least 24 px from the title at y=150 (top edge about 122). The shared kit is unchanged, so EP002 is not affected. */
export const Badge = ({ kind, o = 1, text, left, top = 38 }: { kind: 'model' | 'real'; o?: number; text?: string; left?: boolean; top?: number }) => {
  const c = kind === 'model' ? C.teal : C.lilac, z = useContext(PushZ);
  const b = <div className="ep003-badge" style={{ position: 'absolute', ...(left ? { left: 96, top: 150 } : { right: 84, top }), opacity: o, border: `2px solid ${c}`, color: c, borderRadius: 999, padding: '9px 22px', fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 0.4, background: 'rgba(18,22,29,.6)' }}>{text ?? (kind === 'model' ? 'Our model' : 'Real experiment')}</div>;
  return z === 1 ? b : <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 / z})`, transformOrigin: '960px 150px' }}>{b}</div>;   // same as PUSH_ORIGIN in Film.tsx
};
