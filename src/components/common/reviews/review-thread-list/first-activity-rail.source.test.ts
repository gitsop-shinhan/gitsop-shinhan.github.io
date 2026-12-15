import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const cssSource = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/review-thread-list.module.css'),
  'utf8',
);

test('the first activity row hides the rail segment above the node', () => {
  assert.match(
    cssSource,
    /\.activityRow:first-child\s+\.activityLineBefore\s*\{[\s\S]*display:\s*none;[\s\S]*\}/,
  );
});
