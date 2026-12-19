import { createContext } from 'react';

/**
 * "Camera move" for Shorts: SimCanvas applies a transform before drawing, moving point (sx, sy) on the canvas to (dx, dy) and scaling by k.
 * This pulls the sim camera back so the square frame of the vertical video fits both nest and food. It affects only the canvas, not text or tags (Shorts lays those out separately).
 * All units are 4K canvas pixels. When not provided (main video) it does nothing.
 */
export type Reframe = { k: number; sx: number; sy: number; dx: number; dy: number };
export const ReframeCtx = createContext<Reframe | null>(null);
