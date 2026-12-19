/**
 * Minimal software rasterizer: only for quick low-res previews while tuning parameters (never used in the final video).
 * All final frames are drawn by Remotion.
 */
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';

export class Raster {
  w: number;
  h: number;
  buf: Uint8Array;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.buf = new Uint8Array(w * h * 3);
  }
  clear(c: [number, number, number]) {
    for (let i = 0; i < this.w * this.h; i++) {
      this.buf[i * 3] = c[0];
      this.buf[i * 3 + 1] = c[1];
      this.buf[i * 3 + 2] = c[2];
    }
  }
  blend(x: number, y: number, c: [number, number, number], a: number) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.buf[i] += (c[0] - this.buf[i]) * a;
    this.buf[i + 1] += (c[1] - this.buf[i + 1]) * a;
    this.buf[i + 2] += (c[2] - this.buf[i + 2]) * a;
  }
  disc(cx: number, cy: number, r: number, c: [number, number, number], a = 1) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.blend(x, y, c, a);
  }
  rect(x0: number, y0: number, w: number, h: number, c: [number, number, number], a = 1) {
    for (let y = Math.floor(y0); y < y0 + h; y++) for (let x = Math.floor(x0); x < x0 + w; x++) this.blend(x, y, c, a);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: [number, number, number], a = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.blend(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c, a);
  }
}

export function ffmpegWriter(out: string, w: number, h: number, fps: number): ChildProcessWithoutNullStreams {
  return spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-r', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out,
  ]);
}

export async function writeFrame(p: ChildProcessWithoutNullStreams, r: Raster) {
  if (!p.stdin.write(r.buf)) await new Promise((res) => p.stdin.once('drain', res));
}

export function finish(p: ChildProcessWithoutNullStreams): Promise<void> {
  return new Promise((res, rej) => {
    p.on('close', (code) => (code === 0 ? res() : rej(new Error('ffmpeg exit ' + code))));
    p.stdin.end();
  });
}

export function pngWriter(out: string, w: number, h: number) {
  return spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', '-', '-frames:v', '1', out]);
}
