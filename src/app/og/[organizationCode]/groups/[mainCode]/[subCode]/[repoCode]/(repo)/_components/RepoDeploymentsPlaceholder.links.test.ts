import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const placeholderSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/_components/RepoDeploymentsPlaceholder.tsx',
  ),
  'utf8',
);

test('deployment placeholder exposes the confirmed production and development SCM links as external buttons', () => {
  assert.match(placeholderSource, /http:\/\/itscm\.shinhan\.com:8090/);
  assert.match(placeholderSource, /http:\/\/itscm2\.shinhan\.com:8090/);
  assert.match(placeholderSource, /target='_blank'/);
  assert.match(placeholderSource, /rel='noopener noreferrer'/);
});
