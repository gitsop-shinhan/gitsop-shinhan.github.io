import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dashboardSource = readFileSync(
  join(process.cwd(), 'src/lib/activity/dashboard.ts'),
  'utf8',
);

const reviewThreadsSource = readFileSync(
  join(process.cwd(), 'src/lib/activity/review-threads.ts'),
  'utf8',
);

const reviewListSource = readFileSync(
  join(process.cwd(), 'src/components/common/reviews/review-thread-list/index.tsx'),
  'utf8',
);

test('dashboard activity mapping forwards latest pipeline data into activity templates', () => {
  assert.match(dashboardSource, /latestPipeline:\s*options\.latestPipelineByProjectId\?\.\[projectId\]/);
  assert.match(reviewThreadsSource, /pipelineStatus:\s*input\.context\.latestPipeline\?\.status/);
});

test('pipeline cards render pipeline status tags instead of raw fallback text', () => {
  assert.match(reviewListSource, /PipelineStatusTag/);
  assert.match(reviewListSource, /cardKind === 'pipeline'/);
  assert.match(reviewListSource, /pipelineStatus/);
  assert.match(reviewListSource, /cardKind !== 'pipeline' && branchLabel/);
});
