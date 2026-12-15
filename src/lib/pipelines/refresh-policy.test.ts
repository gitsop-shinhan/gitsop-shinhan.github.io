import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PIPELINE_RUNNING_REFRESH_INTERVAL_MS,
  shouldRefreshPipelineDetailWhileRunning,
  shouldRefreshPipelineJobLogWhileRunning,
  shouldRefreshPipelineListWhileRunning,
} from './refresh-policy.ts';

test('PIPELINE_RUNNING_REFRESH_INTERVAL_MS stays at 5 seconds', () => {
  assert.equal(PIPELINE_RUNNING_REFRESH_INTERVAL_MS, 5_000);
});

test('shouldRefreshPipelineListWhileRunning returns true when a pipeline is running', () => {
  assert.equal(
    shouldRefreshPipelineListWhileRunning({
      items: [
        {
          status: 'success',
          stages: [{ status: 'success', jobs: [{ status: 'success' }] }],
        },
        {
          status: 'running',
          stages: [{ status: 'running', jobs: [{ status: 'running' }] }],
        },
      ],
    }),
    true,
  );
});

test('shouldRefreshPipelineListWhileRunning returns true when only a nested stage job is running', () => {
  assert.equal(
    shouldRefreshPipelineListWhileRunning({
      items: [
        {
          status: 'pending',
          stages: [
            {
              status: 'pending',
              jobs: [{ status: 'success' }, { status: 'running' }],
            },
          ],
        },
      ],
    }),
    true,
  );
});

test('shouldRefreshPipelineListWhileRunning ignores non-running statuses', () => {
  assert.equal(
    shouldRefreshPipelineListWhileRunning({
      items: [
        {
          status: 'pending',
          stages: [{ status: 'pending', jobs: [{ status: 'pending' }, { status: 'manual' }] }],
        },
      ],
    }),
    false,
  );
});

test('shouldRefreshPipelineDetailWhileRunning returns true when any job is running', () => {
  assert.equal(
    shouldRefreshPipelineDetailWhileRunning({
      status: 'pending',
      jobs: [{ status: 'success' }, { status: 'running' }],
    }),
    true,
  );
});

test('shouldRefreshPipelineDetailWhileRunning returns false when the pipeline is idle', () => {
  assert.equal(
    shouldRefreshPipelineDetailWhileRunning({
      status: 'success',
      jobs: [{ status: 'success' }, { status: 'canceled' }],
    }),
    false,
  );
});

test('shouldRefreshPipelineJobLogWhileRunning returns true when any stage job is running', () => {
  assert.equal(
    shouldRefreshPipelineJobLogWhileRunning({
      status: 'success',
      stages: [
        { jobs: [{ status: 'success' }] },
        { jobs: [{ status: 'running' }] },
      ],
    }),
    true,
  );
});

test('shouldRefreshPipelineJobLogWhileRunning returns false when the job log is not running anymore', () => {
  assert.equal(
    shouldRefreshPipelineJobLogWhileRunning({
      status: 'pending',
      stages: [
        { jobs: [{ status: 'pending' }] },
        { jobs: [{ status: 'manual' }, { status: 'success' }] },
      ],
    }),
    false,
  );
});
