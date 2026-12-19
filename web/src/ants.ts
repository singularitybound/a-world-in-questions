/**
 * Interactive web page: shares the engine (engine/), the drawing code (studio/src/draw/) and the shot configs with the video.
 *   1 Free foraging: starts from the open arena in the video (openHero: same stones, seed 4). Tools: place / drag food, draw walls, erase; toggles for rules 3 and 4.
 *   2 Double bridge: bridgeGoss (paper model k 20, n 2, no evaporation), scored as in the paper (share of short-branch choices among junction choices 501–1000) in 5 bins.
 *   3 The late shortcut: same SHORTCUT_MODEL as C42 (short branch opens at 1000 s), counting choices 1501–2000.
 * Next to the "your runs" histogram for bridge / shortcut sit two reference rows: our 1000 runs (cyan, OUR MODEL) and the real experiment (warm, REAL EXPERIMENT),
 * with numbers shown only under default settings (change the settings and it is no longer the same experiment).
 * Speed: advances in real time (N sim seconds per second), so the tag shows the actual speed; when the machine can't keep up it shows the measured value.
 */
import { foraging, addFood, addObstacle, eraseNear, type ForagingState, type FoodSpec } from '../../engine/models/foraging.ts';
import { bridge, bridgeLayout, shortShare, scoreCrossings, type BridgeState, type BridgeParams, type BridgeLayout } from '../../engine/models/bridge.ts';
import { drawForaging, defaultLook } from '../../studio/src/draw/foraging.ts';
import { drawBridge } from '../../studio/src/draw/bridge.ts';
import { openHero } from '../../episodes/ep001-ants/build/config/open-hero.ts';
import { bridgeGoss } from '../../episodes/ep001-ants/build/config/bridge-goss.ts';

type Mode = 'forage' | 'bridge' | 'shortcut';
type Kind = 'forage' | 'bridge';
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const num = (id: string) => Number($<HTMLInputElement>(id).value);
const cv = $<HTMLCanvasElement>('cv');
const ctx = cv.getContext('2d')!;
const stage = $('stage');

// Reference data (matches the video): SIM-bridge = r2 in build/data/bridge-hist.json (1000 runs); SIM-shortcut: all 1000 runs in 0–20%
const REF = {
  bridge: { bins: [0.161, 0.059, 0.062, 0.103, 0.615], model: '<b>62%</b> of 1,000 runs ended ≥ 80% short; <b>16%</b> went the wrong way', real: '<b>14 of 14</b> colonies chose the short branch · Goss et al. 1989' },
  shortcut: { bins: [1, 0, 0, 0, 0], model: '<b>0 of 1,000</b> runs switched to the short branch', real: 'only <b>2 of 18</b> colonies switched · Goss et al. 1989' },
};
const OPEN_STEP = 10000; // shortcut: short branch opens at 1000 s (dt 0.1), same as C42
const TARGET = { bridge: 1000, shortcut: 2000 } as const;

let mode: Mode = 'forage';
const kind = (): Kind => (mode === 'forage' ? 'forage' : 'bridge');
let running = true;
const SPEEDS: Record<Kind, number[]> = { forage: [1, 2, 4, 8], bridge: [15, 30, 60, 120] };
const speedIdx: Record<Kind, number> = { forage: 2, bridge: 2 };
const mult = () => SPEEDS[kind()][speedIdx[kind()]];
const randomSeed = () => (Math.floor(Math.random() * 1e6) + 1) >>> 0; // only used to pick a seed; the simulation itself is deterministic
const halfLifeToRate = (h: number) => Math.log(2) / h;
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// ---------------------------------------------------------------------------
// Free foraging
// ---------------------------------------------------------------------------
let fs: ForagingState;
let tool: 'food' | 'wall' | 'erase' = 'food';
function resetForage(first = false) {
  const seed = first ? openHero.seed : randomSeed();
  const ants = num('ants');
  fs = foraging.init({ ...openHero.params, ants, releasePerSecond: Math.max(40, ants / 10), foods: openHero.params.foods.map((f) => ({ ...f })) }, seed);
  applyForage();
  $('seed').textContent = first ? `${seed} (same as the video)` : String(seed);
}
function applyForage() {
  if (!fs) return;
  fs.evaporation = halfLifeToRate(num('evap'));
  fs.followN = num('n');
  fs.rules.follow = $<HTMLInputElement>('r-follow').checked;
  fs.rules.evaporate = $<HTMLInputElement>('r-evap').checked;
  $('rule3').classList.toggle('off', !fs.rules.follow);
  $('rule4').classList.toggle('off', !fs.rules.evaporate);
}
const foodLetter = (k: number) => String.fromCharCode(65 + (k % 26));

