/**
 * EP003's lake (three.js): water, lake bed, shore, village, dock, twenty boats, fish dots under water, income crates on the dock.
 * The whole picture is a pure function of the state: the same state always draws the same frame (fish dot and boat positions all come from fixed seeds).
 * Coordinates (meters): lake center at the origin, y up, x right, z toward the viewer. The village and dock are on the far shore (z < 0), facing the camera.
 * Color rules: off-white = fish; amber = income; cyan = our model; lavender = real data; pink = losses only. Boats and houses use neutral colors and never take these.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const W = 1920, H = 1080;
export const RX = 9, RZ = 6; // the lake's semi-axes
export const FISH_PER_DOT = 25, MAX_DOTS = 400, FISHERS = 20;
export interface Cam { x: number; y: number; z: number; yaw: number; pitch: number; dist: number; fov?: number }
/** The lake's state for one frame */
export interface LakeState {
  stock: number;            // stock (fish); dot count = stock / 25
  gear: number[];           // each boat's effort (1 = starting size, up to 4)
  out: number[];            // how far each boat is out on the lake: 0 (at the dock) … 1 (on the lake)
  crates: number;           // crates on the dock (one crate = 10% of the best possible income); can be fractional (the top crate is semi-transparent)
  tone?: Tone;              // color tone for time / place
  agency?: number;          // B: how far the agency building on the shore has risen, 0…1
  inspectors?: { i: number; u: number; a?: number; o?: number }[]; // o = heads for outside boat o (when given, i is ignored) // B: flagged inspection boats heading for boat i (u 0 = at the agency dock, 1 = alongside that boat; a = size 0…1, default 1)
  meeting?: number;         // C: meeting hut by the dock (drawn when given); value = window light brightness 0…1
  lamps?: number[];         // C: small lamp on each boat 0…1 (whose turn it is to keep an eye on the others today)
  cheat?: number[];         // how much each boat is overfishing 0…1: a pink ring under the boat (pink = loss)
  outsiders?: { u: number; cheat?: number; lamp?: number; gear?: number }[]; // outside boats (dark hulls): u 0 = still outside the inlet on the right shore (not visible), 1 = on their own fishing spot
  meetingRise?: number;     // how far the meeting hut has risen from the ground 0…1 (default 1)
  clk?: number;             // seconds, used to make the fish and boats move gently
  fishSize?: number;        // fish dot scale (default 1; thumbnails only, not passed in the film)
}
export type Tone = 'dawn' | 'day' | 'dusk';
const TONES: Record<Tone, { bg: string; land: string; bank: string; water: string; bed: string; key: string; keyI: number; hemiS: string; hemiG: string; hemiI: number }> = {
  dawn: { bg: '#121821', land: '#26302C', bank: '#3A4038', water: '#1C3A4C', bed: '#0B141B', key: '#FFE2C4', keyI: 2.6, hemiS: '#C9D6F2', hemiG: '#3B3A40', hemiI: 1.5 },
  day: { bg: '#12171E', land: '#2A3530', bank: '#43493F', water: '#1E4155', bed: '#0C161D', key: '#FFF3E2', keyI: 3.1, hemiS: '#E6ECFF', hemiG: '#4A4350', hemiI: 1.7 },
  dusk: { bg: '#16141D', land: '#2C2A30', bank: '#47403F', water: '#233448', bed: '#0E1119', key: '#FFC79A', keyI: 2.4, hemiS: '#B9B4E6', hemiG: '#43363A', hemiI: 1.4 },
};
const FLAG = '#6F86A6'; // the agency's flag: neutral gray-blue
export const COL = { fish: '#E9E4DA', amber: '#F5B841', boat: '#8E9BAE', boatTop: '#5B6472', hut: '#5A5F6B', roof: '#7D6A5A', wood: '#6B5A48' };

