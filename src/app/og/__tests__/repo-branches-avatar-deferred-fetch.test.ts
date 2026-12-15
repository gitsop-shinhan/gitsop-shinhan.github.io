import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/branches/page.tsx',
  ),
  'utf8',
);

test('repository branches page defers full author avatar fetch until after initial list render', () => {
  assert.match(pageSource, /const BRANCH_AVATAR_INITIAL_RESOLVE_COUNT = 30;/);
  assert.match(pageSource, /setAvatarHydrationStep\('initial'\);/);
  assert.match(
    pageSource,
    /queryKey:\s*\['repository-branch-author-avatar', 'initial', initialBranchAuthorNames\]/,
  );
  assert.match(
    pageSource,
    /queryKey:\s*\['repository-branch-author-avatar', 'all', branchAuthorNames\]/,
  );
  assert.match(pageSource, /window\.setTimeout\(\(\) => \{\s*setAvatarHydrationStep\('full'\);/);
  assert.match(pageSource, /authorAvatarLoading:\s*isAuthorProfileLoading\(avatarUrlByAuthorName,\s*authorName\),/);
});
