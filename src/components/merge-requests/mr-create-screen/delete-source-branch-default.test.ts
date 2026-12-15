import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateScreenSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/index.tsx'),
  'utf8',
);

const mrCreateActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/mr-create.actions.ts',
  ),
  'utf8',
);

const mrCreateFixtureSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-create-screen/fixture.ts'),
  'utf8',
);

test('mr create defaults delete source branch to false', () => {
  assert.match(
    mrCreateScreenSource,
    /deleteSourceBranch:\s*init\?\.deleteSourceBranch \?\? false,/,
  );
  assert.match(
    mrCreateScreenSource,
    /initialValues:\s*\{[\s\S]*deleteSourceBranch:\s*false,/,
  );
  assert.match(
    mrCreateActionsSource,
    /initialValues:\s*\{[\s\S]*deleteSourceBranch:\s*false,/,
  );
  assert.match(
    mrCreateFixtureSource,
    /initialValues:\s*\{[\s\S]*deleteSourceBranch:\s*false,/,
  );
});
