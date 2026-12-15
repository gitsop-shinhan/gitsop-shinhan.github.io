import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const apisSource = readFileSync(
  join(process.cwd(), 'src/services/apis.ts'),
  'utf8',
);

test('services apis re-export the query-param branch delete API', () => {
  assert.match(apisSource, /export async function deleteGitProjectsProjectIdRepositoryBranches\(/);
});
