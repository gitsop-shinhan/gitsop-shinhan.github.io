import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/utils/user-profile-avatar.ts'),
  'utf8',
);

test('user profile avatar cache uses a 60 second ttl instead of an unbounded map entry', () => {
  assert.match(source, /AVATAR_URL_CACHE_TTL_MS\s*=\s*60_000/);
  assert.match(source, /expiresAt:\s*number/);
  assert.match(source, /expiresAt\s*>\s*now/);
  assert.match(source, /expiresAt:\s*now\s*\+\s*AVATAR_URL_CACHE_TTL_MS/);
});

test('user profile avatar lookups deduplicate in-flight username requests', () => {
  assert.match(source, /inflightProfileRequestsByUserName/);
  assert.match(source, /inflightProfileRequestsByUserName\.get\(lookupKey\)/);
  assert.match(source, /inflightProfileRequestsByUserName\.set\(lookupKey,\s*request\)/);
  assert.match(source, /inflightProfileRequestsByUserName\.delete\(lookupKey\)/);
});
