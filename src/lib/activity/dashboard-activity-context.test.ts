import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveDashboardActivityTemplateLabels } from './dashboard-activity-context.ts';

test('resolves PMS labels for project, ticket, and ticket comment activities', () => {
  const projectLabels = {
    963: '모바일 고도화',
  };
  const ticketLabels = {
    3056: 'TASK-41001',
  };
  const ticketProjectLabels = {
    3056: '모바일 고도화',
  };
  const ticketProjectIds = {
    3056: 963,
  };

  assert.deepEqual(
    resolveDashboardActivityTemplateLabels(
      {
        object: 'PROJECT',
        projectId: '963',
      },
      { projectLabels, ticketLabels, ticketProjectLabelsByTaskId: ticketProjectLabels },
    ),
    {
      projectLabel: '모바일 고도화',
    },
  );

  assert.deepEqual(
    resolveDashboardActivityTemplateLabels(
      {
        object: 'TICKET',
        projectId: undefined,
        mrInfoSeq: '41001',
        taskId: '3056',
      },
      {
        projectLabels,
        ticketLabels,
        ticketProjectLabelsByTaskId: ticketProjectLabels,
        ticketProjectIdsByTaskId: ticketProjectIds,
      },
    ),
    {
      projectId: 963,
      projectLabel: '모바일 고도화',
      ticketLabel: 'TASK-41001',
      taskId: 3056,
    },
  );

  assert.deepEqual(
    resolveDashboardActivityTemplateLabels(
      {
        object: 'TICKET_COMMENT',
        projectId: undefined,
        mrInfoSeq: '41001',
        taskId: '3056',
      },
      {
        projectLabels,
        ticketLabels,
        ticketProjectLabelsByTaskId: ticketProjectLabels,
        ticketProjectIdsByTaskId: ticketProjectIds,
      },
    ),
    {
      projectId: 963,
      projectLabel: '모바일 고도화',
      ticketLabel: 'TASK-41001',
      taskId: 3056,
    },
  );
});

test('resolves milestone labels from task-based milestone maps', () => {
  assert.deepEqual(
    resolveDashboardActivityTemplateLabels(
      {
        object: 'MILESTONE',
        taskId: '3056',
      },
      {
        projectLabels: {},
        ticketLabels: {},
        ticketProjectLabelsByTaskId: {},
        pmsLabelsByTaskId: { 3056: '모바일 고도화' },
        milestoneLabelsByTaskId: { 3056: '스프린트 12' },
        milestoneIdsByTaskId: { 3056: 11 },
        milestoneProjectIdsByTaskId: { 3056: 963 },
      },
    ),
    {
      projectId: 963,
      taskId: 3056,
      milestoneId: 11,
      pmsLabel: '모바일 고도화',
      milestoneLabel: '스프린트 12',
    },
  );
});

test('falls back to deterministic PMS identifiers when explicit labels are unavailable', () => {
  assert.deepEqual(
    resolveDashboardActivityTemplateLabels(
      {
        object: 'PROJECT',
        projectId: '963',
      },
      { projectLabels: {}, ticketLabels: {}, ticketProjectLabelsByTaskId: {} },
    ),
    {
      projectLabel: 'PMS-963',
    },
  );

  assert.deepEqual(
    resolveDashboardActivityTemplateLabels(
      {
        object: 'TICKET',
        projectId: '313',
        mrInfoSeq: '41001',
        taskId: '3056',
      },
      { projectLabels: {}, ticketLabels: {}, ticketProjectLabelsByTaskId: {} },
    ),
    {
      projectId: undefined,
      projectLabel: 'PMS-TASK-3056',
      ticketLabel: 'TICKET-3056',
      taskId: 3056,
    },
  );

  assert.deepEqual(
    resolveDashboardActivityTemplateLabels(
      {
        object: 'MILESTONE',
      },
      {
        projectLabels: {},
        ticketLabels: {},
        ticketProjectLabelsByTaskId: {},
        pmsLabelsByTaskId: {},
        milestoneLabelsByTaskId: {},
        milestoneIdsByTaskId: {},
      },
    ),
    {
      pmsLabel: '-',
      milestoneLabel: '-',
    },
  );
});
