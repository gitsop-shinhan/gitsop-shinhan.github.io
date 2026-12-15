import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const repoMergeRequestsPageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/page.tsx',
  ),
  'utf8',
);

test('repo MR list keeps shared list query params when building MR detail links', () => {
  assert.match(repoMergeRequestsPageSource, /const sharedQueryString = useMemo\(\(\) => \{/);
  assert.match(repoMergeRequestsPageSource, /const buildMrDetailPath = useCallback\(/);
  assert.match(repoMergeRequestsPageSource, /`\$\{listPath\}\/\$\{mrId\}\$\{sharedQueryString \? `\?\$\{sharedQueryString\}` : ''\}`/);
});

test('repo MR list does not reset the page query while the list is still loading', () => {
  assert.match(repoMergeRequestsPageSource, /if \(isLoading \|\| currentPage === currentPageSafe\) \{/);
  assert.match(repoMergeRequestsPageSource, /\}, \[currentPage, currentPageSafe, isLoading, replaceListQuery\]\);/);
});
