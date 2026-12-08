# Unit tests

Mirror source paths relative to `js/` in this directory:

| Source | Unit test |
| --- | --- |
| `js/helpers.js` | `tests/unit/helpers.test.mjs` |
| `js/prestige/prestige.js` | `tests/unit/prestige/prestige.test.mjs` |

Add tests as each source file is modified or converted to a module. Import the
actual module exports and test meaningful behavior and edge cases. Use controlled
randomness and time when needed.

Run `npm test` from the project root. Node discovers nested `.test.mjs`,
`.test.cjs`, and `.test.js` files automatically. Cross-system gameplay tests
remain in `tests/core.test.cjs`.
