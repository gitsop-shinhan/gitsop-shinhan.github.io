import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const repoCreateScreenSource = readFileSync(
  join(
    process.cwd(),
    'src/components/groups/repo-create-request-screen/index.tsx',
  ),
  'utf8',
);

const repoCreateScreenStyles = readFileSync(
  join(
    process.cwd(),
    'src/components/groups/repo-create-request-screen/repo-create-request-screen.module.css',
  ),
  'utf8',
);

test('jenkins add button keeps row alignment with an action wrapper', () => {
  assert.match(
    repoCreateScreenSource,
    /<div className=\{styles\.jenkinsAction\}>[\s\S]*?<Button[\s\S]*?\{t\('button\.addJenkinsJob'\)\}/,
  );

  assert.match(
    repoCreateScreenStyles,
    /\.jenkinsAction\s*\{[\s\S]*?padding-top:\s*30px;/,
  );

  assert.match(
    repoCreateScreenStyles,
    /\.jenkinsAction\s*\{[\s\S]*?margin-bottom:\s*var\(--ant-margin-lg,\s*24px\);/,
  );
});
