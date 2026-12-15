import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesProjectTaskSearchCriteria } from './project-task-list.model.ts';

test('matchesProjectTaskSearchCriteria matches progress status keyword against board label', () => {
  const matched = matchesProjectTaskSearchCriteria(
    {
      key: 'task-1',
      pmsId: 70,
      taskId: 353,
      projectName: '프로젝트',
      taskName: '티켓',
      taskCode: 'TICKET-353',
      taskType: 'TASK',
      priority: 'medium',
      progressStatus: 'in_progress',
      progressStatusLabel: '코드 리뷰',
      assignee: {
        type: 'single',
        name: '김민지',
        userIds: ['kim.minji'],
      },
    },
    {
      progressStatus: '코드',
    },
  );

  assert.equal(matched, true);
});
