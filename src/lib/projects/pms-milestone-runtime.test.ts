import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPmsMilestoneSummaries } from './pms-milestone-runtime.ts';

test('buildPmsMilestoneSummaries uses resolved user details for assignee names and avatars', () => {
  const result = buildPmsMilestoneSummaries({
    project: {
      pmsId: 7,
      pmsCode: 'PMS-7',
      pmsName: '테스트 프로젝트',
      status: 'APPROVED',
    },
    members: [
      {
        pmsId: 7,
        userId: 'kim.minji',
        userNm: '기존 이름',
        role: 'OWNER',
      },
    ],
    milestones: [
      {
        milestoneId: 11,
        name: '마일스톤',
        description: '',
        startDate: '2026-03-01',
        endDate: '2026-03-31',
      },
    ],
    tasks: [
      {
        pmsId: 7,
        taskId: 101,
        title: '티켓',
        description: '',
        type: 'TASK',
        priority: 'P3',
        statusColumnId: 1,
        assigneeId: 'kim.minji',
        milestoneId: 11,
      },
    ],
    columns: [
      {
        columnId: 1,
        name: '진행중',
      },
    ],
  }, new Date('2026-03-15T00:00:00+09:00'), {
    displayNameByUserId: new Map([
      ['kim.minji', '김민지'],
    ]),
    avatarSrcByUserId: new Map([
      ['kim.minji', 'https://example.com/kim.png'],
    ]),
  });

  assert.equal(result[0]?.tickets[0]?.assigneeNames[0], '김민지');
  assert.equal(result[0]?.tickets[0]?.assigneeAvatarSrc, 'https://example.com/kim.png');
  assert.equal(result[0]?.assigneeLabel, '김민지');
});

test('buildPmsMilestoneSummaries sorts milestone tickets by latest createdAt first', () => {
  const result = buildPmsMilestoneSummaries({
    project: {
      pmsId: 8,
      pmsCode: 'PMS-8',
      pmsName: '정렬 테스트 프로젝트',
      status: 'APPROVED',
    },
    members: [],
    milestones: [
      {
        milestoneId: 12,
        name: '정렬 마일스톤',
        description: '',
        startDate: '2026-03-01',
        endDate: '2026-03-31',
      },
    ],
    tasks: [
      {
        pmsId: 8,
        taskId: 201,
        title: '오래된 티켓',
        description: '',
        type: 'TASK',
        priority: 'P3',
        statusColumnId: 1,
        assigneeId: '',
        milestoneId: 12,
        createdAt: '2026-03-10T09:00:00+09:00',
      },
      {
        pmsId: 8,
        taskId: 202,
        title: '최신 티켓',
        description: '',
        type: 'TASK',
        priority: 'P3',
        statusColumnId: 1,
        assigneeId: '',
        milestoneId: 12,
        createdAt: '2026-03-12T09:00:00+09:00',
      },
    ],
    columns: [
      {
        columnId: 1,
        name: '진행중',
      },
    ],
  }, new Date('2026-03-15T00:00:00+09:00'));

  assert.deepEqual(
    result[0]?.tickets.map((ticket) => ticket.id),
    ['202', '201'],
  );
});
