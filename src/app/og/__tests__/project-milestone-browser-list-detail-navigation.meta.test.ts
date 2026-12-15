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

test('milestone browser detail navigation preserves list view in the detail URL', () => {
  assert.match(actionsSource, /selectedViewMode: MilestoneViewMode;/);
  assert.match(
    actionsSource,
    /onOpenMilestonePage:\s*async \(milestoneId\) => \{[\s\S]*?buildPmsMilestoneQueryString\(\{[\s\S]*?pmsId:\s*selectedProjectNumericId,[\s\S]*?view:\s*selectedViewMode === 'list' \? 'list' : undefined,[\s\S]*?\}\)/,
  );
});