// At phone width (≤ 560 px) the canvas becomes 4:3: canvas 1440×1080, foraging camera zoomed 4/3 and centered, showing world x 240–1680 (nest 360 and food 1500 both inside).
// The world → canvas scale is 1 at both widths, so the conversion is just a translation: canvas x = world x − 960 + canvas width / 2.
const narrowMQ = matchMedia('(max-width: 560px)');
let fcam = { x: 960, y: 540, zoom: 1 };
const visX = () => [960 - cv.width / 2, 960 + cv.width / 2];
function applyAspect() {
  const w = narrowMQ.matches ? 1440 : 1920;
  if (cv.width !== w) cv.width = w;
  fcam = { x: 960, y: 540, zoom: 1920 / w };
  if (layout) cam = fitCamera(layout);
}
function worldPoint(e: PointerEvent) {
  const r = cv.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * cv.width - cv.width / 2 + 960, y: ((e.clientY - r.top) / r.height) * 1080 };
}
const foodAt = (p: { x: number; y: number }) => fs.foods.find((f) => f.amount > 0 && Math.hypot(f.x - p.x, f.y - p.y) < f.r + 36);
let drag: FoodSpec | null = null;
let painting = false;
let last = { x: -1e9, y: -1e9 };
function paint(p: { x: number; y: number }) {
  if (tool === 'wall') {
    if (Math.hypot(p.x - last.x, p.y - last.y) < 14) return;
    addObstacle(fs, { kind: 'circle', x: p.x, y: p.y, r: 22 });
  } else eraseNear(fs, p.x, p.y, 40);
  last = p;
}
cv.addEventListener('pointerdown', (e) => {
  if (mode !== 'forage') return;
  e.preventDefault();
  const p = worldPoint(e);
  cv.setPointerCapture(e.pointerId);
  if (tool === 'food') {
    const f = foodAt(p);
    if (f) {
      drag = f;
      stage.classList.add('grabbing');
      return;
    }
    const k = fs.foods.length;
    addFood(fs, { id: foodLetter(k), x: p.x, y: p.y, r: 40, amount: 2000 });
    return;
  }
  painting = true;
  last = { x: -1e9, y: -1e9 };
  paint(p);
});
cv.addEventListener('pointermove', (e) => {
  if (mode !== 'forage') return;
  const p = worldPoint(e);
  if (drag) {
    const [x0, x1] = visX();
    drag.x = Math.max(x0 + drag.r + 8, Math.min(x1 - drag.r - 8, p.x));
    drag.y = Math.max(drag.r + 8, Math.min(1080 - drag.r - 8, p.y));
  } else if (painting) paint(p);
  else stage.classList.toggle('grab', tool === 'food' && !!foodAt(p));
});
const endPointer = () => {
  drag = null;
  painting = false;
  stage.classList.remove('grabbing');
};
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', endPointer);

const TOOL_HINT = {
  food: 'Tap to add a food pile. Drag a pile to move it. New piles hold 2,000 loads.',
  wall: 'Drag across the field to draw a wall.',
  erase: 'Drag over walls or food to remove them.',
};
function setTool(t: typeof tool) {
  tool = t;
  document.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === t)));
  stage.classList.toggle('tool-wall', t === 'wall');
  stage.classList.toggle('tool-erase', t === 'erase');
  $('toolhint').textContent = TOOL_HINT[t];
}

