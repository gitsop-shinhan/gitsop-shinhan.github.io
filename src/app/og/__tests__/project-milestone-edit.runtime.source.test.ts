import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const runtimeSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/[milestoneId]/edit/_components/project-milestone-edit.runtime.ts',
  ),
  'utf8',
);

test('milestone edit removes ticket milestone assignment without sending milestoneId 0', () => {
  assert.doesNotMatch(runtimeSource, /milestoneId:\s*0/);
  assert.match(runtimeSource, /milestoneId:\s*null/);
});

test('milestone edit applies ticket updates with Promise.all batching', () => {
  assert.match(runtimeSource, /await\s+Promise\.all\(/);
});
