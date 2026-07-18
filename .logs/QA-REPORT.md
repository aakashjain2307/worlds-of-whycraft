# Worlds of Whycraft — QA report

**Baseline:** 18 July 2026  
**Result:** PASS for the deterministic three-adventure showcase path

## Automated verification

| Command | Result | Evidence |
| --- | --- | --- |
| `npm run verify` | PASS | Strict TypeScript check; generated-content safety check; 7 Vitest files / 30 tests passed; production build completed |
| `npm run test:e2e` | PASS | 4 Playwright tests passed: full dragon journey, space route, football route and tablet Forge; 29.7 s final run |
| Content validation | PASS | One published adventure pack checked; no blocking validation failures |
| Production build | PASS | 121 modules transformed; JS 342.28 kB / 100.80 kB gzip; CSS 81.05 kB / 18.33 kB gzip |
| Generated art | PASS | 18 valid PNGs across three worlds; both added worlds have reference-led broken/restored/victory art plus three distinct playable-location backgrounds; exact prompts committed |
| In-app visual QA | PASS | Space and football Forge previews, maps and first playable scenes inspected at `1440×900`; Football scene also inspected at `390×844`; zero browser warnings or errors |

The Playwright showcase test also asserts that its captured `consoleErrors` and failed HTTP responses are both empty.

## Browser acceptance coverage

- Parent Forge defaults and primary action render at `1440×900`.
- Deterministic Generation Theatre can finish and exposes the random-clicker failure check.
- Bakery deliberately takes the `1/8` denominator-confused path, reveals the equal-whole scaffold, then accepts `1/4`.
- Hangar requires the exact `1/2 + 1/4 + 1/4` allocation.
- Potion rejects an empty brew, then accepts the exact one-whole recipe.
- Castle requires comparison, two-eighth equivalence proof, and the restoration allocation in order.
- Restored world, real-world mission, and evidence-based Parent Insight are reachable.
- Parent Forge remains usable at `1024×768`.
- A live mobile scene check at `390×844` confirmed that the header, fraction comparison, interaction cards, target and discovery control stack without horizontal overflow.
- Tests emulate reduced motion and use semantic role/name locators rather than screen coordinates.
- Space explorers persists through generation into **The Moonbase That Lost Its Orbit**, completes the Morebit Observatory boss, chooses a station-window pattern, and reaches its Planet Dome mission and themed report.
- Football academy persists through generation into **The Fraction Cup Final**, completes the Impossible Cup Stadium boss, chooses a pitch pattern, and reaches its Team Kit mission and themed report.

## Multi-adventure delta verified

- Parent Forge selection persists through Generation Theatre into the chosen world.
- Product chrome reads **Worlds of Whycraft** throughout.
- Space uses Commander Nova, Bloop, its four moonbase locations and its own mission/report.
- Football uses Coach Amara, Kit, its four academy locations and its own mission/report.
- Dragon, space and football retain the same compare, allocate, construct and transfer success predicates.
- Each ending requires one of two cosmetic restoration choices before its mission unlocks.
- Browser listeners recorded zero console errors and zero failed HTTP responses in all three journeys.

## Screenshot index

1. [`01-parent-forge.png`](screenshots/01-parent-forge.png)
2. [`02-broken-world.png`](screenshots/02-broken-world.png)
3. [`03-bakery-misconception.png`](screenshots/03-bakery-misconception.png)
4. [`04-skyship-success.png`](screenshots/04-skyship-success.png)
5. [`05-boss-success.png`](screenshots/05-boss-success.png)
6. [`06-restored-world.png`](screenshots/06-restored-world.png)
7. [`07-parent-insight.png`](screenshots/07-parent-insight.png)
8. [`08-tablet-forge.png`](screenshots/08-tablet-forge.png)
9. [`09-space-parent-insight.png`](screenshots/09-space-parent-insight.png)
10. [`10-football-parent-insight.png`](screenshots/10-football-parent-insight.png)

## Validator evidence

The committed [`validation-report.json`](../generated/adventures/dragon-demo/validation-report.json) contains no failed check. It covers strict schemas, path-safe identifiers, cross-file references, an acyclic unlock graph, exact fraction comparison and sums, the primary misconception branch, multi-step transfer, child-safe feedback, observational reporting, deterministic personas, random-action protection, and scene solvability.

The only recorded warning is non-blocking: raster art is optional because all 13 registered assets have code-native fallbacks. Four registered assets are cached and loaded by the browser; nine intentionally use those fallbacks. Gameplay and mathematical correctness do not inspect generated pixels.

## Boundaries not claimed by this pass

- External Codex generation with a real `CODEX_API_KEY` was not exercised by this offline baseline.
- The three bundled showcase routes are deterministic authored configurations; a newly generated server pack is not yet bound into these generic themed renderers at runtime.
- The optional network image-provider transport is not wired or exercised by the server test run.
- This report is not a claim of broad browser/device certification, a security penetration test, or educational efficacy research.

## Runner note

The first Playwright attempt inside the restricted tool sandbox could not create `tsx`'s IPC socket in the system temporary directory (`EPERM`). Re-running the identical command with normal local-process permissions passed. This was a harness permission issue, not an application/test failure; a regular developer shell does not require special handling.

Re-run `npm run verify && npm run test:e2e` after changes to runtime logic, generated-pack schemas, asset loading, or responsive layout.
