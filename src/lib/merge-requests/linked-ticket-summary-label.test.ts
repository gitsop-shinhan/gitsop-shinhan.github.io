import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveLinkedTicketSummaryLabel } from './linked-ticket-summary-label.ts';

test('resolveLinkedTicketSummaryLabel prefers the fetched PMS task title over legacy issue code', () => {
  const label = resolveLinkedTicketSummaryLabel({
    fallbackLabel: undefined,
    issueId: 'SOL-AAA-101',
    taskTitle: 'PMS 연계 AAA 검증 작업',
    taskId: 9901,
  });

  assert.equal(label, 'PMS 연계 AAA 검증 작업');
});

test('resolveLinkedTicketSummaryLabel falls back to the previous label when task title is unavailable', () => {
  const label = resolveLinkedTicketSummaryLabel({
    fallbackLabel: '기존 티켓명',
    issueId: 'SOL-AAA-101',
    taskTitle: undefined,
    taskId: 9901,
  });

  assert.equal(label, '기존 티켓명');
});
