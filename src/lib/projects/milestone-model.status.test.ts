import assert from 'node:assert/strict';
import test from 'node:test';
import type { MilestoneRecord, MilestoneTicket } from './milestone-model.ts';
import { getMilestoneStatus } from './milestone-model.ts';

const createMilestone = (overrides?: Partial<MilestoneRecord>): MilestoneRecord => ({
  id: '1',
  code: 'ML-1',
  projectId: '1',
  name: '테스트 마일스톤',
  description: '',
  startDate: '2026-04-01',
  endDate: '2026-04-10',
  ticketIds: [],
  authorName: '-',
  authorRole: '-',
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

const createTicket = (overrides?: Partial<MilestoneTicket>): MilestoneTicket => ({
  id: 'ticket-1',
  projectId: '1',
  code: 'TICKET-1',
  title: '테스트 티켓',
  type: 'TASK',
  priority: 'low',
  progressStatus: 'not_started',
  assigneeNames: [],
  startDate: '2026-04-01',
  endDate: '2026-04-10',
  ...overrides,
});

test('returns not_started when current date is before start date', () => {
  const status = getMilestoneStatus(
    createMilestone({ startDate: '2026-04-15', endDate: '2026-04-20' }),
    [createTicket({ progressStatus: 'completed' })],
    new Date('2026-04-14T12:00:00+09:00'),
  );

  assert.equal(status, 'not_started');
});

test('returns in_progress when current date is within milestone range', () => {
  const status = getMilestoneStatus(
    createMilestone({ startDate: '2026-04-01', endDate: '2026-04-10' }),
    [createTicket({ progressStatus: 'completed' })],
    new Date('2026-04-07T12:00:00+09:00'),
  );

  assert.equal(status, 'in_progress');
});

test('returns in_progress when current date is exactly end date', () => {
  const status = getMilestoneStatus(
    createMilestone({ startDate: '2026-04-01', endDate: '2026-04-10' }),
    [createTicket({ progressStatus: 'completed' })],
    new Date('2026-04-10T00:00:00+09:00'),
  );

  assert.equal(status, 'in_progress');
});

test('returns completed when current date is after end date', () => {
  const status = getMilestoneStatus(
    createMilestone({ startDate: '2026-04-01', endDate: '2026-04-10' }),
    [createTicket({ progressStatus: 'not_started' })],
    new Date('2026-04-11T00:00:00+09:00'),
  );

  assert.equal(status, 'completed');
});
