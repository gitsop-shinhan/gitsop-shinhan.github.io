import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

test('ticket comment activity falls back to comments.message before using the generic activity label', () => {
  assert.match(source, /const isTicketCommentActivity = normalizeActivityToken\(item\.object\) === 'TICKET_COMMENT';/);
  assert.match(source, /const rawReviewComment = toText\(reviewTextEntry\?\.comment\)\s*\|\|\s*\(isTicketCommentActivity \? toText\(commentEntry\?\.message\) : ''\);/);
  assert.match(source, /const reviewComment = rawReviewComment \|\| buildActivityCommentFallback\(item\);/);
});
