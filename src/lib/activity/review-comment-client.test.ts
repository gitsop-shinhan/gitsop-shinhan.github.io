import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-comment-client.ts'),
  'utf8',
);

test('inline comments use the inline review type when position is present', () => {
  assert.match(source, /const reviewType = position \? '인라인댓글' : '단순리뷰';/);
});

test('reply comments prefer explicit parentId over threadId', () => {
  assert.match(
    source,
    /const parentId =\s*typeof explicitParentId === 'number' && explicitParentId > 0\s*\?\s*String\(explicitParentId\)\s*:\s*typeof threadId === 'number' && threadId > 0/,
  );
});
