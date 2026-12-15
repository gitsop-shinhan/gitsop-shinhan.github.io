import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesMilestoneListSearchCriteria } from '../../../app/og/[organizationCode]/projects/milestones/_components/project-milestone-browser-list.model.ts';

const milestoneSummary = {
  milestone: {
    id: '102',
    code: 'ML-102',
    name: '인증 고도화',
    startDate: '2026-04-01',
    endDate: '2026-04-30',
  },
} as const;

test('matchesMilestoneListSearchCriteria matches a single milestone name criterion', () => {
  assert.equal(
    matchesMilestoneListSearchCriteria(milestoneSummary as never, {
      milestoneName: '인증',
    }),
    true,
  );

  assert.equal(
    matchesMilestoneListSearchCriteria(milestoneSummary as never, {
      milestoneName: '배치',
    }),
    false,
  );
});

test('matchesMilestoneListSearchCriteria matches a single milestone id criterion', () => {
  assert.equal(
    matchesMilestoneListSearchCriteria(milestoneSummary as never, {
      milestoneId: 'ML-102',
    }),
    true,
  );

  assert.equal(
    matchesMilestoneListSearchCriteria(milestoneSummary as never, {
      milestoneId: 'ML-999',
    }),
    false,
  );
});

test('matchesMilestoneListSearchCriteria ignores legacy date keys when extra properties are present', () => {
  assert.equal(
    matchesMilestoneListSearchCriteria(
      milestoneSummary as never,
      {
        milestoneName: '인증',
        startDate: '1999-01-01',
        endDate: '1999-01-31',
      } as never,
    ),
    true,
  );
});
