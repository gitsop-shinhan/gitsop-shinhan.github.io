import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const source = readFileSync(
  join(process.cwd(), 'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/layout.tsx'),
  'utf8',
);

test('repo layout hides the repository header on merge request detail routes', () => {
  assert.match(source, /const isMergeRequestDetailRoute = \/\\\/merge-requests\\\/\[\^\/\]\+\\\/\?\$\/\.test\(pathname\)/);
  assert.match(
    source,
    /\{!isMergeRequestDetailRoute \? \(\s*<div className=\{styles\.repoHeader\}>[\s\S]*?\) : null\}/,
  );
});
