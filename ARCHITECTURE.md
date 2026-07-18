# Worlds of Whycraft — Architecture

## 1. Purpose and architectural stance

This architecture supports the Worlds of Whycraft hackathon MVP: three deterministic, short fraction adventures that remain fully playable without live AI or image services. **The Shattered Dragon Kingdom** is the reference implementation and fully validated generated pack; the space and football routes reuse the reviewed mechanics through bounded, authored theme configuration.

The central boundary is:

> Application code owns mechanics, progression, accessibility and safety. Generated adventure packs supply validated content and parameters only.

Normal adventure generation must never create or modify executable game code. A pack is untrusted data until the server has parsed, validated, simulated and published it. The client only receives published packs.

The first release optimises for three reliable themed routes, precise fraction interactions and fast visual iteration. It does not optimise for an open-ended game platform, high-action physics or broad curriculum coverage.

## 2. Stack decisions

| Area | MVP choice | Why |
| --- | --- | --- |
| Language | TypeScript in strict mode | One type system across browser, server, schemas and tests. |
| Browser app | React + Vite | Fast empty-repository setup; suitable for the Forge, theatre, game, mission and report in one coherent UI. |
| Scene rendering | React components with SVG for mathematical/interactable geometry and CSS for presentation | Exact fraction shapes, DOM accessibility, responsive layouts and deterministic visual tests. |
| Routing | A small application state machine; URL routes only for useful entry points such as demo/reset | The experience is one short, gated journey rather than a general multi-page site. |
| Client state | `useReducer` plus narrowly scoped contexts | Progression is finite and event-driven; a larger state library is unnecessary for the MVP. |
| Runtime schemas | Zod, with TypeScript types inferred from schemas | Generated JSON cannot be trusted on compile-time types alone. |
| Server | Small Node.js TypeScript service | Keeps API credentials, Codex execution, file access, validation and image generation out of the browser. |
| Progress transport | Server-Sent Events (SSE), with a polling fallback | Generation is server-to-client, ordered and append-only; bidirectional WebSockets add no MVP value. |
| Storage | File-backed adventure packs with atomic publication | Fits a hackathon, is inspectable in the demo, and avoids accounts or a database. |
| Tests | Vitest, React Testing Library and Playwright | Covers pure rules, accessible interactions and the actual rendered end-to-end journey. |

Exact package versions should be pinned by the lockfile. No runtime package may be required for content that can be expressed as a small pure TypeScript utility.

## 3. Why React/SVG instead of Phaser for the MVP

The build brief suggests Phaser for interactive scenes, but the build plan deliberately chooses pointer- and keyboard-driven React/SVG primitives. That is the lower-risk MVP renderer for this game:

- The core interactions are selecting, dragging, pouring and allocating bounded 2D quantities—not collision, camera, tile-map or real-time combat systems.
- SVG represents quarters, eighths, fill levels, hit regions and focus states exactly. Correctness never depends on sampling a painted image or on floating-point pixels.
- DOM-backed controls provide keyboard operation, visible focus, screen-reader names, reduced-motion behaviour and tap/select alternatives without building a second accessibility layer over canvas.
- React avoids a lifecycle and state bridge between the surrounding storybook UI and a Phaser canvas.
- Pure reducers plus SVG give stable screenshots and reproducible Playwright actions, which protect the showcase path.
- Fewer rendering and asset-loading abstractions leave more hackathon time for the complete learning loop and visual polish.

This is not a permanent rejection of Phaser. Content schemas, rational arithmetic, scene reducers and progression rules do not import React. Each mechanic is exposed through a small engine contract, so a later `PhaserSceneRenderer` can consume the same scene view model and dispatch the same actions. Phaser becomes worthwhile if later adventures need continuous movement, collision systems, large animated maps or many sprites.

Generated raster art remains presentation-only. Fraction pieces, compartments, fill meters, drag targets, controls, labels and correctness geometry are always HTML/SVG/CSS primitives.

## 4. System overview

