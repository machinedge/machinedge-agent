import { readFileSync } from 'fs';
import { basename, dirname, resolve } from 'path';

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
  isolateData: boolean;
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
  isolateData: false,
};

const pathKeys = ['imagesDir', 'themeFile', 'stylesheet', 'noticesDir'] as const;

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
  return branding;
}

export const branding = loadBranding(process.env.GOOSE_DESKTOP_BRANDING);
