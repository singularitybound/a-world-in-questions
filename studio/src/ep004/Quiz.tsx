/** The guess: three signs on the little square in front of the building. C11 asks, in C12 the people run to pick a side, and in C34 the same crowd is still standing there for the answer */
import { along, at, back, clamp, dust, face, idle, jolt, kf, length, mix, outQ, rnd, shot, STEP, tw, who } from './act.ts';
import { Label, lerpCam, type ShotFn } from './Ch1.tsx';
import { towerPeople } from './crowd.ts';
import { C, MONO, SANS } from '../ep002c/kit.tsx';
import { Badge } from '../ep002c/kit.tsx';
import { busy } from './Tower.tsx';
import type { Person } from './people.ts';
import type { Cam, Prop } from './world.ts';
type P3 = [number, number, number];
const BX = [-3.3, 0, 3.3], BZ = 7.2, L = ['A', 'B', 'C'];
/** which sign each person picks (0 A, 1 B, 2 C). B is the answer, and deliberately gets the fewest */
const PICK = [0, 2, 0, 2, 1, 0, 1, 2, 2, 0, 2, 1, 0, 2, 0, 1, 1, 2, 0, 2], FLOOR = towerPeople('best', 45, 0, 0, 1, false), G0 = 79;
/** the ones picking sides are from the ground floor: every fourth seat runs out, and the rest run off both sides of the frame */
const FROM = PICK.map((_, i) => 1 + i * 4), PIPSEAT = 59;
const START: P3[] = PICK.map((_, i) => [(i % 10 - 4.5) * .74 + (rnd(i) - .5) * .25 + (i > 9 ? .36 : 0), 0, 9.75 + Math.floor(i / 10) * .75 + (rnd(i + 40) - .5) * .25]);
const SLOT: P3[] = PICK.map((c, i) => { const k = PICK.slice(0, i).filter((q) => q === c).length, n = PICK.filter((q) => q === c).length, front = k < Math.ceil(n / 2), m = front ? Math.ceil(n / 2) : Math.floor(n / 2), j = front ? k : k - Math.ceil(n / 2); return [BX[c] + (j - (m - 1) / 2) * .62 + (front ? 0 : .06), front ? 0 : .22, front ? 8.35 : 7.75]; });
const OUT0 = at('P08', 'where') - .35, M = shot('C11'), G = shot('C12'), GO = at('P08', 'make') + .12;
export const QT = { ...M, up: [at('P08', 'a', 2) - .12, at('P08', 'b') - .12, at('P08', 'or') + .02], say: [at('P08', 'very'), at('P08', 'above') - .1, at('P08', 'every') - .15], go: GO, end: G.b, bump: GO + .62, bar: at('P08', 'guess', 1, true) + .05, where: at('P08', 'where') };
const SWITCH = 7, BUMP = [5, 1];                       // no. 7 runs to A first, then changes their mind for C; no. 5 and no. 1 run straight into each other
const plaza = (t: number, up: number[], on: number[], lit = [1, 1, 1]): Prop[] => [{ k: 'tower', plain: 0 }, { k: 'star', y: 9.72 }, { k: 'block', x: 0, y: -.13, z: 7.6, w: 40, h: .13, d: 12.4, c: '#6E6A66', r: .01 },
  ...L.map((s, i): Prop => ({ k: 'guess', text: s, x: BX[i], y: -4.2 * (1 - up[i]), z: BZ, on: on[i], lit: lit[i], roll: .02 * jolt(t, QT.up[i] + .3, 2.5, 5) })).filter((_, i) => up[i] > 0)];
