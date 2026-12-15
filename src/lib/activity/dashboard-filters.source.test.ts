import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/dashboard-filters.ts'),
  'utf8',
);

test('dashboard project filters treat TICKET events as task activity', () => {
  assert.match(source, /eventCode\.includes\('TICKET'\)/);
});

test('dashboard project primary tab includes TICKET_COMMENT events', () => {
  assert.match(source, /eventCode\.includes\('TICKET_COMMENT'\)/);
});
