import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

test('review thread activity templates include milestone summary values', () => {
  assert.match(source, /pmsLabel:\s*input\.context\.pmsLabel/);
  assert.match(source, /milestoneLabel:\s*input\.context\.milestoneLabel/);
  assert.match(source, /milestoneId:\s*input\.context\.milestoneId/);
  assert.match(source, /pmsLabel:\s*itemContext\.pmsLabel\s*\?\?\s*baseContext\.pmsLabel/);
  assert.match(source, /milestoneLabel:\s*itemContext\.milestoneLabel\s*\?\?\s*baseContext\.milestoneLabel/);
  assert.match(source, /milestoneId:\s*itemContext\.milestoneId\s*\?\?\s*baseContext\.milestoneId/);
});
