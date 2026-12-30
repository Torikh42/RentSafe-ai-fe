import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { colors } from '@/lib/colors';

function parseThemeColorTokens(css: string): Record<string, string> {
  const themeMatch = css.match(/@theme\s*\{([\s\S]*?)\n\}/);
  if (!themeMatch) {
    throw new Error('Could not find @theme block in globals.css');
  }

  const tokens: Record<string, string> = {};
  const tokenPattern = /--color-([a-z]+)-(\d+):\s*(#[0-9a-fA-F]{6})\s*;/g;

  for (const match of themeMatch[1].matchAll(tokenPattern)) {
    const [, group, shade, hex] = match;
    tokens[`${group}-${shade}`] = hex.toUpperCase();
  }

  return tokens;
}

describe('design token parity (colors.ts <-> globals.css)', () => {
  const globalsCss = readFileSync(
    fileURLToPath(new URL('../src/app/globals.css', import.meta.url)),
    'utf8'
  );
  const cssTokens = parseThemeColorTokens(globalsCss);

  it('anchors core brand tokens to Corporate Navy, Safety Amber, and Slate', () => {
    expect(colors.primary[500].toUpperCase()).toBe('#0B2147');
    expect(colors.accent[500].toUpperCase()).toBe('#E38B29');
    expect(colors.secondary[500].toUpperCase()).toBe('#64748B');

    expect(cssTokens['primary-500']).toBe('#0B2147');
    expect(cssTokens['accent-500']).toBe('#E38B29');
    expect(cssTokens['secondary-500']).toBe('#64748B');
  });

  it('keeps every shade of core and semantic palettes identical between TS and CSS', () => {
    const groups = [
      'primary',
      'secondary',
      'accent',
      'success',
      'warning',
      'error',
      'info',
    ] as const;

    const mismatches: string[] = [];

    for (const group of groups) {
      const scale = colors[group];
      for (const [shade, value] of Object.entries(scale)) {
        const key = `${group}-${shade}`;
        const cssHex = cssTokens[key];
        const tsHex = value.toUpperCase();
        if (cssHex !== tsHex) {
          mismatches.push(
            `${key}: colors.ts=${tsHex} globals.css=${cssHex ?? 'MISSING'}`
          );
        }
      }
    }

    expect(mismatches).toEqual([]);
  });
});