```mermaid
flowchart LR
    subgraph Browser["Browser — React application"]
        Forge["Parent Forge"]
        Theatre["Generation Theatre"]
        Catalog["Reviewed adventure catalog"]
        Loader["Validated pack loader"]
        Runtime["Deterministic game runtime"]
        SVG["React / SVG scene renderers"]
        Ledger["Session evidence ledger"]
        Report["Mission + parent insight"]
        Forge --> Theatre
        Theatre --> Catalog
        Theatre --> Loader
        Catalog --> Runtime
        Loader --> Runtime
        Runtime <--> SVG
        Runtime --> Ledger
        Ledger --> Report
    end

    subgraph Server["Node server — trust boundary"]
        API["Adventure API + ordered progress events"]
        Pipeline["Generation orchestrator"]
        Validator["Schema, semantic, safety and simulation validation"]
        CodexBoundary["CodexAdapter — server only"]
        Images["ImageProvider — server only"]
        Publisher["Atomic pack publisher"]
        API --> Pipeline
        Pipeline --> CodexBoundary
        Pipeline --> Images
        Pipeline --> Validator
        Validator --> Publisher
    end

    subgraph Files["File-backed storage"]
        Staging["generated/.staging/{id}"]
        Published["generated/adventures/{id}"]
        Demo["Committed dragon-demo pack + cached assets"]
        Staging --> Published
    end

    Theatre <--> API
    API --> Loader
    CodexBoundary --> Staging
    Images --> Staging
    Publisher --> Published
    Published --> API
    Demo --> API
    Demo --> Loader
```

In `DEMO_MODE=true`, the API replays a fixed, timed progress-event fixture and returns the committed `dragon-demo` pack. It does not call Codex or an image provider. The browser chooses **The Shattered Dragon Kingdom**, **The Moonbase That Lost Its Orbit** or **The Fraction Cup Final** from a reviewed catalog and applies that theme to the same fixed fraction runtime. Dynamically binding an arbitrary newly generated pack to generic renderers is an explicit post-MVP extension.

## 5. Suggested source layout

```text
src/
  adventures/
    catalog.ts
  app/
    App.tsx
    flowReducer.ts
    screens/
  domain/
    schemas/
    fractions.ts
    progression.ts
    evidence.ts
    report.ts
  game/
    runtime/
      sceneContract.ts
      gameReducer.ts
      effects.ts
    mechanics/
      compareParts/
      allocateFractions/
      constructWhole/
      transferChallenge/
    renderers/
      reactSvg/
    components/
  content/
    packLoader.ts
    assetResolver.ts
  accessibility/
  styles/
server/
  api/
  generation/
    orchestrator.ts
    CodexAdapter.ts
    CachedDemoAdapter.ts
  images/
    ImageProvider.ts
    OpenAIImageProvider.ts
  validation/
  storage/
generated/
  adventures/
    dragon-demo/
  .staging/
public/
  generated/
    dragon-demo/
tests/
  fixtures/
  simulation/
  browser/
```

The exact folders may be collapsed while the project is small, but dependency direction must remain: UI/renderers depend on domain contracts; domain code depends on neither React nor Node; server adapters depend on domain schemas; generated packs never become source modules.

## 6. Domain model

### 6.1 Exact quantities

Fractions use integer rational values, never JavaScript decimals:

```ts
type Fraction = {
  numerator: number;
  denominator: number;
};
```

Schema validation requires safe positive integers, `denominator > 0`, and appropriate bounds. Domain helpers normalise with the greatest common divisor and compare by cross multiplication. Addition uses a common denominator and exact reduction. Thus `1/2 + 1/4 + 1/4 === 1` is a rational invariant rather than a floating-point tolerance.

A visual comparison also carries an `identicalWholeId`. The compare-parts mechanic must reject comparisons that imply equal piece-size reasoning across differently sized wholes.

### 6.2 Parent brief

```ts
type ParentBrief = {
  concept: "comparing-fractions";
  age: number;
  interest: "dragons-and-magic" | "space-explorers" | "football-academy";
  currentStruggle: string;
  sessionMinutes: number;
};
```

For the MVP, concept and supported age/session ranges are constrained by the schema. The integer age is session-scoped learning input, converted into a target age band in the pack and not used to build a child profile.

### 6.3 Adventure content

`LearningQuestBible` is the educational and narrative source of truth. It contains the measurable objective, prerequisite, broken/correct world law, evidence requirements, misconception models, transfer requirement, locations, boss link and real-world mission.