// ---------------------------------------------------------------------------
// Double bridge / shortcut
// ---------------------------------------------------------------------------
let bs: BridgeState;
let layout: BridgeLayout;
let cam = { x: 960, y: 540, zoom: 1 };
/** Camera frames the whole bridge (nest, food, both branches) with a 130 margin all round */
function fitCamera(L: BridgeLayout) {
  const pts = [L.nest, L.food, ...L.branches.flatMap((b) => b.pts)];
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs) - 130, x1 = Math.max(...xs) + 130, y0 = Math.min(...ys) - 130, y1 = Math.max(...ys) + 130;
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, zoom: Math.min(1.5, cv.width / (x1 - x0), 1080 / (y1 - y0)) };
}
let spark: number[] = [];
let doneAt = -1; // real time when this round finished (reached TARGET choices); used to auto-start the next round after 3 s
const tally: Record<'bridge' | 'shortcut', number[]> = { bridge: [0, 0, 0, 0, 0], shortcut: [0, 0, 0, 0, 0] };
const isDefault = () => num('ratio') === 2 && num('bn') === 2 && num('bevap') === 0;

function bridgeParams(): BridgeParams {
  const ev = num('bevap');
  const p: BridgeParams = { ...bridgeGoss, ratio: num('ratio'), n: num('bn'), evaporation: ev > 0 ? halfLifeToRate(ev * 60) : 0, events: [] };
  if (mode === 'shortcut') {
    p.shortOpen = false;
    p.events = [{ at: OPEN_STEP, type: 'openShort' }];
  }
  return p;
}
function resetBridge() {
  const seed = randomSeed();
  bs = bridge.init(bridgeParams(), seed);
  layout = bridgeLayout(bs.p.ratio);
  cam = fitCamera(layout);
  spark = [];
  doneAt = -1;
  $('bseed').textContent = String(seed);
  $('s-target').textContent = TARGET[mode as 'bridge'].toLocaleString('en-US');
}
const binOf = (score: number) => Math.min(4, Math.floor(score * 5));
function score(s: BridgeState) {
  const T = TARGET[mode as 'bridge'];
  return scoreCrossings(s, T - 500, T);
}
function record(sc: number) {
  tally[mode as 'bridge'][binOf(sc)]++;
}

function renderResults() {
  if (mode === 'forage') return;
  const m = mode;
  const b = tally[m];
  const total = b.reduce((a, x) => a + x, 0);
  const max = Math.max(1, ...b);
  const ref = REF[m];
  const def = isDefault();
  const refMax = Math.max(...ref.bins);
  // Bar height: your runs in proportion; the reference dashed line uses the proportion of the 1000 runs, mapped to the same y axis (both as "share", tallest bar reaching 100%)
  const scaleTop = Math.max(total ? max / total : 0, def ? refMax : 0) || 1;
  $('hist').innerHTML = b
    .map((n, i) => {
      const share = total ? n / total : 0;
      const h = (share / scaleTop) * 100;
      const refH = (ref.bins[i] / scaleTop) * 100;
      const cls = i === 0 ? 'lo' : i === 4 ? 'hi' : '';
      return `<div class="col ${cls}"><span class="n">${total ? n : ''}</span><div class="bar" style="height:${h}%"></div>${def ? `<div class="ref" style="bottom:${refH}%" title="our 1,000 runs"></div>` : ''}</div>`;
    })
    .join('');
  const verb = m === 'bridge' ? 'on the short branch' : 'on the new short branch';
  $('hist-cap').innerHTML = total
    ? `${total} run${total > 1 ? 's' : ''} · share of choices ${verb}${def ? ' · dashed line = our 1,000 runs' : ''}`
    : `No finished runs yet${def ? ' · dashed line = our 1,000 runs' : ''}`;
  $('refs').innerHTML = def
    ? `<div class="ref-row"><span class="id model">OUR MODEL</span><span class="v">${ref.model}</span></div><div class="ref-row"><span class="id real">REAL EXPERIMENT</span><span class="v">${ref.real}</span></div>`
    : '';
  $('warnref').hidden = def;
}

