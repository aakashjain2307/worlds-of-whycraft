# Worlds of Whycraft

**A child does not leave the story to answer a fraction question—the fraction is the world.**

Worlds of Whycraft is a polished, offline-first learning-game prototype in which a child changes a broken world by reasoning with fractions. It offers three complete story routes—dragon fantasy, moonbase rescue and a magical cup final—built on the same reviewed learning engine. The default showcase, **The Shattered Dragon Kingdom**, turns a specific misconception—“`1/8` is larger than `1/4` because 8 is larger than 4”—into a broken law of a magical world.

![The restored Dragon Kingdom](.logs/screenshots/06-restored-world.png)

## Three adventures, one learning promise

| Adventure | Child-facing fantasy | Shared learning arc |
| --- | --- | --- |
| **The Shattered Dragon Kingdom** | Feed a baby dragon, relaunch a skyship, brew a restoration potion and confront Lord Denominator. | Compare equal wholes, construct one whole, then transfer the reasoning. |
| **The Moonbase That Lost Its Orbit** | Visit the Meteor Galley, Starship Engine Deck and Terraforming Lab before confronting Admiral Morebit at the observatory. | The same exact relationships appear as mooncake sectors, one energy core and one pocket atmosphere. |
| **The Fraction Cup Final** | Repair the Half-Time Café, Formation Workshop and Team Drink Lab before challenging Manager Moregoals at the stadium. | The same ideas appear as team-pizza slices, pitch-zone charge and one match-day cooler. |

All three are deterministic playable routes, not three claims of curriculum breadth. They deliberately vary story, characters, objects, reactions and visual identity around one tightly tested fraction progression. Each includes three harmless discoverable reactions and a two-option cosmetic restoration choice; neither can create learning evidence or bypass a quest.

## What the showcase proves

- **A misconception becomes story causality.** Lord Denominator's faulty rule has physically cracked the kingdom.
- **Learning is the mechanic.** Cake pieces, skyship power, potion volume, and the restoration spell are exact fraction objects—not quizzes between unrelated game actions.
- **Feedback is diagnostic, visible, and kind.** Choosing `1/8` in the Bakery reveals two identical cakes split four and eight ways, keeps retry available, and records the observed reasoning without shame.
- **Success requires transfer.** The castle combines comparison, the visual equivalence `2/8 = 1/4`, and `1/2 + 1/4 + 1/4 = 1` in a gated three-step ritual.
- **The ending leaves the screen.** A paper-shield mission carries the same fractions into the real world, followed by a parent report based only on observed session evidence.
- **The demo is dependable.** Every bundled route is deterministic, works without AI credentials or network access, and has no raster-art dependency.

## Research translated into design

The product decisions are informed by the practical synthesis supplied with this project about the kinds of digital play children return to. That synthesis is treated as directional design input, not as proof that this prototype improves learning outcomes and not as a substitute for testing with children.

| Research signal | Worlds of Whycraft response |
| --- | --- |
| Children are drawn to agency and visible consequences. | A successful action relights, reconnects, launches or restores the world; the primary reward is transformation rather than coins, streaks or a score counter. |
| Immediate cause and effect sustains exploration. | Every attempt gets a quick physical or character reaction, with a short contextual hint only when it is useful. |
| Autonomy works best here as bounded choice. | The child chooses one of three worlds and can discover optional surprises without facing a large inventory or open-ended navigation. |
| Role-play makes the child the capable participant. | Characters sincerely need the player's help; they react with personality instead of behaving like an all-knowing test proctor. |
| Variety can reveal whether an idea transfers. | Each route represents the same fraction relationship through compare, allocate, construct and final-transfer mechanics rather than repeating one quiz skin. |
| Parents and children need different experiences. | The child sees an adventure; the evidence-based Parent Insight appears only after play and reports observed session actions without a mastery claim. |

The working content balance is roughly **70% adventure and interaction, 20% contextual guidance and 10% explicit reflection**. It is a design heuristic, not an instrumented measurement. The current age-eight default uses the research's ages 7–9 guidance: large targets, short sentences, no time pressure, expressive feedback and one obvious action at a time. A future `ageMode` can vary hint timing, dialogue length and boss complexity after usability evidence exists.

## Quick start

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The Vite client runs on port `5173`; the local generation API runs on `127.0.0.1:8787` and is proxied under `/api`.

If those conventional ports are already occupied, use the isolated pair used by this workspace's final preview:

```bash
PORT=41740 VITE_WEB_PORT=41739 VITE_SERVER_PORT=41740 npm run dev
```

