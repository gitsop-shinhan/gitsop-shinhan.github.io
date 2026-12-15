import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/services/pms-api.ts'),
  'utf8',
);

test('normalizes task creator user id from PMS task responses', () => {
  assert.match(source, /creatorUserId\?:\s*string;/);
  assert.match(source, /creatorUserId:\s*toText\(source\.creatorUserId\)/);
});
