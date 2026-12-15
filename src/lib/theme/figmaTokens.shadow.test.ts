import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const lightTokens = JSON.parse(
  readFileSync(join(process.cwd(), 'src/lib/theme/figmaTokens.json'), 'utf8'),
) as { token: Record<string, unknown> };

const darkTokens = JSON.parse(
  readFileSync(join(process.cwd(), 'src/lib/theme/figmaTokens.dark.json'), 'utf8'),
) as { token: Record<string, unknown> };

test('light theme exposes the Figma card shadow token in the token export', () => {
  assert.equal(
    lightTokens.token.boxShadowSecondary,
    '0px 6px 16px 0px rgba(0, 0, 0, 0.06), 0px 3px 6px -4px rgba(0, 0, 0, 0.1), 0px 9px 28px 8px rgba(0, 0, 0, 0.03)',
  );
});

test('dark theme also exposes a secondary shadow token in the token export', () => {
  assert.equal(
    darkTokens.token.boxShadowSecondary,
    '0px 9px 28px 8px rgba(0, 0, 0, 0.45), 0px 3px 6px -4px rgba(0, 0, 0, 0.4), 0px 6px 16px 0px rgba(0, 0, 0, 0.35)',
  );
});

test('light theme exposes the tertiary card shadow token in the token export', () => {
  assert.equal(
    lightTokens.token.boxShadowTertiary,
    '0 2px 20px 0 rgba(0, 0, 0, 0.05)',
  );
});

test('dark theme also exposes the tertiary card shadow token in the token export', () => {
  assert.equal(
    darkTokens.token.boxShadowTertiary,
    '0 2px 20px 0 rgba(0, 0, 0, 0.05)',
  );
});
