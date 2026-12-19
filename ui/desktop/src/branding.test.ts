import { mkdirSync, mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { loadBranding, logoDataUrl, messageOverrides } from '../branding';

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

  it('rejects a logo that is not png or svg', () => {
    const { file } = brandingFile({ logo: 'logo.jpg' });
    expect(() => loadBranding(file)).toThrow(/logo/);
  });

  it('inlines the logo and reads message overrides per locale', () => {
    const { dir, file } = brandingFile({ logo: 'logo.svg', messagesDir: 'messages' });
    writeFileSync(join(dir, 'logo.svg'), '<svg/>');
    mkdirSync(join(dir, 'messages'));
    writeFileSync(join(dir, 'messages', 'en.json'), JSON.stringify({ 'a.title': 'Hi' }));
    writeFileSync(join(dir, 'messages', 'notes.txt'), 'ignored');
    const branding = loadBranding(file);
    expect(logoDataUrl(branding)).toBe(
      `data:image/svg+xml;base64,${Buffer.from('<svg/>').toString('base64')}`
    );
    expect(messageOverrides(branding)).toEqual({ en: { 'a.title': 'Hi' } });
  });

  it('has no logo or overrides by default', () => {
    expect(logoDataUrl(loadBranding(undefined))).toBe('');
    expect(messageOverrides(loadBranding(undefined))).toEqual({});
  });

  it('accepts analytics off or a full target, and rejects a partial one', () => {
    expect(loadBranding(brandingFile({ analytics: 'off' }).file).analytics).toBe('off');
    const target = { apiKey: 'phc_x', captureUrl: 'https://us.i.posthog.com/capture/' };
    expect(loadBranding(brandingFile({ analytics: target }).file).analytics).toEqual(target);
    expect(() => loadBranding(brandingFile({ analytics: { apiKey: 'phc_x' } }).file)).toThrow(
      /analytics/
    );
    expect(() =>
      loadBranding(brandingFile({ analytics: { apiKey: 'k', captureUrl: 'http://x/' } }).file)
    ).toThrow(/analytics/);
  });
});
