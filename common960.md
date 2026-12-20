# Retro 80s Arcade Style

## Context
You are an expert retro game developer. Build a complete standalone retro-like games and apps 
Retro game design involves creating games inspired by classic consoles and computers—or building directly for vintage and fantasy hardware.
While balancing nostalgic constraints with modern player expectations. It focuses on tight mechanics, clear visual readability, and purposeful limitations rather than raw technical scale.

## Canvas
- Fixed full HD resolution 1920x1080
- Each game pixel is a block of 4 physical pixels arranged in a square.
- The gaming resolution in gaming pixels is 960x540, proportional to physical 1920x1080

## Style
- Retro pixel art graphics
- Retro arcade visual aesthetic and typography
- 256 colors
- The palette is reminiscent of 80s arcade games.
- Big font size, because resolution limitations

# Stack
- Vanilla HTML5, CSS3 and JavaScript (ES modules), rendered on one fixed 960x540 canvas scaled to 1920x1080.
- No game framework or runtime dependencies; 
- If reference art, graphic, fonts and audio files are missing, generate the ones that are lacking.
- Built and served with Vite (Node.js 20.19+ / 22.12+) through npm scripts.

## Development mode
- Run `npm install`, then `npm run dev`.
- Starts the Vite dev server with hot module replacement at `http://localhost:5173` (port can be overridden, e.g. `npm run dev -- --port 8080`).
- Source files are served directly as ES modules from `index.html`, `css/style.css` and `js/*.js`; there is no build step and edits appear instantly.
- Host is enabled by default so the dev server can also be opened from other devices on the local network.

## Production mode
- Run `npm run prod` to build and serve the production bundle, or `npm run build` followed by `npm run preview`.
- The build is minified by Vite into `dist/` as exactly three self-contained files:
  - `dist/index.html`
  - `dist/js/app.js`
  - `dist/css/style.css`
- The files reference each other with relative paths (`./js/app.js`, `./css/style.css`), so `dist/` can be dropped onto any static host or served by `npm run preview` at `http://localhost:4173` with no backend or Python server.
- Optional static resources (graphics, sounds, music) belong in `public/` and are copied verbatim into `dist/` (for example, `public/assets/...` becomes `dist/assets/...`). Without such resources the bundle stays at three files.
