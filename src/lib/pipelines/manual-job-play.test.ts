import assert from 'node:assert/strict';
import test from 'node:test';
import { canPlayManualPipelineJob } from './manual-job-play.ts';

test('allows manual play when the selected job status is manual', () => {
  assert.equal(
    canPlayManualPipelineJob({
      selectedJobStatus: 'manual',
    }),
    true,
  );
});

test('rejects manual play when the selected job status is not manual', () => {
  assert.equal(
    canPlayManualPipelineJob({
      selectedJobStatus: 'success',
    }),
    false,
  );
});

test('does not depend on pipeline status or other job statuses', () => {
  const legacyContext = {
    selectedJobStatus: 'manual' as const,
    pipelineStatus: 'failed' as const,
    selectedJobId: 'job-2',
    jobs: [
      { id: 'job-1', status: 'running' as const },
      { id: 'job-2', status: 'manual' as const },
      { id: 'job-3', status: 'failed' as const },
    ],
  };

  assert.equal(
    canPlayManualPipelineJob(legacyContext),
    true,
  );
});
