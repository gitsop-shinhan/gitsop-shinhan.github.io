import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCardsByColumnId, buildSelectedCardDetail } from './project-kanban-card.model.ts';

test('kanban card builders prefer resolved assignee names and profile images', () => {
  const project = {
    pmsId: 7,
    pmsCode: 'PMS-7',
    pmsName: '테스트 프로젝트',
    status: 'APPROVED',
  };
  const tasks = [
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
  ];

  const cardsByColumnId = buildCardsByColumnId(project, tasks, (key) => key, {
    displayNameByUserId: new Map([
      ['kim.minji', '김민지'],
    ]),
    avatarSrcByUserId: new Map([
      ['kim.minji', 'https://example.com/kim.png'],
    ]),
  });
  const entry = cardsByColumnId.get(1)?.[0];

  assert.equal(entry?.card.categoryLabel, 'ticketType.task');
  assert.equal(entry?.card.priorityLabel, 'priority.medium');
  assert.equal(entry?.card.assigneeSummary, '김민지');
  assert.deepEqual(entry?.card.assignees[0], {
    key: 'assignee-kim.minji',
    type: 'photo',
    name: '김민지',
    photoSrc: 'https://example.com/kim.png',
  });

  const detail = buildSelectedCardDetail({
    columnItems: [
      {
        columnId: 1,
        name: '진행중',
      },
    ],
    memberItems: [
      {
        pmsId: 7,
        userId: 'kim.minji',
        userNm: '기존 이름',
        role: 'OWNER',
      },
    ],
    milestoneItems: [
      {
        milestoneId: 11,
        name: '마일스톤',
        startDate: '2026-03-01',
        endDate: '2026-03-31',
      },
    ],
    selectedCardEntry: entry,
    selectedProject: project,
    selectedTask: tasks[0],
    tKanban: (key) => key,
    tMilestoneDetail: (key) => key,
    taskItems: tasks,
    resolvedUserById: new Map([
      ['kim.minji', { name: '김민지', avatarSrc: 'https://example.com/kim.png' }],
    ]),
  });

  assert.equal(detail?.assigneeSummary, '김민지');
  assert.deepEqual(detail?.assignees[0], {
    key: 'detail-assignee-kim.minji',
    name: '김민지',
    userId: 'kim.minji',
    avatar: {
      key: 'assignee-kim.minji',
      type: 'photo',
      name: '김민지',
      photoSrc: 'https://example.com/kim.png',
    },
  });
});
