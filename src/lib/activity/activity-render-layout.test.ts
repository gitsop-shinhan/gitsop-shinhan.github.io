import assert from 'node:assert/strict';
import test from 'node:test';

import {
  resolveActivityRenderLayout,
  resolveActivitySystemNodeAssetType,
  resolveActivityRenderVariant,
} from './activity-render-rules.ts';

test('keeps explicit 1a activities on a row-style surface', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'REPOSITORY_CREATED',
    actor: 'USER',
    object: 'REPOSITORY',
    action: 'CREATED',
    hasBody: false,
    hasDetailLines: false,
    hasInlineDiff: false,
    hasReplies: false,
    preset: 'dashboardFeed',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '1a');
  assert.equal(layout.variant, 'systemGeneral');
  assert.equal(layout.surface, 'row');
  assert.equal(layout.nodeStyle, 'systemDot');
  assert.equal(layout.iconTone, 'default');
  assert.equal(layout.showSummaryInline, true);
  assert.equal(layout.showDetailLines, false);
  assert.equal(layout.collapsePolicy, 'none');
  assert.equal(layout.footerMode, 'none');
  assert.equal(layout.diffMode, 'none');
  assert.equal(layout.structuredCardKind, null);
});

test('keeps 1b row-first even for MR approval activity', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'MR_APPROVED',
    actor: 'SYSTEM',
    object: 'MR',
    action: 'APPROVED',
    hasBody: true,
    hasDetailLines: true,
    hasInlineDiff: false,
    hasReplies: true,
    preset: 'mrDetail',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '1b');
  assert.equal(layout.surface, 'row');
});

test('normalizes AI review bot activity into a coherent 1c comment-style panel layout', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: ' comment_added ',
    actor: ' Tech AI ',
    actorName: ' AI Review Bot ',
    object: ' COMMENT ',
    action: ' REVIEWED ',
    hasBody: true,
    hasDetailLines: true,
    hasInlineDiff: true,
    hasReplies: false,
    preset: 'dashboardFeed',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '1c');
  assert.equal(layout.variant, 'aiCodeReview');
  assert.equal(layout.surface, 'card');
  assert.equal(layout.showSummaryInline, false);
  assert.equal(layout.showDetailLines, false);
  assert.equal(layout.collapsePolicy, 'renderedHeight');
  assert.equal(layout.footerMode, 'expandLink');
  assert.equal(layout.headerActionMode, 'none');
  assert.equal(layout.diffMode, 'none');
});

