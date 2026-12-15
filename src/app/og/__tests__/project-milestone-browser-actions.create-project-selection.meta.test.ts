import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const actionsSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/_actions/project-milestone-browser.actions.ts',
  ),
  'utf8',
);

test('milestone browser create action tracks the latest selected project before re-render', () => {
  assert.match(actionsSource, /let latestSelectedProjectNumericId = selectedProjectNumericId;/);
  assert.match(
    actionsSource,
    /onSelectProject:\s*async \(projectId\) => \{[\s\S]*?latestSelectedProjectNumericId = toNumberOrUndefined\(projectId\);/,
  );
  assert.match(
    actionsSource,
    /onCreateMilestone:\s*async \(\) => \{[\s\S]*?buildPmsMilestoneQueryString\(\{\s*pmsId:\s*latestSelectedProjectNumericId\s*\}\)/,
  );
});
