import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const repoTopTabsPath = join(
  process.cwd(),
  'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoTopTabs.tsx',
);

const repoTopTabsSource = readFileSync(repoTopTabsPath, 'utf8');

const repoTopTabsCssPath = join(
  process.cwd(),
  'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoTopTabs.module.css',
);

test('repository top tabs delegate visual styling to antd Tabs tokens', () => {
  assert.match(repoTopTabsSource, /import\s+\{\s*Tabs(?:,\s*Space)?|import\s+\{\s*Space,\s*Tabs\s*\}\s+from 'antd';/);
  assert.match(repoTopTabsSource, /items=\{/);
  assert.match(repoTopTabsSource, /label:\s*\(/);
  assert.match(repoTopTabsSource, /activeKey=\{activeKey\}/);
  assert.match(repoTopTabsSource, /onChange=\{\(?key\)?\s*=>\s*onTabClick\(key as RepoTopTabKey\)\}/);
  assert.doesNotMatch(repoTopTabsSource, /RepoTopTabs\.module\.css/);
  assert.doesNotMatch(repoTopTabsSource, /styles\.tab/);
  assert.doesNotMatch(repoTopTabsSource, /<button/);
});

test('repository top tabs mark each tab label as unsaved-changes navigation', () => {
  assert.match(
    repoTopTabsSource,
    /import\s+\{\s*unsavedChangesNavigationProps\s*\}\s+from\s+'@\/lib\/unsaved-changes-navigation';/,
  );
  assert.match(repoTopTabsSource, /<span \{\.\.\.unsavedChangesNavigationProps\}>/);
});

test('repository top tabs no longer require a dedicated css module', () => {
  assert.equal(existsSync(repoTopTabsCssPath), false);
});
