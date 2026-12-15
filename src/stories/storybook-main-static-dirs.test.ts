import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), '.storybook/main.ts'),
  'utf8',
);

test('storybook serves the public directory so shared empty-state assets resolve in stories', () => {
  assert.match(source, /staticDirs:\s*\[['"]\.\.\/public['"]\]/);
});
