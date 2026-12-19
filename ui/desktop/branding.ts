import { readdirSync, readFileSync } from 'fs';
import { basename, dirname, extname, join, resolve } from 'path';

export interface Branding {
  productName: string;
  appBundleId: string;
  protocol: string;
  maintainer: string;
  homepage: string;
  flatpakId: string;
  imagesDir: string;
  themeFile: string | null;
  stylesheet: string | null;
  noticesDir: string | null;
  logo: string | null;
  messagesDir: string | null;
  isolateData: boolean;
  analytics: { apiKey: string; captureUrl: string } | 'off' | null;
}

const defaults: Branding = {
  productName: 'Goose',
  appBundleId: 'com.electron.goose',
  protocol: 'goose',
  maintainer: 'AAIF (Agentic AI Foundation)',
  homepage: 'https://goose-docs.ai/',
  flatpakId: 'io.github.block.Goose',
  imagesDir: resolve(__dirname, 'src/images'),
  themeFile: null,
  stylesheet: null,
  noticesDir: null,
  logo: null,
  messagesDir: null,
  isolateData: false,
  analytics: null,
};

const pathKeys = [
  'imagesDir',
  'themeFile',
  'stylesheet',
  'noticesDir',
  'logo',
  'messagesDir',
] as const;

const logoTypes: Record<string, string> = { '.png': 'image/png', '.svg': 'image/svg+xml' };

export function loadBranding(file: string | undefined): Branding {
  if (!file) return defaults;

  const overrides = JSON.parse(readFileSync(file, 'utf8')) as Partial<Branding>;
  const unknown = Object.keys(overrides).filter((key) => !(key in defaults));
  if (unknown.length > 0) {
    throw new Error(`${file}: unknown branding keys: ${unknown.join(', ')}`);
  }

  const branding = { ...defaults, ...overrides };
  for (const key of pathKeys) {
    const value = overrides[key];
    if (value) branding[key] = resolve(dirname(file), value);
  }
  if (basename(branding.imagesDir) !== 'images') {
    throw new Error(`${file}: imagesDir must be a folder named "images"`);
  }
  if (!/^[a-z][a-z0-9+.-]*$/.test(branding.protocol)) {
    throw new Error(`${file}: protocol must be a lowercase URL scheme`);
  }
  const { analytics } = branding;
  if (
    analytics !== null &&
    analytics !== 'off' &&
    !(analytics.apiKey && analytics.captureUrl?.startsWith('https://'))
  ) {
    throw new Error(`${file}: analytics must be null, "off", or an apiKey and https captureUrl`);
  }
  if (branding.logo && !logoTypes[extname(branding.logo)]) {
    throw new Error(`${file}: logo must be a .png or .svg file`);
  }
  return branding;
}

export function logoDataUrl({ logo }: Branding): string {
  if (!logo) return '';
  return `data:${logoTypes[extname(logo)]};base64,${readFileSync(logo).toString('base64')}`;
}

export function messageOverrides({
  messagesDir,
}: Branding): Record<string, Record<string, string>> {
  if (!messagesDir) return {};
  return Object.fromEntries(
    readdirSync(messagesDir)
      .filter((name) => name.endsWith('.json'))
      .map((name) => [
        basename(name, '.json'),
        JSON.parse(readFileSync(join(messagesDir, name), 'utf8')),
      ])
  );
}

export const branding = loadBranding(process.env.GOOSE_DESKTOP_BRANDING);
