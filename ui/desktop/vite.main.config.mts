// Modified by MachinEdge, LLC.
import * as vite from 'vite';
import { brand } from './brand';

// https://vitejs.dev/config
const config = vite.defineConfig({
  define: {
    'process.env.GITHUB_OWNER': JSON.stringify(process.env.GITHUB_OWNER || 'aaif-goose'),
    'process.env.GITHUB_REPO': JSON.stringify(process.env.GITHUB_REPO || 'goose'),
    'process.env.GOOSE_BUNDLE_NAME': JSON.stringify(process.env.GOOSE_BUNDLE_NAME || 'Goose'),
    'process.env.GOOSE_DISABLE_UPDATES': JSON.stringify(process.env.GOOSE_DISABLE_UPDATES ?? ''),
  },
});

export default vite.mergeConfig(config, brand.viteMain?.(vite) ?? {});
