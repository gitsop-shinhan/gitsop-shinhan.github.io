import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/members/_components/GroupMembersPageContent.tsx'),
  'utf8',
);

const css = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/members/page.module.css'),
  'utf8',
);

test('group members page select controls use shared 16px open and closed arrows', () => {
  assert.match(tsx, /import\s+\{\s*PlusOutlined,\s*DownOutlined,\s*UpOutlined,\s*SearchOutlined,\s*LoadingOutlined\s*\}\s+from '@\/components\/common\/icons';/);
  assert.match(tsx, /suffixIcon=\{\(\s*isCandidateDropdownOpen[\s\S]*<UpOutlined style=\{\{ fontSize: 16 \}\} \/>[\s\S]*<DownOutlined style=\{\{ fontSize: 16 \}\} \/>[\s\S]*\)\}/);
  assert.match(tsx, /onOpenChange=\{setSortDropdownOpen\}/);
  assert.match(tsx, /onOpenChange=\{setIsCandidateDropdownOpen\}/);
  assert.match(tsx, /suffixIcon=\{\(\s*sortDropdownOpen[\s\S]*<UpOutlined style=\{\{ fontSize: 16 \}\} \/>[\s\S]*<DownOutlined style=\{\{ fontSize: 16 \}\} \/>[\s\S]*\)\}/);
  assert.doesNotMatch(tsx, /styles\.selectArrowOpen/);
  assert.doesNotMatch(css, /\.selectArrowOpen\s*\{/);
});
