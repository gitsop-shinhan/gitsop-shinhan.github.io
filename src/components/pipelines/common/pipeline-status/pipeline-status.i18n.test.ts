import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type PipelineStatusMessages = {
  passed: string;
  failed: string;
  running: string;
  canceled: string;
  pending: string;
  manual: string;
  skipped: string;
  noPipeline: string;
};

test('ko locale keeps pipeline common status labels in English', () => {
  const ko = JSON.parse(
    readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
  ) as {
    pipeline: {
      common: {
        status: PipelineStatusMessages;
      };
    };
  };

  assert.deepEqual(ko.pipeline.common.status, {
    passed: 'Passed',
    failed: 'Failed',
    running: 'Running',
    canceled: 'Canceled',
    pending: 'Pending',
    manual: 'Manual',
    skipped: 'Skipped',
    noPipeline: 'No pipeline',
  });
});
