import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getCompletedTicketTimelineRange,
  resolveTimelineOffscreenDirection,
} from '../../../app/og/[organizationCode]/projects/milestones/_components/project-milestone-browser-timeline.helpers.ts';

test('resolveTimelineOffscreenDirection returns left/right only when range is fully outside', () => {
  const visibleStartDate = new Date('2026-03-01T00:00:00');
  const visibleEndDate = new Date('2026-03-31T00:00:00');

  assert.equal(
    resolveTimelineOffscreenDirection({
      startDate: '2026-02-01',
      endDate: '2026-02-10',
      visibleStartDate,
      visibleEndDate,
    }),
    'left',
  );

  assert.equal(
    resolveTimelineOffscreenDirection({
      startDate: '2026-04-01',
      endDate: '2026-04-10',
      visibleStartDate,
      visibleEndDate,
    }),
    'right',
  );

  assert.equal(
    resolveTimelineOffscreenDirection({
      startDate: '2026-03-15',
      endDate: '2026-04-10',
      visibleStartDate,
      visibleEndDate,
    }),
    undefined,
  );
});

test('getCompletedTicketTimelineRange returns min/max completed ticket range', () => {
  const range = getCompletedTicketTimelineRange([
    { progressStatus: 'completed', startDate: '2026-02-10', endDate: '2026-02-11' },
    { progressStatus: 'in_progress', startDate: '2026-02-05', endDate: '2026-02-06' },
    { progressStatus: 'completed', startDate: '2026-02-03', endDate: '2026-02-15' },
    { progressStatus: 'completed', startDate: '2026-02-08', endDate: '2026-02-13' },
  ]);

  assert.deepEqual(range, {
    startDate: '2026-02-03',
    endDate: '2026-02-15',
  });
});

