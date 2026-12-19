/** Polyline: sample points by arc length. Shared by the double-bridge shots and the web page. */
export interface Pt {
  x: number;
  y: number;
}

export class Polyline {
  pts: Pt[];
  cum: number[];
  length: number;
  constructor(pts: Pt[]) {
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) {
      this.cum.push(this.cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    this.length = this.cum[this.cum.length - 1];
  }
  /** f ∈ [0,1], sample a point at that fraction of arc length */
  at(f: number): Pt {
    const d = Math.max(0, Math.min(1, f)) * this.length;
    let i = 1;
    while (i < this.cum.length - 1 && this.cum[i] < d) i++;
    const seg = this.cum[i] - this.cum[i - 1] || 1;
    const t = (d - this.cum[i - 1]) / seg;
    const a = this.pts[i - 1];
    const b = this.pts[i];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
}
