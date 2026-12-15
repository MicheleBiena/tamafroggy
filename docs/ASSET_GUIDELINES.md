# Asset guidelines

The official title is TamaFroggy ? Vita da rana. The final owner-created branding is in `public/assets/branding/`: `logo-full.svg` is used in the main menu, `logo-full.png` is its raster export, and `logo-device.svg` and `logo-wordmark.svg` are separate variants. The final app assets are `public/assets/app/favicon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, and `apple-touch-icon.png`. The favicon has a square viewBox around the supplied artwork. The frog is the only protagonist. Max currently has no dedicated sprite; plant growth is narrative only. See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) for the outlined Nunito subtitle and third-party licenses.

The final character sprites are transparent 32×32 PNGs in `public/assets/characters/`. The four 160×144 scenes remain temporary SVG placeholders; final locations and the optional pixel-art interface icons listed below still need to be created. CSS applies `image-rendering: pixelated` and keeps UI text at screen resolution.

Scene files are `locations/home.svg`, `park.svg`, `cafe.svg`, and `square.svg`. The final NPC sprites are `characters/pip.png`, `nocciola.png`, `luna.png`, and `pepe.png`. The protagonist uses `frog.png` for neutral, and `frog_happy.png`, `frog_tired.png`, `frog_worried.png`, `frog_sad.png`, and `frog_relaxed.png` for the corresponding emotion; `frog_sleeping.png` is used on the end-of-day screen. Onboarding shows the neutral sprite; the main menu shows the final logo. Older SVG character placeholders remain in the repository but are no longer referenced by the game.

All paths, emotion mappings, and per-scene pet/NPC coordinates are centralized in `src/assets.ts` and use Vite's base URL. Coordinates are percentages from the scene's top-left to the sprite canvas's top-left. The approximate foot anchor is (16, 29) within each 32×32 canvas. Characters are rendered square at 64×64 CSS pixels in scenes, dialogues and friends, with nearest-neighbor scaling; expressions are provided by the PNGs, not drawn by CSS. The frog's gentle movement remains a CSS animation. Environmental times use translucent CSS lighting, not separate scene assets. When replacing a scene, preserve its dimensions and check anchors at each time of day. If sprite-sheet animation is added later, keep equal-sized frames, document frame order and timings here, and honor both the motion setting and `prefers-reduced-motion`. Never access `laboratorio_sprite_non_entrare/`; use exported public assets only.

## Interface icon inventory and replacement

The catalog is `src/icons.ts`. Its original SVG line drawings are local temporary fallbacks, not emoji and not third-party assets. Optional final icons are transparent **16×16 PNG**, limited palette, nearest-neighbor scaling. Hobby icons display at 32×32 CSS pixels; other icons generally display at 24×24 or 20×20 pixels. Existing text labels and accessible names remain authoritative. The battery, including its five segments and terminal, is drawn in CSS rather than requiring a separate icon; serenity and connection use text. Locations use their existing scene previews rather than separate icons. The friend list uses NPC sprites; the memories screen uses text.

Place files at the following exact paths under `public/assets/icons/`:

| Group | File names | Meaning |
| --- | --- | --- |
| `hobbies/` | `music.png`, `reading.png`, `games.png`, `nature.png`, `cooking.png`, `art.png`, `sport.png`, `cinema.png` | Note, open book, controller, tree, pot, palette, ball, clapperboard |
| `activities/` | `rest.png`, `personal.png`, `communication.png`, `outside.png` | Bed, personal time, message, exit |
| `navigation/` | `home.png`, `friends.png`, `memories.png` | Home, friends, memories |
| `interface/` | `settings.png`, `back.png`, `next.png`, `download.png`, `upload.png`, `window.png` | Settings, back, continue, export, import, window |

Export an icon from Aseprite to its listed path. Restart the Vite development server or rebuild for deployment: Vite discovers files that actually exist and embeds/references them in the bundle. Replace the file and rebuild to publish a change; editing UI logic is unnecessary. The published bundle will not automatically detect files added after the build. Missing PNGs create no requests and use SVG; if a discovered PNG cannot be decoded, the UI replaces it with the same SVG fallback. Scene previews and character assets are not replaced by this icon pipeline.