/** person i at time t: from the crowd to below their sign */
function runner(i: number, t: number): Person {
  const s = START[i], e = SLOT[i], delay = .02 + rnd(i + 7) * .3, col = i === SWITCH, b = BUMP.indexOf(i), t0 = GO + delay; let path: P3[] = [s, e], d: number;
  if (col) path = [s, [BX[0] + .9, 0, 9.0], [BX[1], 0, 9.15], e]; if (b >= 0) path = [s, [b ? .28 : -.28, 0, 9.3], [b ? .1 : -.1, 0, b ? 9.0 : 9.55], e];
  const len = length(path), l1 = length(path.slice(0, 2)), v = 4.6 + rnd(i) * 1.2;
  if (col) d = kf(t, [[t0, 0], [GO + .62, l1], [GO + 1.0, l1], [GO + 1.0 + (len - l1) / 5.4, len]], (u) => u); else if (b >= 0) d = kf(t, [[GO + .1, 0], [QT.bump, l1], [QT.bump + .4, l1], [QT.bump + .4 + (len - l1) / 5, len]], (u) => u); else d = clamp((t - t0) / (len / v)) * len;
  const p = along(path, d), run = d > 0 && d < len && !(b >= 0 && t > QT.bump && t < QT.bump + .4) && !(col && t > GO + .62 && t < GO + 1.0), there = d >= len, tA = there ? 1 : 0, hit = b >= 0 && t > QT.bump, arrive = GO + 1.1 + rnd(i + 3) * .5, point = tw(t, arrive, arrive + .25) * (1 - tw(t, arrive + .7, arrive + 1.0)) * (i % 3 === 0 ? 1 : 0), dizzy = b >= 0 && t > QT.bump && t < QT.bump + .4, doubt = col && t > GO + .62 && t < GO + 1.0;
  // while the question is asked: backs to us, looking up at the signs, at whichever is lit
  const look = t < QT.up[0] ? 0 : t < QT.up[1] ? BX[0] : t < QT.up[2] ? BX[1] : BX[2], turn = Math.PI + clamp((s[0] - look) / 5, -.75, .75) + (rnd(i) - .5) * .25;
  // before the question: running from their seats in the building to the square
  const f = FLOOR[G0 + FROM[i]], ou = tw(t, OUT0 + rnd(i) * .4, OUT0 + 1.15 + rnd(i) * .5, (u) => u), coming = ou < 1, look0 = { ...f, hair: f.hair === 'side' ? 'crop' : f.hair } as Person;
  if (coming) return { ...look0, ...idle(t, i + 2), x: mix(f.x, s[0], ou), y: mix(f.y, 0, ou), z: mix(f.z, s[2], ou), s: mix(.82, 1, ou), yaw: ou > 0 ? Math.atan2(s[0] - f.x, 9) : f.yaw, walk: ou > 0 ? ou * 40 + i : undefined, lean: ou > 0 ? .16 : 0, mouth: 'grin', glow: 0 };
  return { ...look0, glow: 0, dim: 0, ...who(1, p.x, p.y + (run ? 0 : point > 0 ? .06 * Math.abs(Math.sin(t * 11)) : 0), p.z, idle(t, i + 2), { s: 1, yaw: t < t0 ? turn : there ? (rnd(i + 5) - .5) * .5 : dizzy ? (b ? -1 : 1) : doubt ? .5 * Math.sin((t - GO) * 14) : face(p.dir) + (Math.abs(p.dir) > 2 ? Math.sign(p.dir || 1) * .6 : 0), walk: run ? d * 7 : undefined, lean: run ? .2 : dizzy ? -.2 : 0, gy: t < t0 ? 1 : there ? .15 : 0, aL: point > 0 ? [mix(.3, 2.95, point), .2] : undefined, aR: run ? undefined : point > 0 ? [mix(.3, 2.95, point), .2] : [.2, .3], hair: look0.hair, hairColor: look0.hairColor, cloth: look0.cloth, glasses: look0.glasses, mouth: dizzy || doubt ? 'o' : run ? 'grin' : 'smile', brow: dizzy ? -.7 : undefined, eye: dizzy || doubt ? 1.3 : 1, squash: 1 - .28 * (hit ? Math.exp(-(t - QT.bump) * 9) : 0) + .06 * jolt(t, tA ? arrive : 1e9, 3, 5) }) };
}
/** the rest of the ground floor: runs off both sides of the frame */
const others = (t: number): Person[] => FLOOR.slice(G0).flatMap((p, k) => { if (FROM.includes(k) || k === PIPSEAT) return []; const u = tw(t, OUT0 + rnd(k + 5) * .5, OUT0 + 1.5 + rnd(k + 5) * .4, (v) => v), side = p.x < 0 ? -1 : 1; if (u >= 1) return []; return [{ ...p, ...idle(t, k), glow: 0, dim: 0, mouth: 'smile' as const, x: p.x + side * 9 * u, z: p.z + 3.2 * Math.min(1, u * 2), yaw: u > 0 ? side * 1.15 : p.yaw, walk: u > 0 ? u * 50 + k : undefined, lean: u > 0 ? .16 : 0 }]; });
/** Pip can't decide: first B, then C, and finally a shrug between two signs */
const PIPW = [GO + .05, GO + .85, GO + 1.25, GO + 1.85, GO + 2.1, GO + 2.5];
const pipQ = (t: number): Person => { const s: P3 = [.3, 0, 10.9], home = FLOOR[G0 + PIPSEAT], ou = tw(t, OUT0 + .1, OUT0 + 1.6, (u) => u); if (ou < 1) return who('pip', mix(home.x, s[0], ou), 0, mix(home.z, s[2], ou), idle(t, 1), { s: mix(.82, 1.04, ou), yaw: ou > 0 ? -.2 : 0, walk: ou > 0 ? ou * 44 : undefined, lean: ou > 0 ? .16 : 0, mouth: 'grin' }); const x = kf(t, [[PIPW[0], s[0]], [PIPW[1], .15], [PIPW[2], .15], [PIPW[3], 3.0], [PIPW[4], 3.0], [PIPW[5], 1.66]], (u) => u), z = kf(t, [[PIPW[0], s[2]], [PIPW[1], 9.35]], (u) => u), run = (t > PIPW[0] && t < PIPW[1]) || (t > PIPW[2] && t < PIPW[3]) || (t > PIPW[4] && t < PIPW[5]), dir = t < PIPW[1] ? 3.0 : t > PIPW[2] && t < PIPW[3] ? 1.15 : t > PIPW[4] && t < PIPW[5] ? -1.15 : 0, sh = tw(t, PIPW[5] + .02, PIPW[5] + .2), look = t >= PIPW[5] ? .8 * Math.sin((t - PIPW[5]) * 9) : t > PIPW[1] && t < PIPW[2] ? (t < PIPW[1] + .2 ? 0 : .9) : t > PIPW[3] ? -.9 : 0;
  return who('pip', x, 0, z, idle(t, 1), { s: 1.04, yaw: t < PIPW[0] ? Math.PI - .1 : dir || .35 * look, walk: run ? (x + z) * 7 : undefined, lean: run ? .16 : 0, gx: look, gy: t < PIPW[0] ? 1 : run ? 0 : .6, aL: run ? undefined : [mix(.2, .95, sh), mix(.28, .95, sh)], aR: run ? undefined : t > PIPW[1] && t < PIPW[2] ? [2.2, -.3] : [mix(.2, .95, sh), mix(.28, .95, sh)], mouth: sh > .5 ? 'grin' : run ? 'o' : 'flat', brow: sh > .5 ? -.35 : -.5, tilt: .12 * sh }); };
