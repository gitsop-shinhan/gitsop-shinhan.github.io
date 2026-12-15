import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const projectList = readFileSync(
  join(process.cwd(), 'src/components/projects/project-list-screen/index.tsx'),
  'utf8',
);

const groups = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupsPageContent.tsx'),
  'utf8',
);

const repoMergeRequests = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/page.tsx'),
  'utf8',
);

const organizationMergeRequests = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/organization-merge-requests-screen/index.tsx'),
  'utf8',
);

test('tab count screens use the shared TabCountBadge primitive', () => {
  const sharedImport = /from ['"]@\/components\/common\/tab-count-badge['"]/;

  assert.match(projectList, sharedImport);
  assert.match(projectList, /<TabCountBadge[\s\S]*?count=\{tab\.count\}[\s\S]*?active=\{activeTab === tab\.key\}/);
  assert.doesNotMatch(projectList, /styles=\{\{[\s\S]*?indicator:/);

  assert.match(groups, sharedImport);
  assert.match(groups, /<TabCountBadge[\s\S]*?count=\{count\}[\s\S]*?active=\{activeTab === key\}/);
  assert.doesNotMatch(groups, /<Tag[\s\S]*?className=\{styles\.tabCount\}/);

  assert.match(repoMergeRequests, sharedImport);
  assert.match(repoMergeRequests, /<TabCountBadge[\s\S]*?count=\{tab\.count\}[\s\S]*?active=\{activeTab === tab\.key\}/);
  assert.doesNotMatch(repoMergeRequests, /<Tag[\s\S]*?className=\{styles\.tabCount\}/);

  assert.match(organizationMergeRequests, sharedImport);
  assert.match(organizationMergeRequests, /<TabCountBadge[\s\S]*?count=\{data\.myMRCounts\[key\]\}[\s\S]*?active=\{data\.myMRTab === key\}/);
  assert.match(organizationMergeRequests, /<TabCountBadge[\s\S]*?count=\{data\.mrListCounts\[key\]\}[\s\S]*?active=\{data\.mrListTab === key\}/);
  assert.doesNotMatch(organizationMergeRequests, /const getBadgeStyle/);
});
