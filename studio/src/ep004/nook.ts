/** Pip's corner of the building: the workshop on the ground floor + the boss's place right above. Half the film happens here, so every position is a constant and shots only change people and moving things. */
import type { Prop } from './world.ts';
export const UP = 2.62;                                   // the floor of the boss's level
export const AT = { pip: [-.55, 0, .1], bench: [-.55, 0, -.42], quiet: [-3.15, 0, -.45], mabel: [2.05, 0, .1], bench2: [2.05, 0, -.42], chair: [-.35, UP, -.35], desk: [-.35, UP, .2], phone: [.2, UP + .6, .22], plant: [-2.5, UP, -.5], stairUp: [1.7, UP, -.6], basket: [.72, 0, .25], door: [3.4, 0, -.2] } as const;
export interface NookState { chairTurn?: number; ring?: number; t?: number; phoneOff?: boolean; basketY?: number; basket?: Prop[]; plant?: number; benchX?: number; spin?: number; upWarm?: number; sign?: boolean; noChair?: boolean; month?: string; wheel2Back?: boolean; benches?: number[]; spins?: number[]; sink?: number; win?: string; noBasket?: boolean; noPlant?: boolean; day?: boolean; noLeftWin?: boolean; noToolbox?: boolean }
export function nook(o: NookState = {}): { props: Prop[]; lamps: [number, number, number, number, string?][] } {
  const bx = o.benchX ?? AT.bench[0], by = o.basketY ?? UP + .15, warm = o.upWarm ?? 1, bs = o.benches ?? [bx, AT.bench2[0]];
  const props: Prop[] = [
    { k: 'room', w: 8.4, h: 2.46, d: 3, wall: o.day ? '#7389A2' : '#4C5B70', base: o.day ? '#5A6E86' : '#3D495B', floor: o.day ? '#937961' : '#7C6450' },
    { k: 'room', y: UP, w: 8.4, h: 2.3, d: 3, wall: o.day ? (warm > .5 ? '#A29278' : '#8A8C90') : warm > .5 ? '#6A6156' : '#565A62', base: o.day ? (warm > .5 ? '#85745D' : '#6F7278') : warm > .5 ? '#574D44' : '#474B53', floor: o.day ? '#917359' : '#7A5F49' },
    { k: 'room', y: UP * 2, w: 8.4, h: 2.3, d: 3, wall: '#545766', floor: '#6E5A49' },
    ...[...(o.noLeftWin ? [] : [[-2.95, 1.45]]), [3.05, 1.45], [.98, UP + 1.4], [-3.2, UP + 1.4]].map(([x, y]) => ({ k: 'window', x, y, z: -1.46, ...(o.win ? { c: o.win } : {}) })),
    { k: 'pegboard', x: -.55, y: 1.5, z: -1.45 }, { k: 'shelf', x: 1.55, y: 1.72, z: -1.32, s: .95 }, { k: 'bike', x: 1.5, y: 1.0, z: -1.35, s: .72, c: '#5F7F9E' },
    ...bs.map((x) => ({ k: 'pendant', x, y: 1.98, z: .1 })), { k: 'pendant', x: -.35, y: UP + 1.9, z: .1, on: warm },
    ...bs.flatMap((x, i) => [{ k: 'bench', x, z: AT.bench[2] }, { k: 'stand', x, y: .6, z: AT.bench[2] }, { k: 'wheel', x, y: 1.06, z: AT.bench[2], yaw: x === AT.bench2[0] && o.wheel2Back !== false ? .5 : 0, spin: o.spins?.[i] ?? (i ? .4 : o.spin ?? 0) }]), ...(o.noToolbox ? [] : [{ k: 'toolbox', x: bx + .62, y: .6, z: AT.bench[2] + .05, s: .8 }]),
    { k: 'desk', x: AT.desk[0], y: UP, z: AT.desk[2] - .1 }, { k: 'phone', x: AT.phone[0], y: AT.phone[1], z: AT.phone[2] - .1, ring: o.ring ?? 0, t: o.t ?? 0, off: o.phoneOff },
    { k: 'sign', x: -1.4, y: UP + 1.42, z: -1.42, w: .84, h: .6, text: o.month ?? 'DEC', bg: '#CFC4AF', fg: '#2B2F37', size: .46 }, { k: 'block', x: -1.4, y: UP + 1.72, z: -1.4, w: .9, h: .11, d: .05, c: '#8C4A3C' },   // the calendar: between the two windows, where nobody can block it
    ...(o.noPlant ? [] : [{ k: 'plant', x: AT.plant[0], y: UP, z: AT.plant[2], grow: o.plant ?? .5, s: 1.7 }]), { k: 'stairs', x: AT.stairUp[0], y: UP, z: AT.stairUp[2], n: 9, dx: 2.3, h: 2.44 },
    ...(o.noBasket ? [] : [{ k: 'basket', x: AT.basket[0], y: by, z: AT.basket[2] + .95, rope: Math.max(.2, UP * 2 - .3 - by - .62) }]), ...(o.basket ?? []).map((p) => ({ ...p, x: AT.basket[0] + (p.x ?? 0), y: by + .1 + (p.y ?? 0), z: AT.basket[2] + .95 + (p.z ?? 0) })),
  ];
  if (!o.noChair) props.push({ k: 'chair', x: AT.chair[0], y: UP, z: AT.chair[2], turn: o.chairTurn ?? 0, sink: o.sink ?? 0, s: 1.05 });
  if (o.sign) props.push({ k: 'post', x: 1.45, y: UP, z: .35 }, { k: 'sign', x: 1.45, y: UP + 1.0, z: .38, w: .92, h: .3, text: 'NEW JOB', bg: '#D9CDB8', fg: '#2B2F37', size: .52 });
  return { props, lamps: [...bs.map((x, i): [number, number, number, number] => [x, 1.75, .45, i ? 4.6 : 5.2]), [-.35, UP + 1.65, .5, 5.6 * warm]] };
}
