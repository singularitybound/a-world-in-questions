# A World in Questions · Sim Lab

The simulations behind the YouTube channel **A World in Questions**.
Every simulated frame in our videos comes from the code in this repository, and you can run the models yourself.

**Episode 1 — How Ants Find the Shortest Path With No Leader**
Play with the colony in your browser: `docs/ants/index.html` (published with GitHub Pages).

**Episode 2 — Why Back-to-Front Boarding Is So Slow**
Board the plane yourself: `docs/boarding/index.html` (published with GitHub Pages).

## What's here

| Folder | What it is |
|---|---|
| `engine/` | Deterministic simulation engine (seeded RNG, pheromone fields) and the models: free-foraging ants, the double bridge, airplane boarding (`engine/models/boarding.ts`) |
| `web/src/` | The ants page (`npm run web:build` writes it to `web/dist/`) |
| `web/ep002c/` | The boarding page (`npm run web:boarding` writes it to `docs/boarding/`) |
| `docs/` | The built page, served by GitHub Pages |
| `studio/` | The Remotion projects that render every shot in 4K: episode 1 in `studio/src/` (`npm run studio`), episode 2 in `studio/src/ep002c/` (`npm run studio:boarding`) |
| `scripts/` | Batch runs behind the numbers in the videos (e.g. `bridge-runs.ts`, `sweep-foraging.ts`; for episode 2, `ep002c-facts.ts` and `ep002c-climb.ts`) |
| `episodes/ep001-ants/build/` | Scenario configs and data used by the shots and the page |
| `episodes/ep002-boarding/` | Simulation results (200 seeds per method) and narration word timings used by the episode 2 shots |

## Run it

```bash
npm install
npm test               # engine tests
npm run web:build      # build the ants page
npm run web:boarding   # build the boarding page
npm run studio         # open the episode 1 shots in Remotion Studio
npm run studio:boarding  # open the episode 2 shots
```

In episode 2, the short screen recording of the web page (one shot near the end) is not included; the rest renders from code.

Requires Node.js 22+.

## License

MIT — see `LICENSE`.