const FAR: Cam = { x: 0, y: 4.7, z: 0, yaw: -4, pitch: 6, dist: 32 }, NEAR: Cam = { x: 0, y: 1.42, z: 8, yaw: 0, pitch: 6, dist: 13.3 };
export const C11: ShotFn = (t) => {
  const T = QT, y = Math.round(mix(0, 100, tw(t, at('P08', 'that'), at('P08', 'years', 1, true), (u) => u))), up = T.up.map((a) => back(clamp((t - a) / .36))), on = T.say.map((a, i) => tw(t, a, a + .15) * (i < 2 ? mix(1, .3, tw(t, T.up[i + 1], T.up[i + 1] + .3)) : 1)), last = t > T.end - 3.4 ? 1 : 0; void last;
  // the people in the building keep changing and the scores are blurred: nobody glows or turns gray, so the answer isn't given away
  const seen = towerPeople('best', Math.floor(Math.min(y, 100) * .45), 0, 0, 1, false).map((p): Person => ({ ...p, glow: 0, mouth: 'smile' })).map((p, i) => busy(p, t, i)), pull = tw(t, T.where - .2, T.up[0] + .1);
  return { cam: lerpCam({ ...FAR, yaw: mix(-7, -1, tw(t, T.a, T.where, (u) => u)), dist: mix(33, 28.5, tw(t, T.a, T.where, (u) => u)) }, NEAR, pull), sc: { tone: 'day', props: [...plaza(t, up, on), ...T.up.flatMap((a, i) => [...dust(t, a + .12, BX[i] - .75, 0, BZ + .3, 6, .8, .6, i), ...dust(t, a + .12, BX[i] + .75, 0, BZ + .3, 6, .8, .6, i + 9)])], people: t < OUT0 ? seen : [...seen.slice(0, G0), ...others(t), ...PICK.map((_, i) => runner(i, t)), pipQ(t)], shadowR: mix(12, 7.5, pull), glow: .8 }, over: <><Label text="YEAR" mono={String(y)} o={1 - tw(t, T.where + .3, T.where + .6)} /><Badge kind="model" text="Our model" o={1 - tw(t, T.where + .3, T.where + .6)} /></> };
};
export const C12: ShotFn = (t) => {
  const T = QT, u = clamp((t - T.bar) / (T.end - .12 - T.bar)), on = [.3, .3, 1].map((v) => mix(v, .85, tw(t, G.a, G.a + .3)));
  return { cam: { ...NEAR, dist: mix(13.3, 12.9, tw(t, G.a, G.b)) }, sc: { tone: 'day', props: [...plaza(t, [1, 1, 1], on), ...dust(t, T.bump, 0, .45, 9.3, 9, .7, .5, 3)], people: [...FLOOR.slice(0, G0).map((p): Person => ({ ...p, glow: 0, mouth: 'smile' })), ...PICK.map((_, i) => runner(i, t)), pipQ(t)], shadowR: 7.5 },
    over: <div style={{ position: 'absolute', left: 560, top: 884, width: 800, height: 16, borderRadius: 8, background: 'rgba(18,22,29,.8)', opacity: tw(t, T.bar - .1, T.bar + .1) }}><div style={{ width: `${100 * u}%`, height: 16, borderRadius: 8, background: C.ink }} /></div> };
};
/* C34: the answer. The same crowd in the same places: those under B jump, those under A and C sigh; Pip walks over to B, doesn't jump, and looks up at the building */
export const C34T = (() => { const s = shot('C34'), b = at('P19', 'b'); return { ...s, b, step: b + .5, there: b + 1.15, worst: at('P19', 'worst'), meet: at('P19', 'workers', 2), sink: at('P19', 'worst') - .62, tired: b + 1.9 }; })();
export const C34: ShotFn = (t) => {
  const T = C34T, yes = tw(t, T.b - .04, T.b + .1), look = tw(t, T.worst - .2, T.worst + .3), on = [mix(.85, .18, yes), 1, mix(.85, .18, yes)], lit = [1, 1.12, 1].map((v, i) => (i === 1 ? mix(1, v, yes) : mix(1, .5, yes)));
  const crowd = PICK.map((c, i): Person => { const p = runner(i, G.b - .01), w = c === 1, sd = rnd(i + 11), q: Person = { ...p, ...idle(t, i + 2), walk: undefined, lean: 0, y: SLOT[i][1], x: SLOT[i][0], z: SLOT[i][2], yaw: (rnd(i + 5) - .5) * .5, brow: undefined, eye: 1, mouth: 'smile', aL: [.2, .3], aR: [.2, .3], gx: idle(t, i).gx, gy: .15 };
    // waiting for the answer: on tiptoe, looking left and right
    if (t < T.b) return { ...q, gx: Math.sin(t * 3 + i * 2) * .8, y: q.y + .03 * Math.abs(Math.sin(t * 7 + i)), yaw: q.yaw! + .3 * Math.sin(t * 3 + i * 2) };
    const s = t - T.b - sd * .12, calm = tw(t, T.tired, T.tired + .5); if (w) { const h = Math.abs(Math.sin(Math.max(0, s) * 8.2)) * (1 - calm); return { ...q, y: q.y + .34 * h, squash: 1 + .1 * h - .06 * (1 - h) * (1 - calm), aL: [mix(2.95, .3, look * calm), .3 + .25 * Math.sin(t * 16 + i) * (1 - calm)], aR: [mix(2.95, .3, look * calm), .3 - .25 * Math.sin(t * 16 + i) * (1 - calm)], mouth: look > .6 ? 'o' : 'grin', yaw: mix(q.yaw!, Math.PI * .8 * (q.x < 0 ? -1 : 1), look), gy: mix(.2, 1, look) }; }
    const sag = tw(s, .1, .55) * (1 - .4 * look); return { ...q, squash: 1 - .1 * sag, lean: .16 * sag, gy: mix(-.9 * sag, .6, look), mouth: s < .3 ? 'o' : sd > .5 ? 'frown' : 'flat', brow: -.6, tilt: (sd - .5) * .3 * sag, aL: [.05, .06], aR: sd > .6 && s > .3 ? [2.7, -.35] : [.05, .06], gx: (BX[1] - q.x) / 4 * (1 - sag * .5), yaw: mix(q.yaw!, clamp(-q.x / 3, -.8, .8), sag) }; });
  const sink = tw(t, T.sink, T.sink + .5, (u) => u * u), both = 1 + .1 * Math.max(0, jolt(t, T.meet + .5, 1.6, 3));
  const x = kf(t, [[T.step, 1.66], [T.there, 1.12]], (u) => u), mv = t > T.step && t < T.there, up = tw(t, T.there, T.there + .35), pip = who('pip', x, 0, mix(9.35, 9.2, up), idle(t, 1), { s: 1.04, walk: mv ? x * 12 : undefined, yaw: t < T.step ? -.35 * yes : mv ? -1.1 : mix(-1.1, -2.55, up), gx: mv ? -.5 : -.3, gy: mix(.2, 1, up), aL: [.2, .25], aR: up > .5 ? [.25, .2] : [mix(.95, .25, yes), mix(.95, .25, yes)], mouth: up > .3 ? 'flat' : yes > .5 ? 'o' : 'flat', brow: -.45, lean: -.08 * up });
  const cam = lerpCam(lerpCam({ ...NEAR, dist: 12.9 }, { ...NEAR, y: 1.5, dist: 12.4 }, tw(t, T.a, T.tired)), { x: .75, y: 1.42, z: 8, yaw: -2, pitch: 3, dist: 10.3 }, tw(t, T.worst - .7, T.b + 5.4));
  return { cam, sc: { tone: 'day', props: [...plaza(t, [1 - sink, 1, 1 - sink], on, lit), ...PICK.flatMap((c, i) => (c === 1 ? [0, 1, 2, 3].flatMap((k) => dust(t, T.b + .38 * (k + 1), SLOT[i][0], 0, SLOT[i][2] + .1, 4, .35, .35, i + k)) : []))], people: [...FLOOR.slice(0, G0).map((p, i): Person => busy({ ...p, glow: 0, dim: i >= 38 ? .75 * look : 0, mouth: i >= 38 && look > .5 ? 'flat' : 'smile' }, t, i)), ...crowd, pip], shadowR: 7.5, glow: .8 },
    over: <div style={{ position: 'absolute', right: 96, top: 96, display: 'grid', gridTemplateColumns: 'auto auto', columnGap: 44, alignItems: 'baseline', opacity: tw(t, T.worst - .05, T.worst + .1), background: 'rgba(18,22,29,.9)', border: `2px solid ${C.line}`, borderRadius: 24, padding: '18px 44px 26px', color: C.ink }}>
      {([['bosses', T.worst - .05], ['workers', T.meet - .15]] as const).map(([w, a]) => [<span key={w} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 68, opacity: tw(t, a, a + .1) }}>{w}</span>, <span key={w + 1} style={{ fontFamily: MONO, fontWeight: 600, fontSize: 150, lineHeight: 1.12, opacity: tw(t, a, a + .1), transform: `scale(${(back(clamp((t - a) / .22)) || .01) * both})` }}>5.9</span>])}</div> };
};
void outQ; void STEP; 