/** Pseudo-random numbers from a fixed seed */
function rng(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Fish dots: spread evenly across the lake (leaving a margin from the shore), each with a fixed swimming phase */
const FISH = (() => { const r = rng(7), a: { x: number; z: number; ph: number; sp: number; d: number }[] = [];
  while (a.length < MAX_DOTS) { const x = (r() * 2 - 1) * RX * 0.9, z = (r() * 2 - 1) * RZ * 0.88; if ((x / (RX * 0.9)) ** 2 + (z / (RZ * 0.88)) ** 2 > 1) continue; a.push({ x, z, ph: r() * 6.283, sp: 0.15 + r() * 0.25, d: -0.08 - r() * 0.12 }); }
  return a; })();
/** Boats: a fixed "fishing spot" on the lake and a fixed berth at the dock */
export const DOCK = { x: 0, z: -RZ - 0.15, len: 4.2 };
const BOATS = (() => { const r = rng(11), a: { lx: number; lz: number; yaw: number; ph: number; side: number; dz: number }[] = [];
  for (let i = 0; i < FISHERS; i++) {
    let x = 0, z = 0; for (let k = 0; k < 50; k++) { x = (r() * 2 - 1) * RX * 0.78; z = (r() * 2 - 1) * RZ * 0.72; if ((x / (RX * 0.78)) ** 2 + (z / (RZ * 0.72)) ** 2 <= 1 && a.every((b) => Math.hypot(b.lx - x, b.lz - z) > 1.5)) break; }
    const side = i % 2 ? 1 : -1, slot = Math.floor(i / 2); // ten berths on each side of the dock
    a.push({ lx: x, lz: z, yaw: r() * 6.283, ph: r() * 6.283, side, dz: DOCK.z + 0.45 + slot * 0.4 }); // berths 0.4 apart, boats 0.37 wide, no overlap
  } return a; })();
/** Outside boats: enter through the inlet on the right shore; their fishing spots are at least 1.1 m from the villagers' boats */
export const MAX_OUT = 20, MOUTH = { x: RX - 0.4, z: 1.6 };
const OUTB = (() => { const r = rng(31), a: { lx: number; lz: number; yaw: number; ph: number }[] = [];
  for (let i = 0; i < MAX_OUT; i++) { let x = 0, z = 0; for (let k = 0; k < 80; k++) { x = (r() * 2 - 1) * RX * 0.8; z = (r() * 2 - 1) * RZ * 0.74;
      if ((x / (RX * 0.8)) ** 2 + (z / (RZ * 0.74)) ** 2 <= 1 && BOATS.every((b) => Math.hypot(b.lx - x, b.lz - z) > 1.1) && a.every((b) => Math.hypot(b.lx - x, b.lz - z) > 1.1)) break; }
    a.push({ lx: x, lz: z, yaw: r() * 6.283, ph: r() * 6.283 }); } return a; })();
/** Village: a row of small houses on the far shore, one per fisher */
const TREES = (() => { const r = rng(23), a: { x: number; z: number; s: number }[] = [];
  for (let k = 0; a.length < 170 && k < 5000; k++) { const ang = Math.PI * (0.92 + r() * 1.16), rr = 1.32 + r() * 0.9, x = Math.cos(ang) * (RX + 1.4) * rr, z = Math.sin(ang) * (RZ + 1.6) * rr;
    if (Math.abs(x - DOCK.x) < 3.2 && z < 0 && rr < 1.75) continue; // keep the area behind the dock and crates clear
    if (a.some((t) => Math.hypot(t.x - x, t.z - z) < 0.55)) continue; a.push({ x, z, s: 0.75 + r() * 0.6 }); }
  return a; })();
const HUTS = Array.from({ length: FISHERS }, (_, i) => { const k = i % 10, a = Math.PI * (i < 10 ? 1.13 + k * 0.03 : 1.6 + k * 0.03), r = 1.0 + 0.05 * Math.sin(i * 2.3); return { x: Math.cos(a) * (RX + 1.4) * r, z: Math.sin(a) * (RZ + 1.6) * r, yaw: -a - Math.PI / 2 }; });

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
let RES = 1, W3: any = null;
function init() {
  RES = Math.max(1, Math.round((globalThis as any).__ep003Res ?? 1));
  const canvas = document.createElement('canvas');
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W * RES, H * RES, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight('#fff', '#444', 1.5), key = new THREE.DirectionalLight('#fff', 3);
  key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.05;
  const sc = key.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 90;
  key.position.set(-14, 26, 16); key.target.position.set(0, 0, 0); scene.add(hemi, key, key.target);
  const std = (c: string, o: any = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  // shore: one large ground plane with the lake cut out of it; a shallower beach ring around the edge
  const ell = (rx: number, rz: number, n = 128) => { const p = new THREE.Path(); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; i ? p.lineTo(Math.cos(a) * rx, Math.sin(a) * rz) : p.moveTo(Math.cos(a) * rx, Math.sin(a) * rz); } return p; };
  const landS = new THREE.Shape(); landS.moveTo(-60, -60); landS.lineTo(60, -60); landS.lineTo(60, 60); landS.lineTo(-60, 60); landS.lineTo(-60, -60); landS.holes.push(ell(RX + 0.5, RZ + 0.5));
  const land = new THREE.Mesh(new THREE.ShapeGeometry(landS, 64), std('#333')); land.rotation.x = -Math.PI / 2; land.receiveShadow = true;
  const bankS = new THREE.Shape(ell(RX + 0.5, RZ + 0.5).getPoints()); bankS.holes.push(ell(RX, RZ));
  const bank = new THREE.Mesh(new THREE.ShapeGeometry(bankS, 64), std('#444')); bank.rotation.x = -Math.PI / 2; bank.position.y = 0.002; bank.receiveShadow = true;
  // lake bed (slightly sunken, shallow at the edges) and water surface (semi-transparent, so the fish dots show through from below)
  const bed = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ell(RX, RZ).getPoints()), 64), std('#111', { roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = -0.55; bed.receiveShadow = true;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.56, 128, 1, true), std('#222', { side: THREE.BackSide })); wall.scale.set(RX, 1, RZ); wall.position.y = -0.27;
  const water = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ell(RX, RZ).getPoints()), 64), new THREE.MeshStandardMaterial({ color: '#1E4155', roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.5, depthWrite: false }));
  water.rotation.x = -Math.PI / 2; water.position.y = -0.02; water.receiveShadow = true; water.renderOrder = 2;
  // fish dots: small flattened spheres with a faint glow, so they read under water
  const fish = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshStandardMaterial({ color: COL.fish, emissive: COL.fish, emissiveIntensity: 0.9, roughness: 0.6, transparent: true, opacity: 0.92 }), MAX_DOTS);
  fish.renderOrder = 3; // drawn after the water surface to stay off-white (the water writes no depth, so the fish stay at their underwater position)
  fish.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // boats: rounded box hull + light-colored gunwale
  const boatShape = (w: number) => { const s = new THREE.Shape(); s.moveTo(-0.5, -w); s.lineTo(0.18, -w); s.quadraticCurveTo(0.42, -w * 0.8, 0.5, 0); s.quadraticCurveTo(0.42, w * 0.8, 0.18, w); s.lineTo(-0.5, w); s.lineTo(-0.5, -w); return s; };
  const hullG = new THREE.ExtrudeGeometry(boatShape(0.16), { depth: 0.12, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 10 }); hullG.rotateX(-Math.PI / 2); hullG.translate(0, -0.06, 0);
  const deckG = new THREE.ExtrudeGeometry(boatShape(0.1), { depth: 0.02, bevelEnabled: false, curveSegments: 10 }); deckG.rotateX(-Math.PI / 2); deckG.scale(0.86, 1, 1);
  const hull = new THREE.InstancedMesh(hullG, std(COL.boat, { roughness: 0.6 }), FISHERS);
  const deck = new THREE.InstancedMesh(deckG, std(COL.boatTop, { roughness: 0.7 }), FISHERS);
  for (const m of [hull, deck]) { m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
  // dock and village
  const pier = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, DOCK.len), std(COL.wood)); pier.position.set(DOCK.x, 0.08, DOCK.z + DOCK.len / 2 - 0.2); pier.castShadow = pier.receiveShadow = true;
  const huts = new THREE.Group(); for (const h of HUTS) { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.52), std(COL.hut)); body.position.y = 0.21;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.32, 4), std(COL.roof)); roof.position.y = 0.58; roof.rotation.y = Math.PI / 4; for (const m of [body, roof]) { m.castShadow = m.receiveShadow = true; g.add(m); }
    g.position.set(h.x, 0, h.z); g.rotation.y = h.yaw; huts.add(g); }
  // trees (neutral dark green-gray, so they don't take any of the film's colors)
  const treeG = new THREE.ConeGeometry(0.34, 1.0, 7); treeG.translate(0, 0.62, 0);
  const trees = new THREE.InstancedMesh(treeG, std('#2E3B36', { roughness: 0.95 }), TREES.length); trees.castShadow = true;
  TREES.forEach((tr, i) => { M.compose(P.set(tr.x, 0, tr.z), Q.identity(), S.set(tr.s, tr.s * (0.9 + 0.3 * ((i * 37) % 10) / 9), tr.s)); trees.setMatrixAt(i, M); });
  // crates: stacks on the left of the dock, five per column
  const crate = new THREE.InstancedMesh(new RoundedBoxGeometry(0.48, 0.34, 0.48, 2, 0.035), std(COL.amber, { roughness: 0.5, emissive: COL.amber, emissiveIntensity: 0.08 }), 40); crate.castShadow = true; crate.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // overfishing pink ring: a flat ring under the boat (pink = loss), self-lit so it reads on the water
  const ringG = new THREE.TorusGeometry(1, 0.06, 8, 40); ringG.rotateX(Math.PI / 2);
  const ring = new THREE.InstancedMesh(ringG, new THREE.MeshStandardMaterial({ color: '#FF5E7E', emissive: '#FF5E7E', emissiveIntensity: 0.9 }), FISHERS); ring.renderOrder = 4; ring.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // B's agency building: bigger than the fishers' houses, flat roof, a flagpole out front (the flag is a neutral gray-blue, not one of the film's meaningful colors)
  const agency = new THREE.Group(); { const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1.1), std('#6A7280')); body.position.y = 0.45;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 1.25), std('#4A515C')); roof.position.y = 0.94;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8), std('#9AA2AE')); pole.position.set(-1.05, 0.9, 0.5);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.02), std(FLAG)); flag.position.set(-0.76, 1.6, 0.5);
    for (const m of [body, roof, pole, flag]) { m.castShadow = m.receiveShadow = true; agency.add(m); } agency.position.set(AGENCY.x, 0, AGENCY.z); agency.rotation.y = -Math.PI / 2; agency.scale.setScalar(1.35); }
  // inspection boat: dark hull + a small flag
  const insHull = new THREE.InstancedMesh(hullG, std('#3E4A5C', { roughness: 0.6 }), MAX_INSPECT);
  const flagG = new THREE.BufferGeometry().copy(new THREE.BoxGeometry(0.4, 0.24, 0.015)); flagG.translate(0.15, 0.62, 0);
  const mastG = new THREE.CylinderGeometry(0.02, 0.02, 0.75); mastG.translate(-0.05, 0.37, 0);
  const insFlagG = mergeGeometries([flagG, mastG]); const insFlag = new THREE.InstancedMesh(insFlagG, std(FLAG), MAX_INSPECT);
  for (const m of [insHull, insFlag]) { m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
  // C's meeting hut: a size up from the fishers' houses, with a window on the front that lights up
  const meetWin = new THREE.MeshStandardMaterial({ color: '#2A2F38', emissive: LAMP, emissiveIntensity: 0 });
  const meeting = new THREE.Group(); { const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.62, 0.9), std(COL.hut)); body.position.y = 0.31;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.98, 0.5, 4), std(COL.roof)); roof.position.y = 0.87; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.78);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.26), meetWin); win.position.set(0, 0.36, 0.452);
    for (const m of [body, roof]) { m.castShadow = m.receiveShadow = true; } meeting.add(body, roof, win); meeting.position.set(MEETING.x, 0, MEETING.z); }
  // lamps on the boats
  const lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: LAMP, emissive: LAMP, emissiveIntensity: 1.2 }), FISHERS); lamp.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // outside boats: a darker hull, no lamp mount; only appear when outsiders is given
  const outHull = new THREE.InstancedMesh(hullG, std('#4A4540', { roughness: 0.6 }), MAX_OUT), outDeck = new THREE.InstancedMesh(deckG, std('#2E3036', { roughness: 0.7 }), MAX_OUT);
  const outRing = new THREE.InstancedMesh(ringG, ring.material, MAX_OUT), outLamp = new THREE.InstancedMesh(lamp.geometry, lamp.material, MAX_OUT);
  for (const m of [outHull, outDeck]) m.castShadow = true; outRing.renderOrder = 4;
  for (const m of [outHull, outDeck, outRing, outLamp]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; }
  scene.add(land, bank, bed, wall, water, fish, hull, deck, pier, huts, trees, crate, ring, agency, insHull, insFlag, meeting, lamp, outHull, outDeck, outRing, outLamp);
  const camera = new THREE.PerspectiveCamera(24, W / H, 0.5, 400);
  W3 = { canvas, R, scene, hemi, key, land, bank, bed, wall, water, fish, hull, deck, crate, ring, agency, insHull, insFlag, meeting, meetWin, lamp, outHull, outDeck, outRing, outLamp, camera };
}
export function setCamera(cam: THREE.PerspectiveCamera, c: Cam) {
  const p = (c.pitch * Math.PI) / 180, y = (c.yaw * Math.PI) / 180, d = [Math.cos(p) * Math.sin(y), Math.sin(p), Math.cos(p) * Math.cos(y)];
  cam.fov = c.fov ?? 24; cam.position.set(c.x + d[0] * c.dist, c.y + d[1] * c.dist, c.z + d[2] * c.dist); cam.lookAt(c.x, c.y, c.z); cam.updateProjectionMatrix();
}
/** 3D point → 1920×1080 design coordinates (for text overlays) */
export function projector(c: Cam) { const cam = new THREE.PerspectiveCamera(24, W / H, 0.5, 400); setCamera(cam, c); cam.updateMatrixWorld(); const v = new THREE.Vector3();
  return (x: number, y: number, z: number) => { v.set(x, y, z).project(cam); return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }; }; }