test('produces a pipeline-failed system variant for 1b', () => {
  assert.equal(
    resolveActivityRenderVariant({
      eventCode: 'PIPELINE_FAILED',
      actor: 'SYSTEM',
      object: 'PIPELINE',
      action: 'FAILED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    'pipelineFailed',
  );
});

test('resolves MR approval system activity to a specific 1b variant', () => {
  assert.equal(
    resolveActivityRenderVariant({
      eventCode: 'MR_APPROVAL',
      actor: 'SYSTEM',
      object: 'MR',
      action: 'APPROVED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    'mrApproval',
  );
});

test('resolves MR approval reject activity to a specific 1b variant', () => {
  assert.equal(
    resolveActivityRenderVariant({
      eventCode: 'MR_APPROVAL_REJECT',
      actor: 'SYSTEM',
      object: 'MR',
      action: 'REJECTED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    'mrRejected',
  );
});

test('returns null for revoked MR approval activity that is not explicitly mapped', () => {
  assert.equal(
    resolveActivityRenderVariant({
      eventCode: 'MR_APPROVAL_REVOKED',
      actor: 'SYSTEM',
      object: 'MR',
      action: 'REMOVED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    null,
  );
});

test('returns null for milestone added activity without created alias normalization', () => {
  assert.equal(
    resolveActivityRenderLayout({
      eventCode: 'MILESTONE_ADDED',
      actor: 'USER',
      object: 'MILESTONE',
      action: 'ADDED',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    null,
  );
});

test('maps approval reject and revoked system glyphs to the rejected asset path', () => {
  assert.equal(
    resolveActivitySystemNodeAssetType(
      {
        renderType: '1b',
        variant: 'mrRejected',
      },
      'MR_APPROVAL_REJECT',
    ),
    'rejected',
  );

  assert.equal(
    resolveActivitySystemNodeAssetType(
      {
        renderType: '1b',
        variant: 'mrRejected',
      },
      'MR_APPROVAL_REVOKED',
    ),
    'rejected',
  );
});

test('resolves 2e MR comments with replies to threadCard in MR detail preset', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'COMMENT_CREATED',
    actor: 'USER',
    actorName: 'alice',
    object: 'COMMENT',
    action: 'CREATED',
    hasBody: true,
    hasDetailLines: false,
    hasInlineDiff: false,
    hasReplies: true,
    preset: 'mrDetail',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2e');
  assert.equal(layout.variant, 'mrComment');
  assert.equal(layout.surface, 'threadCard');
  assert.equal(layout.footerMode, 'commentSummary');
});

test('resolves a single 2e MR detail comment to threadCard via the preset alone', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'COMMENT_CREATED',
    actor: 'USER',
    actorName: 'alice',
    object: 'COMMENT',
    action: 'CREATED',
    hasBody: true,
    hasDetailLines: false,
    hasInlineDiff: false,
    hasReplies: false,
    preset: 'mrDetail',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2e');
  assert.equal(layout.variant, 'mrComment');
  assert.equal(layout.surface, 'threadCard');
  assert.equal(layout.footerMode, 'expandLink');
  assert.equal(layout.headerActionMode, 'outlinedIconButtons');
});

test('resolves 2e diff comments to threadCard when inline diff context exists', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'DIFF_COMMENT_CREATED',
    actor: 'USER',
    actorName: 'alice',
    object: 'DIFF_COMMENT',
    action: 'CREATED',
    hasBody: true,
    hasDetailLines: false,
    hasInlineDiff: true,
    hasReplies: false,
    preset: 'dashboardFeed',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2e');
  assert.equal(layout.variant, 'diffComment');
  assert.equal(layout.surface, 'threadCard');
  assert.equal(layout.footerMode, 'expandLink');
  assert.equal(layout.diffMode, 'fileHeaderTable');
});

test('upgrades comment ticket activity to a coherent threadCard layout when thread hints exist', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'TICKET_CHANGED',
    actor: 'USER',
    actorName: 'alice',
    object: 'TICKET',
    action: 'CHANGED',
    hasBody: true,
    hasDetailLines: true,
    hasInlineDiff: true,
    hasReplies: true,
    preset: 'mrDetail',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2d');
  assert.equal(layout.variant, 'ticketChange');
  assert.equal(layout.surface, 'threadCard');
  assert.equal(layout.footerMode, 'commentSummary');
  assert.equal(layout.headerActionMode, 'outlinedIconButtons');
  assert.equal(layout.showSummaryInline, false);
  assert.equal(layout.showDetailLines, false);
  assert.equal(layout.diffMode, 'fileHeaderTable');
  assert.equal(layout.collapsePolicy, 'renderedHeight');
});

test('keeps 2d threadCard comment-summary footers when thread-card layout comes from inline diff alone', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'TICKET_CHANGED',
    actor: 'USER',
    actorName: 'alice',
    object: 'TICKET',
    action: 'CHANGED',
    hasBody: true,
    hasDetailLines: true,
    hasInlineDiff: true,
    hasReplies: false,
    preset: 'dashboardFeed',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2d');
  assert.equal(layout.variant, 'ticketChange');
  assert.equal(layout.surface, 'threadCard');
  assert.equal(layout.footerMode, 'commentSummary');
});

test('keeps 2a card-first even for thread-ish MR detail input', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'COMMITS_PUSHED',
    actor: 'USER',
    object: 'COMMIT',
    action: 'PUSHED',
    hasBody: true,
    hasDetailLines: true,
    hasInlineDiff: false,
    hasReplies: true,
    preset: 'mrDetail',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2a');
  assert.equal(layout.surface, 'card');
  assert.equal(layout.structuredCardKind, 'commit');
});

test('keeps 2c on the security card path', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'SECURITY_FOUND',
    actor: 'RINOBOT',
    actorName: '지키리노',
    object: 'SECURITY',
    action: 'DETECTED',
    context: 'REPOSITORY',
    hasBody: true,
    hasDetailLines: false,
    hasInlineDiff: false,
    hasReplies: false,
    preset: 'dashboardFeed',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2c');
  assert.equal(layout.variant, 'securityReview');
  assert.equal(layout.surface, 'card');
  assert.equal(layout.nodeStyle, 'securityAvatar32');
  assert.equal(layout.iconTone, 'security');
  assert.equal(layout.headerActionMode, 'outlinedIconButtons');
  assert.equal(layout.structuredCardKind, 'security');
});

test('exposes ticket-status structured-card intent for ticket-style card layouts', () => {
  const layout = resolveActivityRenderLayout({
    eventCode: 'TICKET_CHANGED',
    actor: 'USER',
    actorName: 'alice',
    object: 'TICKET',
    action: 'CHANGED',
    context: 'PROJECT',
    hasBody: true,
    hasDetailLines: true,
    hasInlineDiff: false,
    hasReplies: false,
    preset: 'dashboardFeed',
  });

  assert.ok(layout);
  assert.equal(layout.renderType, '2d');
  assert.equal(layout.surface, 'card');
  assert.equal(layout.variant, 'ticketChange');
  assert.equal(layout.structuredCardKind, 'ticketStatus');
});

test('returns null layout for unmapped activities', () => {
  assert.equal(
    resolveActivityRenderLayout({
      eventCode: 'UNKNOWN_EVENT',
      actor: 'SYSTEM',
      object: 'UNKNOWN_OBJECT',
      action: 'UNKNOWN_ACTION',
      hasBody: false,
      hasDetailLines: false,
      hasInlineDiff: false,
      hasReplies: false,
      preset: 'dashboardFeed',
    }),
    null,
  );
});
