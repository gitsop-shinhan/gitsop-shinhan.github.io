import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getTaskMilestoneStatus,
  getTaskMilestoneStatusLabel,
} from './task-milestone-status.ts';

test('getTaskMilestoneStatus prioritizes overdue milestones over progress labels', () => {
  const now = new Date('2026-04-09T09:00:00.000Z');

  assert.equal(
    getTaskMilestoneStatus({ progressPercent: 100, endDate: '2026-04-08' }, now),
    'expired',
  );
  assert.equal(
    getTaskMilestoneStatus({ progressPercent: 40, endDate: '2026-04-08' }, now),
    'expired',
  );
  assert.equal(
    getTaskMilestoneStatus({ progressPercent: 0, endDate: '2026-04-08' }, now),
    'expired',
  );
});

test('getTaskMilestoneStatus falls back to progress-based labels when milestone is not overdue', () => {
  const now = new Date('2026-04-09T09:00:00.000Z');

  assert.equal(
    getTaskMilestoneStatus({ progressPercent: 100, endDate: '2026-04-09' }, now),
    'completed',
  );
  assert.equal(
    getTaskMilestoneStatus({ progressPercent: 1, endDate: '2026-04-10' }, now),
    'in_progress',
  );
  assert.equal(
    getTaskMilestoneStatus({ progressPercent: 0, endDate: '2026-04-10' }, now),
    'not_started',
  );
});

test('getTaskMilestoneStatusLabel exposes the requested Korean labels', () => {
  assert.equal(getTaskMilestoneStatusLabel('expired'), '만료됨');
  assert.equal(getTaskMilestoneStatusLabel('completed'), '진행완료');
  assert.equal(getTaskMilestoneStatusLabel('in_progress'), '진행중');
  assert.equal(getTaskMilestoneStatusLabel('not_started'), '시작전');
});
