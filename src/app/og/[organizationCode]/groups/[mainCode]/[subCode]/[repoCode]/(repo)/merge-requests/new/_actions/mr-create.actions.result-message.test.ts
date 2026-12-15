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

test('MR create surfaces response.resultMessage before the generic fallback when mrInfoSeq is missing', () => {
  assert.match(
    source,
    /const createResultMessage = toText\(response\?.resultMessage\)\?\.trim\(\) \?\? '';/,
  );
  assert.match(
    source,
    /throw new Error\(createResultMessage \|\| 'MR 생성에 실패했습니다\. 다시 시도해 주세요\.'\);/,
  );
});
