import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/services/apis.ts'),
  'utf8',
);

test('demo repository requests do not read or persist credentials', () => {
  assert.doesNotMatch(source, /persistCurrentCloneToken|token-storage|authToken/);
});
