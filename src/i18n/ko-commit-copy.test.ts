import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const koMessages = readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8');

test('Korean locale replaces all user-facing commit copy with Commit', () => {
  assert.doesNotMatch(koMessages, /커밋/);
  assert.match(koMessages, /Commit/);
});
