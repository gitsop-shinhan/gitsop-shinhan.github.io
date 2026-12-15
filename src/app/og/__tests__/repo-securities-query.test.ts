import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/securities/_components/SecuritiesPageContent.tsx',
  ),
  'utf8',
);

test('repo securities list query pins systemEnv to dev instead of using branch as the server filter', () => {
  assert.match(
    source,
    /queryKey:\s*\['security-list', 'infinite', projectId, scanType, deployCodeFromQuery\]/,
  );
  assert.doesNotMatch(
    source,
    /systemEnv:\s*deployCodeFromQuery\s*\?\s*undefined\s*:\s*\(selectedBranchFromQuery\s*\|\|\s*undefined\)/,
  );
  assert.match(
    source,
    /query:\s*\{\s*prjId:\s*String\(projectId\),\s*vulnType:\s*scanTypeToVulnType\[scanType\],\s*systemEnv:\s*'dev',\s*deployCode:\s*deployCodeFromQuery\s*\|\|\s*undefined,\s*page:\s*String\(page\),\s*perPage:\s*String\(SECURITY_LIST_PAGE_SIZE\),\s*\}/s,
  );
});

test('repo securities list uses paged infinite query and exposes load-more state', () => {
  assert.match(source, /import \{\s*useInfiniteQuery,\s*useQuery\s*\} from '@tanstack\/react-query';/);
  assert.match(source, /const SECURITY_LIST_PAGE_SIZE = 20;/);
  assert.match(source, /useInfiniteQuery\(\{/);
  assert.match(source, /initialPageParam:\s*1,/);
  assert.match(
    source,
    /getNextPageParam:\s*\(lastPage,\s*allPages\) => \{\s*const pageRows = getSecurityListRows\(lastPage\);\s*return pageRows\.length >= SECURITY_LIST_PAGE_SIZE\s*\?\s*allPages\.length \+ 1\s*:\s*undefined;\s*\}/s,
  );
  assert.match(source, /onLoadMore:\s*async \(\) => \{[\s\S]*?await fetchNextSecurityListPage\(\);[\s\S]*?\}/);
  assert.match(source, /hasMore:\s*hasNextSecurityListPage,/);
  assert.match(source, /isLoadingMore:\s*isFetchingNextSecurityListPage,/);
});
