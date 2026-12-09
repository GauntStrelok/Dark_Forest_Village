# Dark Forest Village

## Project

A browser-based, turn-based incremental game built with plain JavaScript, HTML,
and CSS. Citizens are dice assigned to jobs; each year resolves production,
building effects, attacks, and events. Prestige resets a run and awards Hope.

There is no build step or application framework. Constants and helpers are ES
modules, along with the static data definitions. `index.html` loads their compatibility bridge before the remaining
deferred classic scripts; most systems still share the global `game` object.

## Structure

- `index.html`: page layout and script loading order.
- `js/index.js`, `js/onload.js`: shared namespaces and browser startup.
- `js/constants.js`, `js/helpers.js`: ES modules with named exports.
- `js/legacy-bridge.js`: temporary global exports for classic scripts. New
  modules should import their dependencies directly. Keep the bridge before
  deferred classic scripts in `index.html`; do not mark these scripts async.
- `js/package.json`: declares ES module semantics for Node tooling; browser
  script types remain controlled by `index.html`.
- `js/player.js`: player state, resource operations, prestige reset, serialization,
  and some UI lifecycle behavior.
- `js/data/`: definitions for resources, buildings, research, events, laws,
  citizen classes, and prestige upgrades. Definitions can include behavior.
  Resources, citizen classes, population costs, enemy names, laws/categories,
  and research tiers are static ES modules. Their JSDoc definitions describe
  field structure; `tests/unit/data/` validates fields and cross-references.
  Events export a `createEvents(services)` factory with explicit live runtime
  dependencies, wired by the compatibility bridge; they do not access global game
  state. Buildings, research, and prestige upgrades still use classic scripts.
- `js/game/`: turn resolution, gameplay actions, and save/load orchestration.
- `js/resource_production.js`: resource production and upkeep forecasts.
- `js/event_effects.js`: ES module applying and formatting fixed event resource
  changes; exposed as `eventEffects` by the compatibility bridge for the event UI.
- `js/elements/`: UI components mixed with dice, building, research, and law rules.
- `js/prestige/`: Hope formulas and upgrade modifiers.
- `js/tech/`: settings, statistics, events UI, hotkeys, and tooltips.
- `js/render.js`, `js/render/`, `js/animation.js`: rendering and animation.
- `js/saveload.js`: browser storage adapter.
- `css/`, `gfx/`: styles, themes, and images.
- `tests/`: Node-based gameplay tests and an isolated game harness.
- `Dockerfile`, `compose.yaml`, `docker/nginx.conf`: Nginx HTTP server setup.
  Run `docker compose up --build -d` and open `http://localhost:8080`.
  Compose mounts game assets read-only; refresh the browser after local edits.

## Working approach

- Refactor incrementally; preserve existing gameplay unless a change is requested.
- Prefer small, reviewable changes over a rewrite or new framework.
- Gradually separate game rules and state from DOM rendering as relevant code is
  changed. Avoid unrelated restructuring.
- Follow existing content definitions when adding buildings, research, or upgrades;
  check their interactions with production, turn processing, and prestige.
- Event choices with fixed resource gains/losses use `resourceEffects`, a map of
  `RESOURCE` keys to signed amounts. The shared event helpers generate outcome
  text and apply those changes through `player.add_resource`. Use the custom
  `resultText`/`result` pair instead for random, percentage-based, or other special
  outcomes; do not combine the two forms. Keep affordability in `isAvailable`.
  Event callbacks use injected services and `getPlayer()` so they follow player
  replacement on load. Import static dependencies directly; keep legacy global
  access confined to the bridge's service adapters.
- Static data modules export definitions without accessing or mutating `game`.
  Document their shape with JSDoc at the top of each file and keep structure
  tests aligned with intentional schema changes. The compatibility bridge
  exposes these exports on `game.data` for remaining classic consumers.
- Import `RESOURCE` from `js/data/resources.js` for resource string arguments
  and computed keys, e.g. `add_resource(RESOURCE.WHEAT, 5)` and
  `{ [RESOURCE.WHEAT]: 20 }`. IDs are stable save keys, not display names.
  Existing classic scripts can use the bridge's `RESOURCE` global. Migrate
  remaining literal references when working on those systems; ordinary property
  reads such as `player.resources.wheat` can remain.
- Keep save reliability improvements deferred until requested. Preserve existing
  save compatibility, and flag any proposed state change that would affect it.
- Update this file as the structure and project conventions evolve.

## Validation

- Use Node.js 22 or newer. Run `npm ci` once, then `npm test`.
  Tests first run `npm run typecheck`, using a development-only TypeScript
  dependency without emitting code. `jsconfig.json` currently checks resources,
  citizen classes, population costs and compile-only resource ID fixtures;
  expand coverage as more modules become typed. Legacy gameplay is not yet
  fully type-checked. Docker serving does not require Node dependencies.
  The gameplay harness uses Node's experimental VM module support to evaluate
  real modules with isolated randomness; `npm test` supplies the required flag.
- Add or update focused gameplay tests when changing rules or fixing gameplay bugs.
- When modifying a JavaScript file without associated unit tests, add focused
  tests for its relevant behavior in the same change. Cover meaningful outcomes
  and edge cases rather than implementation details. For declarative data or
  DOM-only files, use appropriate validation or integration tests instead of
  artificial unit tests, and explain that choice.
- When converting a file to an ES module, establish tests for its existing
  behavior before refactoring, then run them against the actual module exports.
  Keep the gameplay suite as protection against integration regressions.
- Use Node's built-in test runner for unit tests. Keep randomness and time
  deterministic. Ensure `npm test` discovers any newly introduced test locations
  and extensions.
- Put unit tests in `tests/unit/`, mirroring paths relative to `js/`:
  `js/helpers.js` maps to `tests/unit/helpers.test.mjs`, and
  `js/prestige/prestige.js` maps to `tests/unit/prestige/prestige.test.mjs`.
  Use `.test.mjs` for ES module tests; existing CommonJS tests can retain
  `.test.cjs`. Keep cross-system gameplay scenarios in `tests/core.test.cjs`.
- Run relevant tests before and after code changes. If a change breaks an
  existing test, investigate and report the failure; never silently delete,
  skip, weaken, or change assertions just to make the suite pass.
- For behavior-preserving refactors, fix the implementation if expectations
  break. Test imports or setup may change to accommodate module boundaries,
  but preserve behavioral expectations.
- If a requested behavior change requires new expectations, or a test is
  demonstrably incorrect, update it and explicitly warn the user in the final
  report: identify the affected tests, the old and new expectations, and why
  they changed. Also disclose test setup changes made during refactoring.
- If intended behavior is ambiguous or changing a test would authorize an
  unrequested gameplay change, ask the user before changing the expectation.
  Do not treat current behavior alone as proof that a failing test is wrong.
- Tests load actual game scripts with controlled randomness and time. Rendering,
  storage, event presentation, and DOM-dependent player initialization/cleanup are
  replaced by the harness; see `tests/README.md` for its limits.
- For UI changes, also verify affected behavior in a browser when available.
  Do not treat passing gameplay tests as browser validation.
- Report what was tested and any verification that could not be performed.
