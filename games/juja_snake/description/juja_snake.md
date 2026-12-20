# JUJA SNAKE 960

A complete standalone retro arcade remake of the classic Nokia-style Snake game,
built on a fixed 960×540 pixel canvas scaled to 1920×1080, using vanilla HTML5,
CSS3 and JavaScript ES modules with Vite as the only build tool.

---

## Game concept

Snake is one of the iconic mobile games of the late 1990s. The original *Snake*
appeared on Nokia phones in 1997 (on the Nokia 6110, designed by Taneli Armanto)
and became a worldwide phenomenon when it shipped on the Nokia 3310 in 2000.
The concept is simple and endlessly replayable: the player steers a snake around
a small screen, eating food that makes the snake grow longer, while avoiding
biting its own body.

**JUJA SNAKE 960** reimagines that concept as an 80s arcade cabinet experience
for the browser:

- Same "easy to learn, hard to master" core loop as the Nokia classic.
- Larger, faster, more readable 40×30 playfield instead of a tiny monochrome
  display.
- A real arcade presentation: header artwork, HUD, right-hand score/status
  sidebar, animated menus, instructions, sound settings, local high scores,
  pause menu, level-complete screen and game-over screen.
- Retro pixel-art look with a forest-green, gold and red 80s arcade palette.
- Procedural soft-trance soundtrack and arcade sound effects, with independent
  Music and SFX toggles.
- Full keyboard controls plus an on-screen touch D-pad for mobile devices.

The title and the snake character "Juja" come from the original project name,
"Legend of Juja Snake".

---

## Visual style (according to `common960.md`)

The project follows the shared **Retro 80s Arcade Style** specification in
`/home/v4e/_prjs/retro960/common960.md`:

- **Fixed full HD output**: the page is laid out for a 1920×1080 screen and the
  canvas keeps a 16:9 aspect ratio at all times.
- **960×540 game resolution**: the `<canvas>` is 960×540 game pixels, scaled up
  to 1920×1080. Every game pixel is a square block of 4 physical pixels (2×2).
  Rendering uses `image-rendering: pixelated` / `crisp-edges` and
  `ctx.imageSmoothingEnabled = false` so pixels stay sharp.
- **Retro pixel-art graphics**: sprites, backgrounds, particles and the font are
  drawn on whole pixels with a chunky look.
- **Retro arcade aesthetic and typography**: bold proportional bitmap font,
  CRT-style scanlines and vignettes on menu backgrounds, classic arcade
  gradient-free flat colors, blinking prompts and score tables.
- **256-color palette**: all colors come from CSS/JS flat values in the limited
  80s arcade palette defined in `js/config.js` (deep forest greens, snake greens,
  gold/orange, red, cyan, purple, white/grey).
- **Big fonts**: headings are drawn at 4×–7× font scale, labels at 1×–2× and
  scores at 2×–3×.
- **Stack**:
  - Vanilla HTML5, CSS3 and JavaScript (ES modules).
  - No game framework and no runtime dependencies.
  - Reference art, graphics and audio files are used when available; anything
    missing is generated in code.
  - Built and served with Vite (Node.js 20.19+ / 22.12+) through npm scripts.
- **Reference assets are preferred over generated ones**:
  - `public/assets/img/header.png` — full-width header bar in-game and title
    banner in the main menu.
  - `public/assets/img/snake-head.png`, `snake-body.png`, `snake-tail.png` —
    the snake.
  - `public/assets/img/food.png` (cherry) and `tomato.png` — food.
  - `public/assets/img/forest.png` — texture source for the playfield and
    sidebar backgrounds.
  - `public/assets/sounds/kickass.wav` — eating.
  - `public/assets/sounds/die.wav` — death.
  - `public/assets/sounds/levelup.wav` — level complete.
  - Generated only where no reference exists: the soft-trance music, menu /
    pause / game-over / turn SFX, the patterned backgrounds derived from
    `forest.png`, and the extra arcade symbols in the bitmap font.
  - `description/belanosima.png` is the reference sheet for the font; the font
    is a pixel bitmap traced from it.

### Screen layout (960×540)

| Area | Position | Size | Contents |
|---|---|---|---|
| Header (HUD) | top-left | 960×60 | `header.png` stretched across the full width |
| Playfield | (0, 60) | 640×480 | 40×30 grid of 16×16 px cells |
| Sidebar | (640, 60) | 320×480 | SCORE, HIGH, status panel, animated cast, hints |

The sidebar shows:

- **SCORE** — current run score in large green numerals.
- **HIGH** — best recorded score.
- **Status panel** — LEVEL, FOOD remaining, LENGTH, plus an animated line-up of
  the snake head, body, tail, cherry and tomato sprites and the caption
  `EAT IT ALL`.
- **Control hints** — `ARROWS / WASD - MOVE` and `SPACE / ESC - PAUSE`.

