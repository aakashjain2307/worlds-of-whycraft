# Worlds of Whycraft — Compliance Audit

Snapshot: 2026-07-18. The detailed findings below were captured before final image and handoff integration; this addendum records the resolution state.

## Final resolution addendum

Resolved after the audit:

- Reference-first generated art now exists in both public and validated-pack trees; four existing files alone are marked `cached: true`, exact prompts are beside them, and the world/victory runtime uses load-aware CSS fallbacks.
- README, QA report, image-generation trace, architecture, demo script, final screenshots, and isolated-port browser verification are committed.
- The final gate passes: content checks, 25 Vitest tests, production build, full 1440×900 journey, 1024×768 Forge, zero captured console errors, and zero failed browser responses.

Deliberately retained and documented as MVP limitations: the showcase client is purpose-built rather than a generic generated-pack renderer; the server image transport is an unwired injection seam; declared persona outcomes are not five executed traces; and the deeper keyboard/tablet/offline matrix remains future certification work.

## What is already strong

- The complete Forge → Theatre → four quests → victory → off-screen mission → parent report path exists.
- The 1440×900 screenshots are visually coherent and child-focused; the Bakery misconception response and parent report are especially clear.
- The reducer gates progression, tracks the primary misconception, supports retries/reset, and has exact-rational unit coverage.
- The committed JSON pack has strict Zod schemas, semantic checks, a content hash, safe storage boundaries, and server-side Codex SDK isolation.
- Playwright currently records a passing full tap/click path with no console errors or failed responses, plus a 1024×768 Forge screenshot.

## P0 — acceptance blockers or demo-claim risks

- [x] **Pre-generated art pack and runtime loading added.** Four high-value assets are present and truthfully cached; remaining entries retain code-native fallbacks.
- [ ] **The validated content pack is not the game engine's source of truth.** `src/App.tsx:15-24`, `src/screens/WorldMapScreen.tsx:5-18`, and each scene define showcase content directly. `src/App.tsx:62-77` optionally posts a brief but does not consume the returned progress URL, SSE events, or final pack. The generated pack calls the third scene `laboratory` (`generated/adventures/dragon-demo/scenes.json:158`), while the runtime uses `potion` (`src/game/types.ts:14`). This means validation does not validate the controls actually rendered.
- [ ] **The live image stage is an unwired seam.** `server/generation/orchestrator.ts:181-188` only publishes a “generating-art” message; it never constructs or invokes an `ImageProvider`. `server/images/OpenAIImageProvider.ts:24-48` requires an injected transport that is never supplied. Treat runtime image generation as a declared limitation unless it is wired and tested.
- [ ] **“Simulated playtests” are inferred from declarations, not executed.** `server/validation/adventurePack.ts:78-88` converts each persona's declared `expectedFinalState` directly into `passed`/`blocked-as-expected`. No persona trace files exist, although `ARCHITECTURE.md:433-439`, `PLAN.md:77`, and `DEMO-SCRIPT.md:148` promise them. The reducer's seeded-random test is useful evidence, but it is not five executed persona traces.
- [x] **Handoff evidence added.** README, QA report, image trace, prompt files and refreshed screenshots now document the final build.

If time does not permit all P0 implementation, update the handoff claims. In particular, `ARCHITECTURE.md:98,444-485,598-608` and `DEMO-SCRIPT.md:8,118,148` currently describe a client pack loader, committed raster assets, prompt files, image-provider generation, and traces that are not present.

## P1 — educational and interaction fidelity risks

