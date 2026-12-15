import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveTicketLinkDisplayState } from './ticket-link-display-state.ts';

test('resolveTicketLinkDisplayState returns linked state with milestone when both summaries exist', () => {
  const state = resolveTicketLinkDisplayState({
    ticketSummary: {
      id: 'ticket-123',
      label: '티켓명',
      statusLabel: '진행 전',
    },
    milestoneSummary: {
      id: 'milestone-1',
      name: '마일스톤명',
      status: 'completed',
      progressPercent: 100,
      startDate: '2026-02-01',
      endDate: '2026-02-20',
      overdueDays: 2,
    },
    emptyLabel: '연계하는 티켓 없음',
  });

  assert.equal(state.kind, 'linked');
  assert.equal(state.ticketLabel, '티켓명');
  assert.equal(state.ticketStatusLabel, '진행 전');
  assert.equal(state.milestoneSummary?.name, '마일스톤명');
});

test('resolveTicketLinkDisplayState returns linked state without milestone when only ticket summary exists', () => {
  const state = resolveTicketLinkDisplayState({
    ticketSummary: {
      id: 'ticket-123',
      label: '티켓명',
      statusLabel: '진행 전',
    },
    milestoneSummary: undefined,
    emptyLabel: '연계하는 티켓 없음',
  });

  assert.equal(state.kind, 'linked');
  assert.equal(state.ticketLabel, '티켓명');
  assert.equal(state.milestoneSummary, undefined);
});

test('resolveTicketLinkDisplayState returns unlinked state when there is no ticket summary', () => {
  const state = resolveTicketLinkDisplayState({
    ticketSummary: undefined,
    milestoneSummary: undefined,
    emptyLabel: '연계하는 티켓 없음',
  });

  assert.deepEqual(state, {
    kind: 'unlinked',
    emptyLabel: '연계하는 티켓 없음',
  });
});
