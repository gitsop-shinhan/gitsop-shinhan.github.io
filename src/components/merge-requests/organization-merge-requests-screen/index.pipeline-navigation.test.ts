import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const screenTsx = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/organization-merge-requests-screen/index.tsx',
  ),
  'utf8',
);

const screenActionsTs = readFileSync(
  join(
    process.cwd(),
    'src/components/merge-requests/organization-merge-requests-screen/actions.ts',
  ),
  'utf8',
);

test('organization MR screen forwards pipeline selection into the shared MR table', () => {
  assert.match(screenActionsTs, /onSelectPipeline:\s*\(row:\s*MRTableRow\)\s*=>\s*void;/);
  assert.match(screenTsx, /createTableMRActions\(\{[\s\S]*onSelectPipeline:\s*actions\.onSelectPipeline,/);
});
