import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('MR detail changes tab does not force the files sidebar closed by default', () => {
  const changesTabInvocation = source.match(
    /<ChangesTab[\s\S]*?previews=\{changePreviews\}[\s\S]*?currentUserCandidateIds=\{currentUserCandidateIds\}[\s\S]*?\/>/,
  )?.[0] ?? '';

  assert.match(changesTabInvocation, /<ChangesTab/);
  assert.doesNotMatch(changesTabInvocation, /initialSidebarCollapsed/);
});
