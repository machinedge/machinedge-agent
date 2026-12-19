import { createRequire } from 'module';
import { resolve } from 'path';
import type { UserConfig } from 'vite';

type Vite = typeof import('vite');

export interface BrandHooks {
  forge?(config: Record<string, unknown>): Record<string, unknown>;
  viteMain?(vite: Vite): UserConfig;
  viteRenderer?(vite: Vite): UserConfig;
}

function loadBrand(file: string | undefined): BrandHooks {
  if (!file) return {};
  const path = resolve(file);
  return createRequire(path)(path);
}

export const brand = loadBrand(process.env.GOOSE_DESKTOP_BRANDING);