export const CRATE_AT = { x: DOCK.x - 1.2, z: DOCK.z - 0.75 };
export const boatLen = (g: number) => 0.42 + 0.3 * Math.max(1, Math.min(4, g));
/** Where boat i is right now (3D coordinates, meters); used by text overlays and inspection boats */
export function boatPose(i: number, st: LakeState) { const clk = st.clk ?? 0, b = BOATS[i], u = Math.max(0, Math.min(1, st.out[i] ?? 0)), L = boatLen(st.gear[i] ?? 1);
  const dx = DOCK.x + b.side * (0.36 + L / 2), bob = 0.012 * Math.sin(clk * 1.7 + b.ph), x = dx + (b.lx - dx) * u + 0.12 * u * Math.sin(clk * 0.21 + b.ph), z = b.dz + (b.lz - b.dz) * u + 0.1 * u * Math.cos(clk * 0.17 + b.ph);
  const yaw = (1 - u) * (b.side > 0 ? Math.PI : 0) + u * (b.yaw + 0.15 * Math.sin(clk * 0.13 + b.ph)); return { x, z, yaw, L, bob }; }
/** Where outside boat k is right now: for u 0–0.25 it sails in from outside the inlet (a = size), then heads to its own fishing spot */
export function outPose(k: number, st: LakeState) { const clk = st.clk ?? 0, b = OUTB[k], o = st.outsiders?.[k], u = Math.max(0, Math.min(1, o?.u ?? 0)), L = boatLen(o?.gear ?? 1.4);
  const a = Math.min(1, u / 0.25), v = Math.max(0, (u - 0.25) / 0.75), sx = MOUTH.x + 1.6 * (1 - a), sz = MOUTH.z + (k % 5) * 0.32 - 0.6, bob = 0.012 * Math.sin(clk * 1.7 + b.ph);
  const x = sx + (b.lx - sx) * v + 0.12 * v * Math.sin(clk * 0.21 + b.ph), z = sz + (b.lz - sz) * v + 0.1 * v * Math.cos(clk * 0.17 + b.ph);
  const yaw = v < 0.6 ? Math.atan2(-(b.lz - sz), b.lx - sx) : b.yaw + 0.15 * Math.sin(clk * 0.13 + b.ph); return { x, z, yaw, L, bob, a }; }
