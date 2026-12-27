/** Episode 3 interactive page "Run the lake yourself": the same model as the video (engine/models/commons.ts) and the same 3D lake (studio/src/ep003/lake.ts). One file, works offline.
 *  Rules, inspection rate, how visible things are, whether outside boats follow the village rules: change them while it runs, they apply from the next year (the model reads its parameters at the start of each year).
 *  The number of outside boats changes the total number of boats, so the state is rebuilt: stock, year and the villagers' boats carry over, new boats start at the starting size.
 *  #step: the page does not run by itself; the recording script calls lab.frame(1/30) every frame (deterministic frame by frame, reproducible). */
import { commons, defaultCommons, maxRent, WEEKS, type CommonsParams, type CommonsState, type Regime } from '../../engine/models/commons.ts';

import { draw, W, H, FISHERS, type LakeState } from '../../studio/src/ep003/lake.ts';
(globalThis as any).__ep003Res = Math.max(1, Math.min(2, Math.round(window.devicePixelRatio || 1))); // lake.ts reads this on its first draw

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const RES = (globalThis as any).__ep003Res as number;
const cv = $<HTMLCanvasElement>('scene'); cv.width = W * RES; cv.height = H * RES; const ctx = cv.getContext('2d')!;
const chart = $<HTMLCanvasElement>('chart'), cx = chart.getContext('2d')!;

/** The three villages from the video (ep003-traj.ts): B inspects 30% a year with a 3x fine; C everyone spends 0.2% of their time keeping an eye on others, on a "small lake" where things are visible */
const SEE = [{ v: 0.5, l: 'open water' }, { v: 2, l: 'far apart' }, { v: 5, l: 'within sight' }, { v: 20, l: 'small lake' }, { v: 60, l: 'side by side' }];
const NAMES: Record<Regime, string> = { open: 'A · No rules', state: 'B · An agency', self: 'C · Their own rules' };
const st = { regime: 'open' as Regime, inspect: 0.3, see: 3, outsiders: 0, recognized: false, seed: 43, speed: 2.5, playing: true };
const BEST = maxRent(defaultCommons).rent;
let s: CommonsState, wk = 0, clk = 0, note = '', noteT = 0, marks: { y: number; r: Regime }[] = [];
const out = new Float64Array(40), over = new Float64Array(40), lampV = new Float64Array(40), pend = { on: false };
/** "On the lake" on screen = went out in the last half year; pink ring = fished over quota in the last season. Boats come and go too fast week by week (15 frames a year), so drawing per week would just flicker */
const lastFish = new Float64Array(40).fill(-1e9), lastOver = new Float64Array(40).fill(-1e9);

const params = (): CommonsParams => ({ ...defaultCommons, years: 1e6, regime: st.regime, inspect: st.inspect, fineState: 3, watchShare: 0.002, visibility: SEE[st.see].v, outsiders: st.outsiders, recognized: st.recognized });
function restart() { s = commons.init(params(), st.seed); wk = 0; lastFish.fill(-1e9); lastOver.fill(-1e9); marks = [{ y: 0, r: st.regime }]; out.fill(0); over.fill(0); st.playing = true; ui(); }
/** Rule-type changes: written into the parameters, applied at the start of the next year */
function apply(msg: string) { if (!s) return; const keep = s.p.outsiders; s.p = { ...params(), outsiders: keep }; note = msg; noteT = 2.4; if (marks[marks.length - 1].r !== st.regime) marks.push({ y: s.years.length, r: st.regime }); ui(); }
/** Number of outside boats: rebuild the state, carrying over stock, year and the villagers' boats */
function reseat() {
  const old = s, n = commons.init(params(), st.seed + 7 * old.years.length);
  n.B = old.B; n.step = Math.ceil(old.step / WEEKS) * WEEKS; n.stockHist = old.stockHist.slice(); n.years = old.years.slice();
  for (let i = 0; i < FISHERS; i++) { n.gear[i] = old.gear[i]; n.offences[i] = old.offences[i]; n.moral[i] = old.moral[i]; }
  for (let i = FISHERS; i < 40; i++) { lastFish[i] = -1e9; lastOver[i] = -1e9; out[i] = 0; over[i] = 0; }
  s = n; note = st.outsiders ? `${st.outsiders} outside boat${st.outsiders > 1 ? 's' : ''} arrive` : 'The outside boats leave'; noteT = 2.4; ui();
}

