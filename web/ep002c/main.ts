/** "Who Are You Waiting For?" interactive page: the same engine (boarding.ts) and the same 3D renderer (world.ts) as the film. One file, works offline. */
import { board, defaultBoarding, makeOrder, scramble, seatName, stowTimes, type BoardingRun, type Method } from '../../engine/models/boarding.ts';
import { draw, planeY, TS, type Cam } from '../../studio/src/ep002c/world.ts';
import { towerChainPoints } from './chain.ts';
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const cv = $<HTMLCanvasElement>('scene'), ctx = cv.getContext('2d')!, over = $<HTMLCanvasElement>('over').getContext('2d')!;
const st = { method: 'zones' as Method, zones: 5, bag: 12, ignore: 0, seed: 58, chain: false, speed: 150, t: 0, playing: true };
let run: BoardingRun, clk = 0, yaw = -10, pitch = 14, chainU = 0;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function rebuild(restart = true) {
  const p = { ...defaultBoarding, stowMean: st.bag }; let o = makeOrder(st.method, 30, st.seed, st.zones); if (st.ignore) o = scramble(o, st.ignore / 100, st.seed);
  run = board(p, o, st.bag > 0 ? stowTimes(p, st.seed) : new Float64Array(180)); if (restart) { st.t = 0; chainU = 0; st.playing = true; } else st.t = Math.min(st.t, run.total);
  $('groupsRow').style.opacity = st.method === 'zones' ? '1' : '.35'; ($('groups') as HTMLInputElement).disabled = st.method !== 'zones';
  document.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === st.method)));
  $('groupsV').textContent = String(st.zones); $('bagV').textContent = st.bag ? `${st.bag} s` : 'no bags'; $('ignV').textContent = `${st.ignore}%`;
}
const ease = (x: number) => x * x * (3 - 2 * x);
function frame(dt: number) {
  clk += dt; if (st.playing) { st.t = Math.min(run.total, st.t + dt * st.speed); if (st.t >= run.total) st.playing = false; }
  const done = st.t >= run.total; chainU = st.chain && done ? Math.min(1, chainU + dt / 1.4) : st.chain ? 0 : 0;
  const h = st.t * TS, full = run.total * TS, u = ease(Math.min(1, st.t / Math.max(1, run.total * 0.6))), dist = 46 + Math.max(0, full - 6) * 1.5 * u;
  const cam: Cam = { x: 12.6, y: (h + 2.3) * 0.5 + 0.6, z: 0, yaw, pitch, dist: dist + 3 };
  const on = new Map(run.chain.map((c) => [c.n, c.from])), e = ease(chainU);
  draw(ctx, cam, [{ run, t: st.t, dt: st.playing ? Math.min(2.5, st.speed / 60) : 0, rise: 1, bricks: true, gate: 3, hotBrick: (n) => (e > 0 && on.has(n) && on.get(n)! <= e * run.total ? 1 : 0), dimBrick: (n) => (on.has(n) ? 0 : 0.5 * e) }], { clk, sub: st.playing ? 4 : 1, shadowR: 22 });
  over.clearRect(0, 0, 1920, 1080); if (e > 0) { const pts = towerChainPoints(run, cam, e * run.total); for (const [w, a] of [[18, 0.2], [5, 1]]) { over.globalAlpha = a; over.strokeStyle = '#FF5E7E'; over.lineWidth = w; over.lineJoin = 'round'; over.beginPath(); pts.forEach((p, i) => (i ? over.lineTo(p.x, p.y) : over.moveTo(p.x, p.y))); over.stroke(); } over.globalAlpha = 1; }
  $('clock').textContent = mmss(st.t); $('play').textContent = st.playing ? 'Pause' : done ? 'Board again' : 'Play';
  $('result').innerHTML = done ? `Last to sit: <b>${seatName(run.order[run.last])}</b>. ${st.chain ? `They were at the end of a chain of <b class="c">${Math.round(Math.max(1, e * run.chain.length))}</b>.` : 'Who were they waiting for?'}` : '&nbsp;';
  void planeY;
}
document.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => b.addEventListener('click', () => { st.method = b.dataset.m as Method; rebuild(); }));
$('groups').addEventListener('input', (e) => { st.zones = [1, 2, 3, 5, 6, 10, 15, 30][+(e.target as HTMLInputElement).value]; rebuild(); });
$('bag').addEventListener('input', (e) => { st.bag = +(e.target as HTMLInputElement).value; rebuild(); });
$('ign').addEventListener('input', (e) => { st.ignore = +(e.target as HTMLInputElement).value; rebuild(); });
$('play').addEventListener('click', () => { if (st.t >= run.total) { st.t = 0; chainU = 0; st.playing = true; } else st.playing = !st.playing; });
$('skip').addEventListener('click', () => { st.t = run.total; st.playing = false; });
$('seed').addEventListener('click', () => { st.seed = 1 + Math.floor(Math.random() * 9999); rebuild(); });
$('chain').addEventListener('click', () => { st.chain = !st.chain; chainU = 0; $('chain').setAttribute('aria-pressed', String(st.chain)); });
let drag: [number, number] | null = null; const stage = $('stage');
stage.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; stage.setPointerCapture(e.pointerId); }); stage.addEventListener('pointerup', () => { drag = null; });
stage.addEventListener('pointermove', (e) => { if (!drag) return; yaw = Math.max(-60, Math.min(60, yaw - (e.clientX - drag[0]) * 0.2)); pitch = Math.max(4, Math.min(80, pitch + (e.clientY - drag[1]) * 0.2)); drag = [e.clientX, e.clientY]; });
const SITE = {
  videoTitle: 'Why Back-to-Front Boarding Is So Slow',
  videoUrl: 'https://youtu.be/lHWkj_aPjrM',
  codeUrl: 'https://github.com/singularitybound/a-world-in-questions',
};
$('video-title').textContent = SITE.videoTitle;
if (SITE.videoUrl) ($<HTMLAnchorElement>('video-link').href = SITE.videoUrl), ($('video-link-wrap').hidden = false);
if (SITE.codeUrl) ($<HTMLAnchorElement>('code-link').href = SITE.codeUrl), ($('code-link-wrap').hidden = false);
rebuild(); (window as any).lab = { st, get run() { return run; }, frame };
if (!location.hash.includes('step')) { let last = performance.now(); const loop = (now: number) => { frame(Math.min(0.1, (now - last) / 1000)); last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
