import assert from 'node:assert/strict';
import test from 'node:test';

import {
  normalizeActivityRenderInput,
  resolveActivityRenderType,
  resolveActivityRenderVariant,
} from './activity-render-rules.ts';
import { resolveActivityRenderRule } from './activity-render-map.ts';

const createRenderInput = (
  overrides: Partial<Parameters<typeof resolveActivityRenderType>[0]>,
): Parameters<typeof resolveActivityRenderType>[0] => ({
  hasBody: false,
  hasDetailLines: false,
  hasInlineDiff: false,
  hasReplies: false,
  preset: 'dashboardFeed',
  ...overrides,
});

const assertExplicitRuleResolution = ({
  label,
  expectedRenderType,
  expectedVariant,
  input,
}: {
  label: string;
  expectedRenderType: ReturnType<typeof resolveActivityRenderType>;
  expectedVariant: ReturnType<typeof resolveActivityRenderVariant>;
  input: Parameters<typeof resolveActivityRenderType>[0];
}) => {
  assert.ok(resolveActivityRenderRule(input), `${label} should resolve through the explicit rule table`);
  assert.equal(resolveActivityRenderType(input), expectedRenderType, `${label} should keep its CSV render type`);
  assert.equal(resolveActivityRenderVariant(input), expectedVariant, `${label} should keep its CSV render variant`);
};

test('maps explicit repository request activity to 1a', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'REPOSITORY_CREATED',
      actor: 'USER',
      object: 'REPOSITORY',
      action: 'CREATED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1a',
  );
});

test('maps commit comment activity to 2a', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'COMMITS_PUSHED',
      actor: 'USER',
      object: 'COMMIT',
      action: 'PUSHED',
      hasBody: false,
      hasDetailLines: true,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2a',
  );
});

test('maps system-specific activity to 1b', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'MR_MERGED',
      actor: 'SYSTEM',
      object: 'MR',
      action: 'MERGED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1b',
  );
});

test('maps conflict-detected MR activity to 1a via the explicit rule table', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'CONFLICT_DETETED',
      actor: 'SYSTEM',
      object: 'MR',
      action: 'DETETED',
      context: 'REPOSITORY',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1a',
  );
});

test('maps rebase-required activity to 1a via the explicit rule table', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'REBASE_REQUIRED',
      actor: 'SYSTEM',
      object: 'REBASE',
      action: 'REQUIRED',
      context: 'REPOSITORY',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1a',
  );
});

test('maps rebased activity to 1a via the explicit rule table', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'REBASED',
      actor: 'SYSTEM',
      object: 'REBASE',
      action: 'COMPLETED',
      context: 'REPOSITORY',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1a',
  );
});

test('maps pipeline comment activity to 2b', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'PIPELINE_CHANGED',
      actor: 'USER',
      object: 'PIPELINE',
      action: 'CHANGED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2b',
  );
});

test('maps security comment activity to 2c', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'SECURITY_FOUND',
      actor: 'RINOBOT',
      actorName: '지키리노',
      object: 'SECURITY',
      action: 'DETECTED',
      context: 'REPOSITORY',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2c',
  );
});

test('maps security started activity to 2c', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'SECURITY_STARTED',
      actor: 'RINOBOT',
      actorName: '지키리노',
      object: 'SECURITY',
      action: 'STARTED',
      context: 'REPOSITORY',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2c',
  );
});

test('maps AI code review activity to 1c', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'AI_CODE_REVIEW',
      actor: 'BOT',
      actorName: 'AI Review Bot',
      object: 'COMMENT',
      action: 'REVIEWED',
      hasBody: true,
      hasDetailLines: true,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1c',
  );
});

