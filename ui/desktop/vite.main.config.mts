import { defineConfig } from 'vite';
import { branding } from './branding';

// https://vitejs.dev/config
export default defineConfig({
  define: {
    'process.env.GITHUB_OWNER': JSON.stringify(process.env.GITHUB_OWNER || 'aaif-goose'),
    'process.env.GITHUB_REPO': JSON.stringify(process.env.GITHUB_REPO || 'goose'),
    'process.env.GOOSE_BUNDLE_NAME': JSON.stringify(
      process.env.GOOSE_BUNDLE_NAME || branding.productName
    ),
    'process.env.GOOSE_PROTOCOL': JSON.stringify(branding.protocol),
    'process.env.GOOSE_BRAND_ANALYTICS': JSON.stringify(
      branding.analytics ? JSON.stringify(branding.analytics) : ''
    ),
    'process.env.GOOSE_ISOLATE_DATA': JSON.stringify(branding.isolateData ? 'true' : ''),
    'process.env.GOOSE_DISABLE_UPDATES': JSON.stringify(process.env.GOOSE_DISABLE_UPDATES ?? ''),
  },
});