The broad `Record<string, unknown>` puzzle examples in the brief should become a discriminated union so the runtime cannot receive an arbitrary mechanic payload:

```ts
type SceneDefinition =
  | ComparePartsScene
  | AllocateFractionsScene
  | ConstructWholeScene
  | TransferChallengeScene;

type SceneBase = {
  id: string;
  title: string;
  locationId: string;
  objective: string;
  instructions: string;
  evidenceIds: string[];
  successEffects: string[];
  misconceptionBranches: MisconceptionBranch[];
};

type ComparePartsScene = SceneBase & {
  mechanic: "compare-parts";
  puzzle: {
    identicalWholeId: string;
    options: Array<{ id: string; value: Fraction; visual: "circle" | "bar" }>;
    prompt: "select-larger-piece";
  };
};

type AllocateFractionsScene = SceneBase & {
  mechanic: "allocate-fractions";
  puzzle: {
    total: Fraction;
    compartments: Array<{ id: string; required: Fraction }>;
    availablePieces: Array<{ id: string; value: Fraction }>;
  };
};

type ConstructWholeScene = SceneBase & {
  mechanic: "construct-whole";
  puzzle: {
    target: Fraction;
    ingredients: Array<{ id: string; value: Fraction }>;
  };
};

type TransferChallengeScene = SceneBase & {
  mechanic: "transfer-challenge";
  puzzle: {
    steps: Array<
      | { kind: "compare"; options: Fraction[] }
      | { kind: "visual-demonstration"; divisions: number[] }
      | { kind: "allocate"; target: Fraction; pieces: Fraction[] }
    >;
  };
};
```

Production schemas additionally define:

- `MisconceptionModel`: observable signals and a non-shaming intervention strategy.
- `MisconceptionBranch`: typed trigger, scaffolding mode, feedback dialogue ID and retry policy.
- `CharacterDefinition` and `LocationDefinition`: narrative metadata and asset IDs, never executable behaviour.
- `DialogueDefinition`: speaker, text, emotion and optional next line; text is plain text only.
- `WorldDefinition`: ordered locations, broken/restored presentation tokens and unlock graph.
- `AssetDefinition`: stable ID, usage, generated file, fallback and prompt metadata.
- `PlaytestPlan`: persona, starting assumptions, allowed actions and expected invariants.
- `RealWorldMission`: printable title, concise instructions and allocation values.

Every scene must encode the learning-mechanic contract from the brief: objective, physical player action, why understanding is required, success condition, misconception signals, intervention and later transfer. These are validated content fields, not prose hidden in implementation comments.

### 6.4 Mutable session state

Adventure content and the selected reviewed theme are immutable after loading. A separate client-only session state contains:

```ts
type SessionState = {
  phase: "map" | "scene" | "boss" | "mission" | "report";
  activeSceneId: string | null;
  completedSceneIds: string[];
  restoredLocationIds: string[];
  evidence: EvidenceEvent[];
  attemptsByScene: Record<string, number>;
  selectedItemId: string | null;
  settings: { muted: boolean; reducedMotion: boolean };
};
```

Transient animation state stays local to a renderer and cannot unlock content. Completion, evidence and report data are owned by the deterministic runtime.

### 6.5 Reviewed adventure catalog

The multi-adventure expansion is a bounded application-owned catalog, not generated executable code. Each entry maps one allowed Parent Forge interest to presentation-safe content such as:

- adventure and world titles;
- cast names, roles and short dialogue variants;
- themed names for the compare, allocate, construct and transfer locations;
- prop labels, reaction copy, decorative tokens and code-native art motifs;
- three harmless optional secrets, a two-option cosmetic restoration choice and a mission payoff.

Catalog entries cannot replace reducer functions, success predicates, exact fraction values, evidence types or progression guards. All three therefore follow the reviewed **compare → allocate → construct → transfer** contract. This is the explicit tradeoff: meaningful story and representational variety now, arbitrary mechanic generation later only after new typed contracts and tests exist.