test('maps CSV-aligned AI code review rows to 1c via normalized rules', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: ' comment_added ',
      actor: ' Tech AI ',
      actorName: 'AI Review Bot',
      object: ' COMMENT ',
      action: ' CREATED ',
      context: ' repository ',
      hasBody: true,
      hasDetailLines: true,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1c',
  );

  assert.equal(
    resolveActivityRenderVariant({
      eventCode: ' comment_added ',
      actor: ' Tech AI ',
      actorName: 'AI Review Bot',
      object: ' COMMENT ',
      action: ' CREATED ',
      context: ' repository ',
      hasBody: true,
      hasDetailLines: true,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    'aiCodeReview',
  );
});

test('maps AI review bot aliases to 1c after normalization', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: ' comment_added ',
      actor: ' Tech AI ',
      actorName: ' AI Review Bot ',
      object: 'COMMENT',
      action: ' REVIEWED ',
      hasBody: true,
      hasDetailLines: true,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1c',
  );
});

test('maps thread-style MR user comments to 2e', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'COMMENT_CREATED',
      actor: 'USER',
      actorName: 'alice',
      object: 'COMMENT',
      action: 'CREATED',
      context: 'REPOSITORY',
      hasBody: true,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'mrDetail',
    }),
    '2e',
  );
});

test('maps diff comments to 2e', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'DIFF_COMMENT_CREATED',
      actor: 'USER',
      actorName: 'alice',
      object: 'DIFF_COMMENT',
      action: 'CREATED',
      context: 'REPOSITORY',
      hasBody: true,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2e',
  );
});

test('does not treat COMMENT_ADDED action as COMMENT created through alias normalization', () => {
  assert.equal(
    resolveActivityRenderVariant({
      eventCode: 'COMMENT_ADDED',
      actor: 'USER',
      actorName: 'alice',
      object: 'COMMENT',
      action: 'ADDED',
      context: 'REPOSITORY',
      hasBody: true,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    null,
  );
});

test('keeps ticket state change mapped to 2d', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: ' TASK_CHANGED ',
      actor: ' USER ',
      actorName: 'alice',
      object: ' TICKET ',
      action: ' CHANGED ',
      context: ' PROJECT ',
      hasBody: true,
      hasDetailLines: true,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2d',
  );
});

test('normalizes CSV typo and cancellation aliases in resolver inputs', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: ' SECURITY_DETETED ',
      actor: ' RINOBOT ',
      object: ' SECURITY ',
      action: ' DETETED ',
      context: ' REPO ',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2c',
  );

  assert.deepEqual(
    normalizeActivityRenderInput({
      eventCode: ' PIPELINE_CANCELED ',
      actor: ' SYSTEM ',
      object: ' PIPELINE ',
      action: ' CANCELED ',
      context: ' REPO ',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    {
      eventCode: 'PIPELINE_CANCELED',
      actor: 'SYSTEM',
      object: 'PIPELINE',
      action: 'CANCELED',
      context: 'REPOSITORY',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
      actorName: undefined,
      userId: undefined,
    },
  );
});

test('uses normalized admin context rows from the explicit rule table', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'REPOSITORY_CHANGED',
      actor: 'USER',
      actorName: 'admin',
      object: 'REPOSITORY',
      action: 'CHANGED',
      context: 'ADMIN',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1a',
  );
});

