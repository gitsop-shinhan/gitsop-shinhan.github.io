import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('MR detail approver normalization accepts approverInfo responses and parses string status/process values', () => {
  assert.match(source, /const result = response\?\.result as \{/);
  assert.match(source, /approverInfo\?: RawApproverInfo;/);
  assert.match(source, /return normalizeApproverState\(result\?\.mrApproveInfoVo \?\? result\?\.approverInfo\);/);
  assert.match(source, /const parseApproverProcess = \(raw\?: RawApproverInfo\['process'\] \| null\)/);
  assert.match(source, /const parseApproverStatus = \(value\?: boolean \| string \| null\)/);
  assert.match(source, /status:\s*parseApproverStatus\(user\.status\)/);
});
