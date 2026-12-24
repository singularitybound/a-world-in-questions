/**
 * The 3D world (three.js): cabin, people, bags, brick towers. The picture is a pure function of the state: the same state always draws the same frame.
 * Coordinates (m): x along the cabin, door on the left (x = 0), tail on the right; y up, which is also time (brick towers); z toward the viewer, A seats on the near side.
 * Colours: cream = people; amber = bags; coral = the waiting chain; teal = our model.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CPR, cellAt, depth, type BoardingRun } from '../../../engine/models/boarding.ts';

export { CPR };
export const PITCH = 0.81;
export const TS = 0.0088; // metres of height per second
export const rowX = (row: number) => (row + 0.5) * PITCH;
export const SEAT_Z = [1.39, 0.94, 0.49, -0.49, -0.94, -1.39];
export const COL = { bg: '#12161D', cream: '#EFE7D8', amber: '#F5B841', coral: '#FF5E7E', seat: '#3A475E', floor: '#2A3342', aisle: '#384357', rim: '#465269', shelf: '#4A576F' };
const SHELF_Y = 1.3, SHELF_Z = 1.92;

export interface Cam { x: number; y: number; z: number; yaw: number; pitch: number; dist: number; fov?: number }
export interface PlaneView {
  run: BoardingRun;
  t: number;
  /** sim seconds per frame (motion blur) */
  dt?: number;
  x?: number; y?: number; z?: number;
  sx?: number; sy?: number; sz?: number;
  /** how much the cabin rises with time, 0-1 */
  rise?: number;
  bricks?: boolean;
  cabin?: boolean;
  people?: boolean;
  bags?: boolean;
  /** show the queue outside the door up to x = -gate */
  gate?: number;
  /** the gate area floor */
  hall?: number;
  /** coral tint for passenger n, 0-1 */
  hotPerson?: (n: number) => number;
  hotBrick?: (n: number) => number;
  dimPerson?: (n: number) => number;
  dimBrick?: (n: number) => number;
  hidePerson?: (n: number) => boolean;
  hideBag?: (n: number) => number;
  seatGlow?: (row: number, col: number) => number;
  brickAt?: (n: number, b: Brick) => Brick | null;
  /** show only these rows (small demos) */
  rows?: [number, number];
  shelf?: number;
  /** opacity of the near-side bins (faint by default so they don't hide people) */
  near?: number;
  wings?: number;
  /** override a person's pose (swapping, lining up, etc.) */
  patch?: (n: number, q: Pose) => Pose;
}
export interface Brick { x: number; y: number; z: number; w: number; h: number; d: number; ry?: number }
export const brickOf = (r: BoardingRun, n: number, t = Infinity): Brick | null => {
  const h = Math.min(r.stow[n], t - r.stowAt[n]);
  return h <= 0 ? null : { x: rowX(r.order[n].row), y: r.stowAt[n] * TS, z: 0, w: PITCH * 0.9, h: h * TS, d: 1.5 };
};

