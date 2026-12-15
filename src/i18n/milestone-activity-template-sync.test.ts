import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type ActivityMessages = {
  activity: {
    eventTemplates: Record<string, { summary: string }>;
    dashboardEventTemplates: Record<string, { summary: string }>;
    templates: {
      events: Record<string, {
        summary: {
          base: string;
          withRepository: string;
        };
      }>;
    };
  };
};

const koMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/ko.json'), 'utf8'),
) as ActivityMessages;

const enMessages = JSON.parse(
  readFileSync(join(process.cwd(), 'messages/en.json'), 'utf8'),
) as ActivityMessages;

test('Korean milestone activity templates match the planned project and milestone labels', () => {
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_CREATED.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_CREATED.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 수정했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 수정했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_DELETED.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_DELETED.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 삭제했습니다.',
  );
  assert.equal(
    koMessages.activity.eventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 내보냈습니다.',
  );
  assert.equal(
    koMessages.activity.dashboardEventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 내보냈습니다.',
  );
  assert.equal(
    koMessages.activity.templates.events.MILESTONE_CREATED.summary.base,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 생성했습니다.',
  );
  assert.equal(
    koMessages.activity.templates.events.MILESTONE_CREATED.summary.withRepository,
    '{userLabel}님이 프로젝트{pmsLabel}에서 마일스톤{milestoneLabel}을 생성했습니다.',
  );
});

test('English milestone activity templates match the planned project and milestone labels', () => {
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_CREATED.summary,
    '{userLabel} created milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_CREATED.summary,
    '{userLabel} created milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel} changed milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_CHANGED.summary,
    '{userLabel} changed milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_DELETED.summary,
    '{userLabel} deleted milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_DELETED.summary,
    '{userLabel} deleted milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.eventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel} exported milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.dashboardEventTemplates.MILESTONE_EXPORT.summary,
    '{userLabel} exported milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.templates.events.MILESTONE_CREATED.summary.base,
    '{userLabel} created milestone {milestoneLabel} in project {pmsLabel}.',
  );
  assert.equal(
    enMessages.activity.templates.events.MILESTONE_CREATED.summary.withRepository,
    '{userLabel} created milestone {milestoneLabel} in project {pmsLabel}.',
  );
});