Every entry is authored with TypeScript's `satisfies AdventureConfig`, and catalog tests assert the shared scene IDs, system IDs, ingredient IDs, boss-allocation IDs, exact whole equation, unique secrets, two-option bounded choice and safe fallback art URLs. This compile-time/reducer boundary is separate from Zod validation of server-generated packs: the former protects reviewed application configuration, while the latter treats model output as untrusted data.

## 7. Client state and interaction flow

The application flow is a finite state machine:

```text
forge -> generating -> loading-pack -> map
map -> bakery -> map -> hangar -> map -> laboratory -> map
map -> boss -> restored-world -> mission -> parent-report
```

Only the reducer can advance that flow. Screens do not navigate directly around progression guards.

1. The Forge validates and submits a `ParentBrief`.
2. The Generation Theatre renders ordered `GenerationProgressEvent` values. In demo mode these come from a replayable fixture with fixed copy, art thumbnails and simulated learner outcomes.
3. The client selects its reviewed adventure-theme entry. The server-side generation boundary may also return a pack URL plus its content hash; `packLoader` parses only published JSON and never imports or evaluates generated files. The current browser does not generically bind arbitrary returned packs.
4. A mechanic renderer derives a view model from `SceneDefinition` and scene state. Pointer, tap/select and keyboard interactions dispatch semantic actions such as `PIECE_PLACED`, not pixel coordinates.
5. A pure reducer returns the next state and declared effects. Visual/audio effects react to successful state transitions but are not themselves the success signal.
6. Known wrong actions emit misconception evidence and select the configured intervention. A retry resets only the puzzle attempt, preserving evidence.
7. A location completes only when its explicit success predicate is satisfied. The boss remains locked until required evidence from all three locations exists.
8. The parent report is derived from the evidence ledger using cautious templates (`observed`, `demonstrated`, `may benefit from`), not AI-generated diagnosis.

Drag is an enhancement, never the only input. Every draggable item also supports select-then-place and keyboard activation. Hit targets are at least 48 px, focus remains predictable after feedback, and reduced-motion mode replaces large movement with short opacity/state changes.

### Evidence events

The runtime records small semantic events, for example:

```ts
type EvidenceEvent =
  | { type: "comparison-attempt"; sceneId: string; chosen: Fraction; expected: Fraction }
  | { type: "misconception-observed"; sceneId: string; misconceptionId: string }
  | { type: "scaffold-viewed"; sceneId: string; scaffoldingMode: string }
  | { type: "scene-completed"; sceneId: string; attempts: number }
  | { type: "transfer-completed"; sceneId: string; stepCount: number };
```

No child name, free-form child message, photograph, voice or behavioural profile is collected. The report describes this one session only.

## 8. Adventure API and generation flow

The minimal API contract is:

```text
POST /api/adventures
  body: ParentBrief
  -> 202 { adventureId, progressUrl }

GET /api/adventures/{id}/events
  -> text/event-stream of ordered GenerationProgressEvent values

GET /api/adventures/{id}
  -> published, validated AdventurePack descriptor

GET /api/adventures/{id}/assets/{assetName}
  -> allowlisted generated asset or a safe fallback
```

Progress stages are stable domain values (`interpreting`, `designing-law`, `casting`, `building-quests`, `generating-art`, `validating`, `playtesting`, `ready`, `failed`), while display copy is supplied separately. Events include a monotonically increasing sequence number so reconnects and demo replay are deterministic.

The live pipeline is:

1. Validate and normalise the parent brief; assign a server-generated, path-safe ID.
2. Create `generated/.staging/{id}` without following symlinks.
3. Ask the Codex adapter to create only the allowlisted JSON artifacts.
4. Parse and validate the full cross-file pack.
5. Emit the stable `generating-art` stage. In this MVP, publication relies on registered cached/code-native fallbacks; the provider seam is not invoked by the orchestrator.
6. Validate asset references and fallback coverage.
7. Validate declared persona expectations; executable reducer tests separately enforce solvability and the random-click invariant.
8. Write the validator-owned `validation-report.json` and a content hash.
9. Atomically rename the staged directory into `generated/adventures/{id}` and emit `ready`.

If any step fails, the staged content is never served. The client receives a friendly recoverable status and, when configured, may switch to the committed demo pack.

## 9. Codex adapter boundary

