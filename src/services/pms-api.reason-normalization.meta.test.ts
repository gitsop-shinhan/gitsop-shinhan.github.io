import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/services/pms-api.ts'),
  'utf8',
);

test('normalizes project reason from statusReason response field', () => {
  assert.match(
    source,
    /reason:\s*toText\(source\.statusReason\)\s*\?\?\s*undefined/,
  );
});
