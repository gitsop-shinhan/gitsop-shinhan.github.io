import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canAccessRequestedProjectDetail,
  shouldIncludeRequestedProject,
} from './requested-project-visibility.ts';

test('shouldIncludeRequestedProject hides approved requests older than one calendar month by createdAt', () => {
  const visible = shouldIncludeRequestedProject({
    requestedStatus: 'approved',
    createdAt: '2026-02-25T23:59:59.000Z',
    nowTimestamp: new Date('2026-03-26T00:00:00.000Z').getTime(),
  });

  assert.equal(visible, false);
});

test('shouldIncludeRequestedProject hides cancelled requests immediately', () => {
  const visible = shouldIncludeRequestedProject({
    requestedStatus: 'cancelled',
    createdAt: '2026-03-25T23:59:59.000Z',
    nowTimestamp: new Date('2026-03-26T00:00:00.000Z').getTime(),
  });

  assert.equal(visible, false);
});

test('canAccessRequestedProjectDetail allows only approved requested projects', () => {
  assert.equal(canAccessRequestedProjectDetail('approved'), true);
  assert.equal(canAccessRequestedProjectDetail('APPROVED'), true);
  assert.equal(canAccessRequestedProjectDetail('created'), true);
  assert.equal(canAccessRequestedProjectDetail('CR'), true);
  assert.equal(canAccessRequestedProjectDetail('pending'), true);
  assert.equal(canAccessRequestedProjectDetail('PENDING'), true);

  assert.equal(canAccessRequestedProjectDetail('rejected'), false);
  assert.equal(canAccessRequestedProjectDetail('cancelled'), false);
});
