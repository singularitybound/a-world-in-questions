import { AbsoluteFill, useCurrentFrame } from 'remotion';
import shots from './shots.json';
import * as Ch1 from './Ch1.tsx';
import * as Ch2 from './Ch2.tsx';
import * as Ch3 from './Ch3.tsx';
import * as Quiz from './Quiz.tsx';
import * as Bosses from './Bosses.tsx';
import * as Office from './Office.tsx';
import * as Tower from './Tower.tsx';
import * as Ch4 from './Ch4.tsx';
import * as Ch5 from './Ch5.tsx';
import * as Ch6 from './Ch6.tsx';
import * as Ch7 from './Ch7.tsx';
import * as Ch8 from './Ch8.tsx';
import * as Ch9 from './Ch9.tsx';
import * as Ch10 from './Ch10.tsx';
import * as Ch11 from './Ch11.tsx';
import * as Trio from './Trio.tsx';
import * as Doors from './Doors.tsx';
import { Stage } from './Stage.tsx';
const FNS = Object.fromEntries(Object.entries({ ...Ch1, ...Ch2, ...Ch3, ...Quiz, ...Tower, ...Office, ...Bosses, ...Ch4, ...Ch5, ...Ch6, ...Ch7, ...Ch8, ...Ch9, ...Ch10, ...Ch11, ...Trio, ...Doors }).filter(([k]) => /^C\d+$/.test(k))) as Record<string, Ch1.ShotFn>;
/** The film: finds the shot for each moment. Shots not made yet show their number on black */
export function Film() {
  const t = useCurrentFrame() / 30, s = (shots as { id: string; start: number; dur: number }[]).find((x) => t + 1e-4 >= x.start && t + 1e-4 < x.start + x.dur) ?? shots[shots.length - 1], f = FNS[s.id];
  if (!f) return <AbsoluteFill style={{ background: '#12161D', color: '#5B6678', fontSize: 60, alignItems: 'center', justifyContent: 'center' }}>{s.id}</AbsoluteFill>;
  const r = f(t); return <AbsoluteFill style={{ background: '#12161D' }}><Stage cam={r.cam} sc={r.sc} />{r.over}</AbsoluteFill>;
}
