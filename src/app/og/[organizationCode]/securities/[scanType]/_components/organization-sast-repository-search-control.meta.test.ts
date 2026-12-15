import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const wrapperSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/securities/[scanType]/_components/OrganizationSastRepositorySearchControl.tsx',
  ),
  'utf8',
);

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/securities/[scanType]/_components/OrganizationSecuritiesPageContent.tsx',
  ),
  'utf8',
);

test('organization sast repository search control fixes the right-side dropdown behavior to root browse and repository-first enter', () => {
  assert.match(wrapperSource, /emptyFocusMode='rootBrowse'/);
  assert.match(wrapperSource, /enterKeyMode='selectFirstVisibleRepository'/);
  assert.match(wrapperSource, /minimumSearchLength=\{3\}/);
  assert.match(wrapperSource, /searchGroupSelectionMode='drillDown'/);
});

test('organization securities page content uses the sast-specific repository search control wrapper', () => {
  assert.match(pageSource, /import OrganizationSastRepositorySearchControl from '\.\/OrganizationSastRepositorySearchControl';/);
  assert.match(pageSource, /<OrganizationSastRepositorySearchControl/);
  assert.doesNotMatch(pageSource, /<GroupSearchDropdown/);
});

test('organization securities page content keeps only the right-side repository search control', () => {
  assert.doesNotMatch(pageSource, /leadingSearchControl=/);
  assert.doesNotMatch(pageSource, /getGitProjects/);
  assert.doesNotMatch(pageSource, /organization-security-project-options/);
});
