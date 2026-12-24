/** Thumbnails: the film's own frame at the frame listed in THUMBS, with large text on top. 1920x1080 design, rendered at scale 2/3 = 1280x720. */
import { AbsoluteFill } from 'remotion';
import { Film } from './Film.tsx';
import { C, SANS } from './kit.tsx';
type Spec = { frame: number; zoom?: [number, number, number]; lines: [string, string][]; at: { left?: number; right?: number; top?: number; bottom?: number }; size: number; align?: 'left' | 'right'; shade: string };
export const THUMBS: Record<string, Spec> = {
  // A: two towers (back to front 25:46, no order 15:57), for the title "Why Back-to-Front Boarding Is So Slow"
  A: { frame: 7300, lines: [['BACK TO FRONT', C.ink], ['IS SLOWER', C.coral]], at: { left: 930, top: 120 }, size: 104, shade: 'radial-gradient(ellipse at 50% 60%, rgba(18,22,29,0) 40%, rgba(10,13,18,.5) 100%)' },
  // B: cold open, 5E sits down last, clock at 25:46
  B: { frame: 300, lines: [['WHO ARE THEY', C.ink], ['WAITING FOR?', C.amber]], at: { left: 70, bottom: 70 }, size: 136, shade: 'linear-gradient(0deg, rgba(10,13,18,.92) 0%, rgba(10,13,18,.6) 38%, rgba(10,13,18,0) 62%)' },
  // C: the waiting chain (62 people, each waiting for the one before)
  C: { frame: 700, lines: [['ONE LONG', C.ink], ['CHAIN', C.coral]], at: { left: 70, bottom: 60 }, size: 150, shade: 'linear-gradient(0deg, rgba(10,13,18,.85) 0%, rgba(10,13,18,0) 45%)' },
};
export function Thumb({ id }: { id: string }) {
  const s = THUMBS[id], [k, cx, cy] = s.zoom ?? [1, 960, 540];
  return <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: `${cx}px ${cy}px` }}><Film /></AbsoluteFill>
    <AbsoluteFill style={{ background: s.shade }} />
    <div style={{ position: 'absolute', ...s.at, textAlign: s.align ?? 'left', fontFamily: SANS, fontWeight: 900, fontSize: s.size, lineHeight: 0.98, letterSpacing: -s.size * 0.02, textShadow: '0 6px 28px rgba(5,7,10,.85)' }}>
      {s.lines.map(([t, c]) => <div key={t} style={{ color: c, whiteSpace: 'nowrap' }}>{t}</div>)}
    </div>
  </AbsoluteFill>;
}
