import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveMrDetailSecuritySummary } from './mr-detail-security-summary.ts';

test('returns pending when scan status is false even if approveCheck is true', () => {
  const resolution = resolveMrDetailSecuritySummary({
    scanStatus: false,
    approveCheck: true,
    severityCounts: {
      critical: 0,
      veryHigh: 2,
      high: 0,
      medium: 0,
      low: 0,
      veryLow: 0,
    },
    scanCompletedAt: '2026-03-27T09:00:00Z',
  });

  assert.deepEqual(resolution, {
    summary: {
      status: false,
      severityCounts: {
        critical: 0,
        veryHigh: 0,
        high: 0,
        medium: 0,
        low: 0,
        veryLow: 0,
      },
    },
    mergeAllowed: true,
  });
});

test('treats undefined scanStatus and approveCheck as false', () => {
  const resolution = resolveMrDetailSecuritySummary({
    scanStatus: undefined,
    approveCheck: undefined,
    severityCounts: {
      critical: 0,
      veryHigh: 2,
      high: 0,
      medium: 0,
      low: 0,
      veryLow: 0,
    },
    scanCompletedAt: '2026-03-27T09:00:00Z',
  });

  assert.deepEqual(resolution, {
    summary: {
      status: false,
      severityCounts: {
        critical: 0,
        veryHigh: 0,
        high: 0,
        medium: 0,
        low: 0,
        veryLow: 0,
      },
    },
    mergeAllowed: false,
  });
});

test('returns result panel when scan status is true even if approveCheck is false and no vulnerabilities exist', () => {
  const resolution = resolveMrDetailSecuritySummary({
    scanStatus: true,
    approveCheck: false,
    severityCounts: {
      critical: 0,
      veryHigh: 0,
      high: 0,
      medium: 0,
      low: 0,
      veryLow: 0,
    },
    scanCompletedAt: '2026-03-27T09:00:00Z',
  });

  assert.deepEqual(resolution, {
    summary: {
      status: true,
      severityCounts: {
        critical: 0,
        veryHigh: 0,
        high: 0,
        medium: 0,
        low: 0,
        veryLow: 0,
      },
      scanCompletedAt: '2026-03-27T09:00:00Z',
    },
    mergeAllowed: false,
  });
});

test('returns result panel when scan status is true even if approveCheck is true and vulnerabilities exist', () => {
  const resolution = resolveMrDetailSecuritySummary({
    scanStatus: true,
    approveCheck: true,
    severityCounts: {
      critical: 0,
      veryHigh: 2,
      high: 0,
      medium: 1,
      low: 0,
      veryLow: 0,
    },
    scanCompletedAt: '2026-03-27T09:00:00Z',
  });

  assert.deepEqual(resolution, {
    summary: {
      status: true,
      severityCounts: {
        critical: 0,
        veryHigh: 2,
        high: 0,
        medium: 1,
        low: 0,
        veryLow: 0,
      },
      scanCompletedAt: '2026-03-27T09:00:00Z',
    },
    mergeAllowed: true,
  });
});
