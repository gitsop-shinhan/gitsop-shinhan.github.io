import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('MR pipelines tab normalizes detail responses before reading stage jobs', () => {
  assert.match(actionsSource, /resolvePipelineDetailRecord/);
  assert.doesNotMatch(actionsSource, /const detail = detailResponse\.data\?\.result\?\.detail \?\? \{\};/);
});

test('MR pipelines tab keeps the raw pipeline detail on each row for stage job popovers', () => {
  assert.match(actionsSource, /pipelineDetail:\s*toRecord\(detail\)/);
  assert.match(actionsSource, /pipelineDetail:\s*result\.value\.pipelineDetail/);
});
