import assert from 'node:assert/strict';
import test from 'node:test';
import type { MilestoneSummary } from './milestone-model.ts';
import { partitionMilestoneSummariesByScheduleValidity } from './milestone-date.ts';

const createSummary = (input: {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}): MilestoneSummary => ({
  milestone: {
    id: input.id,
    code: `ML-${input.id}`,
    projectId: '7',
    name: input.name,
    description: '',
    startDate: input.startDate,
    endDate: input.endDate,
    ticketIds: [],
    authorName: '-',
    authorRole: '-',
    createdAt: '',
    updatedAt: '',
  },
  project: {
    id: '7',
    code: 'PMS-7',
    name: '테스트 프로젝트',
  },
  tickets: [],
  progressPercent: 0,
  ticketCount: 0,
  completedTicketCount: 0,
  status: 'not_started',
  assigneeLabel: '-',
  assigneeCount: 0,
});

test('partitionMilestoneSummariesByScheduleValidity separates invalid milestone schedules', () => {
  const result = partitionMilestoneSummariesByScheduleValidity([
    createSummary({
      id: '11',
      name: '정상 일정',
      startDate: '2026-04-01',
      endDate: '2026-04-10',
    }),
    createSummary({
      id: '12',
      name: '시작일 없음',
      startDate: '-',
      endDate: '2026-04-10',
    }),
    createSummary({
      id: '13',
      name: '종료일 형식 오류',
      startDate: '2026-04-01',
      endDate: '2026/04/10',
    }),
  ]);

  assert.deepEqual(
    result.validSummaries.map((summary) => summary.milestone.id),
    ['11'],
  );
  assert.deepEqual(
    result.invalidSummaries.map((summary) => summary.milestone.id),
    ['12', '13'],
  );
});
