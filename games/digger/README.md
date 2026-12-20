# DIGGER 960

Retro arcade Digger remake (960×540 internal resolution, pixelated 16:9 presentation).
All art, fonts, music and sound effects are generated procedurally in code — the game has
no runtime dependencies and needs no external assets.

## Requirements

- Node.js 20.19+ (or 22.12+) and npm

## Development

```bash
npm install
npm run dev
```

Starts the Vite dev server with hot module reload at `http://localhost:5173`
(also reachable from other devices on the LAN via the printed Network URL).

## Production

```bash
npm install
npm run prod
```

Builds the production bundle into `dist/` and serves it at `http://localhost:4173`.
Other useful commands:

| Command | What it does |
|---|---|
| `npm run build` | Build the bundle into `dist/` only |
| `npm run preview` | Serve an existing `dist/` at `http://localhost:4173` |

Ports/host can be overridden as usual, e.g. `npm run dev -- --port 8080`.

## Production bundle layout

```
dist/
├── index.html
├── js/app.js       (minified game bundle)
└── css/style.css   (minified styles)
```

The three files are self-contained and reference each other with relative paths
(`./js/app.js`, `./css/style.css`), so `dist/` can be dropped onto any static host
or served with any static file server — no Python server step is needed.

### Optional resource folder

If real assets (graphics, sounds, music) are ever added, put them in `public/`:

```
public/
└── assets/
    ├── graphics/...
    ├── sounds/...
    └── music/...
```

Vite copies `public/` verbatim into `dist/`, so they end up at `dist/assets/...`
and can be referenced from code as `/assets/graphics/...`, `/assets/sounds/...`, etc.
When `public/` is empty or absent, `dist/` contains only the three files above.
