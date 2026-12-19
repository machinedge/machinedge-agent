import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { loadBranding } from '../branding';

function brandingFile(contents: object): { dir: string; file: string } {
  const dir = mkdtempSync(join(tmpdir(), 'branding-'));
  const file = join(dir, 'branding.json');
  writeFileSync(file, JSON.stringify(contents));
  return { dir, file };
}

describe('loadBranding', () => {
  it('uses goose defaults without a branding file', () => {
    const branding = loadBranding(undefined);
    expect(branding.productName).toBe('Goose');
    expect(branding.protocol).toBe('goose');
    expect(branding.imagesDir).toMatch(/src[/\\]images$/);
    expect(branding.isolateData).toBe(false);
  });

  it('overrides fields and resolves imagesDir next to the branding file', () => {
    const { dir, file } = brandingFile({
      productName: 'Flywheel',
      protocol: 'flywheel',
      imagesDir: 'images',
    });
    const branding = loadBranding(file);
    expect(branding.productName).toBe('Flywheel');
    expect(branding.protocol).toBe('flywheel');
    expect(branding.imagesDir).toBe(join(dir, 'images'));
    expect(branding.maintainer).toBe('AAIF (Agentic AI Foundation)');
  });

  it('rejects unknown keys', () => {
    const { file } = brandingFile({ productname: 'Typo' });
    expect(() => loadBranding(file)).toThrow(/unknown branding keys: productname/);
  });

  it('rejects an imagesDir not named images', () => {
    const { file } = brandingFile({ imagesDir: 'icons' });
    expect(() => loadBranding(file)).toThrow(/imagesDir/);
  });

  it('rejects an invalid protocol', () => {
    const { file } = brandingFile({ protocol: 'Fly Wheel' });
    expect(() => loadBranding(file)).toThrow(/protocol/);
  });
});
