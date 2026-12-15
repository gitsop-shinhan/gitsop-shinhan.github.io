import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

type ActivityTemplateEntry = {
  summary?: string;
  detail?: string;
};

type ActivityMessages = {
  activity: {
    eventTemplates: Record<string, ActivityTemplateEntry>;
    dashboardEventTemplates: Record<string, ActivityTemplateEntry>;
    templates: {
      events: Record<string, {
        summary: {
          base: string;
          withRepository?: string;
        };
        detail?: {
          base: string;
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

const assertTemplateTreeMatchesLegacyKeys = (messages: ActivityMessages) => {
  Object.entries(messages.activity.eventTemplates).forEach(([eventCode, legacyTemplate]) => {
    const nextTemplate = messages.activity.templates.events[eventCode];
    assert.ok(nextTemplate, `missing activity.templates.events.${eventCode}`);
    assert.equal(nextTemplate.summary.base, legacyTemplate.summary);

    const dashboardTemplate = messages.activity.dashboardEventTemplates[eventCode];
    if (dashboardTemplate?.summary && dashboardTemplate.summary !== legacyTemplate.summary) {
      assert.equal(nextTemplate.summary.withRepository, dashboardTemplate.summary);
    }

    if (legacyTemplate.detail) {
      assert.equal(nextTemplate.detail?.base, legacyTemplate.detail);
    }
  });
};

test('Korean activity templates are centralized under activity.templates.events', () => {
  assertTemplateTreeMatchesLegacyKeys(koMessages);
});

test('English activity templates are centralized under activity.templates.events', () => {
  assertTemplateTreeMatchesLegacyKeys(enMessages);
});
