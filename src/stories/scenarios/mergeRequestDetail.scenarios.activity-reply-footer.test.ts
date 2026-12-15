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

test('MR detail scenarios expose a combined activity case list for reply-footer regression review', () => {
  assert.match(scenarioSource, /activityReplyFooterAffectedCases:\s*\{/);
  assert.match(scenarioSource, /data:\s*createActivityReplyFooterAffectedCasesData\(\),/);
  assert.match(scenarioSource, /const createActivityReplyFooterAffectedCasesData = \(\): MergeRequestDetailData => \{/);
  assert.match(scenarioSource, /mrTitle:\s*`\[Activity Reply Footer Cases x\$\{threadEntries\.length\}\]/);
  assert.match(scenarioSource, /const ACTIVITY_REPLY_FOOTER_CASE_ENTITIES:[\s\S]*COMMENT_ADDED/);
  assert.match(scenarioSource, /const ACTIVITY_REPLY_FOOTER_CASE_ENTITIES:[\s\S]*DIFF_COMMENT_ADDED/);
  assert.match(scenarioSource, /const ACTIVITY_REPLY_FOOTER_CASE_ENTITIES:[\s\S]*TICKET_CHANGED/);
});

test('MR detail stories export a dedicated activity reply-footer regression story', () => {
  assert.match(storySource, /export const ActivityReplyFooterAffectedCases: Story = \{/);
  assert.match(storySource, /args:\s*mergeRequestDetailScenarios\.activityReplyFooterAffectedCases,/);
});
