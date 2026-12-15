import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const mrCreateStoriesSource = readFileSync(
  join(process.cwd(), 'src/stories/merge-requests/MRCreateScreen.stories.tsx'),
  'utf8',
);

const mrDetailStoriesSource = readFileSync(
  join(process.cwd(), 'src/stories/merge-requests/MRDetailScreen.stories.tsx'),
  'utf8',
);

const mrCreateScenariosSource = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/mergeRequestCreate.scenarios.ts'),
  'utf8',
);

const mrDetailScenariosSource = readFileSync(
  join(process.cwd(), 'src/stories/scenarios/mergeRequestDetail.scenarios.ts'),
  'utf8',
);

test('MR create stories expose milestone status label variants', () => {
  assert.match(mrCreateStoriesSource, /export const MilestoneStatusExpired:/);
  assert.match(mrCreateStoriesSource, /export const MilestoneStatusCompleted:/);
  assert.match(mrCreateStoriesSource, /export const MilestoneStatusInProgress:/);
  assert.match(mrCreateStoriesSource, /export const MilestoneStatusNotStarted:/);

  assert.match(mrCreateScenariosSource, /milestoneStatusExpired:/);
  assert.match(mrCreateScenariosSource, /milestoneStatusCompleted:/);
  assert.match(mrCreateScenariosSource, /milestoneStatusInProgress:/);
  assert.match(mrCreateScenariosSource, /milestoneStatusNotStarted:/);
});

test('MR detail stories expose read-only milestone status label variants', () => {
  assert.match(mrDetailStoriesSource, /export const SidebarTicketLinkedMilestoneExpired:/);
  assert.match(mrDetailStoriesSource, /export const SidebarTicketLinkedMilestoneCompleted:/);
  assert.match(mrDetailStoriesSource, /export const SidebarTicketLinkedMilestoneInProgress:/);
  assert.match(mrDetailStoriesSource, /export const SidebarTicketLinkedMilestoneNotStarted:/);

  assert.match(mrDetailScenariosSource, /sidebarTicketLinkedMilestoneExpired:/);
  assert.match(mrDetailScenariosSource, /sidebarTicketLinkedMilestoneCompleted:/);
  assert.match(mrDetailScenariosSource, /sidebarTicketLinkedMilestoneInProgress:/);
  assert.match(mrDetailScenariosSource, /sidebarTicketLinkedMilestoneNotStarted:/);
});
