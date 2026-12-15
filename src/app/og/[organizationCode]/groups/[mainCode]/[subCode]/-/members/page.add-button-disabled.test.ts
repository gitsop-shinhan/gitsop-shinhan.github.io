import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/members/_components/GroupMembersPageContent.tsx',
  ),
  'utf8',
);

test('group members add panel submit button stays disabled until at least one pending member exists', () => {
  assert.match(
    tsx,
    /<Button[\s\S]*?onClick=\{handleAddButtonClick\}[\s\S]*?disabled=\{isMembersUpdating \|\| pendingMembers\.length === 0\}/,
  );
});
