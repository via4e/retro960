import { defineConfig } from 'vite';

// Juja Snake 960 build setup.
//
// Dev:   npm run dev      -> Vite dev server with HMR at http://localhost:5173
// Prod:  npm run prod     -> build + serve the production bundle
//        npm run build    -> writes the bundle to dist/
//        npm run preview  -> serves an existing dist/
//
// The production bundle is deliberately kept to three files:
//   dist/index.html
//   dist/js/app.js
//   dist/css/style.css
// Any static resources (graphics, sounds, music) placed in public/
// are copied verbatim to dist/ (e.g. public/assets/... -> dist/assets/...).
export default defineConfig({
  base: './',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        entryFileNames: 'js/app.js',
        chunkFileNames: 'js/[name].js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names?.[0] || assetInfo.name || '';
          if (name.endsWith('.css')) return 'css/style.css';
          return 'assets/[name][extname]';
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
