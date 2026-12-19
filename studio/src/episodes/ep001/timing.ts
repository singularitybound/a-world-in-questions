/**
 * EP001 shot lengths, from the narration timeline (build/data/ep001-timeline.json).
 * All seconds in shot code are seconds on this timeline (t = 0 is the shot's first frame); a cue = when that sentence starts in the narration.
 */
import timeline from '../../../../episodes/ep001-ants/build/data/ep001-timeline.json';

const BY: Record<string, number> = Object.fromEntries(timeline.shots.map((s) => [s.id, s.frames]));
export const shotFrames = (id: string) => BY[id];
