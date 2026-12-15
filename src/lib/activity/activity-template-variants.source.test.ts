import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const reviewThreadsSource = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

test('activity templates use variant-based keys from the centralized templates tree', () => {
  assert.match(reviewThreadsSource, /summaryVariant\?:\s*'base'\s*\|\s*'withRepository';/);
  assert.doesNotMatch(reviewThreadsSource, /summaryKeyPrefix\?:\s*'eventTemplates'\s*\|\s*'dashboardEventTemplates';/);
  assert.match(reviewThreadsSource, /summaryKey:\s*resolveActivitySummaryKey\(/);
  assert.match(reviewThreadsSource, /detailKey:\s*shouldUseDetailTemplate\s*\?\s*resolveActivityDetailKey\(/);
  assert.match(reviewThreadsSource, /const summaryVariant = input\.context\.summaryVariant \?\? 'base';/);
  assert.match(reviewThreadsSource, /summaryVariant,/);
});