function ui() {
  document.querySelectorAll<HTMLButtonElement>('[data-r]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.r === st.regime)));
  const onB = st.regime === 'state', onC = st.regime === 'self';
  $('inspRow').classList.toggle('off', !onB); $<HTMLInputElement>('insp').disabled = !onB;
  $('seeRow').classList.toggle('off', !onC); $<HTMLInputElement>('see').disabled = !onC;
  $('recRow').classList.toggle('off', !onC || !st.outsiders); $<HTMLInputElement>('rec').disabled = !onC || !st.outsiders;
  $('inspV').textContent = `${Math.round(st.inspect * 100)}%`; $('seeV').textContent = SEE[st.see].l; $('outV').textContent = String(st.outsiders);
}

const ease = (x: number) => x * x * (3 - 2 * x);
function lakeState(): LakeState {
  const p = s.p, n = s.n, last = s.years[s.years.length - 1], share = last ? last.rent / BEST : 0, u = (s.step % WEEKS) / WEEKS;
  const gear = Array.from({ length: FISHERS }, (_, i) => s.gear[i]);
  const L: LakeState = { stock: s.B, gear, out: Array.from({ length: FISHERS }, (_, i) => out[i]), cheat: Array.from({ length: FISHERS }, (_, i) => over[i] * out[i]), crates: Math.max(0, Math.min(10, share * 10)), tone: 'day', clk };
  if (p.regime === 'state') { L.agency = 1; const ids = (last?.inspected ?? []).slice(0, 6); L.inspectors = ids.map((i, k) => ({ i, u: Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.6 - k * 0.1))) })); }
  if (p.regime === 'self') { L.meeting = 0.85; L.lamps = Array.from({ length: FISHERS }, (_, i) => lampV[i]); }
  if (n > FISHERS) L.outsiders = Array.from({ length: n - FISHERS }, (_, k) => ({ u: out[FISHERS + k], cheat: p.regime !== 'open' && (p.regime === 'state' || p.recognized) ? over[FISHERS + k] * out[FISHERS + k] : 0, lamp: p.regime === 'self' && p.recognized ? lampV[FISHERS + k] : 0, gear: s.gear[FISHERS + k] }));
  return L;
}