Then open [http://127.0.0.1:41739](http://127.0.0.1:41739).

The default configuration is the recommended dragon showcase. To play another complete route, select **Space explorers** or **Football academy** in the Parent Forge before choosing **Forge the Adventure**. Use **Finish build** if time is short.

### Explicit offline/demo mode

```bash
DEMO_MODE=true npm run dev
```

`DEMO_MODE` defaults to `true`. The server replays fixed generation progress and serves the committed, validated `dragon-demo` pack. The browser selects one of three bundled, deterministic theme configurations; all use code-native visual fallbacks, while the dragon route also uses the committed reference-led raster set.

### Opt-in Codex generation path

```bash
DEMO_MODE=false \
CODEX_API_KEY="your-key" \
VITE_LIVE_GENERATION=true \
npm run dev
```

This enables Parent Forge submission to the server and selects the server-only `@openai/codex-sdk` adapter. Codex receives one fresh, network-disabled, workspace-write thread whose only writable directory is that adventure's staging folder. The server—not generated content—owns validation and publication.

If `DEMO_MODE=false` but `CODEX_API_KEY` is missing, the API reports `cached-fallback` mode and uses the verified demo pack.

> The live pipeline is an implemented API/prototype boundary, not the showcase's reliability path. The browser renders one of three reviewed theme configurations over the fixed fraction runtime; it does not yet hot-load an arbitrary newly generated pack into generic scene renderers.

## The seven-minute dragon route

1. **Parent Forge** — concept, age, interest, current struggle, and session length are visible and editable.
2. **Generation Theatre** — eight tangible stages show the broken law, cast, quests, art, validation, and deterministic learner simulations.
3. **Broken world map** — Bakery is ready; later locations and the castle are progression-gated.
4. **Dragon Bakery** — compare `1/4` and `1/8` cut from identical wholes. Deliberately choose `1/8` to show the targeted intervention.
5. **Skyship Hangar** — allocate `1/2`, `1/4`, and `1/4` to three named systems to make one whole.
6. **Potion Laboratory** — transfer the same whole construction into proportional liquid amounts.
7. **Castle ritual** — choose the larger piece, prove two eighths cover one quarter, then cast the one-whole restoration spell.
8. **Restored world** — open the off-screen shield mission and the cautious, evidence-based Parent Insight report.

For the rehearsed three-minute judge route, use [DEMO-SCRIPT.md](DEMO-SCRIPT.md).

The moonbase and cup-final adventures follow the same reliable phase structure with their own titles, characters, location copy, world reactions, optional secrets and restoration payoff. That shared structure is intentional: the expansion tests narrative breadth and transfer of one concept without introducing unreviewed executable mechanics.

![The Bakery misconception intervention](.logs/screenshots/03-bakery-misconception.png)

## Architecture

The governing rule is simple:

> Reviewed application code owns mechanics, progression, accessibility, and safety. Generated adventure packs supply bounded data and presentation metadata only.

| Layer | Responsibility |
| --- | --- |
| React/Vite client | Parent Forge, Generation Theatre, storybook scenes, presentation controls, and report UI |
| Pure game runtime | Exact rational arithmetic, progression guards, success predicates, misconception state, and evidence ledger |
| Zod domain schemas | Strict document shapes, typed mechanics, safe identifiers, and cross-file validation contracts |
| Express API | Parent-brief validation, ordered progress/status endpoints, safe pack and asset serving |
| Generation orchestrator | Cached-demo replay or one-thread Codex generation, deadlines, staging, validation, and atomic publication |
| File-backed storage | Path-bounded JSON packs under `generated/adventures/`; incomplete output stays in `generated/.staging/` |
| Image provider seam | Optional presentation art with verified cached/code-native fallback; pixels never determine a puzzle answer |

Fraction equality and comparison use integer rational arithmetic and cross multiplication, not decimal tolerances. Screens dispatch semantic actions such as “assign this quarter to shields”; animation and artwork cannot create evidence or unlock a scene.

The API surface is deliberately small:

```text
GET  /api/health
POST /api/adventures
GET  /api/adventures/:id/events
GET  /api/adventures/:id/status
GET  /api/adventures/:id
GET  /api/adventures/:id/assets/:assetName
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full trust model, schemas, failure handling, and evolution path. [VISUAL-DIRECTION.md](VISUAL-DIRECTION.md) documents the storybook system, responsive targets, accessibility cues, motion, and image-generation brief.

## Generated data and art

The committed showcase pack is inspectable at [`generated/adventures/dragon-demo/`](generated/adventures/dragon-demo/):

```text
parent-brief.json
learning-quest-bible.json
world.json
characters.json
scenes.json
dialogue.json
misconceptions.json
asset-prompts.json
playtest-plan.json
validation-report.json
```

`asset-prompts.json` is a 13-item registry with stable IDs, generation order, exact base prompts, reference dependencies, alt text, and a code-native fallback for every asset. Four high-value renders are committed in both [`public/generated/dragon-demo/assets/`](public/generated/dragon-demo/assets/) and the pack's `assets/` directory:

- the reference sheet, generated first and cleaned of model-added text;
- the damaged world map;
- a composition-matched restored map used for progressive repair;
- a dedicated restored-world victory panorama.

The browser load-checks those images and crossfades the two map states; if either map or the victory image fails, the complete CSS/SVG kingdom remains visible. The other nine registered scene/portrait assets intentionally remain `cached: false` and use their polished code-native fallbacks. Exact prompts and the post-generation cleanup instruction live beside the assets under [`public/generated/dragon-demo/prompts/`](public/generated/dragon-demo/prompts/); [the image trace](.logs/IMAGEGEN-TRACE.md) records order, references, dimensions, and checksums.

The validator-owned report records strict schema, path safety, reference integrity, exact fraction mathematics, misconception coverage, non-shaming copy, transfer requirements, and deterministic learner simulations. Generated JSON is never imported or executed as application code.

## Testing and verification

```bash
npm run typecheck     # strict TypeScript project build
npm run lint          # typecheck + generated-content safety checks
npm test              # Vitest unit, domain, reducer, server, and simulation tests
npm run build         # production TypeScript + Vite build
npm run verify        # lint + unit tests + production build
npm run test:e2e      # Playwright full journey + tablet Forge acceptance
```

The verified baseline on 18 July 2026 is:

- `npm run verify`: passed; 6 test files and 25 Vitest tests passed, content checks passed, and the production bundle built.
- `npm run test:e2e`: passed; 2 Playwright tests covered the complete misconception/transfer route and the `1024×768` Parent Forge.
- The browser test asserts zero captured console errors and zero failed HTTP responses during the showcase route.
- Eight acceptance screenshots are under [`.logs/screenshots/`](.logs/screenshots/); the concise run record is [`.logs/QA-REPORT.md`](.logs/QA-REPORT.md).

Playwright starts both local services automatically. Its primary viewport is `1440×900`, with an additional `1024×768` Forge check and reduced-motion emulation.

## Project map

```text
src/adventures/          three reviewed themes, bounded choice, secrets and presentation copy
src/screens/             story screens and scene renderers
src/game/                reducer, exact mechanics, progression, and evidence
src/domain/              strict generated-pack schemas and semantic validation
server/generation/       cached and Codex adapters plus ordered progress
server/validation/       pack and parent-brief trust boundary
server/storage/          path-safe staging, hashing, serving, and publication
generated/adventures/    committed validated packs
tests/                   domain, runtime, mechanics, server, and browser tests
.logs/screenshots/       acceptance evidence
public/generated/        committed browser art and exact prompts
.logs/IMAGEGEN-TRACE.md  reference-first generation evidence
```

## Current scope and limitations

- Three polished routes are playable, but they share the same compare → allocate → construct → transfer fraction progression. They are thematic and representational variants, not three different maths games.
- Only the dragon adventure currently exists as a fully validated generated JSON and raster-art pack. Space and football are reviewed bundled theme configurations with code-native presentation assets.
- The client runtime is purpose-built for these four fraction mechanic contracts; live-generated packs are validated and publishable through the API but are not yet dynamically rendered by the browser.
- `OpenAIImageProvider` is a provider/injection seam. The server does not ship a network image transport; cached or code-native art remains the runtime-safe path.
- Storage is local and file-backed. There are no accounts, database, sync, multiplayer, child profiles, free-form child chat, or persistent analytics.
- Parent Insight describes only actions observed in the current session and intentionally does not diagnose the learner or claim topic mastery.
- Tap/select and keyboard-friendly semantic controls are the dependable input path; elaborate drag physics, voice, and action-game systems are out of scope.
- The supplied research synthesis has influenced design, but no child usability or learning-efficacy study has been run. The next product test is whether a child begins interacting within ten seconds without explanation, followed by observation of comprehension, delight and reading load across the three routes.

## Presentation notes

- Use **Finish build** to skip deterministic theatre timing without skipping its checks.
- Use the top-bar motion toggle on a slow projector or honor the operating system's reduced-motion preference.
- Deliberately choose `1/8` first in the Bakery; this is the clearest proof that the experience responds to the misconception rather than merely marking an answer wrong.
- **Reset demo** restores the complete Parent Forge defaults and clears session evidence.
- For judging, keep [the validation report](generated/adventures/dragon-demo/validation-report.json), [playtest plan](generated/adventures/dragon-demo/playtest-plan.json), and [QA report](.logs/QA-REPORT.md) nearby.

The implementation plan and milestone definition are in [PLAN.md](PLAN.md).
