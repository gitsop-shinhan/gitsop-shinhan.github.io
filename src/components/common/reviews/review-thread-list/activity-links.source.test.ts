import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/index.tsx'),
  'utf8',
);

test('review thread activity links include PMS project, ticket, and milestone labels', () => {
  assert.match(source, /summaryValues\?\.projectLabel/);
  assert.match(source, /summaryValues\?\.pmsLabel/);
  assert.match(source, /summaryValues\?\.ticketLabel/);
  assert.match(source, /summaryValues\?\.milestoneLabel/);
  assert.match(source, /`project \$\{String\(activityTemplate\.projectId\)\}`/);
  assert.match(source, /`ticket \$\{String\(summaryValues\.taskId\)\}`/);
  assert.match(source, /`milestone \$\{String\(summaryValues\.milestoneId\)\}`/);
  assert.match(source, /if \(activityTemplate\?\.projectId\) \{/);
  assert.match(source, /appendToken\(\s*typeof summaryValues\?\.ticketLabel === 'string'/);
  assert.match(source, /appendToken\(\s*typeof summaryValues\?\.milestoneLabel === 'string'/);
});
