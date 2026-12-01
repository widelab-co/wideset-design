import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { BRANDS, brandVariables } from './brand';

const TOKENS = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../../packages/design-system/src/styles/tokens',
);
const tokens = (file: string) => readFileSync(join(TOKENS, file), 'utf8');

describe('brandVariables', () => {
  it('overrides every brand primitive the light and dark tokens read', () => {
    const read = new Set(
      ['theme-light-tokens.css', 'theme-dark-tokens.css'].flatMap((file) =>
        [...tokens(file).matchAll(/var\((--ws-colors-(?:light|dark)-brand-[\w-]+)\)/g)].map(
          (match) => match[1],
        ),
      ),
    );
    const overridden = Object.keys(brandVariables('#0f766e'));
    expect(read.size).toBeGreaterThan(0);
    expect([...read].filter((name) => !overridden.includes(name))).toEqual([]);
  });

  it('gives every brand a primary that keeps white text at 4.5:1', () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5]
        .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    for (const { primary } of BRANDS)
      if (primary) expect(1.05 / (luminance(primary) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});
