/**
 * A World in Questions visual system (channel-wide; keep changes consistent across episodes).
 * Dark background; individuals as soft light dots; at most 4 state colors; the accent color is used only to point direction.
 */
export const C = {
  bg: '#12161D',
  bgRaise: '#1A1F28',
  grid: '#232A35',
  ink: '#EDE8DF', // body text
  muted: '#8A93A3', // secondary text
  ant: '#E9E4DA', // individual default
  food: '#F5B841', // state 2: carrying food / food
  trail: '#3FC1C9', // pheromone
  lilac: '#A78BFA', // state 3: comparison group
  accent: '#FF5E7E', // accent (use sparingly)
  obstacle: '#2A3140',
  obstacleEdge: '#3A4354',
  nest: '#C9B79C',
} as const;

export const RGB = {
  trail: [63, 193, 201] as const,
  food: [245, 184, 65] as const,
  lilac: [167, 139, 250] as const,
};

export const FONT = {
  sans: '"Inter", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
};

/** 4K canvas; world coordinates are designed at 1080p and drawn ×2 to 4K */
export const W = 3840;
export const H = 2160;
export const FPS = 30;
export const S = W / 1920; // world units → pixels
