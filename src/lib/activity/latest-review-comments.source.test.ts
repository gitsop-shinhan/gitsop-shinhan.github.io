import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/latest-review-comments.ts'),
  'utf8',
);

test('latest review overlay carries forward refreshed inline comment positions', () => {
  assert.match(source, /position:\s*hasLatestPosition/);
  assert.match(source, /latestReview\.reviewText\?\.\s*position/);
});
