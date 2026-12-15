import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPmsTaskAssigneeOptions } from './pms-task-options.ts';

test('buildPmsTaskAssigneeOptions prefers resolved user names over raw user ids', () => {
  const result = buildPmsTaskAssigneeOptions([
    {
      pmsId: 7,
      userId: 'kim.minji',
      userNm: '기존 이름',
      role: 'OWNER',
    },
  ], {
    includeRole: true,
    displayNameByUserId: new Map([
      ['kim.minji', '김민지'],
    ]),
  });

  assert.deepEqual(result, [
    {
      value: 'kim.minji',
      label: '김민지 (OWNER)',
      secondaryLabel: 'kim.minji',
    },
  ]);
});
