import { defineConfig, searchForWorkspaceRoot } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'fs';
import { dirname } from 'path';
import { branding, logoDataUrl, messageOverrides } from './branding';

const BRAND_STYLESHEET_ID = 'virtual:brand.css';

// https://vitejs.dev/config
export default defineConfig({
  define: {
    'process.env.GOOSE_TUNNEL': JSON.stringify(process.env.GOOSE_TUNNEL !== 'no' && process.env.GOOSE_TUNNEL !== 'none'),
    'process.env.GOOSE_DISABLE_UPDATES': JSON.stringify(process.env.GOOSE_DISABLE_UPDATES ?? ''),
    'process.env.GOOSE_BRAND_THEME': JSON.stringify(
      branding.themeFile ? readFileSync(branding.themeFile, 'utf8') : ''
    ),
    'process.env.GOOSE_BRAND_LOGO': JSON.stringify(logoDataUrl(branding)),
    'process.env.GOOSE_BRAND_MESSAGES': JSON.stringify(JSON.stringify(messageOverrides(branding))),
  },

  plugins: [
    tailwindcss(),
    {
      name: 'goose-branding-title',
      transformIndexHtml: (html) =>
        html.replace('<title>Goose</title>', `<title>${branding.productName}</title>`),
    },
    {
      name: 'goose-branding-stylesheet',
      resolveId: (id) =>
        id === BRAND_STYLESHEET_ID ? (branding.stylesheet ?? `\0${BRAND_STYLESHEET_ID}`) : undefined,
      load: (id) => (id === `\0${BRAND_STYLESHEET_ID}` ? '' : undefined),
    },
  ],

  server: {
    fs: {
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        ...(branding.stylesheet ? [dirname(branding.stylesheet)] : []),
      ],
    },
  },

  // Vite caches a copy of @aaif/goose-acp-client and doesn't notice when we rebuild it
  // locally, so it serves stale code until you clear node_modules/.vite by hand.
  // Excluding it makes Vite always read the latest ui/goose-acp-client/dist build.
  // Dev-server only — release builds ignore optimizeDeps.
  optimizeDeps: {
    exclude: ['@aaif/goose-acp-client'],
  },

  build: {
    target: 'esnext'
  },
});
