import assert from 'node:assert/strict';
import test from 'node:test';
import { buildProjectMilestoneBrowserTicketDetailPanelDataFromPms } from './ticket-detail.model.ts';

test('buildProjectMilestoneBrowserTicketDetailPanelDataFromPms exposes resolved assignee names and avatars', () => {
  const result = buildProjectMilestoneBrowserTicketDetailPanelDataFromPms({
    resource: {
      routeContext: {
        pmsId: 7,
        taskId: 101,
      },
      project: {
        pmsId: 7,
        pmsCode: 'PMS-7',
        pmsName: '테스트 프로젝트',
      },
      task: {
        pmsId: 7,
        taskId: 101,
        title: '티켓',
        description: '',
        type: 'TASK',
        priority: 'P3',
        assigneeId: 'kim.minji',
        milestoneId: 11,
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
          startDate: '2026-03-01',
          endDate: '2026-03-31',
        },
      ],
      tasks: [],
      columns: [],
      activity: {
        threads: [],
        inlineDiffContextByThreadId: {},
      },
    },
    tDetail: (key) => key,
    tMilestoneDetail: (key) => key,
    tCommon: (key) => key,
    now: new Date('2026-03-15T00:00:00+09:00'),
    resolvedUserById: new Map([
      ['kim.minji', { name: '김민지', avatarSrc: 'https://example.com/kim.png' }],
    ]),
  });

  assert.equal(result.metaItems[1], '김민지');
  assert.deepEqual(result.assignees, [
    {
      key: '101-assignee-0',
      name: '김민지',
      avatarSrc: 'https://example.com/kim.png',
    },
  ]);
});
