import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const rootGroupPageSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/page.tsx'),
  'utf8',
);

const subGroupPageSource = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/page.tsx'),
  'utf8',
);

test('old group and subgroup URLs go straight to the repository list', () => {
  for (const source of [rootGroupPageSource, subGroupPageSource]) {
    assert.match(source, /redirect\(buildGroupsHomePath\(organizationCode\)\)/);
    assert.doesNotMatch(source, /getGitGroups|useQuery|initialBrowseLevel/);
  }
});
