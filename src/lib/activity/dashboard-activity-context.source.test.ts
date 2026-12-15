import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/dashboard-activity-context.ts'),
  'utf8',
);

test('dashboard activity ticket project IDs are only indexed when the lookup key exists', () => {
  assert.match(
    source,
    /projectId:\s*ticketLookupKey\s*\?\s*maps\.ticketProjectIdsByTaskId\?\.\[ticketLookupKey\]\s*:\s*undefined/,
  );
});
