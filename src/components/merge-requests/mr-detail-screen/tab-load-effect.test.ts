import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/components/merge-requests/mr-detail-screen/index.tsx'),
  'utf8',
);

test('MR detail load effect depends on the load handler instead of the full actions object', () => {
  assert.match(source, /const loadDetail = actions\.onLoadDetail;/);
  assert.match(source, /if \(data \|\| !loadDetail \|\| !loadPayload\) \{/);
  assert.match(source, /loadDetail\(loadPayload, \{/);
  assert.match(source, /\}, \[data, loadDetail, loadPayload\]\);/);
  assert.doesNotMatch(source, /\}, \[actions, data, loadPayload\]\);/);
});