/** B's agency: on the right shore (the village and dock are on the far shore, so this spot is free) */
export const AGENCY = { x: RX + 1.5, z: -1.2 };
export const MAX_INSPECT = 20;
/** C's meeting hut: right of the dock, in the open space between the two rows of houses */
export const MEETING = { x: DOCK.x + 1.9, z: DOCK.z - 1.15 };
const LAMP = '#FFE9B8'; // lamps: warm white, distinct from off-white (fish) and amber (income)
export function draw(target: CanvasRenderingContext2D, cam: Cam, st: LakeState) {
  if (!W3) init();
  const { R, scene, hemi, key, land, bank, bed, wall, water, fish, hull, deck, crate, ring, agency, insHull, insFlag, meeting, meetWin, lamp, outHull, outDeck, outRing, outLamp, camera } = W3, T = TONES[st.tone ?? 'day'], clk = st.clk ?? 0;
  scene.background = new THREE.Color(T.bg); land.material.color.set(T.land); bank.material.color.set(T.bank); water.material.color.set(T.water); bed.material.color.set(T.bed); wall.material.color.set(T.bed);
  hemi.color.set(T.hemiS); hemi.groundColor.set(T.hemiG); hemi.intensity = T.hemiI; key.color.set(T.key); key.intensity = T.keyI;
  // fish dots
  const n = Math.max(0, Math.min(MAX_DOTS, Math.round(st.stock / FISH_PER_DOT)));
  const fz = st.fishSize ?? 1;
  for (let i = 0; i < MAX_DOTS; i++) { const f = FISH[i], a = f.ph + clk * f.sp;
    P.set(f.x + 0.25 * Math.cos(a), f.d, f.z + 0.18 * Math.sin(a * 1.3)); S.set(i < n ? fz : 0, i < n ? 0.55 * fz : 0, i < n ? fz : 0); M.compose(P, Q.identity(), S); fish.setMatrixAt(i, M); }
  fish.count = MAX_DOTS; fish.instanceMatrix.needsUpdate = true;
  // boats: interpolated between the dock and the fishing spot
  for (let i = 0; i < FISHERS; i++) { const { x, z, yaw, L, bob } = boatPose(i, st);
    Q.setFromEuler(E.set(0, yaw, 0)); P.set(x, 0.04 + bob, z); S.set(L, 1, 1); M.compose(P, Q, S); hull.setMatrixAt(i, M); P.y += 0.1; S.set(L, 1, 1); M.compose(P, Q, S); deck.setMatrixAt(i, M);
    const lv = Math.max(0, Math.min(1, st.lamps?.[i] ?? 0)); P.set(x, 0.42 + bob, z); S.setScalar(lv); M.compose(P, Q, S); lamp.setMatrixAt(i, M);
    const c = Math.max(0, Math.min(1, st.cheat?.[i] ?? 0)); P.set(x, 0.0, z); S.set(c > 0 ? (L * 0.5 + 0.35) * (0.6 + 0.4 * c) : 0, 1, c > 0 ? 0.5 * (0.6 + 0.4 * c) : 0); M.compose(P, Q, S); ring.setMatrixAt(i, M); }
  hull.instanceMatrix.needsUpdate = deck.instanceMatrix.needsUpdate = ring.instanceMatrix.needsUpdate = lamp.instanceMatrix.needsUpdate = true;
  // outside boats
  const outs = st.outsiders ?? []; for (const m of [outHull, outDeck, outRing, outLamp]) m.count = outs.length;
  outs.forEach((o, k) => { const { x, z, yaw, L, bob, a } = outPose(k, st); Q.setFromEuler(E.set(0, yaw, 0));
    P.set(x, 0.04 + bob, z); S.set(L * a, a, a); M.compose(P, Q, S); outHull.setMatrixAt(k, M); P.y += 0.1; M.compose(P, Q, S); outDeck.setMatrixAt(k, M);
    const lv = Math.max(0, Math.min(1, o.lamp ?? 0)) * a; P.set(x, 0.42 + bob, z); S.setScalar(lv); M.compose(P, Q, S); outLamp.setMatrixAt(k, M);
    const c = Math.max(0, Math.min(1, o.cheat ?? 0)) * a; P.set(x, 0.0, z); S.set(c > 0 ? (L * 0.5 + 0.35) * (0.6 + 0.4 * c) : 0, 1, c > 0 ? 0.5 * (0.6 + 0.4 * c) : 0); M.compose(P, Q, S); outRing.setMatrixAt(k, M); });
  for (const m of [outHull, outDeck, outRing, outLamp]) m.instanceMatrix.needsUpdate = true;
  meeting.scale.set(1, Math.max(0.001, Math.min(1, st.meetingRise ?? 1)), 1);
  meeting.visible = st.meeting !== undefined; meetWin.emissiveIntensity = 1.4 * Math.max(0, Math.min(1, st.meeting ?? 0));
  // B: agency building (rising from the ground) and inspection boats
  const ag = Math.max(0, Math.min(1, st.agency ?? 0)); agency.visible = ag > 0.001; agency.scale.set(1.35, 1.35 * Math.max(0.001, ag), 1.35);
  const ins = st.inspectors ?? []; for (let k = 0; k < MAX_INSPECT; k++) { const it = ins[k];
    if (!it) { M.compose(P.set(0, -5, 0), Q.identity(), S.set(0, 0, 0)); insHull.setMatrixAt(k, M); insFlag.setMatrixAt(k, M); continue; }
    const tb = it.o !== undefined ? outPose(it.o, st) : boatPose(it.i, st), u = Math.max(0, Math.min(1, it.u)), side = k % 2 ? 1 : -1;
    const ox = Math.cos(tb.yaw + Math.PI / 2) * 0.62 * side, oz = -Math.sin(tb.yaw + Math.PI / 2) * 0.62 * side;
    const hx = AGENCY.x - 1.2 - k * 0.05, hz = AGENCY.z + 0.6 + (k % 5) * 0.35, x = hx + (tb.x + ox - hx) * u, z = hz + (tb.z + oz - hz) * u, yaw = u > 0.5 ? tb.yaw : Math.atan2(-(tb.z - hz), tb.x - hx);
    const a = Math.max(0, Math.min(1, it.a ?? 1)); Q.setFromEuler(E.set(0, yaw, 0)); M.compose(P.set(x, 0.05 + tb.bob, z), Q, S.set(0.95 * a, a, a)); insHull.setMatrixAt(k, M); M.compose(P.set(x, 0.05 + tb.bob, z), Q, S.set(a, a, a)); insFlag.setMatrixAt(k, M); }
  insHull.instanceMatrix.needsUpdate = insFlag.instanceMatrix.needsUpdate = true;
  // crates: 5 per column, stacked leftward from the dock; a top crate that is less than full is scaled down in height
  const full = Math.floor(st.crates), part = st.crates - full; let k = 0;
  for (let i = 0; i < 40; i++) { const col = Math.floor(i / 5), row = i % 5, show = i < full ? 1 : i === full ? part : 0;
    P.set(CRATE_AT.x - col * 0.54, 0.17 * show + row * 0.35, CRATE_AT.z); S.set(show > 0 ? 1 : 0, show, show > 0 ? 1 : 0); M.compose(P, Q.identity(), S); crate.setMatrixAt(k++, M); }
  crate.instanceMatrix.needsUpdate = true;
  setCamera(camera, cam); R.render(scene, camera);
  target.clearRect(0, 0, target.canvas.width, target.canvas.height); target.drawImage(R.domElement, 0, 0, target.canvas.width, target.canvas.height);
}