// "Run 100 at once": each frame runs until 12 ms have passed, so the page does not freeze
let batchLeft = 0;
function runBatchSlice() {
  const t0 = performance.now();
  const T = TARGET[mode as 'bridge'];
  const p = bridgeParams();
  while (batchLeft > 0 && performance.now() - t0 < 12) {
    const s = bridge.init(p, randomSeed());
    let guard = 0;
    while (s.crossings.length < T && guard++ < 600000) bridge.step(s);
    if (s.crossings.length >= T) record(scoreCrossings(s, T - 500, T));
    batchLeft--;
  }
  const btn = $<HTMLButtonElement>('batch');
  btn.textContent = batchLeft > 0 ? `Running… ${100 - batchLeft} / 100` : 'Run 100 more instantly';
  btn.disabled = batchLeft > 0;
  renderResults();
}

// ---------------------------------------------------------------------------
// Modes, controls
// ---------------------------------------------------------------------------
function showFor() {
  document.querySelectorAll<HTMLElement>('[data-for]').forEach((el) => (el.hidden = !el.dataset.for!.split(' ').includes(mode)));
}
function setMode(m: Mode) {
  mode = m;
  batchLeft = 0;
  document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
  showFor();
  stage.classList.remove('grab', 'grabbing', 'tool-wall', 'tool-erase');
  if (m === 'forage') setTool(tool);
  cv.setAttribute('aria-label', m === 'forage' ? 'Ant colony simulation: nest, food and scent trails' : 'Double bridge simulation: nest on the left, food on the right, two branches');
  buildSpeeds();
  if (m === 'forage') resetForage(!fs);
  else resetBridge();
  renderResults();
  if (m === 'shortcut') toast(`The short branch opens at <b>${clock(OPEN_STEP * 0.1)}</b>`);
}
function buildSpeeds() {
  const k = kind();
  achieved = SPEEDS[k][speedIdx[k]]; // on mode / speed change start from the target speed, so the tag doesn't climb up from ×1
  $('speeds').innerHTML = SPEEDS[k].map((x, i) => `<button data-i="${i}" aria-pressed="${i === speedIdx[k]}">×${x}</button>`).join('');
  document.querySelectorAll<HTMLButtonElement>('#speeds button').forEach((b) =>
    b.addEventListener('click', () => {
      speedIdx[kind()] = Number(b.dataset.i);
      buildSpeeds();
    }),
  );
}
let toastTimer = 0;
function toast(html: string, ms = 3200) {
  const el = $('toast');
  el.innerHTML = html;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('on'), ms);
}

document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode as Mode)));
document.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool as typeof tool)));
$('play').addEventListener('click', () => {
  running = !running;
  $('play').textContent = running ? 'Pause' : 'Run';
});
$('reset').addEventListener('click', () => (mode === 'forage' ? resetForage() : resetBridge()));
$('batch').addEventListener('click', () => {
  if (batchLeft > 0) return;
  batchLeft = 100;
});
const outputs: [string, string, (v: string) => string][] = [
  ['ants', 'o-ants', (v) => v],
  ['n', 'o-n', (v) => v],
  ['evap', 'o-evap', (v) => v + ' s'],
  ['ratio', 'o-ratio', (v) => v + '× short'],
  ['bn', 'o-bn', (v) => v],
  ['bevap', 'o-bevap', (v) => (v === '0' ? 'never' : v + ' min')],
];
for (const [inp, out, fmt] of outputs) {
  const el = $<HTMLInputElement>(inp);
  const show = () => ($(out).textContent = fmt(el.value));
  show();
  el.addEventListener('input', () => {
    show();
    if (inp === 'ants') resetForage();
    else if (inp === 'n' || inp === 'evap') applyForage();
    else {
      tally.bridge = [0, 0, 0, 0, 0];
      tally.shortcut = [0, 0, 0, 0, 0];
      batchLeft = 0;
      resetBridge();
      renderResults();
    }
  });
}
for (const id of ['r-follow', 'r-evap']) $(id).addEventListener('change', applyForage);
// Filled in at release time. Empty links are hidden; the "open source" line only appears together with the source-code link
const SITE = {
  videoTitle: 'How Ants Find the Shortest Path With No Leader', // final video title
  videoUrl: 'https://youtu.be/1b0EYooAPmg',
  codeUrl: 'https://github.com/singularitybound/a-world-in-questions',
};
$('video-title').textContent = SITE.videoTitle;
if (SITE.videoUrl) ($<HTMLAnchorElement>('video-link').href = SITE.videoUrl), ($('video-link-wrap').hidden = false);
if (SITE.codeUrl) ($<HTMLAnchorElement>('code-link').href = SITE.codeUrl), ($('code-link-wrap').hidden = false);

