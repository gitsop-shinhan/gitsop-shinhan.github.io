import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/members/_components/MemberListItem.tsx',
  ),
  'utf8',
);

test('member list item imports GroupMember from the group members hook', () => {
  assert.match(source, /import type \{ GroupMember \} from '\.\.\/_hooks\/useGroupMembersPage';/);
});
