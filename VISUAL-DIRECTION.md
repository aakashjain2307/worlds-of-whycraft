# Worlds of Whycraft — Visual Direction

## North star

The interface should feel like a richly illustrated storybook that has opened into a playable tabletop world. It is warm, expressive and imaginative without feeling preschool-like. The educational geometry is crisp and trustworthy; the world around it is soft, layered and alive.

Transformation is the visual thesis: the broken kingdom, drifting moonbase or dimmed football academy begins fractured and still; every demonstrated idea returns warmth, connection and motion. The player should be able to understand progress from the world itself before reading any label.

## Research-led interaction principles

The visual system turns the supplied child-play research synthesis into concrete constraints:

- Show a changeable world, not a score dashboard. Repair, launch, relight and celebration animations are the primary rewards.
- React to an attempt immediately. Character expression, object motion, shape completion and short text arrive before any extended explanation.
- Offer bounded choice: three readable world cards and small optional secrets, not a sprawling menu or inventory.
- Give characters jobs, needs and comic reactions so the player feels like the capable helper rather than a pupil facing a proctor.
- Use one large primary action, short dialogue and recognisable object silhouettes. The age-eight default is tuned to the supplied ages 7–9 guidance.
- Keep the parent report outside the child play surface.

These are design hypotheses awaiting direct usability work. A particularly useful next observation is whether a child begins touching the world within ten seconds without verbal instruction.

## Art language

- Rounded, chunky silhouettes with painted-paper texture and restrained depth.
- Large foreground props and expressive faces; tiny decorative detail stays in the background.
- Asymmetrical storybook compositions with a clear play surface in the centre.
- A dark indigo outer stage frames cream dialogue cards and saturated interactive objects.
- Friendly stakes only: crooked towers, wobbling satellites, hungry dragons and comic football mishaps rather than weapons, horror or humiliation.
- Fraction pieces, cakes, meters, cauldrons, targets and labels are always code-native SVG/HTML.
- Generated artwork supplies atmosphere, landscapes and character personality, never puzzle correctness.

## Palette

| Token | Hex | Use |
| --- | --- | --- |
| `--ink` | `#211A3A` | Primary text, outlines, deep shadows |
| `--night` | `#21194B` | Broken-world stage and navigation |
| `--indigo` | `#43327A` | Damaged structures and secondary surfaces |
| `--cream` | `#FFF4DA` | Reading surfaces and dialogue |
| `--paper` | `#F7E6BF` | Secondary panels and map labels |
| `--gold` | `#F6C453` | Progress, magic and focus rings |
| `--dragon` | `#56B870` | Friendly primary success/action colour |
| `--dragon-dark` | `#23704D` | Green contrast and outlines |
| `--coral` | `#F47B68` | Interactive pieces and important prompts |
| `--sky` | `#62C9EC` | Restored-world sky and transfer cues |
| `--berry` | `#A64D79` | Potion accents and reactions |
| `--white` | `#FFFDF7` | High-contrast highlights |

Broken scenes lean on night, indigo and muted coral. Each repair adds gold, dragon green and sky blue. Correctness is also shown through shape completion, character reaction, movement and explicit short text; colour never acts alone.

## Three-world identity

The shared ink, cream, gold and coral tokens keep Worlds of Whycraft recognisable. Each adventure adds a controlled motif layer rather than replacing the accessible component system.

| Adventure | Distinct visual language | Restoration payoff |
| --- | --- | --- |
| **The Shattered Dragon Kingdom** | Painted-paper islands, cake geometry, brass skyship parts, potion glass and dragon green. | Cracked islands reconnect, the castle warms and dragons return to the sky. |
| **The Moonbase That Lost Its Orbit** | Deep-space gradients, orbit lines, chunky modules, mooncake sectors, energy cells and Bloop's friendly shape-changing reactions. | Beacons relight, a star lane reconnects and the moonbase window pattern reflects the player's choice. |
| **The Fraction Cup Final** | Floodlit greens, chalk diagrams, team-pizza slices, tactics tiles, drink bottles and Kit's bouncy mascot reactions. | Facilities wake, stands brighten and the chosen pitch pattern appears before the restored final. |

