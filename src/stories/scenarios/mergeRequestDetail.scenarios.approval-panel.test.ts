import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const scenarioSource = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/mergeRequestDetail.scenarios.ts'),
  'utf8',
);

const storySource = readFileSync(
  join(process.cwd(), 'src/stories/merge-requests/MRDetailScreen.stories.tsx'),
  'utf8',
);

test('approval mixed-state scenario includes approved, pending, and rejected approvers in one panel', () => {
  assert.match(scenarioSource, /approvalMixedStates:\s*\{/);
  assert.match(scenarioSource, /approvalMixedStates:[\s\S]*approveStatus:\s*'R1'/);
  assert.match(scenarioSource, /approvalMixedStates:[\s\S]*userId:\s*'approver-approved'[\s\S]*status:\s*true/);
  assert.match(scenarioSource, /approvalMixedStates:[\s\S]*userId:\s*'approver-rejected'[\s\S]*status:\s*false/);
  assert.match(scenarioSource, /approvalMixedStates:[\s\S]*userId:\s*'approver-pending'[\s\S]*status:\s*false/);
});

test('MR detail stories export a mixed approval-state story for visual review', () => {
  assert.match(storySource, /export const ApprovalMixedStates: Story = \{/);
  assert.match(storySource, /args:\s*mergeRequestDetailScenarios\.approvalMixedStates,/);
});

test('MR detail stories export explicit approval header stories for approved and rejected icon states', () => {
  assert.match(storySource, /export const ApprovalHeaderApproved: Story = \{/);
  assert.match(storySource, /args:\s*mergeRequestDetailScenarios\.approvedBeforeMergeMine,/);
  assert.match(storySource, /export const ApprovalHeaderRejected: Story = \{/);
  assert.match(storySource, /args:\s*mergeRequestDetailScenarios\.rejectedSingleApprover,/);
});

test('MR detail stories export an explicit merged merge-header story for icon review', () => {
  assert.match(storySource, /export const MergeHeaderMerged: Story = \{/);
  assert.match(storySource, /args:\s*mergeRequestDetailScenarios\.mergedNoApprovalActions,/);
});
