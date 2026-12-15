import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/new/_components/repo-create.runtime.ts',
  ),
  'utf8',
);

test('repo create jenkins host options keep cicdId value and render cicdNm label', () => {
  assert.match(
    source,
    /input\.jenkinsHosts\.map\(\(item\) => \(\{\s*value:\s*item\.cicdId\s*\?\?\s*undefined,\s*label:\s*item\.cicdNm\s*\?\?\s*undefined,/s,
  );
});

test('repo create gitlab host options keep cicdId value and render cicdNm label', () => {
  assert.match(
    source,
    /input\.gitlabRunnerHosts\.map\(\(item\) => \(\{\s*value:\s*item\.cicdId\s*\?\?\s*undefined,\s*label:\s*item\.cicdNm\s*\?\?\s*undefined,/s,
  );
});
