import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

test('branch activities use comments.branch as the primary branch label source', () => {
  assert.match(source, /branch\?: string \| null;/);
  assert.match(source, /branchName:\s*toText\(commentEntry\?\.branch\)\s*\|\|\s*itemContext\.branchName\s*\|\|\s*baseContext\.branchName\s*\|\|\s*undefined,/);
  assert.match(source, /input\.context\.branchName\?\.trim\(\)/);
});

test('diff comment activities use the first 8 chars of reviewPosition.headSha for commitSha', () => {
  assert.match(
    source,
    /const commitSha = eventType\.includes\('DIFF_COMMENT'\)\s*&& input\.reviewPosition\?\.headSha\s*\?\s*input\.reviewPosition\.headSha\.slice\(0,\s*8\)\s*:\s*commitDetail\.sha;/,
  );
  assert.match(
    source,
    /commitSha,/,
  );
});

test('ticket comment activities prefer comments.message over reviewText.comment for the rendered body', () => {
  assert.match(source, /message\?: string \| null;/);
  assert.match(
    source,
    /const rawReviewComment = eventType\.includes\('TICKET_COMMENT'\)\s*\?\s*toText\(commentEntry\?\.message\)\s*\|\|\s*toText\(reviewTextEntry\?\.comment\)\s*:\s*toText\(reviewTextEntry\?\.comment\);/,
  );
});
