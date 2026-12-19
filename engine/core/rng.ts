/**
 * Deterministic random numbers: sfc32.
 * The same seed always yields the same sequence. The state is just four 32-bit integers, so cloning and saving are cheap.
 * Never use Math.random() inside the engine.
 */
export interface Rng {
  a: number;
  b: number;
  c: number;
  d: number;
}

export function makeRng(seed: number): Rng {
  // Expand one seed into 4 state words with splitmix32
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
  const r: Rng = { a: next(), b: next(), c: next(), d: next() };
  for (let i = 0; i < 12; i++) uint32(r); // warm-up
  return r;
}

export function uint32(r: Rng): number {
  const t = (((r.a + r.b) >>> 0) + r.d) >>> 0;
  r.d = (r.d + 1) >>> 0;
  r.a = r.b ^ (r.b >>> 9);
  r.b = (r.c + (r.c << 3)) >>> 0;
  r.c = ((r.c << 21) | (r.c >>> 11)) >>> 0;
  r.c = (r.c + t) >>> 0;
  return t;
}

/** Uniform on [0, 1) */
export function rand(r: Rng): number {
  return uint32(r) / 4294967296;
}

export function range(r: Rng, lo: number, hi: number): number {
  return lo + (hi - lo) * rand(r);
}

/** Standard normal (Box–Muller; always consumes two numbers so the call count stays fixed) */
export function normal(r: Rng): number {
  const u = 1 - rand(r);
  const v = rand(r);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function cloneRng(r: Rng): Rng {
  return { a: r.a, b: r.b, c: r.c, d: r.d };
}