World-specific art changes atmosphere, character personality and object metaphor. Exact fraction wedges, fills, totals, focus states and success predicates remain shared code-native geometry.

## Typography

- Display: a rounded storybook serif with sturdy shapes; use `Georgia` as the offline-safe base.
- UI/body: a highly readable rounded system sans stack (`Nunito`, `Avenir Next`, `Segoe UI`, sans-serif).
- Display headings use tight line height and modest letter spacing; never set long copy in the display face.
- Child instructions target 18–22 px at laptop scale. Controls never fall below 16 px.
- Fraction labels use tabular numerals and a stacked fraction component where space allows.

## Spatial system

- Maximum experience width: 1440 px; stage minimum height: 100dvh.
- Use an 8 px base grid with 16, 24, 32 and 48 px primary gaps.
- Child controls have at least 48×48 px hit regions; important puzzle objects are 72 px or larger.
- Story screens use a 12-column shell; game scenes use a 16:9-ish central play stage with floating HUD cards.
- Cream panels have 22–32 px radius, an ink outline and a short warm shadow. Avoid glassmorphism and corporate card grids.
- One bright primary action per screen. Secondary actions stay visually quiet.

## Recurring motifs

- **World shards:** three rounded stone/gem fragments in the header fill with gold after each quest.
- **Spell ribbon:** a compact cream dialogue strip with speaker portrait and at most two short sentences.
- **Story button:** pill/arched controls with ink outline, warm offset shadow and a tiny star glyph.
- **Location plaque:** illustrated signboard combining icon, title and state word (`Ready`, `Restored`, `Locked`).
- **Magic trail:** small CSS particles and dotted SVG paths connect cause and repair.
- **Equal-whole seal:** a matching gold ring behind identical wholes reminds the player that their starting sizes match.

## Screen beats

The detailed beats below describe the dragon reference route. Space and football preserve the same information hierarchy and interaction cadence while replacing world title, characters, props, copy, reactions, hidden surprise and restoration art from the bounded adventure catalog.

### Parent Forge

A cream storybook spread sits over a midnight desk. The left page holds the friendly promise and an illustrated kingdom preview; the right page contains five plain-language inputs. Theme cards resemble enchanted bookplates, not settings. The forge button appears as a warm coral-and-gold story seal.

### Generation Theatre

A miniature stage constructs the world from left to right. Each stage arrives as a tangible card—broken law scroll, character portraits, location tiles, image thumbnails and playtest stamps. A visible golden thread joins completed stages. Never show a lone spinner.

### World map

Use layered islands, a dotted flight path and a castle silhouette. Broken state: cracks, dangling fragments and small worry marks. Completed locations physically reconnect to the central island and brighten. Locked areas still read as enticing destinations.

### Dragon Bakery

The play surface is a warm bakery counter. Two cakes begin at identical diameter under the same-whole seal. Quarter and eighth wedges are exact SVG sectors with different physical size. On the misconception branch, notation fades, divider lines animate in, Baker Crumble leans forward and the dragon’s empty plate remains visibly empty.

### Skyship Hangar

A friendly brass-and-green skyship fills most of the stage. Three named compartments show proportional code-native meters. Crystals can be dragged or selected and placed. Incorrect totals produce wobble, cough puffs or a soft meteor bounce; success stretches a gold energy line through all systems before takeoff.

### Potion Laboratory

A large transparent cauldron is the play focus. Ingredient vessels differ by both silhouette and pattern. Each pour creates a proportional fill band. Incorrect combinations trigger bubbles, a harmless colour shift or frog-cloud silhouette. Correct one-whole fill produces a gold rim light and rising spiral.

### Boss

Lord Denominator appears theatrical rather than frightening: tall hat, oversized ledger and brittle purple shields. The three-step encounter reads as a restoration ritual. Each proof cracks one word of the incorrect law. The final spell replaces the cool palette with sky blue and gold; the castle straightens, islands join, dragons cross the sky, and Denny appears tiny and sheepish.

