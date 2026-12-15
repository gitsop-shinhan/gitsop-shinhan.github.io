import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildProjectTaskAssignee,
  sortProjectTaskListEntries,
} from './project-task-list.runtime.ts';

test('buildProjectTaskAssignee creates a named group assignee with avatar from resolved user details', () => {
  const result = buildProjectTaskAssignee('kim.minji,lee.jiwon', {
    displayNameByUserId: new Map([
      ['kim.minji', '김민지'],
      ['lee.jiwon', '이지원'],
    ]),
    avatarSrcByUserId: new Map([
      ['kim.minji', 'https://example.com/kim.png'],
    ]),
  });

  assert.deepEqual(result, {
    type: 'group',
    name: '김민지 외 1명',
    extraCount: 1,
    avatarImageSrc: 'https://example.com/kim.png',
    userIds: ['kim.minji', 'lee.jiwon'],
  });
});

test('buildProjectTaskAssignee sorts multiple assignees by resolved display name before choosing the representative', () => {
  const result = buildProjectTaskAssignee('lee.jiwon,park.seoyeon,kim.minji', {
    displayNameByUserId: new Map([
      ['lee.jiwon', '이지원'],
      ['park.seoyeon', '박서연'],
      ['kim.minji', '김민지'],
    ]),
    avatarSrcByUserId: new Map([
      ['kim.minji', 'https://example.com/kim.png'],
      ['park.seoyeon', 'https://example.com/park.png'],
    ]),
  });

  assert.deepEqual(result, {
    type: 'group',
    name: '김민지 외 2명',
    extraCount: 2,
    avatarImageSrc: 'https://example.com/kim.png',
    userIds: ['kim.minji', 'park.seoyeon', 'lee.jiwon'],
  });
});

test('sortProjectTaskListEntries keeps the newest created tickets first across projects', () => {
  const result = sortProjectTaskListEntries([
    {
      key: 'task-1-100',
      taskId: 100,
      taskCode: 'TICKET-100',
      createdAt: '2026-03-30T10:00:00.000Z',
    },
    {
      key: 'task-2-300',
      taskId: 300,
      taskCode: 'TICKET-300',
      createdAt: '2026-03-30T12:00:00.000Z',
    },
    {
      key: 'task-3-200',
      taskId: 200,
      taskCode: 'TICKET-200',
      createdAt: '2026-03-30T11:00:00.000Z',
    },
  ]);

  assert.deepEqual(
    result.map((item) => item.key),
    ['task-2-300', 'task-3-200', 'task-1-100'],
  );
});
