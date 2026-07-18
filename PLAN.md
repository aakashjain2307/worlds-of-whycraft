# Worlds of Whycraft — Build Plan

## Goal

Ship a polished, replayable browser-game MVP with three selectable fraction adventures: **The Shattered Dragon Kingdom**, **The Moonbase That Lost Its Orbit** and **The Fraction Cup Final**. Every complete parent-to-child-to-parent journey must run without live AI or image calls once installed.

## Product slice

The MVP supports comparing and combining fractions, with an age-eight default and child-facing design tuned primarily for ages 7–9. Dragon, space and football are all playable story routes over the same exact, reviewed mechanic contracts. Dragon remains the reference generated-data and raster-art pack; the other routes prove bounded narrative and presentation variation rather than new curriculum breadth.

## Milestones

### 0. Foundation and decisions

- Record architecture, visual direction, demo flow, risks and fallbacks.
- Start from a minimal React + TypeScript + Vite app because the repository is empty.
- Use React for the whole showcase surface; interactive game scenes use pointer/keyboard-driven React/SVG primitives. The scene contract remains engine-agnostic, so a Phaser renderer can be added without changing content packs.
- Make the deterministic demo the source of truth.

Exit check: documentation exists and the project boots to a minimal shell.

### 1. Complete deterministic game loop

- Parent Forge with the five requested inputs and three real theme choices.
- A bounded adventure catalog for **The Shattered Dragon Kingdom**, **The Moonbase That Lost Its Orbit** and **The Fraction Cup Final**; each route supplies its own world title, cast, location language, reactions, three optional secrets, two-option restoration choice and ending while reusing reviewed mechanics.
- Generation Theatre with replayable staged progress and simulated learner checks.
- Broken/repaired world map and location unlocking.
- Dragon Bakery compare-parts mechanic with misconception-specific intervention.
- Skyship fraction-allocation mechanic with visible compartment fill.
- Potion construct-a-whole mechanic with playful failure reactions.
- Multi-step boss transfer challenge and restoration payoff.
- Off-screen mission card and evidence-based parent insight.
- Reset, mute and presentation controls.

Exit check: the full happy path and primary misconception path work without network access in every theme, and changing the theme changes the visible adventure rather than only a selected card.

### 2. Child-focused visual system

- Storybook layout, warm cream reading surfaces, indigo damaged world, gold magic, dragon green and coral actions.
- Large touch targets, short dialogue, focus-visible keyboard support and responsive laptop/tablet layouts.
- Lightweight particles, character idle motion, world repair transitions and reduced-motion fallbacks.
- No correctness signal relies on colour alone.
- Distinct fantasy, space and football palettes and motifs, while maintaining one accessible storybook component system.

Exit check: every screen feels like one coherent illustrated adventure at 1440×900 and 1024×768.

### 3. Schemas and adventure pack

- Define strict TypeScript and runtime schemas for parent briefs, quest bibles, scenes, misconception branches and reports.
- Store the showcase configuration under `generated/adventures/dragon-demo/` using the required filenames.
- Validate values, references, dialogue length, success paths and fraction totals.
- Add invalid fixtures and validator tests.

Exit check: the renderer loads the showcase from validated configuration and rejects malformed packs.

### 4. Generation service and Codex boundary

- Small Node server accepts a brief and emits staged progress.
- `DEMO_MODE=true` replays cached stages and serves the validated pack.
- Add a server-only Codex adapter behind an interface. Normal generation is confined to `generated/adventures/{id}/`; it cannot modify application code.
- Persist generation trace, playtest plan and validation report.
- Missing credentials fall back to demo mode with a visible, friendly status.

Exit check: API contract works in demo mode and the live adapter is isolated and documented.

### 5. Generated art

- Generate the world/character reference sheet first.
- Use that reference to generate the primary world-map/victory art used by the experience.
- Keep fraction geometry, controls, meters and labels code-native.
- Persist every prompt beside the assets and provide CSS/SVG fallbacks.

Exit check: no broken images, consistent palette, and the game remains playable if every raster asset is unavailable.

### 6. Playtesting and browser verification

- Unit tests for schema validation, progression, scoring and reports.
- Browser tests for forge, generation, all scenes, misconception retry, boss, mission and report.
- Simulated traces for correct, denominator-confused, random, visual and impatient learners.
- Verify console errors and responsive layouts in the rendered app.
- Capture acceptance screenshots under `.logs/screenshots/`.

Exit check: lint, typecheck, unit and browser checks pass; no uncaught browser errors.

### 7. Hackathon handoff

- README with setup, offline demo, architecture and novelty.
- Three-minute walkthrough and reset instructions.
- Codex generation trace, playtest evidence and before/after screenshots.
- Record honest limitations and next steps.
- Explain which supplied child-play research signals became design decisions and which still require real usability evidence.

## Research-derived product checks

The supplied research synthesis is a design input, not an efficacy claim. It adds these acceptance questions to the build:

1. Does the child see a world to change before they see a lesson or score?
2. Does every attempt produce an immediate, understandable reaction?
3. Is there meaningful bounded choice without a large inventory or navigation burden?
4. Do the compare, allocate, construct and transfer scenes feel like different uses of one idea?
5. Does each adventure contain at least one optional harmless surprise?
6. Are instructions short, targets large and the primary action apparent within three seconds?
7. Is parent evidence separated from play and limited to observed behaviour?
8. In a future child test, does the learner begin interacting within ten seconds without explanation?

The intended balance is approximately 70% adventure/interaction, 20% contextual guidance and 10% explicit reflection. That ratio guides editing but is not presented as measured telemetry.

## Verification cadence

At each meaningful milestone:

1. Run formatting/linting and type checks.
2. Run the relevant tests.
3. Start the app and interact with the rendered flow.
4. Inspect browser console output and visual layout.
5. Save evidence and remaining issues under `.logs/`.

## Risks and fallbacks

| Risk | Mitigation |
| --- | --- |
| Live Codex SDK credentials unavailable | Cached validated demo pack and deterministic progress stream remain the default showcase path. |
| Image generation fails or varies | Code-native storybook scenes stay complete; raster art is enhancement-only with CSS/SVG fallback layers. |
| Drag interactions are awkward on touch/keyboard | Every draggable object also supports tap/select then tap/place, plus keyboard controls. |
| Random clicking bypasses learning | Allocation scenes require exact totals; comparison and boss steps require distinct correct evidence before progressing. |
| Seven-minute scope becomes too long | Keep instructions under two short sentences and allow immediate transitions after success. |
| Small tablet layout clips | Use flexible scene canvases, minimum 48 px controls and test 1024×768 explicitly. |
| Audio delays polish | Ship a clear mute toggle and synthesized optional effects only after the visual loop is reliable. |
| Theme copy drifts away from the learning contract | Keep one typed adventure catalog over the same semantic mechanic IDs and run the same progression checks for all routes. |
| Research language is mistaken for efficacy evidence | Label it as directional synthesis and schedule observation with children instead of claiming learning impact. |

## Priority rule

When time competes: playable loop → educational mechanics → three-route consistency → visual polish → demo reliability → generation pipeline → art variety → audio.
