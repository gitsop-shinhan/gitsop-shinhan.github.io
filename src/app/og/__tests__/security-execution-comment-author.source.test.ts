import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/securities/[secId]/_components/SecurityExecutionPageContent.tsx',
  ),
  'utf8',
);

test('security execution page resolves comment author info from createUserId via shared profile helper', () => {
  assert.match(
    source,
    /import\s*\{\s*resolveProfilesByUserIds\s*\}\s*from\s*'@\/lib\/utils\/user-profile-avatar';/,
  );

  assert.match(
    source,
    /const shouldLoadReadonlyAuthor = latestDetail\.approveCheck !== false;/,
  );

  assert.match(
    source,
    /const commentAuthorUserId = shouldLoadReadonlyAuthor\s*\?\s*latestDetail\.commentAuthorUserId\?\.trim\(\)\s*:\s*'';/,
  );

  assert.match(
    source,
    /const resolvedProfilesById = shouldLoadReadonlyAuthor && commentAuthorUserId\s*\?\s*await resolveProfilesByUserIds\(\[commentAuthorUserId\]\)\s*:\s*new Map\(\);/,
  );

  assert.match(
    source,
    /const resolvedProfile = commentAuthorUserId\s*\?\s*resolvedProfilesById\.get\(commentAuthorUserId\)\s*:\s*undefined;/,
  );

  assert.match(
    source,
    /commentAuthorName:\s*resolvedProfile\?\.userNm\s*\?\?\s*latestDetail\.commentAuthorName,[\s\S]*commentAuthorProfile:\s*resolvedProfile\?\.avatarUrl\s*\?\?\s*latestDetail\.commentAuthorProfile,/,
  );

  assert.doesNotMatch(
    source,
    /commentAuthorName:\s*latestDetail\.commentAuthorName,[\s\S]*commentAuthorProfile:\s*latestDetail\.commentAuthorProfile,/,
  );
});
