import { board, defaultBoarding as D, makeOrder, stowTimes, stowingAt, seatName, seatId, type Method } from '../engine/models/boarding.ts';
const M: Method[] = ['zones', 'random', 'wilma', 'steffen'];
const rows = [] as any[];
const avg = [25.64, 15.57, 13.53, 7.34], ch = [95, 47, 45, 12];
for (let s = 1; s <= 400; s++) { const st = stowTimes(D, s); const rs = M.map((m) => board(D, makeOrder(m, 30, s), st));
  const err = rs.reduce((a, r, i) => a + Math.abs(Math.log(r.total / 60 / avg[i])) + 0.3 * Math.abs(Math.log(r.chain.length / ch[i])), 0) + Math.abs(Math.log(st.reduce((a, b) => a + b, 0) / 60 / 35.65)) * 2;
  rows.push({ s, err, rs, sum: st.reduce((a, b) => a + b, 0) / 60 }); }
rows.sort((a, b) => a.err - b.err);
for (const x of rows.slice(0, 6)) { console.log('seed', x.s, x.err.toFixed(3), 'bagmin', x.sum.toFixed(1));
  x.rs.forEach((r: any, i: number) => { const l = r.last, o = r.order; console.log('  ', M[i], Math.floor(r.total / 60) + ':' + String(Math.floor(r.total % 60)).padStart(2, '0'), 'chain', r.chain.length, 'last', seatName(o[l]), 'stow', r.stow[l].toFixed(1), 'q', l, 'chain tail', r.chain.slice(-4).map((c: any) => seatName(o[c.n]) + ':' + c.stow.toFixed(0)).join(' '), 'share', (r.chain.reduce((a: number, c: any) => a + c.stow + c.shuffle, 0) / r.total).toFixed(2)); }); }
// distributions
const t = (m: Method) => { let hist = [] as number[]; for (let s = 1; s <= 200; s++) { const r = board(D, makeOrder(m, 30, s), stowTimes(D, s)); const h: number[] = []; for (let q = 0; q < r.total; q += 1) { const k = stowingAt(r, q); h[k] = (h[k] ?? 0) + 1; } h.forEach((v, i) => (hist[i] = (hist[i] ?? 0) + v)); } const tot = hist.reduce((a, b) => a + (b ?? 0), 0); return Array.from(hist, (v) => ((v ?? 0) / tot).toFixed(2)).join(' '); };
for (const m of M) console.log(m, 'bags up at once dist 0..', t(m));