Codex is accessed only on the server through a narrow interface:

```ts
type GenerationRequest = {
  adventureId: string;
  brief: ParentBrief;
  outputDirectory: string;
  schemaVersion: string;
};

interface CodexAdapter {
  generatePack(
    request: GenerationRequest,
    onProgress: (event: AdapterProgress) => void,
    signal: AbortSignal,
  ): Promise<void>;
}
```

Implementations are:

- `CodexSdkAdapter`: wraps `@openai/codex-sdk` and creates one thread per adventure.
- `CachedDemoAdapter`: copies/references the committed showcase pack and replays recorded stages; it makes no network call.

`DEMO_MODE=true` selects `CachedDemoAdapter` before any credential check. If live credentials are missing, the server reports the fallback explicitly and uses the cached adapter.

The adapter receives no browser secrets and no authority to change application source. Its writable working directory is the single staging directory. The orchestrator also enforces:

- an exact root-file allowlist;
- JSON/plain-text/image extensions only;
- no symlinks, absolute paths or `..` traversal;
- per-file and total pack size limits;
- a deadline and cancellation signal;
- post-run enumeration that rejects unexpected output;
- no loading of generated modules, scripts, HTML or CSS.

The server, not Codex, decides whether output is valid and publishable. A `validation-report.json` emitted by the model is not trusted; the orchestrator replaces it with the report produced by local validators and simulations.

## 10. Generated adventure pack layout

Each normal generation is confined to:

```text
generated/adventures/{adventureId}/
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
  assets/
    reference-sheet.png
    world-map-broken.png
    world-map-restored.png
    bakery-background.png
    hangar-background.png
    laboratory-background.png
    castle-background.png
    professor-ember.png
    baker-crumble.png
    lord-denominator.png
    baby-dragon.png
    denny.png
    prompts/
      reference-sheet.md
      world-map-broken.md
      ...
    metadata/
      reference-sheet.json
      world-map-broken.json
      ...
  traces/
    generation.jsonl
    correct-learner.json
    denominator-confused.json
    random-clicker.json
    visual-learner.json
    impatient-learner.json
```

The ten required root JSON files retain the brief's filenames. `asset-prompts.json` is the authoritative asset registry and maps stable asset IDs to exact base prompts, relative files, reference dependencies, cache state, fallback IDs and generation metadata. Scene/content files refer to asset IDs, never arbitrary URLs or filesystem paths.

For the offline showcase, the validated `dragon-demo` JSON pack is committed under `generated/adventures/dragon-demo/`. Its four browser-ready raster assets are checked into both the pack and `public/generated/dragon-demo/`. The moonbase and football adventures are reviewed browser catalog entries with code-native presentation art; they are not represented as generated packs. Live generation does not write into `src/` or `public/`; the Node service exposes published assets through the allowlisted asset route.

## 11. Image provider and asset resilience

Image generation is server-only and provider-independent:

```ts
type ImageRequest = {
  assetId: string;
  prompt: string;
  referenceAssetIds: string[];
  usage: "reference-sheet" | "background" | "portrait" | "victory";
  background: "transparent" | "environment";
  aspectRatio: string;
};

type ImageResult = {
  bytes: Uint8Array;
  mimeType: "image/png" | "image/webp";
  provider: string;
  model: string;
  revisedPrompt?: string;
};

interface ImageProvider {
  generate(request: ImageRequest, signal: AbortSignal): Promise<ImageResult>;
}
```

`OpenAIImageProvider` is a tested provider boundary that still requires an injected network transport. It is not wired into the current orchestrator. The committed showcase images were produced during the build through the image-generation skill; runtime generation is not a launch dependency.

The committed art follows a dependency graph: the reference sheet was produced first; both maps reference it, the restored map additionally references the damaged composition, and the victory panorama references the restored state. Base prompts are persisted in `asset-prompts.json`, while exact call prompts and the no-text cleanup instruction are preserved beside the public assets.

When an image transport is wired, the provider boundary checks MIME signature, dimensions, byte limit, filename and asset ID. The committed PNGs were separately signature/dimension checked during final QA. Images never encode hit boxes, fraction geometry, labels or answer truth.

The showcase's world-art resolver returns one of:

