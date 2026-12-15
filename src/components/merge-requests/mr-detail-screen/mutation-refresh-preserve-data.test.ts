import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

const actionTypesSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/actions.ts'),
  'utf8',
);

test('MR detail load callbacks can seed refreshes with the current detail data', () => {
  assert.match(actionTypesSource, /preserveCurrentData\?: MergeRequestDetailData;/);
  assert.match(screenSource, /preserveCurrentData: loadedData \?\? data,/);
  assert.match(actionsSource, /let nextData = callbacks\?\.preserveCurrentData \?\? createEmptyDetailData\(payload\);/);
});
