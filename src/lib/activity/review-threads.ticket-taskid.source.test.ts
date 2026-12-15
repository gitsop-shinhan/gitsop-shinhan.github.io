import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

test('activity ticket label fallback is derived from taskId rather than mrInfoSeq', () => {
  assert.match(source, /ticketLabel:\s*input\.context\.ticketLabel\?\.trim\(\)/);
  assert.match(source, /\|\|\s*\(input\.context\.taskId\s*\?\s*`TICKET-\$\{String\(input\.context\.taskId\)\}`\s*:\s*'-'\)/);
});