// ------------------------------------------------------------------ queue path (outside the door)
const PTS: [number, number][] = [];
{
  const add = (x: number, z: number) => PTS.push([x, z]);
  const arc = (cx: number, cz: number, r: number, a0: number, a1: number) => { const k = 14; for (let i = 0; i <= k; i++) { const a = a0 + ((a1 - a0) * i) / k; add(cx + r * Math.cos(a), cz + r * Math.sin(a)); } };
  add(0, 0); add(-0.35, 0);
  arc(-0.35, 0.6, 0.6, -Math.PI / 2, -Math.PI); // turn out of the door, toward the near side
  add(-0.95, 2.1);
  arc(-1.55, 2.1, 0.6, 0, Math.PI / 2); // jet bridge to the left
  let z = 2.7; const x0 = -6.2, x1 = -15.2, gap = 0.95;
  add(x0, z);
  for (let k = 0; k < 13; k++) {
    const left = k % 2 === 0; add(left ? x1 : x0, z);
    const up = -1; arc(left ? x1 : x0, z + (up * gap) / 2, gap / 2, Math.PI / 2, left ? (Math.PI * 3) / 2 : -Math.PI / 2);
    z += up * gap;
  }
}
const CUM = [0]; for (let i = 1; i < PTS.length; i++) CUM.push(CUM[i - 1] + Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1]));
export function pathAt(s: number): { x: number; z: number; yaw: number } {
  if (s <= 0) return { x: -s, z: 0, yaw: 0 };
  let lo = 0, hi = CUM.length - 1; while (lo < hi - 1) { const m = (lo + hi) >> 1; if (CUM[m] <= s) lo = m; else hi = m; }
  const L = CUM[hi] - CUM[lo] || 1, f = Math.min(1.5, (s - CUM[lo]) / L), dx = PTS[hi][0] - PTS[lo][0], dz = PTS[hi][1] - PTS[lo][1];
  return { x: PTS[lo][0] + dx * f, z: PTS[lo][1] + dz * f, yaw: Math.atan2(dz, -dx) };
}

// ------------------------------------------------------------------ each person's pose at a given moment
const ss = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a || 1e-9))); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
interface Extra { ups: { t0: number; t1: number; slot: number }[][] }
const extraCache = new WeakMap<BoardingRun, Extra>();
function extra(r: BoardingRun): Extra {
  let e = extraCache.get(r); if (e) return e;
  const ups: Extra['ups'] = r.order.map(() => []);
  for (let n = 0; n < r.order.length; n++) if (r.blockers[n]) {
    const s = r.order[n]; let slot = 0;
    for (let k = 0; k < n; k++) { const q = r.order[k]; if (q.row === s.row && (q.col < 3) === (s.col < 3) && depth(q.col) > depth(s.col)) ups[k].push({ t0: r.stowAt[n] + r.stow[n], t1: r.leave[n], slot: slot++ }); }
  }
  e = { ups }; extraCache.set(r, e); return e;
}
export interface Pose { x: number; y: number; z: number; yaw: number; arm: number; lean: number; bx: number; by: number; bz: number; bag: number; byaw: number; scale: number }
export const bagSize = (stow: number) => Math.max(0.72, Math.min(1.5, 0.5 + stow / 24));
export function pose(r: BoardingRun, n: number, t: number, clk = 0): Pose {
  const s = r.order[n], side = s.col < 3 ? 1 : -1, tx = rowX(s.row), sz = SEAT_Z[s.col];
  const sx = tx + 0.02, st = r.stowAt[n], en = st + r.stow[n], lv = r.leave[n], shuffle = lv - en;
  const tin = shuffle > 0.01 ? en + shuffle * 0.32 : lv - 0.05, dur = shuffle > 0.01 ? Math.max(0.9, shuffle * 0.34) : 1.1;
  let x: number, z: number, yaw: number, y = 0, arm = 0, lean = 0;
  if (t < r.arrive[n] - 1e-6) {
    const c = cellAt(r, n, t), d = (c / CPR) * PITCH, p = pathAt(-d);
    x = p.x; z = p.z; yaw = p.yaw; y = 0.035 * Math.abs(Math.sin((d * Math.PI) / 0.27));
    yaw += 0.1 * Math.sin(clk * 1.1 + n * 2.4);
  } else { x = tx; z = 0; yaw = 0; }
  // bags
  let bx = x - Math.cos(yaw) * 0.3, bz = z + Math.sin(yaw) * 0.3, by = 0.02, byaw = yaw;
  if (t >= st) {
    const u = Math.min(1, (t - st) / Math.max(1e-6, r.stow[n]));
    const turn = ss(0, 0.16, u), up = ss(0.14, 0.78, u), slide = ss(0.8, 1, u);
    yaw = mix(0, -side * (Math.PI / 2), turn);
    const wob = Math.sin(u * 34 + n) * 0.03 * up * (1 - slide);
    const slot = ((depth(s.col) + 1) % 3) - 1;
    bx = mix(mix(tx - 0.3, tx, turn), tx + slot * 0.25, slide) + wob; bz = mix(mix(0, side * 0.3, turn), side * SHELF_Z, slide);
    by = mix(0.02, SHELF_Y + 0.16, up) - 0.13 * slide; byaw = mix(0, Math.PI / 2, turn) + wob * 2;
    arm = (0.5 + 2.35 * up) * turn * (1 - ss(0, 1.1, t - en)); lean = 0.1 * Math.sin(u * 17 + n) * up * (1 - slide);
    if (r.stow[n] < 0.01) { bx = tx + slot * 0.25; }
  }
  const w = ss(0, 1, (t - tin) / dur);
  if (w > 0) {
    x = mix(x, sx, w); z = mix(0, sz, w); y = mix(0, 0.17, w) + 0.14 * Math.sin(Math.PI * w); yaw = mix(yaw, side > 0 ? -Math.PI : Math.PI, w);
    for (const q of extra(r).ups[n]) if (t > q.t0 && t < q.t1) {
      const L = q.t1 - q.t0, o = ss(q.t0, q.t0 + L * 0.3, t) * (1 - ss(q.t0 + L * 0.66, q.t1, t));
      x = mix(sx, tx + (q.slot ? -0.4 : 0.44), o); z = mix(sz, 0, o); y = mix(0.17, 0, o) + 0.1 * Math.sin(Math.PI * o); yaw = mix(yaw, side > 0 ? -Math.PI / 2 : Math.PI / 2, o);
    }
    if (w >= 1) yaw += 0.16 * Math.sin(clk * 0.8 + n * 1.9);
  }
  return { x, y, z, yaw, arm, lean, bx, by, bz, bag: 1, byaw, scale: 1 };
}

