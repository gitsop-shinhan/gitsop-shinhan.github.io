import assert from 'node:assert/strict';
import test from 'node:test';
import type { MilestoneSummary } from './milestone-model';
import { compareMilestones } from './milestone-model';

const createSummary = (input: {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  createdAt?: string;
  status?: MilestoneSummary['status'];
}): MilestoneSummary => ({
  milestone: {
    id: input.id,
    code: `ML-${input.id}`,
    projectId: '1',
    name: input.name,
    description: '',
    startDate: input.startDate,
    endDate: input.endDate,
    ticketIds: [],
    authorName: '-',
    authorRole: '-',
    createdAt: input.createdAt ?? '',
    updatedAt: '',
  },
  project: {
    id: '1',
    code: 'PMS-1',
    name: '정렬 테스트 프로젝트',
  },
  tickets: [],
  progressPercent: 0,
  ticketCount: 0,
  completedTicketCount: 0,
  status: input.status ?? 'in_progress',
  assigneeLabel: '-',
  assigneeCount: 0,
});

test('compareMilestones sorts by earlier startDate when endDate is equal', () => {
  const sorted = [
    createSummary({
      id: '30',
      name: 'A-신규 시작일',
      startDate: '2026-03-05',
      endDate: '2026-03-31',
      createdAt: '2026-01-10T09:00:00+09:00',
    }),
    createSummary({
      id: '20',
      name: 'Z-오래된 시작일',
      startDate: '2026-02-01',
      endDate: '2026-03-31',
      createdAt: '2026-02-10T09:00:00+09:00',
    }),
  ].sort(compareMilestones);

  assert.deepEqual(sorted.map((item) => item.milestone.id), ['20', '30']);
});

test('compareMilestones sorts by earlier createdAt when endDate and startDate are equal', () => {
  const sorted = [
    createSummary({
      id: '11',
      name: 'A-최근 생성',
      startDate: '2026-03-01',
      endDate: '2026-03-31',
      createdAt: '2026-02-10T09:00:00+09:00',
    }),
    createSummary({
      id: '10',
      name: 'Z-오래된 생성',
      startDate: '2026-03-01',
      endDate: '2026-03-31',
      createdAt: '2026-01-10T09:00:00+09:00',
    }),
  ].sort(compareMilestones);

  assert.deepEqual(sorted.map((item) => item.milestone.id), ['10', '11']);
});

test('compareMilestones falls back to milestone id when createdAt is missing', () => {
  const sorted = [
    createSummary({
      id: '101',
      name: 'A-생성일 없음',
      startDate: '2026-03-01',
      endDate: '2026-03-31',
      createdAt: '-',
    }),
    createSummary({
      id: '99',
      name: 'Z-생성일 없음',
      startDate: '2026-03-01',
      endDate: '2026-03-31',
      createdAt: '-',
    }),
  ].sort(compareMilestones);

  assert.deepEqual(sorted.map((item) => item.milestone.id), ['99', '101']);
});