### Menu and overlay screens

- **Main Menu** — full-width `header.png` banner, subtitle `RETRO ARCADE REMAKE`,
  `HI` score, `START GAME`, `INSTRUCTIONS`, `SOUND`, `HIGH SCORES`, blinking
  prompt and a sprite legend strip (`SNAKE`, `CHERRY`, `TOMATO`, `LONGER`).
- **Instructions** — `HOW TO PLAY` with all key bindings and rules, plus a
  marching line-up of the game sprites.
- **Sound Settings** — `MUSIC` and `SFX` rows with `ON`/`OFF`, toggled with
  Left/Right/Enter or by tapping.
- **High Scores** — top 5 scores with rank, score and level reached.
- **Pause** — `PAUSED` overlay with `RESUME`, `RESTART LEVEL`, `MAIN MENU`.
- **Level Complete** — `LEVEL NN CLEARED`, bonus points, current score and
  blinking `GET READY...`; continues automatically after 3.4 s or with Enter.
- **Game Over** — `GAME OVER`, final score, high score, `PLAY AGAIN`,
  `MAIN MENU` and `THANKS FOR PLAYING!`.

Touch buttons (D-pad + pause) appear over the canvas on touch devices while
playing or paused.

---

## Main Character — the snake "Juja"

Juja is a bright green cartoon snake rendered with the reference sprite set:

- **Head** — `snake-head.png`: round green face with eyes and red mouth/tongue
  detail.
- **Body** — `snake-body.png`: green segmented coil with darker shading.
- **Tail** — `snake-tail.png`: tapered tail piece ending in the same green
  shading.
- **Food** — `food.png` (pink cherry-like fruit) and `tomato.png` (red tomato),
  chosen at random 50/50 for every food spawn.

Gameplay properties:

- Starts every level at grid position **(15, 19)** heading **right**, with an
  initial **length of 10** cells (body trailing left to x = 6).
- Movement is grid-based (one cell per game tick) with smooth sub-cell
  interpolation between ticks, including wrap-around interpolation across the
  field edges.
- Sprites are 20×20 px and are centred on the 16×16 px cells, overlapping
  slightly for a continuous snake body.
- Every food eaten adds **5 segments** to the snake (growth is queued and
  applied over the next steps).
- The snake wraps around all four edges of the field; there are no walls.
- Juja dies only by biting her own body. On death the snake freezes, blinks,
  bursts into red and green particle sparks with an `OUCH!` floater, and after
  a 1.3 s death pause the Game Over screen appears.
- On the Level Complete overlay the snake stays visible under the dimmed
  screen, with gold/green celebration particles.

---

## Game Rules

- **Board**: 40 columns × 30 rows = 1200 cells (16×16 px each, 640×480 px).
- **Objective**: eat all food items required by the current level without
  biting yourself.
- **Starting state**: level 1, score 0, snake at (15, 19), heading right,
  length 10.
- **Food**: exactly one food item is on the field at a time. It spawns on a
  random empty cell (never on the snake) and alternates randomly between the
  cherry (`food.png`) and tomato (`tomato.png`) sprites.
- **Eating**: grants **10 × level** points, adds 5 segments of growth, updates
  the score immediately, spawns a `+points` floater and a burst of gold/red
  particles, and spawns the next food. The eaten sprite lingers briefly in its
  cell while the head slides into it.
- **Self-collision**: moving the head into any cell currently occupied by the
  snake's body is fatal. Collision is checked before the tail cell is released,
  matching the original game's stricter rule (moving into the current tail cell
  also kills).
- **Wrap-around**: leaving one edge re-enters on the opposite edge.
- **Turning**: inputs are queued (up to two turns) so quick double-turns work;
  reversing 180° onto the snake's own neck is ignored.
- **Levels**: clearing all required food awards a bonus of **200 × level**
  points and advances to the next level, resetting the snake to the start
  position and length 10.

| Level | Snake step interval | Food required |
|---|---|---|
| 1 | 400 ms | 3 |
| 2 | 380 ms | 5 |
| 3 | 360 ms | 7 |
| 4 | 340 ms | 9 |
| 5 | 320 ms | 11 |
| 6+ | −15 ms per extra level, minimum 150 ms | +2 per extra level |

- **Lives**: one — a fatal bite ends the run.
- **High scores**: when a run ends (Game Over, or returning to the Main Menu
  with a positive score), the score and level reached are saved to the local
  top-5 table. A run is recorded only once.
- **Restarting**: `RESTART LEVEL` from the pause menu resets the current level
  (snake, food, level timer) while keeping the current score and level number.
  `PLAY AGAIN` starts a fresh run from level 1 with score 0.
- **Pause**: pausing freezes the snake, the tick timer and food effects; the
  overlay menu resumes, restarts the level or returns to the main menu.
