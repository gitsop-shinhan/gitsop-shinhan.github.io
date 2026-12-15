import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPmsTaskListPath,
  buildPmsTaskDetailPath,
  buildPmsTaskEditPath,
  buildPmsTicketQueryString,
  parsePmsTicketRoute,
  resolvePmsTaskListToast,
} from './pms-ticket-route.ts';

test('parsePmsTicketRoute keeps explicit ids and route task id stable', () => {
  const searchParams = new URLSearchParams({
    pmsId: '7',
    taskId: '3056',
    mrInfoSeq: '18',
  });

  const parsed = parsePmsTicketRoute('3056', searchParams);

  assert.deepEqual(parsed, {
    explicitPmsId: 7,
    explicitTaskId: 3056,
    explicitMrInfoSeq: 18,
    routeTaskId: 3056,
    shouldTryApi: true,
  });
});

test('task detail and edit paths are built under tasks route', () => {
  assert.equal(buildPmsTaskListPath('Gitlab'), '/og/Gitlab/projects/tasks');
  assert.equal(buildPmsTaskDetailPath('Gitlab', 3056), '/og/Gitlab/projects/tasks/3056');
  assert.equal(buildPmsTaskEditPath('Gitlab', 3056), '/og/Gitlab/projects/tasks/3056/edit');
});

test('buildPmsTicketQueryString keeps known task route params', () => {
  assert.equal(
    buildPmsTicketQueryString({
      pmsId: 7,
      taskId: 3056,
      mrInfoSeq: 18,
    }),
    '?pmsId=7&taskId=3056&mrInfoSeq=18',
  );
});

test('buildPmsTaskListPath can append a created toast query', () => {
  assert.equal(
    buildPmsTaskListPath('Gitlab', { toast: 'created' }),
    '/og/Gitlab/projects/tasks?toast=created',
  );
});

test('resolvePmsTaskListToast returns only supported toast values', () => {
  assert.equal(resolvePmsTaskListToast(new URLSearchParams('toast=created')), 'created');
  assert.equal(resolvePmsTaskListToast(new URLSearchParams('toast=unknown')), null);
  assert.equal(resolvePmsTaskListToast(new URLSearchParams('q=bug')), null);
});
