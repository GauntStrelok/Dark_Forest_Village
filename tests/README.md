# Core gameplay tests

Run with Node.js 22 or newer:

```sh
npm ci
npm test
```

The suite uses Node's built-in test runner. `npm test` first runs type checking
with a development-only TypeScript dependency. `npm run typecheck` checks the
resource data modules listed in `jsconfig.json`; it does not yet check all legacy
gameplay files. Compile-only fixtures in `tests/types/` verify that misspelled
resource IDs and cost keys are rejected. No JavaScript is emitted.

`npm test` discovers tests recursively. Add module unit tests under `tests/unit/`,
mirroring paths relative to `js/`; see [unit/README.md](unit/README.md).
The existing gameplay scenarios remain in `core.test.cjs`.
`unit/data/` validates the static definitions against their documented JSDoc
structure, including resource references, complete population cost coverage,
law categories/defaults and citizen support thresholds. JSDoc documents the
shape for editors; these tests enforce it at runtime during `npm test`.

The tests cover initial state, resource purchases, dice rolls and cloning,
production and upkeep, research eligibility and purchases, turn resolution,
worker training, attacks, events, cooldowns, and prestige rewards and resets.

Each gameplay test asynchronously creates an isolated JavaScript VM, evaluates
the ES module compatibility bridge, and loads the remaining actual game scripts
in their HTML load order. Randomness is seeded and the clock is controlled;
individual tests can override random samples or advance time. Expected results
are explicit gameplay outcomes rather than copies of the production formulas.

The gameplay harness uses `vm.SourceTextModule` to execute real modules without
rewriting their source. `npm test` enables `--experimental-vm-modules`; Node may
print an experimental-feature warning. Unit tests import module exports directly
and do not require the game harness. Existing gameplay expectations are unchanged.

The harness replaces rendering, persistence, event presentation, and the
DOM-dependent Player.init/cleanup methods. It supplies location bookkeeping
normally performed by those methods. These tests therefore do not validate DOM
rendering, drag-and-drop, browser startup, save/load reliability, or the original
init/cleanup implementation. Some scenarios use small event or research content
fixtures to isolate selection behavior; their selection algorithms remain real.

Add gameplay scenarios to core.test.cjs. Keep browser/storage behavior out of
the harness rather than introducing a fake DOM that silently accepts everything.
