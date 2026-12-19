import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadTokens(brandTheme?: object) {
  vi.resetModules();
  vi.stubEnv('GOOSE_BRAND_THEME', brandTheme ? JSON.stringify(brandTheme) : '');
  return import('./theme-tokens');
}

describe('theme tokens', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('keeps goose values and host fonts without a brand theme', async () => {
    const { lightTokens, darkTokens, buildMcpHostStyles } = await loadTokens();
    expect(lightTokens['--font-sans']).toBe("'Cash Sans', sans-serif");
    expect(lightTokens['--color-background-primary']).toBe('#ffffff');
    expect(darkTokens['--color-background-primary']).toBe('#22252a');
    expect(buildMcpHostStyles('light').css?.fonts).toContain('Cash Sans');
  });

  it('applies brand overrides per variant and drops goose host fonts', async () => {
    const { lightTokens, darkTokens, auraTokens, buildMcpHostStyles } = await loadTokens({
      base: { '--font-sans': 'Oxygen, sans-serif' },
      light: { '--color-background-inverse': '#0565AD' },
      dark: { '--color-background-primary': '#1A1D22' },
    });
    expect(lightTokens['--font-sans']).toBe('Oxygen, sans-serif');
    expect(darkTokens['--font-sans']).toBe('Oxygen, sans-serif');
    expect(lightTokens['--color-background-inverse']).toBe('#0565AD');
    expect(darkTokens['--color-background-inverse']).toBe('#cbd1d6');
    expect(darkTokens['--color-background-primary']).toBe('#1A1D22');
    expect(lightTokens['--color-background-primary']).toBe('#ffffff');
    expect(auraTokens['--color-background-primary']).toBe('#15141b');
    expect(buildMcpHostStyles('light').css?.fonts).toBe('');
  });
});
