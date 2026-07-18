# Image generation trace

Date: 18 July 2026  
Provider: OpenAI image generation skill  
Adventure: `dragon-demo`

The reference sheet was generated first, then used as the visual source of truth for every downstream render. Exact call prompts are committed beside the public assets; their base prompts also live in `generated/adventures/dragon-demo/asset-prompts.json`. A final edit removed model-added name captions from the reference sheet without changing its designs.

| Order | Asset | References | Runtime use |
| --- | --- | --- | --- |
| 1 | `reference-sheet.png` | None | Consistency source and inspectable artifact |
| 2 | `world-map-broken.png` | Reference sheet | Forge, theatre, and damaged map layer |
| 3 | `world-map-restored.png` | Reference sheet + broken map | Progressively blended repair state |
| 12 | `restored-world-victory.png` | Reference sheet + restored map | Dedicated victory panorama |

Each PNG is copied to both `public/generated/dragon-demo/assets/` for the browser and `generated/adventures/dragon-demo/assets/` for the validated adventure pack. The remaining registered portraits and scene backgrounds intentionally retain their code-native fallbacks and are marked `cached: false`.

## Final file evidence

| File | Dimensions | SHA-256 |
| --- | --- | --- |
| `reference-sheet.png` | 1536×1024 | `9d80b8ff1d76beab6b647c07b37eda0473c6736924b298d6cbf18fa506f65c29` |
| `world-map-broken.png` | 1672×941 | `455d7a5a247662df588a5d6b3db31a1be9e859d34193614f084c608b898215f8` |
| `world-map-restored.png` | 1672×941 | `1064048900bef8ea5b907717ab3c1a24f15bfecd4daac1511aae767b1dd52499` |
| `restored-world-victory.png` | 1536×1024 | `0101eae741421b5551fc9128d4fd722dcfca93d787a37c948f73908bff875193` |

Generated pixels are presentation-only: exact fraction geometry, targets, input handling, feedback, evidence, and progression remain code-native.