const fmt = (x: number) => Math.round(x).toLocaleString('en-US');
function hud() {
  const y = s.years.length, dead = s.B < 0.1 * s.p.K;
  $('year').textContent = `YEAR ${y + 1}`; $('fish').textContent = fmt(s.B); $('fishBar').style.width = `${Math.min(100, (s.B / s.p.K) * 100)}%`; $('fishBar').classList.toggle('low', dead);
  $('status').textContent = dead ? 'The lake has collapsed.' : '';
  $('regimeNow').textContent = NAMES[s.p.regime];
  $('note').textContent = note; $('note').style.opacity = String(Math.min(1, noteT / 0.4));
  $('play').textContent = st.playing ? 'Pause' : 'Play';
  // Small chart: stock at the end of each year, x axis at least 20 years, at most the last 50; dashed line = 10%, below it counts as collapsed
  const cw = chart.width, ch = chart.height, hs = s.stockHist, n0 = Math.max(0, hs.length - 51), span = Math.max(20, hs.length - n0), xs = (i: number) => 20 + ((i - n0) / span) * (cw - 40), ys = (v: number) => ch - 26 - (v / s.p.K) * (ch - 50);
  cx.clearRect(0, 0, cw, ch); cx.fillStyle = 'rgba(18,22,29,.82)'; cx.beginPath(); cx.roundRect(0, 0, cw, ch, 16); cx.fill();
  cx.strokeStyle = '#5B6472'; cx.setLineDash([6, 8]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(20, ys(0.1 * s.p.K)); cx.lineTo(cw - 20, ys(0.1 * s.p.K)); cx.stroke(); cx.setLineDash([]);
  for (const m of marks) if (m.y > n0 && m.y < hs.length) { cx.strokeStyle = '#3A4252'; cx.beginPath(); cx.moveTo(xs(m.y), 18); cx.lineTo(xs(m.y), ch - 26); cx.stroke(); cx.fillStyle = '#97A1B2'; cx.font = '600 22px Inter, system-ui, sans-serif'; cx.fillText(m.r === 'open' ? 'A' : m.r === 'state' ? 'B' : 'C', xs(m.y) + 6, 38); }
  const pts = hs.slice(n0).map((v, k) => [xs(n0 + k), ys(v)] as const); pts.push([xs(n0 + pts.length - 1 + (s.step % WEEKS) / WEEKS), ys(s.B)]);
  cx.strokeStyle = dead ? '#FF5E7E' : '#3FC1C9'; cx.lineWidth = 5; cx.lineJoin = 'round'; cx.beginPath(); pts.forEach(([a, b], k) => (k ? cx.lineTo(a, b) : cx.moveTo(a, b))); cx.stroke();
  cx.fillStyle = '#97A1B2'; cx.font = '600 22px Inter, system-ui, sans-serif'; cx.fillText('fish in the lake, year by year', 20, ch - 4);
}

function frame(dt: number) {
  clk += dt; noteT = Math.max(0, noteT - dt);
  if (st.playing) { wk += dt * st.speed * WEEKS; while (wk >= 1) { commons.step(s); wk -= 1; for (let i = 0; i < s.n; i++) { if (s.wFish[i]) lastFish[i] = s.step; if (s.wOver[i]) lastOver[i] = s.step; } } }
  const k = 1 - Math.exp(-dt * 4);
  for (let i = 0; i < s.n; i++) { out[i] += ((s.step - lastFish[i] < 26 ? 1 : 0) - out[i]) * k; over[i] += ((s.step - lastOver[i] < 13 ? 1 : 0) - over[i]) * k; lampV[i] += ((s.p.regime === 'self' && s.wFish[i] && (i * 7 + Math.floor(s.step / 3)) % 9 === 0 ? 1 : 0) - lampV[i]) * k; }
  draw(ctx, { x: 0, y: -0.2, z: -0.6, yaw: 0, pitch: 38, dist: 33, fov: 24 }, lakeState());
  hud();
}

document.querySelectorAll<HTMLButtonElement>('[data-r]').forEach((b) => b.addEventListener('click', () => { if (st.regime === b.dataset.r) return; st.regime = b.dataset.r as Regime; apply(`From next year: ${NAMES[st.regime]}`); }));
$('insp').addEventListener('input', (e) => { st.inspect = +(e.target as HTMLInputElement).value / 100; apply(`From next year: ${Math.round(st.inspect * 100)}% of boats checked`); });
$('see').addEventListener('input', (e) => { st.see = +(e.target as HTMLInputElement).value; apply(`From next year: ${SEE[st.see].l}`); });
$('outs').addEventListener('input', (e) => { st.outsiders = +(e.target as HTMLInputElement).value; ui(); pend.on = true; });
$('outs').addEventListener('change', () => { if (pend.on) { pend.on = false; reseat(); } });
$('rec').addEventListener('change', (e) => { st.recognized = (e.target as HTMLInputElement).checked; apply(st.recognized ? 'Outside boats must follow the village rules' : 'Outside boats ignore the village rules'); });
$('play').addEventListener('click', () => { st.playing = !st.playing; });
$('restart').addEventListener('click', () => restart());
$('seed').addEventListener('click', () => { st.seed = 1 + Math.floor(Math.random() * 9999); restart(); });

const SITE = {
  videoTitle: 'A 500-Year-Old Rule for Sharing Anything',
  videoUrl: 'https://youtu.be/frhR40oIbbE',
  codeUrl: 'https://github.com/singularitybound/a-world-in-questions',
};
$('video-title').textContent = SITE.videoTitle;
if (SITE.videoUrl) ($<HTMLAnchorElement>('video-link').href = SITE.videoUrl), ($('video-link-wrap').hidden = false);
if (SITE.codeUrl) ($<HTMLAnchorElement>('code-link').href = SITE.codeUrl), ($('code-link-wrap').hidden = false);

/** The lake and the control panel fill exactly one screen (the notes below need a scroll); on phones, use the CSS height */
const fit = () => { if (innerWidth > 900) $('stage').style.height = `${Math.max(360, innerHeight - $('ui').offsetHeight)}px`; else $('stage').style.height = ''; };
addEventListener('resize', fit); fit();
restart(); frame(0);
(window as any).lab = { st, get s() { return s; }, frame, restart };
if (!location.hash.includes('step')) { let last = performance.now(); const loop = (now: number) => { frame(Math.min(0.1, (now - last) / 1000)); last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
