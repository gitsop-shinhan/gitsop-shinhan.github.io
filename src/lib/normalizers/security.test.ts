import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/normalizers/security.ts'),
  'utf8',
);

test('pickLatestSecurityExecutionGroup uses the latest item as the representative', () => {
  assert.match(
    source,
    /representative:\s*latestGroup\[0\]\s*\?\?\s*null/,
  );
});
