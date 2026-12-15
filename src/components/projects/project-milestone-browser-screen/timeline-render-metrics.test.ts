import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTimelineRenderedRows } from './timeline-render-metrics.ts';
import type { ProjectMilestoneTimelineRow } from './types';

test('buildTimelineRenderedRows anchors child ticket bars to their own timeline offset', () => {
  const rows: ProjectMilestoneTimelineRow[] = [
    {
      key: 'milestone-a-row',
      milestoneId: 'milestone-a',
      label: 'Parent milestone',
      kind: 'milestone',
      depth: 0,
      status: 'in_progress',
      collapsible: true,
      defaultExpanded: true,
      bar: {
        leftPercent: 25,
        widthPercent: 20,
        progressPercent: 50,
        tone: 'milestone',
      },
    },
    {
      key: 'milestone-a-ticket-1',
      milestoneId: 'milestone-a',
      ticketId: 'ticket-1',
      parentMilestoneId: 'milestone-a',
      label: 'Delayed child ticket',
      kind: 'ticket',
      depth: 1,
      status: 'in_progress',
      bar: {
        leftPercent: 40,
        widthPercent: 8,
        tone: 'ticket',
      },
    },
  ];

  const renderedRows = buildTimelineRenderedRows({
    rows,
    timelineGridWidth: 1200,
  });
  const renderedTicket = renderedRows[1]?.renderedBar;

  assert.ok(renderedTicket);
  assert.equal(renderedTicket.renderedLeftPercent, 40);
  assert.equal(renderedTicket.renderedLeftPx, 480);
  assert.equal(renderedTicket.renderedDurationLeftPx, 480);
  assert.equal(renderedTicket.renderedWidthPx, 96);
  assert.ok(renderedTicket.renderedContentWidthPx >= 96);
});

test('milestone layout stays compact (not tight) when available width is narrow', () => {
  const rows: ProjectMilestoneTimelineRow[] = [
    {
      key: 'milestone-narrow-row',
      milestoneId: 'milestone-narrow',
      label: '짧은 제목',
      kind: 'milestone',
      depth: 0,
      status: 'in_progress',
      bar: {
        leftPercent: 0,
        widthPercent: 2,
        progressPercent: 35,
        tone: 'milestone',
      },
    },
  ];

  const renderedRows = buildTimelineRenderedRows({
    rows,
    timelineGridWidth: 160,
  });
  const renderedMilestone = renderedRows[0]?.renderedBar;

  assert.ok(renderedMilestone);
  assert.equal(renderedMilestone.layout, 'compact');
});

test('milestone layout stays compact when duration width is narrow even if right-side viewport room is wide', () => {
  const rows: ProjectMilestoneTimelineRow[] = [
    {
      key: 'milestone-wide-room-row',
      milestoneId: 'milestone-wide-room',
      label: 'Release Validationㅋㅋㅋ',
      kind: 'milestone',
      depth: 0,
      status: 'in_progress',
      bar: {
        leftPercent: 10,
        widthPercent: 5,
        progressPercent: 50,
        tone: 'milestone',
      },
    },
  ];

  const renderedRows = buildTimelineRenderedRows({
    rows,
    timelineGridWidth: 1600,
  });
  const renderedMilestone = renderedRows[0]?.renderedBar;

  assert.ok(renderedMilestone);
  assert.equal(renderedMilestone.renderedWidthPx, 80);
  assert.equal(renderedMilestone.layout, 'compact');
});

test('milestone layout becomes full only when duration width is sufficiently wide', () => {
  const rows: ProjectMilestoneTimelineRow[] = [
    {
      key: 'milestone-wide-duration-row',
      milestoneId: 'milestone-wide-duration',
      label: 'Release Validationㅋㅋㅋ',
      kind: 'milestone',
      depth: 0,
      status: 'in_progress',
      bar: {
        leftPercent: 10,
        widthPercent: 30,
        progressPercent: 50,
        tone: 'milestone',
      },
    },
  ];

  const renderedRows = buildTimelineRenderedRows({
    rows,
    timelineGridWidth: 1600,
  });
  const renderedMilestone = renderedRows[0]?.renderedBar;

  assert.ok(renderedMilestone);
  assert.equal(renderedMilestone.renderedWidthPx, 480);
  assert.equal(renderedMilestone.layout, 'full');
});
