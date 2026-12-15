import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/mr-create.actions.ts',
  ),
  'utf8',
);

const servicesSource = readFileSync(
  join(process.cwd(), 'src/services/apis.ts'),
  'utf8',
);

test('MR create actions re-export and call the branch-pair duplicate check API', () => {
  assert.match(
    servicesSource,
    /getGitProjectProjectIdMergeRequestsCheck,/,
  );
  assert.match(
    source,
    /getGitProjectProjectIdMergeRequestsCheck,/,
  );
  assert.match(
    source,
    /getGitProjectProjectIdMergeRequestsCheck\(getApiClient\(\),\s*\{[\s\S]*pathParams:\s*\{\s*projectId\s*\},[\s\S]*query:\s*\{[\s\S]*sourceBranch:\s*normalizedSourceBranch,[\s\S]*targetBranch:\s*normalizedTargetBranch,[\s\S]*search:\s*''[\s\S]*\}/,
  );
});

test('MR create actions interpret open duplicate MR results as an already_exists branch pair rule', () => {
  assert.match(
    source,
    /const DUPLICATE_BRANCH_PAIR_MESSAGE = '현재 소스 브랜치와 타겟 브랜치 조합으로 생성된 MR이 이미 있습니다\. 기존 MR에서 계속 진행해 주세요\.';/,
  );
  assert.match(
    source,
    /const normalizeMrStatusCode = \(raw\?: string \| null\) => \{/,
  );
  assert.match(
    source,
    /if \(lower === 'o' \|\| lower === 'open' \|\| lower === 'opened'\) return MR_STATUS\.OPEN;/,
  );
  assert.match(
    source,
    /code:\s*'already_exists',[\s\S]*message:\s*DUPLICATE_BRANCH_PAIR_MESSAGE/,
  );
});

test('MR create actions refresh branchPairRules during initial load and branch changes', () => {
  assert.match(
    source,
    /const withBranchPairRule = async \(/,
  );
  assert.match(
    source,
    /const baseData: MRCreateScreenData = await withBranchPairRule\(\{/,
  );
  assert.match(
    source,
    /latestScreenData = await withBranchPairRule\(\{[\s\S]*data:\s*\{[\s\S]*sourceBranches:\s*remapBranches\(latestScreenData\.sourceBranches\),[\s\S]*targetBranches:\s*remapBranches\(latestScreenData\.targetBranches\),/,
  );
});
