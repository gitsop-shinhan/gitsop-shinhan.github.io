import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const pageSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/page.tsx',
  ),
  'utf8',
);

const actionsSource = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/actions.ts'),
  'utf8',
);

test('MR detail page resolves activity object clicks through the shared activity navigation helper', () => {
  assert.match(pageSource, /resolveActivityObjectPath/);
  assert.match(pageSource, /onActivityObjectClick:\s*async\s*\(payload:\s*ActivityObjectClickPayload\)/);
  assert.match(pageSource, /organizationCode,/);
  assert.match(pageSource, /projectId:\s*payload\.projectId\s*\?\?\s*projectId/);
  assert.match(pageSource, /token:\s*payload\.token/);
  assert.match(pageSource, /router\.push\(nextPath\)/);
  assert.match(actionsSource, /onActivityObjectClick\?:\s*\(payload: ActivityObjectClickPayload\) => Promise<void> \| void;/);
});
