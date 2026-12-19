/**
 * EP001 thumbnail candidates. Drawn at 3840×2160, rendered with --scale=0.3333334 to 1280×720.
 * Rules: one subject + at most 3 words; dark background + the channel's glowing-dot style; never say "predict".
 *   A -- the moment the ant stream becomes a river (the video's first climax, open-field open-hero at second 150) + "NO LEADER"
 *   B -- before/after of the same scene: random wandering on the left (second 8), trail on the right (second 150) + "WHO DECIDES?"
 *   C -- the shortcut-experiment lock-in (same model as C43): long branch glowing, newly opened short branch empty + "WRONG WAY"
 *        (main thumbnail; short-branch dashes raised to 60% white, bridge brightened, center brightened + corners darkened)
 * All images use the same simulations and rendering as the video, no separate illustrations.
 */
import { AbsoluteFill } from 'remotion';
import { foraging } from '../../../../engine/models/foraging.ts';
import { bridge, defaultBridge } from '../../../../engine/models/bridge.ts';
import { openHero } from '../../../../episodes/ep001-ants/build/config/open-hero.ts';
import { SimCanvas } from '../../components/SimCanvas.tsx';
import { Vignette, Grain } from '../../components/Frame.tsx';
import { drawForaging, defaultLook } from '../../draw/foraging.ts';
import { drawBridge } from '../../draw/bridge.ts';
import { simAt } from '../../lib/useSim.ts';
import { C, FONT } from '../../lib/theme.ts';
import { LOCK_BRIDGE, LOCK_LAYOUT } from './Keyframes.tsx';

const STEP = 30; // the foraging model runs 30 steps per second

function Big({ children, x, y, size = 430, color = C.ink, align = 'left' }: { children: React.ReactNode; x: number; y: number; size?: number; color?: string; align?: 'left' | 'right' | 'center' }) {
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? 0 : x, right: align === 'center' ? 0 : undefined, top: y, textAlign: align, fontFamily: FONT.sans, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.035, color, textShadow: '0 12px 60px rgba(0,0,0,0.85)' }}>
      {children}
    </div>
  );
}

export function Ep001ThumbA() {
  const s = simAt('thumb-a', foraging, openHero.params, openHero.seed, STEP * 150);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawForaging(ctx, s, { x: 1000, y: 470, zoom: 1.5 }, { ...defaultLook, trailScale: 7, pulse: 0 })} />
      <Vignette strength={0.55} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,22,29,0.85) 0%, rgba(18,22,29,0) 40%)' }} />
      <Big x={170} y={1520}>NO LEADER</Big>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

export function Ep001ThumbB() {
  const early = simAt('thumb-b0', foraging, openHero.params, openHero.seed, STEP * 25);
  const late = simAt('thumb-a', foraging, openHero.params, openHero.seed, STEP * 150);
  const cam = { x: 930, y: 470, zoom: 0.8 };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1900, height: 2160, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: -970, top: 0, width: 3840, height: 2160 }}>
          <SimCanvas draw={(ctx) => drawForaging(ctx, early, cam, { ...defaultLook, trailScale: 7, pulse: 0 })} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1940, top: 0, width: 1900, height: 2160, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: -970, top: 0, width: 3840, height: 2160 }}>
          <SimCanvas draw={(ctx) => drawForaging(ctx, late, cam, { ...defaultLook, trailScale: 7, pulse: 0 })} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1900, top: 0, width: 40, height: 2160, background: C.ink, opacity: 0.85 }} />
      <Vignette strength={0.5} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,22,29,0.9) 0%, rgba(18,22,29,0) 40%)' }} />
      <Big x={0} y={1560} align="center" size={400}>WHO DECIDES?</Big>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}

export function Ep001ThumbC() {
  const step = Math.round(2100 / defaultBridge.dt) + Math.round(3 / defaultBridge.dt);
  const s = simAt('lock-bridge', bridge, LOCK_BRIDGE, 3, step);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <SimCanvas draw={(ctx) => drawBridge(ctx, s, LOCK_LAYOUT, { scale: 2, trailScale: 3, antRadius: 2.6, showShort: true, outlineShort: true, outlineColor: 'rgba(255,255,255,0.6)', outlineWidth: 12, shortDeck: '#3B4454', labels: false, camera: { x: 1060, y: 600, zoom: 1.4 }, pulse: 0 })} />
      {/* Stands out in YouTube's dark UI: radial center brightening + darkened corners */}
      <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen', background: 'radial-gradient(ellipse 55% 60% at 46% 48%, rgba(120,150,180,0.22) 0%, rgba(120,150,180,0.08) 55%, rgba(0,0,0,0) 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 75% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)' }} />
      <Big x={0} y={1640} size={380} color={C.accent} align="center">WRONG WAY</Big>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
}
