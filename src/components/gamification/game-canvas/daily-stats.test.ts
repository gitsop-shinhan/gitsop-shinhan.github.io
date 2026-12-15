import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  createGameCanvasDailyStatsByDate,
  createMockGameCanvasDailyStats,
  resolveGameCanvasDailyStatTotalPoint,
} = require('./daily-stats.ts');

test('createMockGameCanvasDailyStats creates a deterministic full-year dataset with balanced point ranges', () => {
  const stats = createMockGameCanvasDailyStats();
  const totalPoints = stats.map((entry: {
    apiCallCount: number;
    attendanceCount: number;
    commentCount: number;
    commitCount: number;
    gitsopId: string;
    issueCount: number;
    mrMergeCount: number;
    periodStart: string;
    updatedAt: string;
    username: string;
  }) => resolveGameCanvasDailyStatTotalPoint(entry));

  assert.equal(stats.length, 365);
  assert.deepEqual(
    [...new Set(stats.map((entry: { periodStart: string }) => Number(entry.periodStart.slice(5, 7))))],
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
  assert.equal(totalPoints.some((value: number) => value === 0), true);
  assert.equal(totalPoints.some((value: number) => value >= 1 && value <= 3), true);
  assert.equal(totalPoints.some((value: number) => value >= 4 && value <= 6), true);
  assert.equal(totalPoints.some((value: number) => value >= 7 && value <= 9), true);
  assert.equal(totalPoints.some((value: number) => value >= 10), true);

  stats.forEach((entry: {
    apiCallCount: number;
    attendanceCount: number;
    commentCount: number;
    commitCount: number;
    gitsopId: string;
    issueCount: number;
    mrMergeCount: number;
    periodStart: string;
    updatedAt: string;
    username: string;
  }) => {
    assert.equal(entry.gitsopId, '19102143');
    assert.equal(entry.username, 'Junho Hong');
    assert.match(entry.periodStart, /^2026-\d{2}-\d{2}$/);
    assert.match(entry.updatedAt, /^2026-\d{2}-\d{2}T23:33:15\.131106\+09:00$/);
    assert.equal(typeof entry.commitCount, 'number');
    assert.equal(typeof entry.apiCallCount, 'number');
    assert.equal(typeof entry.attendanceCount, 'number');
    assert.equal(typeof entry.mrMergeCount, 'number');
    assert.equal(typeof entry.issueCount, 'number');
    assert.equal(typeof entry.commentCount, 'number');
  });
});

test('createGameCanvasDailyStatsByDate indexes injected stats by YYYY-MM-DD and stores quarter and totalPoint', () => {
  const mapping = createGameCanvasDailyStatsByDate([
    {
      periodStart: '2026-10-01',
      gitsopId: '19102143',
      username: 'Junho Hong',
      commitCount: 2,
      apiCallCount: 32,
      attendanceCount: 1,
      mrMergeCount: 0,
      issueCount: 1,
      commentCount: 0,
      updatedAt: '2026-10-01T23:33:15.131106+09:00',
    },
  ]);

  assert.deepEqual(mapping, {
    '2026-10-01': {
      date: '2026-10-01',
      quarter: 4,
      totalPoint: 7,
      stat: {
        periodStart: '2026-10-01',
        gitsopId: '19102143',
        username: 'Junho Hong',
        commitCount: 2,
        apiCallCount: 32,
        attendanceCount: 1,
        mrMergeCount: 0,
        issueCount: 1,
        commentCount: 0,
        updatedAt: '2026-10-01T23:33:15.131106+09:00',
      },
    },
  });
});

test('resolveGameCanvasDailyStatTotalPoint clamps each source score and falls back nullish values to 0', () => {
  assert.equal(resolveGameCanvasDailyStatTotalPoint({
    periodStart: '2026-03-25',
    gitsopId: '19102143',
    username: 'Junho Hong',
    commitCount: 34,
    apiCallCount: 32,
    attendanceCount: 3,
    mrMergeCount: 4,
    issueCount: 9,
    commentCount: 9,
    updatedAt: '2026-03-25T23:33:15.131106+09:00',
  }), 18);

  assert.equal(resolveGameCanvasDailyStatTotalPoint({
    periodStart: '2026-03-25',
    gitsopId: '19102143',
    username: 'Junho Hong',
    commitCount: undefined,
    apiCallCount: 32,
    attendanceCount: null,
    mrMergeCount: undefined,
    issueCount: 0,
    commentCount: null,
    updatedAt: '2026-03-25T23:33:15.131106+09:00',
  }), 0);
});
