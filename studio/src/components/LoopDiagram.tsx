/**
 * Positive-feedback loop diagram: more ants → more scent → more ants (first shown in C23 / P31, called back in C43 / P63).
 * The left node is a small group of ants, the right node a cloud of pheromone; the upper arc points from ants to scent, the lower arc from scent back to ants.
 * energy 0–1: higher means brighter and more moving light dots (ramps up to 1 during P63, tightening into a glowing closed loop).
 * spin: angle the light dots have traveled around the loop (radians), supplied per frame by the shot. labels: opacity of the text by the nodes.
 */
import type { ReactElement } from 'react';
import { C, FONT } from '../lib/theme.ts';

export function AntGlyph({ x, y, a, len, color = C.ant }: { x: number; y: number; a: number; len: number; color?: string }) {
  const c = Math.cos(a), s = Math.sin(a);
  const P = (k: number, side = 0) => [x + c * k * len - s * side * len, y + s * k * len + c * side * len];
  const legs: ReactElement[] = [];
  [0.12, 0.06, 0].forEach((k, li) => {
    for (const side of [-1, 1]) {
      const [hx, hy] = P(k);
      const b = a + side * [0.95, 1.6, 2.25][li];
      legs.push(<line key={`${li}${side}`} x1={hx} y1={hy} x2={hx + Math.cos(b) * 0.42 * len} y2={hy + Math.sin(b) * 0.42 * len} stroke={color} strokeWidth={len * 0.03} strokeLinecap="round" opacity={0.75} />);
    }
  });
  const segs: [number, number, number][] = [[-0.3, 0.26, 0.17], [-0.1, 0.05, 0.04], [0.06, 0.15, 0.085], [0.3, 0.13, 0.11]];
  const deg = (a * 180) / Math.PI;
  return (
    <g>
      {legs}
      {[-1, 1].map((side) => {
        const [hx, hy] = P(0.38, side * 0.04);
        const b = a + side * 0.55;
        return <line key={side} x1={hx} y1={hy} x2={hx + Math.cos(b) * 0.36 * len} y2={hy + Math.sin(b) * 0.36 * len} stroke={color} strokeWidth={len * 0.022} strokeLinecap="round" opacity={0.75} />;
      })}
      {segs.map(([k, rx, ry], i) => {
        const [sx, sy] = P(k);
        return <ellipse key={i} cx={sx} cy={sy} rx={rx * len} ry={ry * len} transform={`rotate(${deg} ${sx} ${sy})`} fill={color} />;
      })}
    </g>
  );
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  const large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
}

function Arrowhead({ cx, cy, r, ang, size, color }: { cx: number; cy: number; r: number; ang: number; size: number; color: string }) {
  // Tangent in the clockwise direction
  const x = cx + r * Math.cos(ang), y = cy + r * Math.sin(ang);
  const tx = -Math.sin(ang), ty = Math.cos(ang);
  const nx = Math.cos(ang), ny = Math.sin(ang);
  const pts = [
    [x + tx * size, y + ty * size],
    [x - tx * size * 0.4 + nx * size * 0.7, y - ty * size * 0.4 + ny * size * 0.7],
    [x - tx * size * 0.4 - nx * size * 0.7, y - ty * size * 0.4 - ny * size * 0.7],
  ];
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} />;
}

export function LoopDiagram({ cx, cy, r, spin, energy, labels }: { cx: number; cy: number; r: number; spin: number; energy: number; labels: number | [number, number] }) {
  const [labA, labB] = typeof labels === 'number' ? [labels, labels] : labels;
  const mix = (a: string, b: string, t: number) => {
    const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const A = h(a), B = h(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
  };
  const col = mix(C.muted, C.trail, energy);
  const gap = 0.42; // gap left on both sides of each node (radians)
  const nodeR = r * 0.3;
  // Light dots: several comet tails moving clockwise around the loop
  const comets: ReactElement[] = [];
  const nComets = 2 + Math.round(energy * 4);
  for (let k = 0; k < nComets; k++) {
    const head = spin + (k / nComets) * Math.PI * 2;
    for (let j = 0; j < 10; j++) {
      const a0 = head - (j + 1) * 0.05, a1 = head - j * 0.05;
      comets.push(<path key={`${k}-${j}`} d={arcPath(cx, cy, r, a0, a1)} stroke="#D6FCFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={(1 - j / 10) * (0.25 + 0.75 * energy)} />);
    }
  }
  return (
    <g>
      <defs>
        <filter id="loopGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={18 + 30 * energy} />
        </filter>
        <radialGradient id="scentBlob">
          <stop offset="0" stopColor="#D6FCFF" />
          <stop offset="0.35" stopColor={C.trail} />
          <stop offset="1" stopColor={C.trail} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Outer glow: brighter as energy increases */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.trail} strokeWidth={30} opacity={0.7 * energy} filter="url(#loopGlow)" />
      {/* Two arcs + arrowheads */}
      <path d={arcPath(cx, cy, r, Math.PI + gap, 2 * Math.PI - gap)} stroke={col} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={arcPath(cx, cy, r, gap, Math.PI - gap)} stroke={col} strokeWidth={16} fill="none" strokeLinecap="round" />
      <Arrowhead cx={cx} cy={cy} r={r} ang={2 * Math.PI - gap + 0.02} size={46} color={col} />
      <Arrowhead cx={cx} cy={cy} r={r} ang={Math.PI - gap + 0.02} size={46} color={col} />
      {comets}
      {/* Left node: a small group of ants */}
      <circle cx={cx - r} cy={cy} r={nodeR} fill={C.bgRaise} stroke={col} strokeWidth={6} />
      <AntGlyph x={cx - r - nodeR * 0.32} y={cy - nodeR * 0.28} a={-0.5} len={nodeR * 0.95} />
      <AntGlyph x={cx - r + nodeR * 0.38} y={cy - nodeR * 0.05} a={0.3} len={nodeR * 0.85} />
      <AntGlyph x={cx - r - nodeR * 0.15} y={cy + nodeR * 0.42} a={-0.1} len={nodeR * 0.8} />
      {/* Right node: a cloud of pheromone */}
      <circle cx={cx + r} cy={cy} r={nodeR} fill={C.bgRaise} stroke={col} strokeWidth={6} />
      <circle cx={cx + r} cy={cy} r={nodeR * (0.75 + 0.2 * energy)} fill="url(#scentBlob)" opacity={0.6 + 0.4 * energy} />
      {/* Words on the outer side of the nodes (below the nodes they would sit on the arcs): 76 px at 4K (about 17 px on a phone in landscape); the two words can appear separately, following the narration */}
      <g fontFamily={FONT.mono} fontWeight={600} fontSize={76} fill={C.ink}>
        {labA > 0 && <text opacity={labA} x={cx - r - nodeR - 50} y={cy + 26} textAnchor="end">more ants</text>}
        {labB > 0 && <text opacity={labB} x={cx + r + nodeR + 50} y={cy + 26} textAnchor="start">more scent</text>}
      </g>
    </g>
  );
}
