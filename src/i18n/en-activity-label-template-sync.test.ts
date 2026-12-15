import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type ActivityMessages = {
  activity: {
    eventTemplates: Record<string, { summary: string; detail?: string }>;
    dashboardEventTemplates: Record<string, { summary: string; detail?: string }>;
  };
};

const enMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/en.json'), 'utf8'),
) as ActivityMessages;

test('English activity templates reflect the synced sheet wording for supported keys', () => {
  assert.equal(
    enMessages.activity.eventTemplates.AI_CODE_REVIEW.summary,
    '{userLabel} left an AI code review.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.AI_CODE_REVIEW.summary,
    '{userLabel} left an AI code review in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.GROUP_MEMBER_ADDED.summary,
    '{userLabel} added a group member.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.GROUP_MEMBER_ADDED.summary,
    '{userLabel} added a group member in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.GROUP_MEMBER_REMOVED.summary,
    '{userLabel} removed a group member.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.GROUP_MEMBER_REMOVED.summary,
    '{userLabel} removed a group member in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.REPOSITORY_CREATE_REQUESTED.summary,
    '{userLabel} requested repository creation.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.REPOSITORY_CREATE_REQUESTED.summary,
    '{userLabel} requested creation of {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.REPOSITORY_APPROVAL.summary,
    '{userLabel} approved repository creation.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.REPOSITORY_APPROVAL.summary,
    '{userLabel} approved creation of {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.REPOSITORY_APPROVAL_REJECT.summary,
    '{userLabel} rejected repository creation.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.REPOSITORY_APPROVAL_REJECT.summary,
    '{userLabel} rejected creation of {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.REPOSITORY_CANCELED.summary,
    '{userLabel} canceled the repository creation request.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.REPOSITORY_CANCELED.summary,
    '{userLabel} canceled the creation request for {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.REPOSITORY_UPDATED.summary,
    '{userLabel} updated the repository title, description, and settings.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.REPOSITORY_UPDATED.summary,
    '{userLabel} updated the title, description, and settings of {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.PROJECT_CREATED.summary,
    '{userLabel} created project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.PROJECT_CREATED.summary,
    '{userLabel} created project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.PROJECT_APPROVED.summary,
    '{userLabel} approved project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.PROJECT_APPROVED.summary,
    '{userLabel} approved project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.PROJECT_REJECT.summary,
    '{userLabel} rejected project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.PROJECT_REJECT.summary,
    '{userLabel} rejected project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.PROJECT_CHANGED.summary,
    '{userLabel} changed project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.PROJECT_CHANGED.summary,
    '{userLabel} changed project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.PROJECT_CANCELED.summary,
    '{userLabel} canceled the request for project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.PROJECT_CANCELED.summary,
    '{userLabel} canceled the request for project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TICKET_CREATED.summary,
    '{userLabel} created ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TICKET_CREATED.summary,
    '{userLabel} created ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TICKET_DELETED.summary,
    '{userLabel} deleted ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TICKET_DELETED.summary,
    '{userLabel} deleted ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TICKET_CHANGED.summary,
    '{userLabel} changed ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TICKET_CHANGED.summary,
    '{userLabel} changed ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TICKET_CLOSED.summary,
    '{userLabel} closed ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TICKET_CLOSED.summary,
    '{userLabel} closed ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TICKET_COMMENT_CREATED.summary,
    '{userLabel} added a comment on ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TICKET_COMMENT_CREATED.summary,
    '{userLabel} added a comment on ticket {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TICKET_COMMENT_CHANGED.summary,
    '{userLabel} deleted comment {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TICKET_COMMENT_CHANGED.summary,
    '{userLabel} deleted comment {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TICKET_COMMENT_DELETED.summary,
    '{userLabel} updated comment {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TICKET_COMMENT_DELETED.summary,
    '{userLabel} updated comment {ticketLabel} in project {projectLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_CREATED.summary,
    '{userLabel} created test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_CREATED.summary,
    '{userLabel} created test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_APPROVED.summary,
    '{userLabel} approved test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_APPROVED.summary,
    '{userLabel} approved test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_REJECT.summary,
    '{userLabel} rejected test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_REJECT.summary,
    '{userLabel} rejected test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_MERGED.summary,
    '{userLabel} merged test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_MERGED.summary,
    '{userLabel} merged test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_CANCELED.summary,
    '{userLabel} revoked approval for test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_CANCELED.summary,
    '{userLabel} revoked approval for test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_CLOSED.summary,
    '{userLabel} closed test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_CLOSED.summary,
    '{userLabel} closed test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_REQUESTED.summary,
    'Rebase is required for test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_REQUESTED.summary,
    'Rebase is required for test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_CHANGED.summary,
    '{userLabel} changed test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_CHANGED.summary,
    '{userLabel} changed test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_SUCCEEDED.summary,
    'Test application request {mrId} succeeded.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_SUCCEEDED.summary,
    'Test application request {mrId} succeeded in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TESTMR_CHECKED.summary,
    '{userLabel} checked test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TESTMR_CHECKED.summary,
    '{userLabel} checked test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.ITBPI_SUCCEEDED.summary,
    'ITBPI succeeded for test application request {mrId}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.ITBPI_SUCCEEDED.summary,
    'ITBPI succeeded for test application request {mrId} in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.BOARD_CREATED.summary,
    '{userLabel} created a board.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.BOARD_CREATED.summary,
    '{userLabel} created a board in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.BOARD_CHANGED.summary,
    '{userLabel} changed a board.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.BOARD_CHANGED.summary,
    '{userLabel} changed a board in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.BOARD_DELETED.summary,
    '{userLabel} deleted a board.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.BOARD_DELETED.summary,
    '{userLabel} deleted a board in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_CREATED.summary,
    '{userLabel} created a milestone.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_CREATED.summary,
    '{userLabel} created a milestone in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel} changed a milestone.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel} changed a milestone in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_DELETED.summary,
    '{userLabel} deleted a milestone.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_DELETED.summary,
    '{userLabel} deleted a milestone in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel} exported milestones.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel} exported milestones in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.SETTINGS_CHANGED.summary,
    '{userLabel} changed repository settings.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.SETTINGS_CHANGED.summary,
    '{userLabel} changed repository settings in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.REPOSITORY_CHANGED.summary,
    '{userLabel} changed repository {repositoryLabel} in admin management.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.REPOSITORY_CHANGED.summary,
    '{userLabel} changed repository {repositoryLabel} in admin management.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TAG_CREATED.summary,
    '{userLabel} created tag.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TAG_CREATED.summary,
    '{userLabel} created tag in {repositoryLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.TAG_DELETED.summary,
    '{userLabel} deleted tag.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.TAG_DELETED.summary,
    '{userLabel} deleted tag in {repositoryLabel}.',
  );
});
