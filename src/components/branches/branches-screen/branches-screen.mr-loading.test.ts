import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/branches/branches-screen/index.tsx',
  ),
  'utf8',
);

const screenCssSource = readFileSync(
  join(
    process.cwd(),
    'src/components/branches/branches-screen/branches-screen.module.css',
  ),
  'utf8',
);

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/branches/page.tsx',
  ),
  'utf8',
);

test('branches screen renders an antd loading button while MR status is still resolving', () => {
  assert.match(screenSource, /data\.isMrStatusLoading/);
  assert.match(screenSource, /<Button[\s\S]*loading[\s\S]*disabled/);
});

test('branches page passes MR status query loading state into screen data', () => {
  assert.match(pageSource, /const isMrStatusLoading = projectId > 0 && mrResponse === undefined;/);
  assert.match(pageSource, /isMrStatusLoading,/);
});

test('branches page passes list loading state into screen data', () => {
  assert.match(pageSource, /const isBranchListLoading = projectId > 0 && branchesResponse === undefined;/);
  assert.match(pageSource, /isBranchListLoading,/);
});

test('branches screen binds list loading state to antd table loading prop', () => {
  assert.match(screenSource, /<Table<BranchItem>[\s\S]*loading=\{data\.isBranchListLoading\}/);
});

test('branches screen hides empty state while list loading is in progress', () => {
  assert.match(screenSource, /emptyText:\s*data\.isBranchListLoading \? null : \(/);
});

test('branches screen shows avatar skeleton while author profile is still loading', () => {
  assert.match(screenSource, /Skeleton/);
  assert.match(screenSource, /record\.authorAvatarLoading/);
  assert.match(screenSource, /<Skeleton\.Avatar[\s\S]*size=\{24\}[\s\S]*shape='circle'/);
});

test('branches screen right-aligns the search field with a fixed 360px width', () => {
  assert.match(screenSource, /<Input\.Search[\s\S]*className=\{styles\.searchInput\}/);
  assert.match(screenSource, /allowClear/);
  assert.match(screenCssSource, /\.searchInput\s*\{[\s\S]*width:\s*360px;/);
  assert.match(screenCssSource, /\.searchInput\s*\{[\s\S]*flex:\s*0 0 360px;/);
  assert.doesNotMatch(screenSource, /prefix=\{<SearchOutlined \/>}/);
});
