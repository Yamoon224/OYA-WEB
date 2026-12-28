import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('uses the colours of the shared design tokens', () => {
  const tokens = JSON.parse(readFileSync('contracts/design-tokens.json', 'utf8')) as {
    color: Record<string, Record<string, string>>;
  };
  const css = readFileSync('app/globals.css', 'utf8').toLowerCase();

  for (const theme of Object.values(tokens.color)) {
    for (const value of Object.values(theme)) expect(css).toContain(value.toLowerCase());
  }
});
