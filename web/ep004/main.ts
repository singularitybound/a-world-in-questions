/** The "Why Good Bosses Keep Disappearing" page: the same model as the video (promotion.ts) and the same 3D world (ep004/world.ts). One file, works offline.
 *  Kit = the good boss (score >= 8) who most recently arrived on the floor right above the ground floor; the clock counts their years in the chair, and when they leave it waits for the next one. */
import { draw, FH, floorW, projector, seatPos, SIZES, type Cam, type Prop } from '../../studio/src/ep004/world.ts';
import { CAST, extra, type Person as Body } from '../../studio/src/ep004/people.ts';
import { bossFloor, CAREER, GOOD, goodYearsBy, open, POOR, RULES, setRule, skillNow, step, type PromotionState, type Rule, type Shape, type Stairs } from './sim.ts';
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const cv = $<HTMLCanvasElement>('scene'), ctx = cv.getContext('2d')!, over = $<HTMLCanvasElement>('over').getContext('2d')!;
const NAME: Record<Rule, string> = { best: 'Gold Star', random: 'The Hat', worst: 'Spoon', tryout: 'Tryout' }, TOP: Record<Rule, string> = { best: 'star', random: 'hat', worst: 'spoon', tryout: 'tryseat' };
const SAY: Record<Rule, string> = { best: 'Promotes whoever is best at the job they have now.', random: 'Pulls a name out of a hat.', worst: 'Promotes whoever is worst at the job they have now.', tryout: 'Promotes its best guess at who can do the next job.' };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const st = { rule: 'best' as Rule, shape: 'two' as Shape, stairs: 'redraw' as Stairs, seed: 40, fast: false, playing: !calm };
interface Spot { l: number; i: number; score: number; age: number }
interface Kit { id: number; from: number; score: number; end?: { year: number; how: 'promote' | 'retire' | 'fire' | 'quit'; after?: number } }
let S: PromotionState, before = new Map<number, Spot>(), now = new Map<number, Spot>(), year = 0, u = 1, clk = 0, kit: Kit | null = null, kits = new Set<number>(), wait = 0, yaw = -9, pitch = 7, dist = 34, saidKey = '';
const snap = () => { const m = new Map<number, Spot>(); S.seats.forEach((row, l) => row.forEach((x, i) => m.set(x.id, { l, i, score: skillNow(x), age: x.age }))); return m; };
function rebuild() { S = open(st.shape, st.stairs, st.seed, st.rule); now = snap(); before = now; year = 0; u = 1; kit = null; kits = new Set(); wait = 0; dist = distFor(st.shape); bars(); ui(); }
/** the whole building has to be in view. On a phone the canvas is cropped left and right (object-fit: cover), so use the part that is visible */
const seen = () => { const b = $('stage').getBoundingClientRect(); return getComputedStyle(cv).objectFit === 'cover' && b.height ? Math.min(1, b.width / b.height / (16 / 9)) : 1; };
const distFor = (s: Shape) => { const w = floorW(SIZES[s][SIZES[s].length - 1]), h = SIZES[s].length * FH + 1.4; return Math.max(w / (.6 * seen()), h / .345); };
function advance() {
  before = now; step(S); year++; now = snap(); u = 0; const B = bossFloor(S);
  if (kit && !kit.end) for (const e of S.events) if (e.kind !== 'hire' && e.id === kit.id) kit.end = { year, how: e.kind, after: e.kind === 'promote' ? e.after : undefined };
  if (kit?.end && year - kit.end.year >= (st.fast ? 6 : 3)) kit = null;
  if (!kit) { const c = S.events.filter((e) => e.kind === 'promote' && e.to === B && e.after >= GOOD); if (c.length) { const e = c[Math.floor(c.length / 2)] as { id: number; after: number }; kit = { id: e.id, from: year, score: e.after }; kits.add(e.id); wait = 0; } else wait++; }
}
const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const hash = (id: number) => ((id * 7919) % 97) / 97;
function bodies(): { list: Body[]; kit?: Body } {
  const list: Body[] = [], B = bossFloor(S); let mine: Body | undefined;
  const make = (id: number, q: Spot, x: number, y: number, z: number, o: Partial<Body> = {}): Body => { const h = hash(id), boss = q.l <= B, isKit = kits.has(id), g = boss && q.score >= GOOD, p = boss && q.score < POOR;
    const b: Body = { ...(isKit ? CAST.kit : extra(id, q.age)), x, y, z, s: isKit && kit?.id === id ? .98 : .82, yaw: (h - .5) * .7, glow: g ? (isKit ? 1 : .75) : 0, dim: p ? .75 : 0, mouth: p ? 'flat' : g ? 'grin' : 'smile', aL: [.2 + h, .3], aR: [.9 - h * .6, .3], gx: h - .5, squash: 1 + .014 * Math.sin(clk * 2.6 + id), blink: (clk + h * 5) % (2.4 + h * 2) < .13 ? 1 : 0, ...o };
    if (kit?.id === id) mine = b; list.push(b); return b; };
  const W0 = floorW(S.seats[S.seats.length - 1].length) / 2 + .9;
  for (const [id, a] of before) { const b = now.get(id), [ax, ay, az] = seatPos(st.shape, a.l, a.i);
    if (!b) { const k = ease(u / .32); if (k < 1) make(id, a, ax, ay + .25 * k, az + .5 * k, { s: .82 * (1 - k), squash: 1 + .2 * k }); }
    else if (b.l === a.l && b.i === a.i) make(id, b, ax, ay, az);
    else { const d = .22 + .16 * hash(id + 3), k = ease((u - d) / .5), [bx, by, bz] = seatPos(st.shape, b.l, b.i), hop = Math.sin(Math.PI * k); // promotion: a jump up one floor along the front of the building
      make(id, k > .7 ? b : a, lerp(ax, bx, k), lerp(ay, by, k) + .35 * hop, lerp(az, bz, k) + 1.5 * hop, k > 0 && k < 1 ? { aL: [2.7, .35], aR: [2.7, .35], mouth: 'o', squash: 1.08, yaw: 0 } : {}); } }
  for (const [id, b] of now) if (!before.has(id)) { const [bx, by, bz] = seatPos(st.shape, b.l, b.i), side = hash(id) < .5 ? -1 : 1, k = ease((u - .45) / .5); if (u > .45) make(id, b, lerp(side * W0, bx, k), by, lerp(1.4, bz, k), k < 1 ? { walk: clk * 12, yaw: -side * 1.1 } : {}); }
  return { list, kit: mine };
}
const yrs = (n: number) => `${n} year${n === 1 ? '' : 's'}`;
function hud() {
  let big = '', line = '', on = false;
  if (kit) { const n = (kit.end?.year ?? year) - kit.from; big = yrs(n); on = !kit.end;
    line = !kit.end ? `Scores ${kit.score.toFixed(1)} as a boss. Still in the chair.` : kit.end.how === 'promote' ? `Promoted. One floor up, Kit scores ${kit.end.after!.toFixed(1)}.` : kit.end.how === 'retire' ? 'Kit retired. There was cake.' : 'Kit has left the building.'; }
  else { big = 'No Kit yet'; line = wait > 2 ? `${yrs(wait)} without a new good boss on this floor.` : 'Waiting for the next good boss.'; }
  const key = big + line + on; if (key !== saidKey) { saidKey = key; $('kitN').textContent = big; $('kitL').textContent = line; $('hud').classList.toggle('on', on); }
  const B = S.seats[bossFloor(S)]; $('year').textContent = `Year ${year}`; $('good').textContent = `${B.filter((x) => skillNow(x) >= GOOD).length} of ${B.length}`;
}
/** good-boss years out of 41: fifty buildings computed on the spot, at most 12 ms at a time; settings already computed are reused */
let job = 0;
function bars() {
  const me = ++job, g = goodYearsBy(st.shape, st.stairs), box = $('bars'); box.dataset.busy = '1';
  const go = () => { if (me !== job) return; const t0 = performance.now(); for (;;) { const r = g.next(); if (r.done) { show(r.value); box.dataset.busy = ''; return; } if (performance.now() - t0 > 12) break; } setTimeout(go, 0); }; go();
}
function show(v: Record<Rule, number>) { for (const r of RULES) { const el = document.querySelector<HTMLElement>(`[data-bar=${r}]`)!; el.querySelector<HTMLElement>('i')!.style.width = `${(100 * v[r]) / CAREER}%`; el.querySelector('output')!.textContent = String(Math.round(v[r])); } }
function ui() {
  for (const [a, v] of [['rule', st.rule], ['shape', st.shape], ['stairs', st.stairs]] as const) document.querySelectorAll<HTMLButtonElement>(`[data-${a}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[a] === v)));
  document.querySelectorAll<HTMLElement>('[data-bar]').forEach((b) => b.classList.toggle('cur', b.dataset.bar === st.rule));
  $('say').textContent = SAY[st.rule]; $('play').textContent = st.playing ? 'Pause' : 'Play'; $('fast').setAttribute('aria-pressed', String(st.fast)); $('speed').textContent = st.fast ? '4 years / s' : '1 year / 1.4 s';
}
function frame(dt: number) {
  clk += dt; if (st.playing) { u += dt * (st.fast ? 4 : 1 / 1.4); while (u >= 1) { const r = Math.min(.999, u - 1); advance(); u = r; } }
  const n = SIZES[st.shape].length, h = n * FH, cam: Cam = { x: 0, y: h * .5 - .1, z: 0, yaw, pitch, dist }, b = bodies();
  const top = h - .14 + .18, props: Prop[] = [{ k: 'tower', shape: st.shape }, { k: TOP[st.rule], y: top, s: st.rule === 'tryout' ? 1.15 : 1 }];
  draw(ctx, cam, { tone: 'day', props, people: b.list, glow: .9, shadowR: Math.max(12, dist * .3) });
  over.clearRect(0, 0, 1920, 1080);
  if (b.kit) { const k = b.kit, p = projector(cam)(k.x, k.y + 1.12 * (k.s ?? 1), k.z), gone = !!kit?.end, t = `Kit ${(now.get(kit!.id)?.score ?? kit!.score).toFixed(1)}`; over.font = '700 34px Inter, system-ui, sans-serif'; const w = over.measureText(t).width + 34, y = p.y - 62; over.fillStyle = gone ? '#EDE8DF' : '#F5B841'; over.beginPath(); over.roundRect(p.x - w / 2, y, w, 48, 12); over.fill(); over.beginPath(); over.moveTo(p.x - 11, y + 47); over.lineTo(p.x + 11, y + 47); over.lineTo(p.x, y + 61); over.fill(); over.fillStyle = '#12161D'; over.textAlign = 'center'; over.textBaseline = 'middle'; over.fillText(t, p.x, y + 25); }
  hud();
}
document.querySelectorAll<HTMLButtonElement>('[data-rule]').forEach((b) => b.addEventListener('click', () => { st.rule = b.dataset.rule as Rule; setRule(S, st.rule); ui(); })); // changing the rule: the people in the building stay, and the new rule applies from next year
document.querySelectorAll<HTMLButtonElement>('[data-shape]').forEach((b) => b.addEventListener('click', () => { st.shape = b.dataset.shape as Shape; rebuild(); }));
document.querySelectorAll<HTMLButtonElement>('[data-stairs]').forEach((b) => b.addEventListener('click', () => { st.stairs = b.dataset.stairs as Stairs; rebuild(); }));
$('play').addEventListener('click', () => { st.playing = !st.playing; ui(); }); $('fast').addEventListener('click', () => { st.fast = !st.fast; ui(); });
$('seed').addEventListener('click', () => { st.seed = 1 + Math.floor(Math.random() * 9999); rebuild(); });
let drag: [number, number] | null = null; const stage = $('stage');
stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; drag = [e.clientX, e.clientY]; stage.setPointerCapture(e.pointerId); }); for (const k of ['pointerup', 'pointercancel']) stage.addEventListener(k, () => { drag = null; });
stage.addEventListener('pointermove', (e) => { if (!drag) return; yaw = Math.max(-40, Math.min(40, yaw - (e.clientX - drag[0]) * .15)); pitch = Math.max(2, Math.min(35, pitch + (e.clientY - drag[1]) * .12)); drag = [e.clientX, e.clientY]; });
addEventListener('resize', () => { dist = distFor(st.shape); });
const SITE = {
  videoUrl: 'https://youtu.be/kn7ZWMKSZdQ',
  codeUrl: 'https://github.com/singularitybound/a-world-in-questions',
};
if (SITE.videoUrl) ($<HTMLAnchorElement>('video-link').href = SITE.videoUrl), ($('video-link-wrap').hidden = false);
if (SITE.codeUrl) ($<HTMLAnchorElement>('code-link').href = SITE.codeUrl), ($('code-link-wrap').hidden = false);
rebuild(); Object.assign(globalThis, { lab: { st, frame, get kit() { return kit; }, get year() { return year; }, get S() { return S; }, rebuild } });
if (location.hash !== '#step') { let last = performance.now(); const loop = (t: number) => { frame(Math.min(.05, (t - last) / 1000)); last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
