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

test('mr detail actions use the dedicated inline diff context helper for both activity and diff updates', () => {
  assert.match(source, /createMrDetailInlineDiffContextState/);
  assert.match(source, /applyMrDetailInlineDiffMeta/);
  assert.match(source, /inlineDiffContextState\s*=\s*applyMrDetailInlineDiffThreads\(inlineDiffContextState,\s*mapped\.threads\)/);
  assert.match(source, /inlineDiffContextState\s*=\s*applyMrDetailInlineDiffItems\(inlineDiffContextState,\s*diffItems\)/);
  assert.match(source, /inlineDiffContextByThreadId:\s*resolveMrDetailInlineDiffContextByState\(inlineDiffContextState\)/);
});
