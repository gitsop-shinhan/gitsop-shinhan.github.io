import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/index.tsx'),
  'utf8',
);

test('activity content panels render actor text separately when the summary strips actor prefixes', () => {
  assert.match(source, /const headerParts = resolveActivityHeaderSummaryParts\(options\.summaryText, review\.userNm \?\? ''\);/);
  assert.match(source, /headerParts\.actorText \?\s*\(/);
  assert.match(source, /className=\{styles\.activityRootCommentAuthor\}/);
  assert.match(source, /headerParts\.summaryText \|\| options\.summaryText/);
  assert.match(source, /actorText:\s*\[normalizedActor,\s*suffix\]\.filter\(Boolean\)\.join\(''\)/);
  assert.match(source, /summaryText:\s*remainder/);
  assert.match(source, /summaryText:\s*activitySummaryText/);
});

test('activity headline rows render actor text with suffix separately from the stripped summary', () => {
  assert.match(source, /const headlineHeaderParts = resolveActivityHeaderSummaryParts\(\s*activitySummaryText,\s*activityActorName,\s*\);/);
  assert.match(source, /headlineHeaderParts\.actorText \?\s*\(/);
  assert.match(source, /className=\{styles\.activityActorName\}/);
  assert.match(source, /headlineHeaderParts\.summaryText/);
  assert.match(source, /resolveActivityEventLabel\(eventCode\)/);
});
