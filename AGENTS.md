# Permanent project rules

The game is **TamaFroggy – Vita da rana** (`tamafroggy`). The protagonist is always a frog; onboarding never offers a species selector. Keep existing saves compatible, including older non-frog species, while preserving all other progress.

Never access, inspect, index, search, modify, move, rename, or delete anything inside `laboratorio_sprite_non_entrare/`, even read-only. Explicitly exclude this directory from recursive searches and automated scans. Use only exported assets in public asset directories.

Preserve the cozy, nonjudgmental design in docs/GAME_DESIGN.md. No death, game over, irreversible failure, overall score, pressure mechanics, real-time decay, telemetry, personal data or mandatory socialization. Rest and boundaries must remain viable. Player-facing text is Italian.

Write functional UI in direct, concise Italian. Remove subtitles that add no information; avoid generic motivation, gratuitous reassurance, therapeutic explanations, forced metaphors and an infantilizing tone. Let dialogue sound natural and distinct for each character; use evocative language only where it serves a scene. Do not spell out a story's moral. Preserve clarity and personality.

GameState is the sole source of truth; keep engine independent of DOM and content declarative without eval. Save every meaningful transition, including narrative nodes; never silently overwrite invalid or newer saves. Keep deterministic injectable randomness, static hosting and no backend. Treat debug as development-only. Validate content references and saves, preserve existing data, update documentation and run tests, typecheck and build after changes. Preserve the narrative decisions in CHARACTER_BIBLE.md and NARRATIVE_DESIGN.md. The character PNGs, environment and title-screen backgrounds, festive square variant, and all three Max overlays are final; interface icon placeholders remain provisional. Do not introduce further final art without authorization.
