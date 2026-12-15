import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolveManualJobPlayId,
  shouldPromptPipelineVariableInput,
} from './manual-stage-rerun.ts';

test('shouldPromptPipelineVariableInput returns true when any detail stage is manual', () => {
  assert.equal(
    shouldPromptPipelineVariableInput({
      stages: [
        { status: 'success' },
        { status: 'manual' },
      ],
    }),
    true,
  );
});

test('shouldPromptPipelineVariableInput ignores non-manual stages', () => {
  assert.equal(
    shouldPromptPipelineVariableInput({
      stages: [
        { status: 'success' },
        { status: 'failed' },
      ],
    }),
    false,
  );
});

test('shouldPromptPipelineVariableInput treats missing stages as non-manual', () => {
  assert.equal(
    shouldPromptPipelineVariableInput({}),
    false,
  );
});

test('resolveManualJobPlayId returns the first manual stage id when present', () => {
  assert.equal(
    resolveManualJobPlayId({
      stages: [
        { id: 41, status: 'success' },
        { id: 77, status: 'manual' },
      ],
    }),
    77,
  );
});

test('resolveManualJobPlayId prefers a manual nested job id over the stage id', () => {
  assert.equal(
    resolveManualJobPlayId({
      stages: [
        {
          id: 77,
          status: 'manual',
          jobs: [
            { id: 105, status: 'manual' },
          ],
        },
      ],
    }),
    105,
  );
});