// ------------------------------------------------------------------ geometry
const paint = (g: any, hex: string) => { const c = new THREE.Color(hex), k = g.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
const strip = (g: any) => { g.deleteAttribute('uv'); return g; };
const merge = (gs: any[]) => mergeGeometries(gs.map(strip));
/** lo: low-poly version for wide shots (under 50 px per person you can't tell, and it has 5x fewer vertices) */
function personGeo(lo = false) {
  const body = new THREE.CapsuleGeometry(0.185, 0.36, lo ? 3 : 8, lo ? 9 : 20); body.translate(0, 0.4, 0);
  const head = new THREE.SphereGeometry(0.17, lo ? 11 : 24, lo ? 8 : 18); head.translate(0, 0.95, 0);
  const eyes = [0.065, -0.065].map((z) => { const e = new THREE.SphereGeometry(0.028, lo ? 5 : 10, lo ? 3 : 8); e.scale(0.6, 1.25, 1); e.translate(0.158, 0.97, z); return paint(e, '#1A1F28'); });
  return merge([paint(body, '#E3D8C4'), paint(head, '#FFFFFF'), ...eyes]);
}
function armGeo(lo = false) { const gs = [0.2, -0.2].map((z) => { const a = new THREE.CapsuleGeometry(0.05, 0.3, lo ? 1 : 6, lo ? 5 : 10); a.translate(0, -0.18, z); return paint(a, '#EDE2CE'); }); return merge(gs); }
function bagGeo(lo = false) {
  const b = new RoundedBoxGeometry(0.2, 0.36, 0.3, lo ? 1 : 4, lo ? 0.03 : 0.045); b.translate(0, 0.2, 0);
  const r1 = lo ? new THREE.BoxGeometry(0.206, 0.025, 0.306) : new RoundedBoxGeometry(0.206, 0.025, 0.306, 2, 0.01); r1.translate(0, 0.28, 0);
  const r2 = r1.clone(); r2.translate(0, -0.14, 0);
  const h = new THREE.TorusGeometry(0.05, 0.013, lo ? 3 : 8, lo ? 5 : 16, Math.PI); h.rotateY(Math.PI / 2); h.translate(0, 0.38, 0);
  return merge([paint(b, '#FFFFFF'), paint(r1, '#C9C9C9'), paint(r2, '#C9C9C9'), paint(h, '#9A9A9A')]);
}
function seatGeo(lo = false) {
  const c = new RoundedBoxGeometry(0.42, 0.13, 0.4, lo ? 1 : 3, lo ? 0.035 : 0.05); c.translate(-0.03, 0.2, 0);
  const b = new RoundedBoxGeometry(0.11, 0.62, 0.4, lo ? 1 : 3, lo ? 0.035 : 0.05); b.rotateZ(-0.12); b.translate(0.24, 0.5, 0);
  const l = new THREE.BoxGeometry(0.26, 0.14, 0.3); l.translate(0.02, 0.07, 0);
  return merge([paint(c, '#FFFFFF'), paint(b, '#FFFFFF'), paint(l, '#8A8A8A')]);
}
const X0 = -1.15, X1 = 30 * PITCH + 0.2;
function hull(x1 = X1, inset = 0, tail = true) {
  const h = 2.22 - inset, s = new THREE.Shape();
  const a = X0 + 0.2 + inset * 0.4;
  s.moveTo(a, -h); s.lineTo(x1, -h);
  if (tail) s.bezierCurveTo(x1 + 1.6, -h, x1 + 2.6, -h * 0.5, x1 + 2.7 - inset, 0).bezierCurveTo(x1 + 2.6, h * 0.5, x1 + 1.6, h, x1, h);
  else { s.lineTo(x1, h); }
  s.lineTo(a, h);
  s.bezierCurveTo(a - 1.2, h, a - 2.2 + inset, h * 0.6, a - 2.3 + inset, 0).bezierCurveTo(a - 2.2 + inset, -h * 0.6, a - 1.2, -h, a, -h);
  return s;
}

const CAP = 1300, BCAP = 2600;
export const W = 1920, H = 1080;
/** Canvas pixels = design size x RES. In the film, Stage sets it from the device pixel ratio (at Remotion scale 2 the 3D really draws 3840x2160, not an upscaled 1080p);
 *  the web page leaves it at 1 (it scales the 1920x1080 canvas to fit). Fixed before the first draw. */
export let RES = 1; let RW = W, RH = H;
let W3: any = null;
function init() {
  RES = Math.max(1, Math.round((globalThis as any).__ep002cRes ?? 1)); RW = W * RES; RH = H * RES;
  const canvas = document.createElement('canvas');
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(RW, RH, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(COL.bg);
  const hemi = new THREE.HemisphereLight('#E6ECFF', '#4A4350', 1.75);
  const key = new THREE.DirectionalLight('#FFF3E2', 3.3); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025; key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#9DB7FF', 0.75);
  scene.add(hemi, key, key.target, rim, rim.target);
  const mat = (o: any = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, ...o });
  const inst = (g: any, m: any, cap: number, cast = true) => { const im = new THREE.InstancedMesh(g, m, cap); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, new THREE.Color()); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im; };
  const people = inst(personGeo(), mat(), CAP), arms = inst(armGeo(), mat(), CAP), bags = inst(bagGeo(), mat({ roughness: 0.45 }), CAP), seats = inst(seatGeo(), mat({ roughness: 0.8 }), CAP);
  const lods = [[people, personGeo(true)], [arms, armGeo(true)], [bags, bagGeo(true)], [seats, seatGeo(true)]].map(([m, lo]: any) => ({ m, hi: m.geometry, lo }));
  const bg = strip(paint(new RoundedBoxGeometry(1, 1, 1, 1, 0.02), '#FFFFFF'));
  const bricks = inst(bg, mat({ roughness: 0.55 }), BCAP);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.42 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // cabin shell, one per plane
  const shells: any[] = [];
  const std = (c: string, o: any = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(hull(), { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 32 }), std(COL.rim));
    slab.rotation.x = Math.PI / 2; slab.position.y = -0.045; slab.castShadow = slab.receiveShadow = true;
    const inner = new THREE.Mesh(new THREE.ShapeGeometry(hull(X1, 0.16), 32), std(COL.floor)); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.002; inner.receiveShadow = true;
    const aisle = new THREE.Mesh(new THREE.PlaneGeometry(30 * PITCH + 0.95, 0.56), std(COL.aisle)); aisle.rotation.x = -Math.PI / 2; aisle.position.set(15 * PITCH - 0.47, 0.006, 0); aisle.receiveShadow = true;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 0.9), std(COL.floor)); bridge.position.set(-0.95, -0.051, 2.3); bridge.receiveShadow = true;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.11, 2.0), std(COL.aisle)); door.position.set(-0.95, -0.05, 2.15); door.receiveShadow = true;
    const hall = new THREE.Mesh(new RoundedBoxGeometry(11.4, 0.16, 13.2, 3, 0.07), std('#222A37', { transparent: true })); hall.position.set(-10.7, -0.09, -2.95); hall.receiveShadow = true;
    const shelfM = std(COL.shelf, { transparent: true });
    const nearM = std(COL.shelf, { transparent: true, depthWrite: false });
    const sh = [1, -1].map((k) => { const m = new THREE.Mesh(new RoundedBoxGeometry(30 * PITCH, 0.05, 0.4, 2, 0.02), k > 0 ? nearM : shelfM); m.position.set(15 * PITCH, SHELF_Y - 0.0, k * SHELF_Z); m.castShadow = k < 0; m.receiveShadow = true; return m; });
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, SHELF_Y, 0.04), shelfM, 31); const M = new THREE.Matrix4(); for (let k = 0; k < 31; k++) { M.makeTranslation(k * PITCH, SHELF_Y / 2, -2.08); posts.setMatrixAt(k, M); }
    const ws = new THREE.Shape(); ws.moveTo(9.2, 0); ws.lineTo(13.6, 9.6); ws.bezierCurveTo(13.9, 10.1, 15, 10.1, 15.1, 9.6); ws.lineTo(15.2, 0); ws.lineTo(9.2, 0);
    const ts2 = new THREE.Shape(); ts2.moveTo(24.6, 0); ts2.lineTo(26.4, 3.2); ts2.bezierCurveTo(26.6, 3.5, 27.2, 3.5, 27.2, 3.2); ts2.lineTo(26.9, 0); ts2.lineTo(24.6, 0);
    const wing = new THREE.Group(); for (const sh2 of [ws, ts2]) for (const k of [1, -1]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, { depth: 0.1, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.04, bevelSegments: 3 }), std('#333E50')); m.rotation.x = Math.PI / 2; m.scale.y = k; m.position.set(0, -0.14, k * (sh2 === ws ? 2.1 : 1.3)); m.receiveShadow = true; wing.add(m); }
    const slabS = new THREE.Mesh(new RoundedBoxGeometry(1, 0.16, 3.2, 3, 0.05), std(COL.floor)); slabS.position.y = -0.085; slabS.receiveShadow = true;
    const aisleS = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.56), std(COL.aisle)); aisleS.rotation.x = -Math.PI / 2; aisleS.position.y = 0.006; aisleS.receiveShadow = true;
    const full = [slab, inner, aisle, bridge, door, ...sh, posts];
    g.add(...full, hall, wing, slabS, aisleS); g.userData = { full, wing, slabS, aisleS, nearM, hall, shelfM, bridge, door, sh, posts, aisle }; scene.add(g); shells.push(g);
  }
  const camera = new THREE.PerspectiveCamera(24, W / H, 0.5, 600);
  const rt = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, samples: 4 }), rt1 = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, samples: 0 });
  const acc = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const vs = 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}';
  const add = new THREE.ShaderMaterial({ uniforms: { m: { value: rt.texture }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'varying vec2 u; uniform sampler2D m; uniform float k; void main(){gl_FragColor=vec4(texture2D(m,u).rgb*k,1.);}', blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
  const out = new THREE.ShaderMaterial({ uniforms: { m: { value: acc.texture } }, vertexShader: vs, depthTest: false, fragmentShader: `varying vec2 u; uniform sampler2D m;
    vec3 sh(vec3 c){ vec3 k=vec3(.72); return mix(c, k+(1.-k)*(1.-exp(-(c-k)/(1.-k))), step(k,c)); }
    void main(){ vec3 c=sh(texture2D(m,u).rgb); vec2 d=(u-.5)*vec2(1.,.8); c*=1.-.55*smoothstep(.25,.75,length(d)); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); gl_FragColor.rgb+=(n-.5)/150.;
}` });
  W3 = { canvas, R, scene, key, rim, people, arms, bags, seats, bricks, shells, camera, rt, acc, quad, qs, qc, add, out, ground, lods, rt1 };
}
export function setCamera(cam: any, c: Cam) {
  const p = (c.pitch * Math.PI) / 180, y = (c.yaw * Math.PI) / 180, d = [Math.cos(p) * Math.sin(y), Math.sin(p), Math.cos(p) * Math.cos(y)];
  cam.fov = c.fov ?? 24; cam.position.set(c.x + d[0] * c.dist, c.y + d[1] * c.dist, c.z + d[2] * c.dist); cam.up.set(-Math.sin(p) * Math.sin(y), Math.cos(p), -Math.sin(p) * Math.cos(y)); cam.lookAt(c.x, c.y, c.z); cam.near = Math.max(0.2, c.dist * 0.05); cam.far = c.dist * 6 + 60; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}
let PC: any = null;
export function projector(c: Cam): (x: number, y: number, z: number) => { x: number; y: number; k: number } {
  PC = new THREE.PerspectiveCamera(24, W / H, 0.5, 600); setCamera(PC, c); const cam = PC, v = new THREE.Vector3();
  return (x, y, z) => { v.set(x, y, z); const dd = v.distanceTo(cam.position); v.project(cam); return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, k: (H / 2) / Math.tan(((c.fov ?? 24) * Math.PI) / 360) / dd }; };
}
export const planeY = (p: PlaneView, t = p.t) => (p.y ?? 0) + (p.rise ?? 0) * Math.min(t, p.run.total) * TS * (p.sy ?? 1) + (p.rise ? 0.2 * Math.min(1, p.rise) : 0);

const cCream = new THREE.Color(COL.cream), cCoral = new THREE.Color(COL.coral), cAmber = new THREE.Color(COL.amber), cBg = new THREE.Color('#1C222C'), cSeat = new THREE.Color(COL.seat), cGlow = new THREE.Color('#F4ECDD');
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3(), CC = new THREE.Color(), M2 = new THREE.Matrix4();
export function draw(target: CanvasRenderingContext2D, cam: Cam, planes: PlaneView[], o: { clk?: number; sub?: number; shadowR?: number; light?: number } = {}) {
  if (!W3) init();
  const { R, scene, key, rim, people, arms, bags, seats, bricks, shells, camera, rt, acc, quad, qs, qc, add, out } = W3;
  setCamera(camera, cam); const far = cam.dist * ((cam.fov ?? 24) / 24) > 30; for (const l of W3.lods) l.m.geometry = far ? l.lo : l.hi;
  const rad = o.shadowR ?? Math.max(3, cam.dist * 0.36), sc = key.shadow.camera;
  const tx = cam.x, ty = cam.y, tz = cam.z; key.target.position.set(tx, ty, tz); key.position.set(tx - 13 - rad * 0.4, ty + 25 + rad, tz + 22 + rad * 0.7); key.target.updateMatrixWorld();
  sc.left = -rad; sc.right = rad; sc.top = rad; sc.bottom = -rad; sc.near = 1; sc.far = 80 + rad * 3; sc.updateProjectionMatrix();
  rim.position.set(tx + 20, ty + 9, tz - 22); rim.target.position.set(tx, ty, tz); rim.target.updateMatrixWorld();
  const maxDt = Math.max(0, ...planes.map((p) => Math.abs(p.dt ?? 0)));
  const N = o.sub ?? Math.max(1, Math.min(12, Math.ceil(maxDt * 4)));
  // with enough samples, jitter the camera by under a pixel each time and accumulate: that is the anti-aliasing, so no MSAA; the shadow map is halved too
  const jit = N >= 6, buf = jit ? W3.rt1 : rt, ms = N >= 3 ? 2048 : 4096; add.uniforms.m.value = buf.texture; if (key.shadow.mapSize.x !== ms) { key.shadow.mapSize.set(ms, ms); key.shadow.map?.dispose(); key.shadow.map = null; }
  R.setRenderTarget(acc); R.setClearColor(0x000000, 0); R.clear();
  for (let k = 0; k < N; k++) {
    let ip = 0, is = 0, ib = 0, ibr = 0;
    shells.forEach((s: any) => { s.visible = false; });
    planes.forEach((p, pi) => {
      const r = p.run, t = Math.max(0, p.t + (p.dt ?? 0) * ((k + 0.5) / N - 0.5) * 0.7), ox = p.x ?? 0, oz = p.z ?? 0, oy = planeY(p, t), sx = p.sx ?? 1, sy = p.sy ?? 1, sz = p.sz ?? 1;
      const rows = p.rows ?? [0, r.p.rows];
      if (p.cabin !== false) {
        const g = shells[pi % shells.length], u = g.userData; g.visible = true; g.position.set(ox, oy, oz); g.scale.set(sx, 1, sz);
        u.hall.visible = (p.hall ?? 0) > 0.01; u.hall.material.opacity = p.hall ?? 0; u.shelfM.opacity = (p.shelf ?? 1) * 0.8; u.nearM.opacity = p.near ?? 0.16;
        const part = !!p.rows; u.full.forEach((m: any) => { m.visible = !part; }); u.slabS.visible = u.aisleS.visible = part; u.wing.visible = (p.wings ?? 0) > 0.01; u.wing.scale.set(1, 1, Math.max(0.01, p.wings ?? 0));
        if (part) { const a = rowX(rows[0]) - 1.1, b = rowX(rows[1] - 1) + 0.6; for (const m of [u.slabS, u.aisleS]) { m.scale.x = b - a; m.position.x = (a + b) / 2; } }
        const gl = Math.max(0.4, Math.min(4.3, (p.gate ?? 3) - 0.95)); u.bridge.scale.x = gl; u.bridge.position.x = -0.95 - gl / 2 + 0.39; u.bridge.position.z = 2.7;
        for (let row = rows[0]; row < rows[1]; row++) for (let c = 0; c < 6; c++) {
          M.makeScale(sx, 1, sz); M.setPosition(ox + rowX(row) * sx, oy, oz + SEAT_Z[c] * sz); seats.setMatrixAt(is, M);
          const gw = p.seatGlow ? p.seatGlow(row, c) : 0; CC.copy(cSeat); if (gw > 0) CC.lerp(cGlow, gw); seats.setColorAt(is++, CC);
        }
      }
      if (p.people !== false) for (let n = 0; n < r.order.length; n++) {
        if (p.hidePerson && p.hidePerson(n)) continue;
        let q = pose(r, n, t, o.clk ?? 0); if (p.patch) q = p.patch(n, q); const gate = p.gate ?? 3, fade = p.patch ? q.scale : q.x < 0 ? ss(-gate - 0.6, -gate + 0.2, q.x) : 1;
        if (fade < 0.02) continue;
        E.set(0, q.yaw, 0); Q.setFromEuler(E); const tall = 0.94 + 0.12 * (((n * 7919) % 97) / 97);
        SC.set(fade, fade * tall, fade); V.set(ox + q.x * sx, oy + q.y, oz + q.z * sz); M.compose(V, Q, SC);
        if (q.lean) { M2.makeRotationX(q.lean); M.multiply(M2); }
        people.setMatrixAt(ip, M);
        const tone = 0.86 + 0.14 * (((n * 3571) % 89) / 89); CC.copy(cCream).multiplyScalar(tone);
        const hot = p.hotPerson ? p.hotPerson(n) : 0; if (hot > 0) CC.lerp(cCoral, hot);
        const dim = p.dimPerson ? p.dimPerson(n) : 0; if (dim > 0) CC.lerp(cBg, dim);
        people.setColorAt(ip, CC);
        M2.makeTranslation(0, 0.72, 0); M.multiply(M2); M2.makeRotationZ(q.arm); M.multiply(M2); arms.setMatrixAt(ip, M); arms.setColorAt(ip, CC); ip++;
        if (p.bags !== false && r.stow[n] > 0.01) {
          const h = p.hideBag ? p.hideBag(n) : 0; if (h >= 1) continue;
          const b = bagSize(r.stow[n]) * fade * (1 - h); E.set(0, q.byaw, 0); Q.setFromEuler(E); SC.set(Math.min(b, 1.15 * fade), b, Math.min(b, 1.2 * fade)); V.set(ox + q.bx * sx, oy + q.by, oz + q.bz * sz); M.compose(V, Q, SC); bags.setMatrixAt(ib, M);
          CC.copy(cAmber); if (dim > 0) CC.lerp(cBg, dim); bags.setColorAt(ib++, CC);
        }
      }
      if (p.bricks) for (let n = 0; n < r.order.length && ibr < BCAP; n++) {
        let b = brickOf(r, n, t); if (p.brickAt) b = p.brickAt(n, b ?? { x: rowX(r.order[n].row), y: r.stowAt[n] * TS, z: 0, w: PITCH * 0.9, h: 0, d: 1.5 });
        if (!b || b.h <= 1e-5) continue;
        E.set(0, b.ry ?? 0, 0); Q.setFromEuler(E); SC.set(b.w * sx, Math.max(0.002, b.h * sy - 0.012), b.d * sz); V.set(ox + b.x * sx, (p.y ?? 0) + (b.y + b.h / 2) * sy, oz + b.z * sz); M.compose(V, Q, SC); bricks.setMatrixAt(ibr, M);
        CC.copy(cAmber).multiplyScalar(0.9 + 0.1 * (((n * 3571) % 89) / 89)); const hot = p.hotBrick ? p.hotBrick(n) : 0; if (hot > 0) CC.lerp(cCoral, hot); const dim = p.dimBrick ? p.dimBrick(n) : 0; if (dim > 0) CC.lerp(cBg, dim); bricks.setColorAt(ibr++, CC);
      }
    });
    for (const [im, c] of [[people, ip], [arms, ip], [bags, ib], [seats, is], [bricks, ibr]] as [any, number][]) { im.count = c; im.visible = c > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    if (jit) camera.setViewOffset(RW, RH, ((k * 0.6180339) % 1) - 0.5, (k + 0.5) / N - 0.5, RW, RH);
    R.setRenderTarget(buf); R.setClearColor(0x000000, 1); R.render(scene, camera);
    quad.material = add; add.uniforms.k.value = 1 / N; R.autoClear = false; R.setRenderTarget(acc); R.render(qs, qc); R.autoClear = true;
  }
  if (jit) camera.clearViewOffset(); quad.material = out; R.setRenderTarget(null); R.render(qs, qc);
  target.drawImage(W3.canvas, 0, 0);
}