### Real-world mission and report

The mission is a large printable parchment card with a code-native shield divided into 1/2, 1/4 and 1/4. The parent report returns to a calm storybook spread: observed evidence on one side, a gentle next-quest teaser on the other. It must feel celebratory, never diagnostic.

## Motion

- Idle: 2–4 px character breathing, blinking, slow island drift and sparse particles.
- Feedback: 180–360 ms squash, glow or tilt; reactions never block retry.
- Major repair: 700–1100 ms reconnect and palette warm-up, with the Continue control available immediately.
- Generation stages: fixed deterministic timings with a `Finish build` escape hatch.
- Reduced motion: remove parallax, translation and repeated bobbing; use 150 ms opacity, outline and state swaps.
- Respect `prefers-reduced-motion` automatically and expose a presentation toggle.

## Responsive behaviour

- Target 1440×900 and 1024×768 first.
- Below 1100 px, place dialogue and helper copy above/below the play surface instead of overlaying it.
- At tablet widths, convert drags to select-then-place as the default hint while retaining pointer drag.
- Preserve puzzle scale before decorative art; crop backgrounds, never fraction geometry.
- Avoid hover-only information. Visible focus rings use a 3 px gold/ink double ring.

## Accessibility and child clarity

- Every draggable item is a real button with an accessible name and selected state.
- Every target accepts tap, keyboard Enter/Space and pointer drop.
- Live feedback is short and politely announced; focus returns to the relevant puzzle object after retry.
- Patterns, labels and silhouettes supplement hue distinctions.
- Dialogue stays under two short sentences; no technical generation language appears on child screens.
- Mute is always visible. Audio never contains required information.

## Image-generation reference sheet

The first raster asset must be a single style-and-character reference sheet showing Professor Ember, Baker Crumble, Lord Denominator, the baby dragon, palette swatches, props, silhouette vocabulary and damaged/restored environment notes. Subsequent prompts include that sheet as a style reference and specify game usage, framing, negative space, no text, no watermark and no unrequested characters.

Priority generated set for the polished showcase:

1. Reference sheet.
2. Broken/restored kingdom panorama or paired map art.
3. Bakery, hangar, laboratory and castle environment layers.
4. Character portraits/cutouts.
5. Restored-world victory illustration and tiny Denny portrait.

Exact prompts live beside assets under `public/generated/dragon-demo/prompts/`. Static cutouts are animated with CSS transforms; independently generated animation frames are prohibited.

The dragon route remains the reference-generated raster set. The moonbase and football routes use distinct reviewed code-native art layers in this MVP. Future generated sets should each begin with their own reference sheet, retain the same no-text/no-watermark and fallback rules, and never alter the mathematical geometry.

## Fallback hierarchy

1. Verified committed generated image.
2. Last successful cached image with the same stable asset ID.
3. Code-native illustrated fallback using layered gradients, silhouettes and SVG scenery.

`AssetFrame` owns loading and error state so the browser never displays a broken-image icon. Game logic never queries raster dimensions, colour or pixel geometry.

## Visual QA checklist

- Parent Forge feels like a story invitation, not a configuration dashboard.
- One primary action is obvious within three seconds on every screen.
- All child text is readable at 1024×768 without scrolling the active puzzle off-screen.
- Incorrect and correct reactions are understandable in grayscale and with sound muted.
- Bakery wedges and all meters are mathematically exact.
- Each completed location changes both the map topology and palette.
- The restored kingdom has an unmistakably larger visual payoff than intermediate successes.
- Reduced-motion mode preserves every state and cue.
- No generated asset contains text, a watermark or inconsistent character design.
- No missing raster leaves whitespace or a broken-image marker.
- Each theme selection visibly changes the world title, motifs, story objects, reactions and ending.
- Each adventure includes three optional harmless reactions/secrets that cannot create learning evidence or bypass progression.
- In observed usability testing, check whether the first meaningful interaction begins within ten seconds without explanation.