1. the committed generated asset after its load event;
2. the matched restored/damaged blend for partial repair;
3. the committed CSS/SVG fallback if loading fails.

The React world-art wrapper handles load errors and retains the fallback until the required generated layer is ready. It never renders a broken-image icon, and missing raster art cannot block progression.

## 12. Validation and publication

Validation is fail-closed and layered:

### Structural

- Parse JSON with byte/depth limits.
- Use strict Zod objects so unknown keys are rejected.
- Enforce schema version, bounded strings, age/session ranges, stable ID patterns and enumerated mechanics.
- Reject non-finite values and unsafe integers.

### Referential

- Require unique IDs across relevant namespaces.
- Resolve every character, location, scene, dialogue, misconception and asset reference.
- Verify the boss, mission and ordered unlock graph are reachable and acyclic where required.
- Require every raster asset reference to have a code-native fallback.

### Mathematical and educational

- Validate fractions with exact integer arithmetic.
- Verify allocations and construct-whole targets sum exactly as declared.
- Ensure compare-parts uses identical wholes and has one unambiguous result.
- Require a success path and immediate retry path for every scene.
- Require typed signals/interventions for the primary denominator misconception.
- Require the boss to use multiple representations and evidence from earlier mechanics.
- Reject scenes whose success can be reached by a generic completion action or by exhausting choices without demonstrating the target evidence.

### Narrative, age and safety

- Enforce dialogue length (no more than two short sentences per bubble) and bounded instructions.
- Accept plain text only; escape it at render time and reject markup/script content.
- Apply vocabulary/readability and content-policy checks, with human review for the committed showcase pack.
- Reject shame, diagnosis, advertising, purchases, intense violence, open-ended child chat and requests for personal media or identity.

### Simulation

- Run the correct learner to prove every scene is solvable.
- Run the denominator-confused learner to prove the specific intervention appears and retry succeeds.
- Run bounded random actions repeatedly to show they do not reliably unlock progress.
- Run visual and impatient personas to prove scaffolding/retry paths cannot deadlock.
- Confirm the evidence-derived report matches the trace and makes no mastery claim.

Only the local validator writes `validation-report.json`. It includes schema/validator versions, content hashes, check results, simulated trace references, warnings and publication status. A pack is published by atomic rename only after all blocking checks pass, preventing the browser from observing a partial pack.

The client may verify the descriptor hash and schema version for corruption/compatibility, but server validation remains the security boundary.

## 13. Safety and privacy boundaries

- Do not request or store the child's name, photo, voice, location, contact details or account identifier.
- Treat age and struggle text as ephemeral session inputs. Limit length, avoid analytics capture and retain only what is needed inside the local pack for the hackathon.
- Do not provide free-form child-to-model chat. All child actions are bounded game commands and all feedback comes from validated dialogue.
- Keep provider keys and Codex/image calls on the server. Never expose prompts containing parent input to third-party services in demo mode.
- Render generated strings as text, never `innerHTML`; generated content cannot supply URLs, scripts, CSS, SVG markup or React props outside typed schemas.
- Resolve file paths from server-generated IDs and fixed roots. Do not accept a client-provided output path.
- Mistakes trigger neutral character reactions, visual comparison and progressive hints. They never remove progress, shame the learner or create fear of losing a streak.
- Reports describe observable events from this session. They do not infer ability, disability, developmental status or full-topic mastery.
- Audio is optional and muted via a persistent visible control; no action or learning evidence depends on sound or colour alone.

### Research-informed product constraints

The supplied research synthesis informs presentation and pacing, not mathematical truth or the security boundary. The catalog and renderers therefore favour visible world change over abstract rewards, immediate reactions, short contextual guidance, bounded theme choice, role-based characters, multiple representations of one skill and optional secrets that cannot affect evidence. Parent reporting remains a separate post-play phase.

These are hypotheses to test rather than efficacy claims. No architecture document, generated report or UI string should imply that the prototype has been validated with children. The next evaluation should observe whether children aged roughly 7–9 begin interacting within ten seconds, understand the reaction without narration, and can distinguish world play from the later parent summary.

## 14. Testing strategy

### Unit and property tests

