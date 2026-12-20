// Modified by MachinEdge, LLC.
import * as vite from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { brand } from './brand';

// https://vitejs.dev/config
const config = vite.defineConfig({
  define: {
    'process.env.GOOSE_TUNNEL': JSON.stringify(process.env.GOOSE_TUNNEL !== 'no' && process.env.GOOSE_TUNNEL !== 'none'),
    'process.env.GOOSE_DISABLE_UPDATES': JSON.stringify(process.env.GOOSE_DISABLE_UPDATES ?? ''),
    'process.env.GOOSE_PROTOCOL': JSON.stringify(process.env.GOOSE_PROTOCOL || 'goose'),
  },

  plugins: [tailwindcss()],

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

export default vite.mergeConfig(config, brand.viteRenderer?.(vite) ?? {});
