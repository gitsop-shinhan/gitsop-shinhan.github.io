import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/new/_actions/mr-create.actions.ts',
  ),
  'utf8',
);

const mrDetailActionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/groups/[mainCode]/[subCode]/[repoCode]/(repo)/merge-requests/[mrId]/_actions/mr-detail.actions.ts',
  ),
  'utf8',
);

test('MR create task project options do not depend on per-project task queries', () => {
  const buildTaskProjectOptionsBlock = mrCreateActionsSource.match(
    /const buildTaskProjectOptions = async \([\s\S]*?return toSortedTaskProjectOptions\([\s\S]*?\n\};/,
  )?.[0] ?? '';

  assert.doesNotMatch(buildTaskProjectOptionsBlock, /fetchPmsProjectTasks\(project\.pmsId/);
  assert.doesNotMatch(buildTaskProjectOptionsBlock, /taskItems\.length === 0/);
  assert.match(buildTaskProjectOptionsBlock, /value: `project:\$\{String\(project\.pmsId\)\}`,/);
  assert.match(buildTaskProjectOptionsBlock, /label: normalizeProjectLabel\(project\),/);
});

test('MR detail task project options do not depend on per-project task queries', () => {
  const buildTaskProjectOptionsBlock = mrDetailActionsSource.match(
    /const buildTaskProjectOptions = async \([\s\S]*?return toSortedTaskProjectOptions\([\s\S]*?\n\};/,
  )?.[0] ?? '';

  assert.doesNotMatch(buildTaskProjectOptionsBlock, /fetchPmsProjectTasks\(project\.pmsId/);
  assert.doesNotMatch(buildTaskProjectOptionsBlock, /taskItems\.length === 0/);
  assert.match(buildTaskProjectOptionsBlock, /value: `project:\$\{String\(project\.pmsId\)\}`,/);
  assert.match(buildTaskProjectOptionsBlock, /label: normalizeProjectLabel\(project\),/);
});
