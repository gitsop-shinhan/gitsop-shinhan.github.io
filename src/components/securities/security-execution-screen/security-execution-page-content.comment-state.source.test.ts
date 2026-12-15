import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageContentSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/securities/[secId]/_components/SecurityExecutionPageContent.tsx',
  ),
  'utf8',
);

test('security execution page resolves comment modal mode by approveCheck', () => {
  assert.match(pageContentSource, /approveCheck:\s*latestDetail\.approveCheck,/);
  assert.match(pageContentSource, /const shouldLoadReadonlyAuthor = latestDetail\.approveCheck !== false;/);
});

test('security execution page loads author profile only for readonly mode', () => {
  assert.match(
    pageContentSource,
    /const resolvedProfilesById = shouldLoadReadonlyAuthor && commentAuthorUserId\s*\?\s*await resolveProfilesByUserIds\(\[commentAuthorUserId\]\)\s*:\s*new Map\(\);/,
  );
});
