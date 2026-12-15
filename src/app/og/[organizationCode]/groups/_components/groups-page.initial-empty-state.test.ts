import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const tsx = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/_components/GroupsPageContent.tsx',
  ),
  'utf8',
);

test('initial repository empty state renders the participation copy without the home button', () => {
  const initialEmptyStateBlock = tsx.match(
    /\) : shouldShowInitialEmptyState \? \(\s*<RepositoryParticipationEmptyState[\s\S]+?\n\s*\) : total === 0 \? \(/,
  )?.[0] ?? '';

  assert.match(initialEmptyStateBlock, /tGroups\('participationEmptyDescriptionLine1'\)/);
  assert.match(initialEmptyStateBlock, /tGroups\('participationEmptyDescriptionLine2'\)/);
  assert.doesNotMatch(initialEmptyStateBlock, /actionLabel=/);
  assert.doesNotMatch(initialEmptyStateBlock, /onAction=/);
});

test('repository search filters the full catalog before pagination without a group picker', () => {
  assert.match(tsx, /searchRepositories\(searchQuery, sortBy\)/);
  assert.match(tsx, /sortedItems\.slice\(offset, pageEnd\)/);
  assert.doesNotMatch(tsx, /GroupSearchDropdown|GroupListItem|useGroupBrowser/);
});