- [ ] **The visible Potion puzzle cannot produce most declared wrong combinations.** Every bottle pours its one correct fixed amount (`src/screens/PotionScene.tsx:7-10,91-104`) and is then disabled. Tapping all three bottles and Complete always succeeds; overfill, wrong-ratio, smoke, and frog-cloud branches in `src/game/mechanics/potion.ts:60-85` are unreachable from the rendered controls except for the early incomplete/bubbles case. This weakens the claim that understanding is required and that random clicking is blocked.
- [ ] **Hangar consequence visuals do not match their semantic outcomes.** The evaluator distinguishes grounded, meteor-bounce, navigation-wobble, and overload (`src/game/mechanics/hangar.ts:73-123`), but the screen shows the same `puff!` for every failure (`src/screens/HangarScene.tsx:88`). With the only three available crystals totaling exactly one, the overloaded branch is also unreachable from the visible UI.
- [ ] **The Boss restoration allocation has no decoys or placement choice.** The generated pack declares half/quarter pieces plus eighth decoys (`generated/adventures/dragon-demo/scenes.json:319-337`), while the screen has three already-labelled buttons that each toggle only their required amount (`src/screens/BossScene.tsx:98-121`). The comparison and overlay still provide transfer evidence, but the final allocation is click-all rather than an allocation challenge.
- [ ] **Generation Theatre does not progressively summon artwork.** `src/screens/GenerationTheatre.tsx:91-119` displays emoji cast chips and test stamps, but no generated portraits/location thumbnails. The line at `:41` says cached storybook art is ready even though no cached art exists.
- [ ] **Theme selection is cosmetic.** Space and football can be selected, but `src/App.tsx` always presents The Shattered Dragon Kingdom. Either explicitly label these as preview-only in the handoff or pass the theme into a visible reskin/title so the extensibility claim is honest.

## P1 — browser verification gaps

- [ ] `tests/browser/showcase.spec.ts:37-78` exercises tap/select controls, not native drag-and-drop, despite the brief requiring Playwright verification of drag interactions.
- [ ] The 1024×768 test covers only the Parent Forge (`tests/browser/showcase.spec.ts:96-102`), not the map, games, boss, mission, or report.
- [ ] There is no keyboard-only completion test, deterministic-stage/replay test, reset-twice test, missing-image fallback test, or offline/API-failure full-flow test.
- [ ] The Playwright server is launched, but default frontend mode does not call it; the browser run therefore does not verify POST → SSE → validated GET integration.
- [ ] No browser test asserts each intermediate map repair, friendly Hangar/Potion failure visuals, printable mission layout, or generated-image request success/fallback.

## P2 — polish and evidence

- [ ] The visible “Presentation jump” is a demo shortcut inside the child map (`src/screens/WorldMapScreen.tsx:86-90`); consider hiding it behind an explicit presentation flag so the normal game has no debug-like control.
- [ ] The Sound control changes state but there are no sound effects. Audio is optional, so document this as a visual-only mute affordance or hide it until audio exists.
- [ ] Approximate seven-minute completion has not been evidenced with a timed child/usability run.
- [ ] Milestone console/test notes requested under `.logs/` were not retained; add at least one final test summary and an honest limitations note.

## Recommended final QA gate

1. Run `npm run verify` and `npm run test:e2e`; save command, timestamp, counts, and exit status under `.logs/`.
2. Add one real `dragTo` path in Bakery and Hangar, then repeat the entire flow using keyboard only.
3. Run the full route at 1440×900 and 1024×768, including boss, mission print preview, report, and reset/replay twice.
4. Run the production build with all external API routes blocked. Then force every generated raster URL to fail and confirm no broken image icons, missing-image responses, or blocked progression.
5. If generated art lands, verify reference sheet was first, every dependent prompt references it, PNG/WebP files have valid signatures/dimensions, prompt `.md` files match the registry, and only files that exist are marked cached.
6. Exercise demo API integration separately: valid/invalid POST, ordered SSE replay, validated GET, missing asset fallback/404, and missing-credential cached fallback.
7. Capture final screenshots for Forge, Generation Theatre, broken map, Bakery misconception, Hangar success/failure, Potion failure/success, Boss, restored world, real-world mission, parent report, and tablet critical screens.
8. Rehearse the three-minute demo with Wi-Fi disabled and time a fresh learner attempting the full route; record confusion points and actual duration.

## Ship decision

The final showcase is a polished, complete deterministic game prototype with generated world-state art, strong schema/reducer work, and verified handoff evidence. Generic pack-driven rendering, an orchestrator-wired image transport, and executed five-persona traces remain clearly stated post-MVP work rather than demo claims.
