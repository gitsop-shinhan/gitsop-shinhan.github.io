import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrDetailScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const mrDetailActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

const mrDetailFixtureSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/fixture.ts'),
  'utf8',
);

test('mr detail defaults delete source branch after merge to false', () => {
  assert.match(
    mrDetailActionsSource,
    /deleteSourceBranchAfterMerge:[\s\S]*\?\? false,/,
  );
  assert.match(
    mrDetailActionsSource,
    /mergeOptions:\s*\{[\s\S]*deleteSourceBranchAfterMerge: false,/,
  );
  assert.match(
    mrDetailScreenSource,
    /resolvedData\.ui\.mergeOptions\?\.deleteSourceBranchAfterMerge \?\? false,/,
  );
  assert.match(
    mrDetailFixtureSource,
    /mergeOptions:\s*\{[\s\S]*deleteSourceBranchAfterMerge: false,/,
  );
});
