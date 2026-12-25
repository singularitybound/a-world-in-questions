/** The wall of doors: C51, a hundred new bosses walk through a hundred doors; C52, knocking on an ordinary day, and only four doors have a good boss behind them */
import { at, back, clamp, idle, jolt, kf, mix, rnd, shot, STEP, tw, who } from './act.ts';
import { lerpCam, type ShotFn } from './Ch1.tsx';
import { Badge, C, MONO, SANS } from '../ep002c/kit.tsx';
import { hand, type Person } from './people.ts';
import type { Cam, Prop } from './world.ts';
const W = .98, H = 1.32, POS = Array.from({ length: 100 }, (_, i) => [(i % 20 - 9.5) * W, (4 - Math.floor(i / 20)) * H] as const), order = (s: number) => Array.from({ length: 100 }, (_, i) => i).sort((a, b) => rnd(a * 5 + s) - rnd(b * 5 + s));
/** the hundred new ones: 31 good; an ordinary day: 4 good, 42 middling, 54 bad */
const NEWGOOD = new Set(order(3).slice(0, 31)), DAYGOOD = [37, 86, 13, 42], dayRest = order(2).filter((i) => !DAYGOOD.includes(i)), POOR = new Set(dayRest.slice(0, 54));
const B = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, r = .02): Prop => ({ k: 'block', x, y, z, w, h, d, c, r });
const WALL: Prop[] = [...[0, 1, 2, 3, 4, 5].map((r) => B(0, r * H - .16, .2, 20.2, .12, .74, '#59616E')), B(0, -.4, -.5, 20.4, 7.2, .04, '#39424F'), B(0, -.28, 1.7, 26, .12, 3.4, '#66594E'), ...Array.from({ length: 21 }, (_, c) => B((c - 10) * W, -.1, -.04, .26, 6.65, .1, '#4C5868', .01)), ...[0, 1, 2, 3, 4].map((r) => B(0, r * H + 1.07, -.03, 19.8, .14, .08, '#4C5868', .01))];
const CAM: Cam = { x: 0, y: 2.72, z: 0, yaw: 0, pitch: 2, dist: 27.4 };
const Count = ({ n, o, pop, dim = 1 }: { n: string; o: number; pop: number; dim?: number }) => <div style={{ position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, opacity: o * dim, transform: `scale(${pop})` }}><span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 116, lineHeight: 1, color: C.amber }}>{n}</span><span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: C.ink }}>good</span></div>;
export const C51T = (() => { const s = shot('C51'); return { ...s, land: s.a + .02, glow: at('P30', 'thirty') - .05, turn: at('P30', 'good', 1, true) - .02, shut: s.b - .22 }; })();
export const C51: ShotFn = (t) => {
  const T = C51T, props = [...WALL], people: Person[] = [];
  POS.forEach(([x, y], i) => { const g = NEWGOOD.has(i), d = T.land + rnd(i + 7) * .45, fall = clamp((t - d) / .22), gl = g ? tw(t, T.glow + ((i % 20) / 20) * .35, T.glow + ((i % 20) / 20) * .35 + .12) : 0, tu = T.turn + rnd(i + 3) * .1, go = tw(t, tu, tu + .34), sh = T.shut - .12 + rnd(i + 5) * .12, op = tw(t, tu - .05, tu + .1) * (1 - tw(t, sh, sh + .12));
    props.push({ k: 'door', x, y, z: 0, open: op, lit: g ? op : .3 * op });
    if (fall <= 0 || go >= 1) return; const hop = Math.max(0, jolt(t, T.glow + ((i % 20) / 20) * .35, 1.8, 5)) * (g ? 1 : 0);
    people.push(who(700 + i * 13, x + .02, y + .02 + .9 * (1 - fall * fall) * (t < d + .3 ? 1 : 0) + .1 * hop, mix(.44, -.3, go), idle(t, i), { s: .78, yaw: go > 0 ? mix(0, Math.PI, clamp(go * 2.5)) : .25 * Math.sin(t * 1.6 + i), glow: gl, mouth: g && gl > .4 ? 'grin' : 'smile', walk: go > 0 ? t * 20 + i : undefined, aL: g ? [mix(.3, 2.7, hop), .3] : [.3, .25], aR: g ? [mix(.3, 2.7, hop), .3] : [.3, .25], squash: 1 - .16 * Math.max(0, jolt(t, d + .22, 2, 8)) })); });
  return { cam: { ...CAM, dist: mix(26.9, 27.4, tw(t, T.a, T.b)) }, sc: { tone: 'day', props, people, shadowR: 13, glow: 1 }, over: <><Badge kind="model" text="Average of 50 runs" /><Count n="31" o={tw(t, T.glow, T.glow + .1)} pop={back(clamp((t - T.glow) / .25)) || .01} /></> };
};
export const C52T = (() => { const s = shot('C52'), four = at('P30', 'four'), q = at('P30', 'answer', 1, true); return { ...s, run0: at('P30', 'pick') - .1, run1: at('P30', 'doors', 1, true) - .1, home: at('P30', 'many'), first: q + .12, four, goods: [q + .75, q + 1.45, q + 2.05, four - .06], slam: four + .55, ticks: [0, 1, 2, 3].map((i) => four + .12 + i * .3) }; })();
/** when door i opens: the gray ones first, in patches; the four good ones are spread out */
const openAt = POS.map((_, i) => { const g = DAYGOOD.indexOf(i); return g >= 0 ? C52T.goods[g] : C52T.first + (C52T.four - .35 - C52T.first) * (dayRest.indexOf(i) / 96) ** .85; });
export const DOORS_OPEN = [...openAt].sort((a, b) => a - b);
const pipX = (t: number) => { const T = C52T; return kf(t, [[T.run0, -9.4], [T.run1, 7.6], [T.home, 7.6], [T.home + .55, 5.2]], (u) => u); };
export const C52: ShotFn = (t) => {
  const T = C52T, props = [...WALL], people: Person[] = [];
  POS.forEach(([x, y], i) => { const gi = DAYGOOD.indexOf(i), g = gi >= 0, poor = POOR.has(i), r = Math.floor(i / 20), a = openAt[i], pass = T.run0 + ((x + 9.4) / 17) * (T.run1 - T.run0) + (4 - r) * .09, kd = t - pass, knock = t < T.first && kd > 0 ? (r === 4 ? .5 : .32 - .05 * (3 - r)) * Math.min(1, kd / .07) * Math.exp(-Math.max(0, kd - .2) * 4) : 0, shake = kd > 0 && t < T.first ? .035 * jolt(t, pass, 9, 6) : 0, sl = T.slam + rnd(i + 9) * .55, shut = g ? 0 : tw(t, sl, sl + .13, (u) => u * u), o = (t < a ? 0 : (g ? 1 : .92) * back(clamp((t - a) / .24))) * (1 - shut) + knock;
    props.push({ k: 'door', x: x + shake, y, z: 0, open: o, lit: t < a ? Math.min(1, knock * 3.4) : g ? tw(t, a, a + .2) : 0, lc: t < a ? '#A9B2BF' : undefined });
    if (t < a || shut >= 1) return; const s = t - a, wave = g ? 1 : 0, yawn = !g && rnd(i + 21) > .8;
    people.push(who(400 + i * 13, x + .02, y + .02 + (g ? .05 * Math.abs(Math.sin(t * 9)) : 0), -.24 + (g ? .3 * tw(t, a + .1, a + .35) : 0), idle(t, i), { s: .82, yaw: g ? .12 * Math.sin(t * 3) : (rnd(i) - .5) * .9, glow: g ? tw(s, 0, .2) : 0, dim: poor ? .85 : .05, mouth: g ? 'grin' : yawn ? 'o' : poor ? 'flat' : 'smile', gy: g ? .1 : -.75, gx: g ? 0 : (rnd(i + 4) - .5), lean: g ? 0 : .1, aR: wave ? [2.75, .35 + .35 * Math.sin(t * 13)] : yawn ? [2.3, -.45] : [1.2 + .2 * Math.sin(t * (4 + 3 * rnd(i)) + i), 0], aL: wave ? [.2, .3] : [1.2, 0], squash: 1 - .1 * Math.max(0, jolt(t, a + .12, 2, 7)) })); });
  // Pip: knocks along the doors with a clipboard; turns, stands still, looks up and waits; on "Four" makes four strokes
  const x = pipX(t), run = (t > T.run0 && t < T.run1) || (t > T.home && t < T.home + .55), back2 = t > T.run1 + .1, look = tw(t, T.home + .5, T.home + .8), tick = T.ticks.reduce((s, q) => s + Math.max(0, Math.sin(clamp((t - q + .08) / .2) * Math.PI)), 0), write = tw(t, T.four - .02, T.four + .12), hopP = Math.max(0, jolt(t, T.four, 2, 5));
  const pip = who('pip', x, -.16 + .1 * hopP + (look > .9 && write < .1 ? .035 * Math.abs(Math.sin(t * 6)) : 0), 1.75, idle(t, 1), { s: 1.5, yaw: run ? (back2 ? -1.2 : 1.25) : mix(back2 ? .6 : 2.6, mix(-2.55, -.25, write), look), walk: run ? x * STEP * .75 : undefined, lean: run ? .14 : 0, aL: [1.45, -.15], aR: run && !back2 ? [2.3 + .5 * Math.sin(t * 24), -.1] : [mix(.5, 1.5, write) + .35 * tick, mix(.2, -.35, write)], gx: write > .5 ? -.2 : run ? .6 : -.35, gy: write > .5 ? (tick > .2 ? -.7 : -.2) : run ? .2 : 1, mouth: t > T.first && t < T.four ? 'flat' : write > .5 ? 'o' : 'smile', brow: t > T.first + .5 ? -.55 : undefined, eye: 1 + .2 * hopP }), l = hand(pip, 'L');
  props.push({ k: 'plank', x: l[0] + .05, y: l[1] - .02, z: l[2] + .1, w: .42, h: .54, d: .03, c: '#8A6A4C', yaw: pip.yaw, mid: 1 }, { k: 'plank', x: l[0] + .05 + .02 * Math.sin(pip.yaw!), y: l[1] - .02, z: l[2] + .1 + .02 * Math.cos(pip.yaw!), w: .36, h: .46, d: .03, c: '#EDE6D8', yaw: pip.yaw, mid: 1 }); people.push(pip);
  const cam = lerpCam(lerpCam(CAM, { ...CAM, dist: 26.7, y: 2.78 }, tw(t, T.first, T.four)), { ...CAM, dist: 27.0 }, tw(t, T.four, T.b));
  return { cam, sc: { tone: 'day', props, people, shadowR: 13, glow: 1.15 }, over: <><Badge kind="model" text="Average of 50 runs" /><Count n="4" o={tw(t, T.four, T.four + .06)} pop={back(clamp((t - T.four) / .25)) || .01} /></> };
};
