/** Speed-badge audit: logs every clock's sim time and the multiplier on its badge for each frame (read from hidden data-* markers in Clock; nothing visible changes). */
import { useEffect } from 'react';
import { useCurrentFrame } from 'remotion';
export function SpeedAudit() {
  const frame = useCurrentFrame();
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-clock-t]')] as HTMLElement[];
    const clocks = els.map((e) => ({ t: +e.dataset.clockT!, shown: +e.dataset.speed!, rewind: +(e.dataset.rewind ?? 0), name: e.dataset.name, o: +e.dataset.o! }));
    console.log('SPEEDAUDIT ' + JSON.stringify({ frame, clocks }));
  });
  return null;
}
