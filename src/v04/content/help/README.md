# The Employee Handbook's delivered copy

ChatGPT's `handbook.json` (schema: docs/24_V06_CHATGPT_UI_KIT_REQUEST.md) is kept here in two files since v1.0 (stream S6, bundle budget):

- `handbook-text.json`: `coach`, `explainers`, `glossary` and `drafts`. Loaded with the first screen (`src/v04/ui/help/handbookCore.ts`).
- `handbook-pages.json`: `pages`. Loaded with the Handbook's own lazy chunk (`src/v04/ui/help/handbook.ts`).

Together they are exactly one handbook.json. To deliver a new one, put its `pages` in the second file and everything else in the first. This folder sits outside the engine's `content/*.json` loaders, so neither file enters the first screen by that route.