// ---------------------------------------------------------------------------
// Every frame
// ---------------------------------------------------------------------------
const ICON_PLAY = '<svg viewBox="0 0 84 64" aria-hidden="true"><path d="M4 4 L40 32 L4 60 Z M44 4 L80 32 L44 60 Z" fill="#EDE8DF"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 56 64" aria-hidden="true"><rect x="6" y="4" width="14" height="56" rx="3" fill="#8A93A3"/><rect x="36" y="4" width="14" height="56" rx="3" fill="#8A93A3"/></svg>';
let lastNow = performance.now();
let debt = 0;
let achieved = 0; // measured speed (smoothed)

function drawSpark() {
  const sc = $<HTMLCanvasElement>('spark');
  const c = sc.getContext('2d')!;
  c.clearRect(0, 0, sc.width, sc.height);
  c.strokeStyle = '#2A3140';
  c.lineWidth = 2;
  c.setLineDash([4, 5]);
  c.beginPath();
  c.moveTo(0, sc.height / 2);
  c.lineTo(sc.width, sc.height / 2);
  c.stroke();
  c.setLineDash([]);
  const pts = spark.filter((x) => !Number.isNaN(x));
  if (pts.length < 2) return;
  const n = Math.max(60, spark.length);
  c.strokeStyle = '#3FC1C9';
  c.lineWidth = 3;
  c.beginPath();
  spark.forEach((v, i) => {
    if (Number.isNaN(v)) return;
    const x = (i / (n - 1)) * sc.width, y = sc.height - 3 - v * (sc.height - 6);
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  });
  c.stroke();
}

function frame(now: number) {
  tick(now);
  requestAnimationFrame(frame);
}

