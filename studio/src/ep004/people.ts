/**
 * The little people of episode 4: the channel's pale dots with hands, feet and faces. All drawn as instanced meshes, fast enough for 160 people in a building and several buildings on screen.
 * Every frame is fully determined by Person[] (a pure function). Units: metres; a standing person is about 1.0 tall, with the feet at y.
 * Colour rules: bodies are off-white (the channel's colour for individuals); clothes use muted cloth colours and stay clear of amber / teal / lilac / pink; amber is only for the glow of a good boss.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export type Hair = 'none' | 'cap' | 'swoop' | 'bun' | 'curly' | 'crop' | 'side';
export type Mouth = 'smile' | 'flat' | 'frown' | 'o' | 'grin';
export interface Person {
  x: number; y: number; z: number; yaw?: number; s?: number;
  hair?: Hair; hairColor?: string; cloth?: string; glasses?: boolean; stache?: boolean; apron?: boolean;
  /** arm: [raised front to back, spread outwards], radians; 0 = hanging, 1.6 = straight out in front */
  aL?: [number, number]; aR?: [number, number];
  walk?: number;            // walk phase (radians); omitted = standing
  sit?: number;             // 0 standing … 1 sitting (legs forward)
  lean?: number; tilt?: number; // leaning forward / the whole person tilted (the body is a single bean, the head does not tilt by itself)
  squash?: number;          // 1 = normal; <1 squashed, >1 stretched (jumping, landing)
  mouth?: Mouth; brow?: number; // brow: -1 worried … 1 angry; omitted = no eyebrows
  gx?: number; gy?: number; blink?: number; // gaze; eyes closed 0…1
  eye?: number;             // eye size, 1 = normal; 1.3 when stunned
  fog?: number;             // fog on the glasses 0…1 (judges)
  glow?: number;            // glow of a good boss 0…1
  dim?: number;             // grayed out 0…1 (bad bosses)
}
/** looks of the main characters (hair shape + cloth colour, both different, so they can be told apart on a phone) */
export const CAST = {
  pip: { hair: 'cap', hairColor: '#4E6C96', cloth: '#5D7FAE', apron: true },
  kit: { hair: 'swoop', hairColor: '#8A4B33', cloth: '#6F9A6A' },
  gus: { hair: 'side', hairColor: '#4B4540', cloth: '#7A6A5A', stache: true },
  flo: { hair: 'bun', hairColor: '#2F3440', cloth: '#B4573F' },
  robin: { hair: 'crop', hairColor: '#B08D5E', cloth: '#8D9A5B', glasses: true },
  mabel: { hair: 'curly', hairColor: '#A39A92', cloth: '#97788A', apron: true },
} satisfies Record<string, Partial<Person>>;
const CLOTHS = ['#65758C', '#7C8A6A', '#8C6F62', '#6E7F86', '#857A92', '#94836A', '#5F7A78', '#7B6B74'], HAIRS: Hair[] = ['crop', 'none', 'side', 'curly', 'bun', 'crop', 'swoop', 'cap'], HC = ['#3A3633', '#5A4636', '#77604A', '#2E3440', '#8C7B68', '#A79F96'];
/** extras: the id decides the look, so the same id looks the same in every building */
export function extra(id: number, age = 30): Partial<Person> {
  const h = Math.imul(id + 7, 2654435761) >>> 0, grey = Math.max(0, Math.min(1, (age - 42) / 16));
  const c = new THREE.Color(HC[(h >>> 7) % HC.length]).lerp(new THREE.Color('#E4E0DA'), grey);
  return { hair: HAIRS[(h >>> 3) % HAIRS.length], hairColor: '#' + c.getHexString(), cloth: CLOTHS[(h >>> 12) % CLOTHS.length], glasses: h % 11 === 0 };
}
const lathe = (pts: [number, number][], seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { g.translate(x, y, z); return g; };
const plain = (g: THREE.BufferGeometry) => { const q = g.index ? g.toNonIndexed() : g; return q; };
const merge = (...g: THREE.BufferGeometry[]) => mergeGeometries(g.map(plain));
/** body outline: a bean, wide at the bottom and round on top. cloth is a slightly larger layer over the lower half */
const BODY: [number, number][] = [[0, .13], [.12, .135], [.185, .19], [.212, .3], [.21, .42], [.196, .54], [.19, .64], [.192, .74], [.182, .84], [.15, .92], [.09, .97], [0, .985]];
const shell = (from: number, k: number, cut = 0) => { const s = new THREE.SphereGeometry(.2 * k, 26, 14, 0, Math.PI * 2, 0, Math.PI * from); s.scale(1, 1.1, 1.02); s.rotateX(-cut); return at(s, 0, .79, -.006); };
const GEO: Record<string, () => THREE.BufferGeometry> = {
  body: () => lathe(BODY),
  cloth: () => lathe([[0, .12], [.13, .125], [.2, .185], [.228, .3], [.226, .42], [.211, .5], [.196, .515]]),
  apron: () => { const g = new THREE.CylinderGeometry(.236, .24, .27, 20, 1, true, -.8, 1.6); return at(g, 0, .34, 0); },
  arm: () => { const c = new THREE.CapsuleGeometry(.037, .2, 6, 12); c.translate(0, -.12, 0); return c; },
  hand: () => at(new THREE.SphereGeometry(.053, 16, 12), 0, -.265, 0),
  leg: () => { const c = new THREE.CapsuleGeometry(.047, .09, 6, 12); c.translate(0, -.07, 0); const f = new THREE.SphereGeometry(.062, 14, 10); f.scale(1, .62, 1.35); f.translate(0, -.142, .022); return merge(c, f); },
  eye: () => { const g = new THREE.SphereGeometry(.03, 16, 12); g.scale(1, 1.3, .55); return g; },
  spark: () => new THREE.SphereGeometry(.0095, 8, 6),
  smile: () => { const g = new THREE.TorusGeometry(.044, .0105, 8, 18, Math.PI); g.rotateZ(Math.PI); return g; },
  frown: () => new THREE.TorusGeometry(.036, .0105, 8, 18, Math.PI),
  flat: () => { const g = new THREE.CapsuleGeometry(.0105, .055, 4, 8); g.rotateZ(Math.PI / 2); return g; },
  o: () => { const g = new THREE.SphereGeometry(.03, 14, 10); g.scale(.85, 1.1, .4); return g; },
  grin: () => { const g = new THREE.SphereGeometry(.056, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); g.scale(1, 1, .32); return g; },
  brow: () => { const g = new THREE.CapsuleGeometry(.011, .05, 4, 8); g.rotateZ(Math.PI / 2); return g; },
  glasses: () => { const a = new THREE.TorusGeometry(.052, .0075, 8, 24), b = a.clone(); a.translate(-.066, 0, 0); b.translate(.066, 0, 0); const c = new THREE.CapsuleGeometry(.0065, .03, 4, 6); c.rotateZ(Math.PI / 2); return merge(a, b, c); },
  lens: () => { const a = new THREE.CircleGeometry(.05, 24), b = a.clone(); a.translate(-.066, 0, 0); b.translate(.066, 0, 0); return merge(a, b); },
  stache: () => { const a = new THREE.CapsuleGeometry(.021, .06, 6, 10); a.rotateZ(Math.PI / 2 + .35); a.translate(.04, 0, 0); const b = new THREE.CapsuleGeometry(.021, .06, 6, 10); b.rotateZ(Math.PI / 2 - .35); b.translate(-.04, 0, 0); return merge(a, b); },
  cap: () => { const s = shell(.43, 1.07, .22), b = new THREE.CylinderGeometry(.15, .16, .02, 24); b.scale(1, 1, .9); b.rotateX(-.05); b.translate(0, .885, .165); return merge(s, b); },
  swoop: () => { const s = shell(.42, 1.06, .42), q = new THREE.SphereGeometry(.105, 18, 12); q.scale(1.35, .72, .85); q.rotateZ(-.35); q.translate(.055, .985, .085); const r = new THREE.SphereGeometry(.07, 14, 10); r.scale(1.3, .7, .8); r.translate(-.07, .975, .06); return merge(s, q, r); },
  bun: () => { const s = shell(.45, 1.055, .35), b = new THREE.SphereGeometry(.098, 18, 14); b.translate(0, 1.085, -.04); return merge(s, b); },
  curly: () => { const g: THREE.BufferGeometry[] = [shell(.42, 1.03, .35)]; for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2 * 2.4, r = .06 + .13 * (i / 15), s = new THREE.SphereGeometry(.068, 12, 9); s.translate(Math.cos(a) * r, 1.0 - .1 * (i / 15), Math.sin(a) * r - .035); g.push(s); } return merge(...g); },
  crop: () => shell(.41, 1.05, .32),
  side: () => { const g: THREE.BufferGeometry[] = []; for (const k of [-1, 1]) { const s = new THREE.SphereGeometry(.075, 14, 10); s.scale(.5, 1, 1.25); s.translate(k * .183, .79, -.045); g.push(s); } const b = new THREE.SphereGeometry(.09, 14, 10); b.scale(1.7, .75, .5); b.translate(0, .765, -.165); g.push(b); return merge(...g); },
  glow: () => { const g = new THREE.CircleGeometry(.62, 48); return g; },
};
const DARK = '#23262D', MAX = 1400, PAIR = new Set(['arm', 'hand', 'leg', 'eye', 'spark', 'brow']), cap = (k: string) => MAX * (PAIR.has(k) ? 2 : 1);
const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, r = g.createRadialGradient(128, 128, 8, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.4, 'rgba(255,255,255,.38)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); };
/** position of the hand in the world: props held in the hand follow it */
export function hand(p: Person, side: 'L' | 'R', out = .3): [number, number, number] {
  const s = p.s ?? 1, sg = side === 'L' ? -1 : 1, a = (side === 'L' ? p.aL : p.aR) ?? [.05, .22];
  const v = new THREE.Vector3(0, -out, 0).applyEuler(new THREE.Euler(-a[0], 0, sg * a[1])).add(new THREE.Vector3(sg * .2, .52, .015)).multiplyScalar(s).applyEuler(new THREE.Euler(p.lean ?? 0, p.yaw ?? 0, p.tilt ?? 0, 'YXZ'));
  return [p.x + v.x, p.y + v.y, p.z + v.z];
}
export function makePeople(scene: THREE.Scene) {
  const mesh: Record<string, THREE.InstancedMesh> = {}, n: Record<string, number> = {};
  for (const k of Object.keys(GEO)) {
    const face = ['eye', 'smile', 'frown', 'flat', 'o', 'grin', 'brow', 'glasses', 'spark', 'lens'].includes(k);
    const m = k === 'glow' ? new THREE.MeshBasicMaterial({ map: glowTex(), color: '#F5B841', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      : k === 'lens' ? new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .9 }) : k === 'spark' ? new THREE.MeshBasicMaterial({ color: '#FFFFFF' }) : new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: face ? .35 : .78, side: k === 'apron' || k === 'grin' ? THREE.DoubleSide : THREE.FrontSide });
    const im = new THREE.InstancedMesh(GEO[k](), m, cap(k)); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = !face && k !== 'glow'; im.receiveShadow = !face && k !== 'glow';
    im.setColorAt(0, new THREE.Color('#fff')); if (k === 'glow') im.renderOrder = 2; mesh[k] = im; scene.add(im);
  }
  const root = new THREE.Matrix4(), M = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color(), grey = new THREE.Color('#6F747D');
  const put = (k: string, base: THREE.Matrix4, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: [number, number, number], c: string, dim = 0) => {
    const i = n[k]++; if (i >= cap(k)) return; T.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(...s)); M.multiplyMatrices(base, T); mesh[k].setMatrixAt(i, M); mesh[k].setColorAt(i, col.set(c).lerp(grey, dim * .62)); };
  return (people: Person[], glowScale = 1) => {
    for (const k of Object.keys(mesh)) n[k] = 0;
    const head = new THREE.Matrix4(), one: [number, number, number] = [1, 1, 1];
    for (const p of people) {
      const s = p.s ?? 1, q = p.squash ?? 1, sit = p.sit ?? 0, d = p.dim ?? 0, w = p.walk, bob = w === undefined ? 0 : Math.abs(Math.sin(w)) * .035;
      root.compose(P.set(p.x, p.y + (bob - sit * .02) * s, p.z), Q.setFromEuler(E.set(p.lean ?? 0, p.yaw ?? 0, (p.tilt ?? 0) + (w === undefined ? 0 : Math.sin(w) * .05), 'YXZ')), S.set(s / Math.sqrt(q), s * q, s / Math.sqrt(q)));
      const skin = '#EFE9DE', cloth = p.cloth ?? '#6E7F86', hc = p.hairColor ?? '#4B4540';
      if (p.glow) { const g = 1.0 * p.glow * glowScale; head.compose(P.set(p.x, p.y, p.z), Q.identity(), S.set(s, s, s)); put('glow', head, 0, .55, -.32, 0, 0, 0, [1.35, 1.35, 1], '#F5B841'); mesh.glow.setColorAt(n.glow - 1, col.set('#F5B841').multiplyScalar(g)); }
      put('body', root, 0, 0, 0, 0, 0, 0, one, skin, d); put('cloth', root, 0, 0, 0, 0, 0, 0, one, cloth, d);
      if (p.apron) put('apron', root, 0, 0, 0, 0, 0, 0, one, '#D9CDB8', d);
      const sw = w === undefined ? 0 : Math.sin(w) * .75;
      for (const [k, sg] of [['L', -1], ['R', 1]] as const) {
        const a = (k === 'L' ? p.aL : p.aR) ?? [w === undefined ? .05 : -sw * sg * .8, .22];
        put('arm', root, sg * .2, .52, .015, -a[0], 0, sg * a[1], one, cloth, d); put('hand', root, sg * .2, .52, .015, -a[0], 0, sg * a[1], one, skin, d);
        put('leg', root, sg * .085, .16, sit * .1, -sit * 1.45 + sw * sg, 0, 0, one, '#4A4E57', d);
      }
      head.copy(root);
      const gx = (p.gx ?? 0) * .035, gy = (p.gy ?? 0) * .03, open = Math.max(.08, 1 - (p.blink ?? 0));
      for (const sg of [-1, 1]) { const ex = sg * .068 + gx, r = ex / .19; put('eye', head, ex, .765 + gy, .19 * Math.sqrt(Math.max(0, 1 - r * r)) - .006, 0, Math.asin(r), 0, [p.eye ?? 1, open * (p.eye ?? 1), 1], DARK, 0);
        if (open > .5) put('spark', head, ex + .009, .779 + gy, .19 * Math.sqrt(Math.max(0, 1 - r * r)) + .011, 0, 0, 0, one, '#fff');
        if (p.brow !== undefined) put('brow', head, ex * 1.06, .838 + gy + .018 * Math.max(0, -p.brow), .178, -.25, Math.asin(r), sg * p.brow * .42, one, hc, d); }
      const m = p.mouth ?? 'smile', my = .672 + gy * .7;
      if (p.stache) put('stache', head, gx * .7, my + .028, .197, 0, 0, 0, one, hc, d);
      put(m, head, gx * .8, m === 'smile' ? my + .012 : m === 'frown' ? my - .022 : m === 'grin' ? my + .016 : my - (p.stache ? .02 : 0), .189, 0, 0, 0, one, m === 'grin' ? '#8E3B3B' : DARK, 0);
      if (p.glasses) put('glasses', head, gx * .4, .765, .2, 0, 0, 0, one, '#3B4048', 0);
      if (p.glasses && (p.fog ?? 0) > .03) put('lens', head, gx * .4, .765 + .05 * (1 - p.fog!), .208, 0, 0, 0, [1, p.fog!, 1], '#C9D0DA', 0);
      const h = p.hair ?? 'crop'; if (h !== 'none') put(h, head, 0, 0, 0, 0, 0, 0, one, hc, d);
    }
    for (const k of Object.keys(mesh)) { mesh[k].count = Math.min(n[k], cap(k)); mesh[k].instanceMatrix.needsUpdate = true; if (mesh[k].instanceColor) mesh[k].instanceColor!.needsUpdate = true; }
  };
}
