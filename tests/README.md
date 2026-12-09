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

The event result smoke test discovers every event choice and executes its actual
outcome through `applyOptionResult` in a fresh game with seeded randomness,
resources, citizens, and relevant
eligibility conditions. It runs `onSelected` first and asserts eligibility and
choice availability rather than skipping unavailable choices. Failures identify
the event ID and choice text. This checks for exceptions in the prepared state;
it does not prove exact outcomes, balance, every random branch, or DOM lifecycle
correctness (the harness replacements described below still apply).
Fixed resource choices also have explicit gain/loss regression cases established
before their migration. Unit tests cover shared effect formatting and application;
the event schema accepts either `resourceEffects` or the custom `resultText`/`result`
pair and checks resource IDs and amounts. Existing gameplay expectations remain
unchanged; result tests now call the same shared dispatcher as the UI.
Event schema tests import `createEvents` directly and verify that creating a
catalog does not access runtime services. Gameplay tests load the same factory
through the bridge with live service adapters; player replacement and percentage
modifier regression tests preserve the pre-conversion behavior. The browser event
fixture imports the real bridge too, rather than loading events as a classic script.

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

Serve the repository root (for example, `python -m http.server 8081 --bind 127.0.0.1`)
and open `http://localhost:8081/tests/browser/events.html` for the event UI
integration check (a PASS/FAIL result appears on the page). The Docker server
does not mount the tests directory. This check loads the actual
event definitions and renderer with a minimal player fixture and checks real DOM
output, choice availability, resource outcomes, and closing. It does not exercise
the full player lifecycle or event selection. `npm test` also validates event
definition fields; the core selection fixture uses `isEligible` and `onSelected`.
