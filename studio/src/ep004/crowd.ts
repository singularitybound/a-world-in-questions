/** Everyone in the building: seats match the model one to one */
import { bad, good, NAMED, seatsAt, type Rule, type Seat } from './data.ts';
import { CAST, extra, type Person } from './people.ts';
import { seatPos } from './world.ts';
export const towerPeople = (rule: Rule, y: number, ox = 0, oy = 0, k = 1, mood = true): Person[] => seated(seatsAt(rule, y), ox, oy, k, mood);
export function seated(rows: Seat[][], ox = 0, oy = 0, k = 1, mood = true): Person[] {
  return rows.flatMap((row, l) => row.map((x, i): Person => { const [px, py, pz] = seatPos('two', l, i), hh = (x.id * 7919) % 97 / 97; const boss = l < 5;
    return { ...(NAMED[x.id] ? CAST[NAMED[x.id]] : extra(x.id, x.age)), x: ox + px * k, y: oy + py * k, z: pz * k, s: .82 * k, yaw: (hh - .5) * .7, glow: boss && good(x.score) ? .8 : 0, dim: mood && boss && bad(x.score) ? .75 : 0, mouth: bad(x.score) ? 'flat' : 'smile', aL: [.2 + hh, .3], aR: [.9 - hh * .6, .3], gx: hh - .5 }; }));
}