- **Settings persistence**: high scores and Music/SFX settings are stored in
  `localStorage` under `juja960.scores` and `juja960.settings`.

---

## Controls

### Keyboard

| Key | Action |
|---|---|
| Arrow keys / `WASD` | Move up, down, left, right (queued turns, no 180° reversal) |
| `Space` / `Esc` / `P` | Pause / resume (also returns from sub-screens) |
| `Enter` (or Numpad Enter) | Confirm / select / continue |
| `↑` / `↓` | Move through menu selections |
| `←` / `→` | Toggle Music/SFX in Sound Settings |

### Mouse / touch

- Tap or click menu items, overlay buttons and settings rows directly on the
  canvas — every interactive element registers a hotspot.
- Sub-screens (Instructions, High Scores, Level Complete) close/continue on a
  tap anywhere on the canvas.
- On touch devices, an on-screen **D-pad** (bottom-left) and **Pause** button
  (top-right) appear over the canvas during play and pause.
  Touch detection uses `ontouchstart` / `maxTouchPoints` and adds the `touch`
  class to `<body>`.

### Audio unlock

WebAudio is created lazily on the first key press or pointer/touch gesture;
the game remains playable even if audio is unavailable.

---

## Game details

### Architecture and file structure

```
games/juja_snake/
├── index.html            # 960×540 canvas + touch controls, loads js/main.js
├── css/style.css         # 16:9 pixelated stage and touch-control styling
├── js/
│   ├── config.js         # dimensions, palette, level table, helpers
│   ├── input.js          # keyboard + virtual touch input mapping
│   ├── storage.js        # localStorage high scores and settings
│   ├── audio.js          # soft-trance music sequencer + SFX engine
│   ├── font.js           # Belanosima-style bitmap font + text renderer
│   ├── sprites.js        # reference asset loading + background generation
│   ├── snake.js          # snake model, growth, wrap-aware rendering
│   ├── game.js           # state machine, fixed-tick logic, effects, scoring
│   ├── ui.js             # HUD, sidebar, menus, overlays, hotspots
│   └── main.js           # canvas setup, loop, input/touch wiring
├── public/
│   └── assets/
│       ├── img/          # header, snake, food, forest textures
│       └── sounds/       # kickass.wav, die.wav, levelup.wav
├── description/
│   ├── belanosima.png    # reference font sheet
│   └── juja_snake.md     # this document
├── vite.config.js        # Vite dev/build/preview config, 3-file dist layout
├── package.json          # Vite-only scripts and devDependency
└── README.md
```

### Game state machine

`Game` (`js/game.js`) manages these states:

`menu` → `instructions` | `sound` | `scores` | `playing`
`playing` ↔ `paused` → `playing` | `menu`
`playing` → `levelcomplete` → `playing` (next level)
`playing` → `gameover` → `playing` (new game) | `menu`

The current state is mirrored to `document.body.dataset.gameState` so CSS can
show the touch controls only during `playing` and `paused`.

### Game loop and timing

- `requestAnimationFrame` loop in `js/main.js`, `dt` clamped to 50 ms.
- Rendering interpolation uses `accumulator / stepMs` clamped to 0..1.
- Snake ticks run on a fixed interval (`stepMs` from the level table), with a
  guard limiting catch-up ticks per frame.
- Turn inputs are queued and applied at the start of the next snake tick.
- A `deathTimer` (1.3 s) controls the death animation before Game Over.
- `clearTimer` (3.4 s) auto-advances the Level Complete screen.

### Rendering pipeline

1. `ctx.imageSmoothingEnabled = false` set every frame.
2. World draw: `forest.png`-derived playfield and sidebar backgrounds, sidebar,
   then HUD header and stats.
3. Playfield clipped to the 640×480 rectangle: consumed-food ghost, current
   food with gentle bobbing, snake (interpolated, wrap-duplicated sprites),
   particle sparks and floating score text.
4. Overlay screens: pause, level complete, game over (dimmed background).
5. Menu/screens use a generated CRT-style backdrop with speckles, faint
   scanlines and a vignette.

### Font

- `js/font.js` replaces the old Digger bitmap font with a **Belanosima-style
  pixel font** traced from `description/belanosima.png`.
- 12-row glyph grid of chunky pixels with proportional widths from the
  reference (e.g. `I` is narrow, `W` is wide), 2-column letter spacing.
- Uppercase `A–Z`, digits `0–9`, and punctuation `! " # $ % & ' ( ) , . / : ; ? @`
  are traced from the reference sheet.
- Arcade symbols not present in the sheet (`+ - > < = * _ [ ]` and space) are
  drawn in the same bold geometric style.
- `drawText(ctx, text, x, y, scale, color, align, shadow)` and
  `textWidth(text, scale)` keep the same API used by the UI; all text is
  rendered uppercase.

### Audio

