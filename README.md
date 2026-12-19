# A World in Questions · Sim Lab

The simulations behind the YouTube channel **A World in Questions**.
Every simulated frame in our videos comes from the code in this repository, and you can run the models yourself.

**Episode 1 — How Ants Find the Shortest Path With No Leader**
Play with the colony in your browser: `docs/ants/index.html` (published with GitHub Pages).

## What's here

| Folder | What it is |
|---|---|
| `engine/` | Deterministic simulation engine (seeded RNG, pheromone fields) and the models: free-foraging ants, the double bridge |
| `web/src/` | The interactive page (`npm run web:build` writes it to `web/dist/`) |
| `docs/` | The built page, served by GitHub Pages |
| `studio/` | The Remotion project that renders every shot of the video in 4K |
| `scripts/` | Batch runs behind the numbers in the video (e.g. `bridge-runs.ts`, `sweep-foraging.ts`) |
| `episodes/ep001-ants/build/` | Scenario configs and data used by the shots and the page |

## Run it

```bash
npm install
npm test               # engine tests
npm run web:build      # build the interactive page
npm run studio         # open the shots in Remotion Studio
```

Requires Node.js 22+.

## License

MIT — see `LICENSE`.
