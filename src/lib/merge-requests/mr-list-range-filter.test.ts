import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const useMergeRequestsSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/merge-requests/_hooks/useMergeRequests.ts'),
  'utf8',
);

test('mr list base query is keyed by range and forwards range to merge request users API', () => {
  assert.match(
    useMergeRequestsSource,
    /async function fetchAllMrListInfoItems\(range: MRRangeKey\)/,
  );

  assert.match(
    useMergeRequestsSource,
    /query:\s*\{\s*page: String\(page\), perPage: String\(MR_LIST_FETCH_PER_PAGE\), range\s*\}/,
  );

  assert.match(
    useMergeRequestsSource,
    /queryKey: buildOrganizationQueryKey\(organizationCode, 'mrList', 'all', range\)/,
  );

  assert.match(
    useMergeRequestsSource,
    /queryFn: \(\) => fetchAllMrListInfoItems\(range\)/,
  );
});
