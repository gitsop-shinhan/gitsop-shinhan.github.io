import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/groups/repo-create-shared.ts'),
  'utf8',
);

test('hasTextValue accepts nullable string inputs used by repo create runtime', () => {
  assert.match(
    source,
    /export const hasTextValue = \(value\?: string \| null\): value is string =>/,
  );
});
