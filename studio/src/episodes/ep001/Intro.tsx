/**
 * EP001 C07 (P06): channel sting (ChannelSting, 2.6 s) → title over a blurred ant trail → three preview cards appear in step with the narration.
 * P06 starts at 2.6 s (narration word timings; all times below are within P06, t = shot seconds − 2.6):
 *   "check our colony against real ants, in a lab in Brussels" (+6.59) double-bridge line drawing; "in the desert of New Mexico" (+9.90) desert nest entrance;
 *   "the one situation where the colony's cleverness turns into a trap" (+12.25) locked on the long branch (short branch in dashed outline, empty);
 *   before the first card appears (+6.3) the title moves up
 * The preview cards are line drawings of the real experiments (warm colors), so they carry the REAL EXPERIMENT badge; the background is our simulation (open-hero at 300 s, blurred and darkened; no speed tag needed since it is only texture).
 */
import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ChannelSting, STING_FRAMES } from '../../components/ChannelSting.tsx';
import { RealBridge } from '../../components/RealBridge.tsx';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { Grain, SourceTag } from '../../components/Frame.tsx';
import { drawForaging, defaultLook } from '../../draw/foraging.ts';
import { simAt } from '../../lib/useSim.ts';
import { C, FPS, FONT } from '../../lib/theme.ts';
import { foraging } from '../../../../engine/models/foraging.ts';
import { openHero } from '../../../../episodes/ep001-ants/build/config/open-hero.ts';
import { DesertGround, NestMound } from './Ch7.tsx';
import { shotFrames } from './timing.ts';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const ease = (u: number) => u * u * (3 - 2 * u);

export const C07_FRAMES = shotFrames('C07');
const P06 = STING_FRAMES / FPS;
const BRIDGE_CROP = { x0: 640, y0: 260, w: 2900 }; // extent of the line drawing in RealBridge's default layout (about x 700–3420, y 380–1560)

/** One preview card: shrinks the 4K frame into a 1000×560 card */
/** crop: which region of the 4K frame goes into the card (x0, y0, width) */
function Card({ x, opacity, label, children, crop = { x0: 0, y0: 0, w: 3840 } }: { x: number; opacity: number; label: string; children: ReactNode; crop?: { x0: number; y0: number; w: number } }) {
  if (opacity <= 0) return null;
  const s = 1000 / crop.w;
  return (
    <div style={{ position: 'absolute', left: x, top: 1080, width: 1000, opacity, transform: `translateY(${(1 - opacity) * 40}px)` }}>
      <div style={{ position: 'relative', width: 1000, height: 562, overflow: 'hidden', borderRadius: 24, border: `4px solid ${C.grid}`, background: C.bg }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 3840, height: 2160, transform: `scale(${s}) translate(${-crop.x0}px, ${-crop.y0}px)`, transformOrigin: '0 0' }}>{children}</div>
      </div>
      <div style={{ marginTop: 30, textAlign: 'center', fontFamily: FONT.mono, fontWeight: 600, fontSize: 64, color: C.food }}>{label}</div>
    </div>
  );
}

export function Ep001C07() {
  const f = useCurrentFrame();
  const v = f / FPS;
  const t = v - P06;
  const bg = ramp(v, P06 - 0.4, P06 + 0.6);
  const title = ramp(t, 0.2, 1.0);
  const up = ease(ramp(t, 6.3, 7.3)); // before the first card appears, the title moves up
  const s = simAt('c07', foraging, openHero.params, openHero.seed, 300 * 30 + f);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {bg > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: bg * 0.55, filter: 'blur(14px)' }}>
          <SimCanvas draw={(ctx) => drawForaging(ctx, s, { x: 960, y: 540, zoom: 1.15 }, { ...defaultLook, trailScale: 7, pulse: f / 30 })} />
        </div>
      )}
      <ChannelSting start={0} />
      {title > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 860 - 500 * up, textAlign: 'center', opacity: title, transform: `translateY(${(1 - title) * 30}px)`, fontFamily: FONT.sans, fontWeight: 800, fontSize: 170 - 30 * up, letterSpacing: -3, color: C.ink, lineHeight: 1.05 }}>
          How Ants Solve Problems
          <br />
          Without a Leader
        </div>
      )}
      <Card x={300} opacity={ramp(t, 6.59, 7.19)} label="a lab in Brussels" crop={BRIDGE_CROP}>
        <RealBridge t={30 + t} pShort={() => 0.97} lineW={16} />
      </Card>
      <Card x={1420} opacity={ramp(t, 9.9, 10.5)} label="the New Mexico desert" crop={{ x0: 920, y0: 520, w: 2000 }}>
        <svg width={3840} height={2160}>
          <DesertGround cx={1920} cy={1080} />
          <NestMound x={1920} y={1080} s={1.6} />
        </svg>
      </Card>
      <Card x={2540} opacity={ramp(t, 12.25, 12.85)} label="a trap" crop={BRIDGE_CROP}>
        <RealBridge t={30 + t} pShort={() => 0.03} glow={() => 0} shortAlpha={1} newOutline lineW={16} />
      </Card>
      {ramp(t, 6.59, 7.19) > 0 && <div style={{ opacity: ramp(t, 6.59, 7.19) }}><SourceTag text="REAL EXPERIMENTS · Goss et al. 1989 · Prabhakar et al. 2012" /></div>}
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