- **Music**: procedurally synthesized soft trance at **128 BPM** in A minor,
  four-bar progression **Am – F – C – G**:
  - warm detuned sawtooth pads with a moving low-pass filter per bar,
  - soft four-on-the-floor sine kick,
  - rolling 8th-note bass with offbeat accents,
  - 16th-note triangle arpeggio one octave above the chords,
  - gentle triangle/sine lead melody with slow vibrato,
  - light closed hats, soft claps on beats 2 and 4,
  - dotted-8th feedback delay for lush echoes.
- **SFX**:
  - Reference files: `kickass.wav` (eat), `die.wav` (death),
    `levelup.wav` (level complete).
  - Synthesized with WebAudio when no file exists: menu move, select, turn,
    bonus, game over, pause.
- Music and SFX each have their own gain node and persisted toggle.

### Assets

Reference assets were moved from `games/juja_snake/assets/` into
`public/assets/` so Vite copies them verbatim into `dist/assets/` as required by
`common960.md`. The obsolete `assets/style.scss` and the `prz1.png`, `prz2.png`,
`prz3.png` images were removed.

| Asset | Purpose |
|---|---|
| `img/header.png` | Full-width HUD header bar + main menu title banner |
| `img/snake-head.png` | Snake head |
| `img/snake-body.png` | Snake body segments |
| `img/snake-tail.png` | Snake tail |
| `img/food.png` | Cherry food |
| `img/tomato.png` | Tomato food |
| `img/forest.png` | Texture source for playfield and sidebar backgrounds |
| `sounds/kickass.wav` | Eat event |
| `sounds/die.wav` | Death event |
| `sounds/levelup.wav` | Level complete event |

### Build and run

- **Dev**: `npm install` then `npm run dev` → Vite dev server with HMR at
  `http://localhost:5173` (host enabled for LAN access; port overridable with
  `npm run dev -- --port 8080`).
- **Prod**: `npm run prod` builds and serves the bundle; `npm run build` only
  builds; `npm run preview` serves an existing `dist/` at
  `http://localhost:4173`.
- **Output**: `dist/index.html`, `dist/js/app.js`, `dist/css/style.css` plus
  copied `dist/assets/...`; all references are relative (`./js/app.js`,
  `./css/style.css`, `./assets/...`).
- **Dependencies**: none at runtime; only `vite` as a dev dependency.

### Fixed original game bugs

Compared with the legacy Webpack/jQuery version, the remake fixes:

- Score now persists correctly across levels (the original reset it on level
  progression).
- Level progression now moves to the next level with the correct snake reset,
  food count and speed (the original's level logic was broken).
- Pause now truly freezes the snake and timer.
- Restart Level and Main Menu flows are clean and preserve/save scores
  correctly.

---

## Recent changes (changelog)

1. **Vite migration and retro960 rebuild**
   - Removed Webpack configs, ESLint/Jest configs, SCSS, jQuery and the old
     `src/` assets; replaced with `index.html`, `css/style.css`, `js/*.js`,
     `vite.config.js`, Vite-only `package.json` and a three-file `dist/` build.
   - Implemented the full retro 960 arcade layout with 960×540 canvas, HUD,
     playfield, sidebar and all screens (menu, instructions, sound, scores,
     pause, level complete, game over).
   - Added high-score/settings persistence, keyboard + touch controls, and
     procedural pixel art/audio.

2. **Reference assets integration**
   - Adopted the user-supplied assets from `public/assets/` instead of generated
     versions wherever reference art/sound exists.
   - `snake-head.png`, `snake-body.png` and `snake-tail.png` now render the
     snake; `food.png` and `tomato.png` are the food items; `forest.png`
     textures the backgrounds.
   - Sound events play `kickass.wav` (eat), `die.wav` (death) and
     `levelup.wav` (level complete).
   - `header.png` became the header, then was changed to stretch across the
     **full 960px width** in both the HUD and main menu.
   - Scores and high score were moved to the **right-hand sidebar**.
   - Removed the obsolete `prz1.png`, `prz2.png`, `prz3.png` images and their
     sidebar usage; the sidebar status panel now shows LEVEL/FOOD/LENGTH, the
     sprite cast and `EAT IT ALL`.

3. **New soft-trance soundtrack**
   - Replaced the original chiptune loop with a procedural 128 BPM soft-trance
     sequencer (pads, rolling bass, soft kick, hats, claps, arpeggio, lead,
     echo delay) in `js/audio.js`, still controlled by the Music toggle.

4. **New Belanosima-style font**
   - Replaced `js/font.js` with a bitmap font traced from
     `description/belanosima.png`: 12-row pixel glyphs, proportional widths,
     full uppercase, digits and punctuation plus matching arcade symbols.
   - Adjusted the sidebar caption to fit (`EAT IT ALL`) and verified every
     screen renders cleanly with the new font.
