import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const createRuntimeSource = readFileSync(
  join(
    process.cwd(),
    'src/app/og/[organizationCode]/projects/milestones/new/_components/project-milestone-create.runtime.ts',
  ),
  'utf8',
);

const milestoneFormScreenSource = readFileSync(
  join(process.cwd(), 'src/components/projects/project-milestone-form-screen/index.tsx'),
  'utf8',
);

test('milestone create screen does not expose ticket required toggle', () => {
  assert.doesNotMatch(createRuntimeSource, /showTicketRequiredMark/);
});

test('milestone form screen keeps ticket selection optional', () => {
  assert.doesNotMatch(milestoneFormScreenSource, /showTicketRequiredMark/);
  assert.doesNotMatch(milestoneFormScreenSource, /isTicketSelectionRequired/);
  assert.doesNotMatch(milestoneFormScreenSource, /validation\.ticketsRequired/);
});
