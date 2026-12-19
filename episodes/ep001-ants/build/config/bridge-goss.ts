/**
 * C32–C35 (P49–P52): double bridge built from the Goss 1989 paper's model (k = 20, n = 2, Φ = 0.5, ants enter from both directions, no evaporation, r = 2).
 * Data: scripts/bridge-runs.ts → build/data/bridge-hist.json (1000 runs, scoring fork choices 501–1000). Result: SIM-bridge.
 * Shot seed BRIDGE_SEED: one "typical" run - both branches about even at first, short branch takes over within a few minutes (candidates in bridge-hist.json heroCandidates).
 */
import { defaultBridge, type BridgeParams } from '../../../../engine/models/bridge.ts';

export const bridgeGoss: BridgeParams = { ...defaultBridge, ratio: 2 };
// Seed 25: short-branch share 0.43–0.50 for the first 60 s (branches about even at first), passes 0.8 at about 4 minutes, stays above 0.9 after 6 minutes; score for choices 501–1000 ≥ 0.85
export const BRIDGE_SEED = 25;
