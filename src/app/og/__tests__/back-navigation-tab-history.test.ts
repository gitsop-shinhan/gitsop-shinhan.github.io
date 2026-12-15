import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const groupsSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/_components/GroupsPageContent.tsx'),
  'utf8',
);

const organizationMergeRequestsSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/merge-requests/_hooks/useMergeRequests.ts'),
  'utf8',
);

const repoMergeRequestsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/page.tsx',
  ),
  'utf8',
);

const securitiesSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/securities/_components/SecuritiesPageContent.tsx',
  ),
  'utf8',
);

test('groups tabs use push history so browser back restores the previous tab', () => {
  assert.match(
    groupsSource,
    /const handleTabChange = \(nextTab: string\) => \{\s*const resolvedTab = resolveTab\(nextTab\);\s*router\.push\(buildGroupsTabHref\(/,
  );
});

test('organization merge request tabs explicitly use push history', () => {
  assert.match(
    organizationMergeRequestsSource,
    /const handleSetMrListTab = \(tab: MRListTabKey\) => \{\s*void setTabQuery\(\{ listTab: tab, listPage: 1 \}, \{ history: 'push' \}\);/,
  );
  assert.match(
    organizationMergeRequestsSource,
    /const handleSetMyMRTab = \(tab: MyMRTabKey\) => \{\s*void setTabQuery\(\{ myTab: tab \}, \{ history: 'push' \}\);/,
  );
});

test('repository merge request status tabs use push while non-tab query edits keep a dedicated replace helper', () => {
  assert.match(
    repoMergeRequestsSource,
    /const pushListQuery = useCallback\(\(updater: \(nextQuery: URLSearchParams\) => void\) => \{/,
  );
  assert.match(
    repoMergeRequestsSource,
    /router\.push\([\s\S]*?\{\s*scroll: false\s*\}\);/,
  );
  assert.match(
    repoMergeRequestsSource,
    /const replaceListQuery = useCallback\(\(updater: \(nextQuery: URLSearchParams\) => void\) => \{/,
  );
  assert.match(
    repoMergeRequestsSource,
    /onChange=\{\(nextTab\) => \{\s*pushListQuery\(\(nextQuery\) => \{/,
  );
});

test('repository security scan type tabs push history while branch filters still replace', () => {
  assert.match(
    securitiesSource,
    /onBranchChange: async \(branch\) => \{[\s\S]*?router\.replace\([\s\S]*?\{\s*scroll: false\s*\}\);/,
  );
  assert.match(
    securitiesSource,
    /onScanTypeChange: async \(nextScanType\) => \{[\s\S]*?router\.push\([\s\S]*?\{\s*scroll: false\s*\}\);/,
  );
});