- Exact rational comparison, reduction and addition, including invalid denominators and equivalent values.
- Schema acceptance for the committed pack and rejection for malformed/oversized/unknown-key fixtures.
- Cross-file references, unlock graph, dialogue bounds, asset fallback and path traversal checks.
- Pure mechanic reducers: correct path, each consequence, specific misconception branch, retry and duplicate-event idempotence.
- Progression gates and world restoration invariants.
- Evidence-to-report wording and the absence of unsupported mastery claims.
- Random action sequences cannot produce completion without all required evidence.

### Component and accessibility tests

- Each mechanic supports pointer, select/place and keyboard input.
- Focus order and focus restoration after an intervention.
- Minimum target semantics, accessible names and non-colour correctness cues.
- Reduced-motion and mute settings.
- Image error fallback without layout or interaction failure.

### Server and adapter contract tests

- Parent-brief validation and path-safe adventure IDs.
- SSE event ordering, reconnect sequence and deterministic demo timing.
- Missing credentials select the documented cached fallback.
- Codex adapter cannot publish unexpected files or escape the staging root.
- Invalid output never becomes visible under `generated/adventures/`.
- Image provider caching, reference-sheet dependency and fallback chain.

Provider tests use fakes by default; CI and the offline demo do not require network credentials.

### Simulation tests

Run the five brief personas against reducers on every pack validation. Store their semantic traces. The random persona uses seeded runs so failures are reproducible while still exploring many action sequences.

### Browser acceptance tests

Playwright drives the real rendered app and verifies:

- Forge defaults and all three theme selections, including each resulting title and themed route;
- deterministic Generation Theatre stages and replay/reset;
- broken map, location locking and repair after each success;
- Bakery correct and `1/8` misconception/intervention paths;
- exact Hangar allocation and playful invalid consequences;
- Potion construct-a-whole and retry;
- multi-step boss, restored world and Denny transformation;
- off-screen mission and evidence-based parent report;
- no uncaught console errors or missing-image requests;
- keyboard-only completion and tap/select alternatives;
- 1440×900 and 1024×768 layouts, plus reduced-motion mode;
- full completion with network disabled and all raster images forced to fail.

Acceptance screenshots are stored under `.logs/screenshots/`. Lint, formatting, strict typecheck, unit tests and browser checks run at each meaningful milestone, matching the cadence in `PLAN.md`.

## 15. Operational modes and failure handling

| Condition | Behaviour |
| --- | --- |
| `DEMO_MODE=true` | Replay fixed generation events, load committed validated pack/assets, make no external generation calls. |
| Live mode with valid credentials | Generate into staging, validate/simulate, then publish atomically. |
| Live credentials missing | Show a friendly cached-demo status and use the committed pack. |
| Codex output invalid | Do not publish; retain a local diagnostic trace and offer demo fallback. |
| Image generation fails | Use verified cached asset, otherwise code-native fallback; continue validation/gameplay. |
| Browser reconnects during generation | Resume SSE from the last sequence number, or poll status. |
| Unsupported schema version | Refuse the pack and use the compatible demo pack; never guess at fields. |
| Reset requested | Cancel pending generation where possible, clear session state/evidence and return to Forge without deleting committed packs. |

## 16. Explicit non-goals

This architecture intentionally omits authentication, accounts, payments, persistent child profiles, a database, multiplayer, leaderboards, a public marketplace, teacher administration, 3D gameplay, generated voice, free-form child chat and arbitrary game-code generation. The moonbase and football routes reuse the content contract; their existence does not justify weakening the reliable runtime or pretending the renderer can consume any generated game.

## 17. Evolution path

After the showcase is stable, the safest extensions are:

1. Promote more reviewed catalog themes into fully validated generated packs while keeping the same four mechanic contracts.
2. Introduce schema migrations and a signed/hashed pack manifest if packs move between systems.
3. Add a Phaser renderer behind the existing scene contract only for adventures that demonstrate a real need for continuous simulation.
4. Move file storage to object storage and generation to a job queue if concurrency requires it, without changing browser pack semantics.
5. Add a second image provider after provider conformance and visual-consistency tests exist.

The invariant remains unchanged: executable mechanics are reviewed application code; generated material is bounded, inspectable, validated data.