test('normalizes eCAMS and TESTMR context into a system-general rule row', () => {
  assert.deepEqual(
    normalizeActivityRenderInput({
      eventCode: ' testmr_checked ',
      actor: ' eCAMS ',
      object: ' TESTMR ',
      action: ' checked ',
      context: ' testmr ',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    {
      eventCode: 'TESTMR_CHECKED',
      actor: 'ECAMS',
      object: 'TESTMR',
      action: 'CHECKED',
      context: 'TESTMR',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
      actorName: undefined,
      userId: undefined,
    },
  );
});

test('matches explicit rule rows even when context is missing', () => {
  assert.equal(
    resolveActivityRenderType({
      eventCode: 'MR_APPROVED',
      actor: 'USER',
      object: 'MR',
      action: 'APPROVED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1b',
  );

  assert.equal(
    resolveActivityRenderType({
      eventCode: 'PIPELINE_CHANGED',
      actor: 'USER',
      object: 'PIPELINE',
      action: 'CHANGED',
      hasBody: true,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '2b',
  );

  assert.equal(
    resolveActivityRenderType({
      eventCode: 'TESTMR_CREATED',
      actor: 'USER',
      object: 'TESTMR',
      action: 'CREATED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    '1a',
  );
});

test('returns null for unmapped activity', () => {
  assert.equal(
    resolveActivityRenderType({
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    null,
  );

  assert.equal(
    resolveActivityRenderVariant({
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    null,
  );
});

test('keeps repository MR system families on explicit rule rows', () => {
  const cases = [
    ['repository MR created', '1a', 'systemGeneral', createRenderInput({ eventCode: 'MR_CREATED', actor: 'USER', object: 'MR', action: 'CREATED', context: 'REPOSITORY' })],
    ['repository MR changed', '1a', 'systemGeneral', createRenderInput({ eventCode: 'MR_CHANGED', actor: 'USER', object: 'MR', action: 'CHANGED', context: 'REPOSITORY' })],
    ['repository MR closed', '1a', 'systemGeneral', createRenderInput({ eventCode: 'MR_CLOSED', actor: 'USER', object: 'MR', action: 'CLOSED', context: 'REPOSITORY' })],
    ['repository MR canceled', '1a', 'systemGeneral', createRenderInput({ eventCode: 'MR_CANCELED', actor: 'USER', object: 'MR', action: 'CANCELED', context: 'REPOSITORY' })],
    ['repository MR approved', '1b', 'mrApproval', createRenderInput({ eventCode: 'MR_APPROVED', actor: 'USER', object: 'MR', action: 'APPROVED', context: 'REPOSITORY' })],
    ['repository MR rejected', '1b', 'mrRejected', createRenderInput({ eventCode: 'MR_REJECT', actor: 'USER', object: 'MR', action: 'REJECTED', context: 'REPOSITORY' })],
    ['repository MR merged', '1b', 'mrMerged', createRenderInput({ eventCode: 'MR_MERGED', actor: 'USER', object: 'MR', action: 'MERGED', context: 'REPOSITORY' })],
    ['repository MR conflict detected', '1a', 'systemGeneral', createRenderInput({ eventCode: 'CONFLICT_DETECTED', actor: 'SYSTEM', object: 'MR', action: 'DETECTED', context: 'REPOSITORY' })],
    ['repository MR rebase requested', '1a', 'systemGeneral', createRenderInput({ eventCode: 'REBASE_REQUIRED', actor: 'SYSTEM', object: 'MR', action: 'REQUESTED', context: 'REPOSITORY' })],
  ] as const;

  cases.forEach(([label, expectedRenderType, expectedVariant, input]) => {
    assertExplicitRuleResolution({ label, expectedRenderType, expectedVariant, input });
  });
});

test('keeps repository pipeline families on explicit rule rows', () => {
  const cases = [
    ['pipeline started', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PIPELINE_STARTED', actor: 'USER', object: 'PIPELINE', action: 'STARTED', context: 'REPOSITORY' })],
    ['pipeline restarted', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PIPELINE_RESTARTED', actor: 'USER', object: 'PIPELINE', action: 'RESTARTED', context: 'REPOSITORY' })],
    ['pipeline canceled', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PIPELINE_CANCELED', actor: 'USER', object: 'PIPELINE', action: 'CANCELED', context: 'REPOSITORY' })],
    ['pipeline succeeded', '1b', 'pipelinePassed', createRenderInput({ eventCode: 'PIPELINE_SUCCEEDED', actor: 'SYSTEM', object: 'PIPELINE', action: 'SUCCEEDED', context: 'REPOSITORY' })],
    ['pipeline failed', '1b', 'pipelineFailed', createRenderInput({ eventCode: 'PIPELINE_FAILED', actor: 'SYSTEM', object: 'PIPELINE', action: 'FAILED', context: 'REPOSITORY' })],
    ['pipeline changed', '2b', 'pipelineChange', createRenderInput({ eventCode: 'PIPELINE_CHANGED', actor: 'USER', object: 'PIPELINE', action: 'CHANGED', context: 'REPOSITORY', hasBody: true })],
  ] as const;

  cases.forEach(([label, expectedRenderType, expectedVariant, input]) => {
    assertExplicitRuleResolution({ label, expectedRenderType, expectedVariant, input });
  });
});

test('keeps repository settings, tag, branch, and repository rows on explicit rule rows', () => {
  const cases = [
    ['repository create request', '1a', 'systemGeneral', createRenderInput({ eventCode: 'REPOSITORY_CREATED', actor: 'USER', object: 'REPOSITORY', action: 'CREATED' })],
    ['repository approved', '1a', 'systemGeneral', createRenderInput({ eventCode: 'REPOSITORY_APPROVED', actor: 'USER', object: 'REPOSITORY', action: 'APPROVED' })],
    ['repository rejected', '1a', 'systemGeneral', createRenderInput({ eventCode: 'REPOSITORY_REJECT', actor: 'USER', object: 'REPOSITORY', action: 'REJECTED' })],
    ['repository canceled', '1a', 'systemGeneral', createRenderInput({ eventCode: 'REPOSITORY_CANCELED', actor: 'USER', object: 'REPOSITORY', action: 'CANCELED' })],
    ['repository settings changed', '1a', 'systemGeneral', createRenderInput({ eventCode: 'SETTINGS_CHANGED', actor: 'USER', object: 'SETTINGS', action: 'CHANGED', context: 'REPOSITORY' })],
    ['branch created', '1a', 'systemGeneral', createRenderInput({ eventCode: 'BRANCH_CREATED', actor: 'USER', object: 'BRANCH', action: 'CREATED', context: 'REPOSITORY' })],
    ['branch deleted', '1a', 'systemGeneral', createRenderInput({ eventCode: 'BRANCH_DELETED', actor: 'USER', object: 'BRANCH', action: 'DELETED', context: 'REPOSITORY' })],
    ['tag created', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TAG_CREATED', actor: 'USER', object: 'TAG', action: 'CREATED', context: 'REPOSITORY' })],
    ['tag deleted', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TAG_DELETED', actor: 'USER', object: 'TAG', action: 'DELETED', context: 'REPOSITORY' })],
  ] as const;

  cases.forEach(([label, expectedRenderType, expectedVariant, input]) => {
    assertExplicitRuleResolution({ label, expectedRenderType, expectedVariant, input });
  });
});

test('keeps project, ticket, and ticket-comment families on explicit rule rows', () => {
  const cases = [
    ['project created', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PROJECT_CREATED', actor: 'USER', object: 'PROJECT', action: 'CREATED' })],
    ['project approved', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PROJECT_APPROVED', actor: 'USER', object: 'PROJECT', action: 'APPROVED' })],
    ['project rejected', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PROJECT_REJECT', actor: 'USER', object: 'PROJECT', action: 'REJECTED' })],
    ['project canceled', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PROJECT_CANCELED', actor: 'USER', object: 'PROJECT', action: 'CANCELED' })],
    ['project changed', '1a', 'systemGeneral', createRenderInput({ eventCode: 'PROJECT_CHANGED', actor: 'USER', object: 'PROJECT', action: 'CHANGED' })],
    ['ticket created', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TICKET_CREATED', actor: 'USER', object: 'TICKET', action: 'CREATED', context: 'PROJECT' })],
    ['ticket deleted', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TICKET_DELETED', actor: 'USER', object: 'TICKET', action: 'DELETED', context: 'PROJECT' })],
    ['ticket changed system', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TICKET_CHANGED', actor: 'USER', object: 'TICKET', action: 'CHANGED', context: 'PROJECT' })],
    ['ticket changed comment', '2d', 'ticketChange', createRenderInput({ eventCode: 'TICKET_CHANGED', actor: 'USER', object: 'TICKET', action: 'CHANGED', context: 'PROJECT', hasBody: true, hasDetailLines: true })],
    ['ticket closed', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TICKET_CLOSED', actor: 'USER', object: 'TICKET', action: 'CLOSED', context: 'PROJECT' })],
    ['ticket comment created', '2e', 'userComment', createRenderInput({ eventCode: 'TICKET_COMMENT_CREATED', actor: 'USER', object: 'TICKET_COMMENT', action: 'CREATED', context: 'PROJECT', hasBody: true })],
    ['ticket comment changed', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TICKET_COMMENT_CHANGED', actor: 'USER', object: 'TICKET_COMMENT', action: 'CHANGED', context: 'PROJECT' })],
    ['ticket comment deleted', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TICKET_COMMENT_DELETED', actor: 'USER', object: 'TICKET_COMMENT', action: 'DELETED', context: 'PROJECT' })],
  ] as const;

  cases.forEach(([label, expectedRenderType, expectedVariant, input]) => {
    assertExplicitRuleResolution({ label, expectedRenderType, expectedVariant, input });
  });
});

test('keeps admin and TESTMR families on explicit rule rows', () => {
  const cases = [
    ['admin template download', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TEMPLETE_DOWNLOAD', actor: 'USER', object: 'TEMPLETE', action: 'DOWNLOAD', context: 'ADMIN' })],
    ['admin environment created', '1a', 'systemGeneral', createRenderInput({ eventCode: 'ENVIROMENT_CREATED', actor: 'USER', object: 'ENVIROMENT', action: 'CREATED', context: 'ADMIN' })],
    ['test MR created', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TESTMR_CREATED', actor: 'USER', object: 'TESTMR', action: 'CREATED', context: 'REPOSITORY' })],
    ['test MR approved', '1b', 'mrApproval', createRenderInput({ eventCode: 'TESTMR_APPROVED', actor: 'USER', object: 'TESTMR', action: 'APPROVED', context: 'REPOSITORY' })],
    ['test MR rejected', '1b', 'mrRejected', createRenderInput({ eventCode: 'TESTMR_REJECT', actor: 'USER', object: 'TESTMR', action: 'REJECTED', context: 'REPOSITORY' })],
    ['test MR canceled', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TESTMR_CANCELED', actor: 'USER', object: 'TESTMR', action: 'CANCELED', context: 'REPOSITORY' })],
    ['test MR merged', '1b', 'mrMerged', createRenderInput({ eventCode: 'TESTMR_MERGED', actor: 'USER', object: 'TESTMR', action: 'MERGED', context: 'REPOSITORY' })],
    ['test MR rebase requested', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TESTMR_REQUESTED', actor: 'SYSTEM', object: 'TESTMR', action: 'REQUESTED', context: 'REPOSITORY' })],
    ['test MR checked by eCAMS', '1a', 'systemGeneral', createRenderInput({ eventCode: 'TESTMR_CHECKED', actor: 'eCAMS', object: 'TESTMR', action: 'CHECKED' })],
    ['test MR ITBPI succeeded', '1a', 'systemGeneral', createRenderInput({ eventCode: 'ITBPI_SUCCEEDED', actor: 'SYSTEM', object: 'ITBPI', action: 'SUCCEEDED', context: 'TESTMR' })],
  ] as const;

  cases.forEach(([label, expectedRenderType, expectedVariant, input]) => {
    assertExplicitRuleResolution({ label, expectedRenderType, expectedVariant, input });
  });
});

test('does not treat USER_ADDED as USER created through alias normalization', () => {
  assert.equal(
    resolveActivityRenderType(
      createRenderInput({
        eventCode: 'USER_ADDED',
        actor: 'USER',
        object: 'USER',
        action: 'ADDED',
        context: 'ADMIN',
      }),
    ),
    null,
  );
});