function tick(now: number) {
  const realDt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (batchLeft > 0) runBatchSlice();
  let simDt = 0;
  if (running) {
    debt += realDt * mult();
    if (mode === 'forage') {
      const dt = fs.p.dt;
      let k = 0;
      while (debt >= dt && k < 12) {
        foraging.step(fs);
        debt -= dt;
        simDt += dt;
        k++;
      }
      if (k === 12) debt = 0;
    } else {
      const dt = bs.p.dt;
      const T = TARGET[mode];
      let k = 0;
      while (debt >= dt && k < 80) {
        bridge.step(bs);
        debt -= dt;
        simDt += dt;
        k++;
        if (bs.step % 50 === 0) {
          spark.push(shortShare(bs, 120).share);
          if (spark.length > 240) spark.shift();
        }
        if (mode === 'shortcut' && bs.step === OPEN_STEP) toast('The short branch is <b>open</b> now');
        if (doneAt < 0 && bs.crossings.length >= T) {
          const sc = score(bs);
          record(sc);
          renderResults();
          doneAt = now;
          toast(`Run finished: <b>${Math.round(sc * 100)}%</b> of choices on the ${mode === 'shortcut' ? 'new ' : ''}short branch`);
        }
      }
      if (k === 80) debt = 0;
      if (doneAt > 0 && now - doneAt > 3500) resetBridge();
    }
  } else debt = 0;
  if (realDt > 0 && running) achieved = achieved * 0.9 + (simDt / realDt) * 0.1;

  // Draw
  if (mode === 'forage') {
    drawForaging(ctx, fs, fcam, { ...defaultLook, trailScale: 7, antRadius: 2.6, pulse: now / 1000 });
    ctx.save();
    ctx.translate(cv.width / 2 - 960, 0); // matches fcam (on the 1440-wide narrow canvas everything shifts left by 240)
    ctx.font = '600 30px "IBM Plex Mono", ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5B841';
    fs.foods.forEach((f) => f.amount > 0 && ctx.fillText(f.id, f.x, f.y - f.r - 16));
    ctx.restore();
    $('s-out').textContent = String(fs.n);
    const per = fs.foods.filter((f) => f.amount > 0 || fs.deliveredBy[f.id] > 0);
    $('s-deliv').innerHTML = per.length > 1 ? per.map((f) => `<span class="food">${f.id}</span> ${fs.deliveredBy[f.id] ?? 0}`).join(' · ') : String(fs.delivered);
  } else {
    const closed = !bs.shortOpen;
    drawBridge(ctx, bs, layout, { scale: 1, trailScale: 40, gamma: 1, antRadius: 2.4, showShort: true, outlineShort: closed, labels: false, pulse: now / 1000, camera: cam });
    const sh = shortShare(bs, 120);
    $('s-share').textContent = closed ? 'closed' : Number.isNaN(sh.share) ? '–' : Math.round(sh.share * 100) + '%';
    $('s-cross').textContent = String(Math.min(bs.crossings.length, TARGET[mode]));
    drawSpark();
  }
  const target = mult();
  const shown = achieved < target * 0.85 && running ? Math.max(1, Math.round(achieved)) : target;
  const t = mode === 'forage' ? fs.t : bs.t;
  $('speedchip').innerHTML = running ? `${ICON_PLAY}<span>×${shown}</span><span class="clock">· ${clock(t)}</span>` : `${ICON_PAUSE}<span class="clock">${clock(t)}</span>`;
}

applyAspect();
narrowMQ.addEventListener('change', applyAspect);
setTool('food');
setMode('forage');

// ---------------------------------------------------------------------------
// Capture mode (?capture, used for C50, driven by scripts/c50-capture.mjs): no requestAnimationFrame;
// the script calls __cap.frame() to advance a fixed 1/30 s and then screenshots, so every recorded frame is deterministic and reproducible;
// draws an enlarged mouse pointer (Playwright mouse events don't show a pointer themselves).
// ---------------------------------------------------------------------------
if (new URLSearchParams(location.search).has('capture')) {
  let vnow = 1000;
  lastNow = vnow;
  const cur = document.createElement('div');
  cur.id = 'cursor';
  cur.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 3 L4 20 L8.6 15.6 L11.6 22 L14.6 20.6 L11.7 14.4 L18 14.4 Z" fill="#fff" stroke="#12161D" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cur);
  const place = (e: PointerEvent) => (cur.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 3}px)${e.buttons ? ' scale(.84)' : ''}`);
  document.addEventListener('pointermove', place, true);
  document.addEventListener('pointerdown', place, true);
  document.addEventListener('pointerup', place, true);
  (window as unknown as { __cap: unknown }).__cap = {
    frame(fps = 30) {
      vnow += 1000 / fps;
      tick(vnow);
    },
    /** Warm-up: advance the foraging simulation directly (without drawing), so there is a trail from the start */
    warm(simSeconds: number) {
      const n = Math.round(simSeconds / fs.p.dt);
      for (let i = 0; i < n; i++) foraging.step(fs);
    },
    /** World coords → page viewport coords (used by the capture script to compute mouse positions) */
    toScreen(x: number, y: number) {
      const r = cv.getBoundingClientRect();
      return { x: r.left + ((x - 960 + cv.width / 2) / cv.width) * r.width, y: r.top + (y / 1080) * r.height };
    },
  };
} else requestAnimationFrame(frame);
