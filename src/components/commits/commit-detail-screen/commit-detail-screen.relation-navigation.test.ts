import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const componentSource = readFileSync(
  join(
    process.cwd(),
    'src/components/commits/commit-detail-screen/index.tsx',
  ),
  'utf8',
);

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/components/commits/commit-detail-screen/actions.ts',
  ),
  'utf8',
);

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/commits/[ref]/page.tsx',
  ),
  'utf8',
);

const typesSource = readFileSync(
  join(
    process.cwd(),
    'src/components/commits/commit-detail-screen/types.ts',
  ),
  'utf8',
);

test('commit detail relation types carry tag sha and MR request ids', () => {
  assert.match(typesSource, /export type CommitDetailRelatedTag = \{/);
  assert.match(typesSource, /targetSha: string;/);
  assert.match(typesSource, /relatedTags: CommitDetailRelatedTag\[\];/);
  assert.match(typesSource, /export type CommitDetailRelatedMergeRequest = \{/);
  assert.match(typesSource, /requestId: number;/);
  assert.match(typesSource, /relatedMergeRequests: CommitDetailRelatedMergeRequest\[\];/);
});

test('commit detail actions expose relation navigation handlers', () => {
  assert.match(actionsSource, /onOpenParentCommit:\s*\(commitId: string\)/);
  assert.match(actionsSource, /onOpenRelatedBranch:\s*\(branchName: string\)/);
  assert.match(actionsSource, /onOpenRelatedTag:\s*\(tagName: string,\s*targetSha: string\)/);
  assert.match(actionsSource, /onOpenRelatedMergeRequest:\s*\(requestId: number\)/);
});

test('commit detail screen wires relation chips and parent commit to relation actions', () => {
  assert.match(componentSource, /actions\.onOpenParentCommit/);
  assert.match(componentSource, /actions\.onOpenRelatedBranch/);
  assert.match(componentSource, /actions\.onOpenRelatedTag/);
  assert.match(componentSource, /actions\.onOpenRelatedMergeRequest/);
});

test('commit detail page maps relation payloads for tag-scoped commit lists and MR detail routes', () => {
  assert.match(pageSource, /requestId:\s*mr\.mrInfoSeq/);
  assert.match(pageSource, /queryParams\.set\('tag',\s*tagName\)/);
  assert.match(pageSource, /queryParams\.set\('sha',\s*targetSha\)/);
  assert.match(
    pageSource,
    /router\.push\(`\$\{basePath\}\/merge-requests\/\$\{encodeURIComponent\(String\(requestId\)\)\}\$\{query\}`\)/,
  );
});
