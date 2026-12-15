import assert from 'node:assert/strict';
import test from 'node:test';

import {
  collectMilestoneTaskIds,
  fetchMilestoneTemplateLabelMapsByTaskIds,
  resolveActivityMilestoneTemplateLabels,
} from './milestone-template-labels.ts';

test('collectMilestoneTaskIds keeps unique task ids for milestone activities only', () => {
  assert.deepEqual(
    collectMilestoneTaskIds([
      { object: 'MILESTONE', taskId: '101' },
      { object: ' milestone ', taskId: 101 },
      { object: 'TICKET', taskId: '202' },
      { object: 'MILESTONE', taskId: '303' },
      { object: 'MILESTONE', taskId: '0' },
    ]),
    [101, 303],
  );
});

test('fetchMilestoneTemplateLabelMapsByTaskIds dedupes task, project, and milestone fetches', async () => {
  const taskCalls: number[] = [];
  const projectCalls: number[] = [];
  const milestoneCalls: Array<[number, number]> = [];

  const maps = await fetchMilestoneTemplateLabelMapsByTaskIds(
    [1001, 1001, 1002],
    {
      fetchTaskDetailByTaskId: async (taskId) => {
        taskCalls.push(taskId);
        return {
          taskId,
          pmsId: 77,
          milestoneId: 9,
        };
      },
      fetchProjectDetail: async (pmsId) => {
        projectCalls.push(pmsId);
        return {
          pmsId,
          pmsName: '결제 플랫폼 고도화',
          pmsCode: 'PAY',
        };
      },
      fetchProjectMilestoneDetail: async (pmsId, milestoneId) => {
        milestoneCalls.push([pmsId, milestoneId]);
        return {
          pmsId,
          milestoneId,
          name: '스프린트 12',
        };
      },
    },
  );

  assert.deepEqual(taskCalls, [1001, 1002]);
  assert.deepEqual(projectCalls, [77]);
  assert.deepEqual(milestoneCalls, [[77, 9]]);
  assert.deepEqual(maps, {
    pmsProjectIdsByTaskId: {
      1001: 77,
      1002: 77,
    },
    pmsLabelsByTaskId: {
      1001: '결제 플랫폼 고도화 (PAY)',
      1002: '결제 플랫폼 고도화 (PAY)',
    },
    milestoneLabelsByTaskId: {
      1001: '스프린트 12',
      1002: '스프린트 12',
    },
    milestoneIdsByTaskId: {
      1001: 9,
      1002: 9,
    },
  });
});

test('fetchMilestoneTemplateLabelMapsByTaskIds uses deterministic fallback labels', async () => {
  const maps = await fetchMilestoneTemplateLabelMapsByTaskIds(
    [2001, 2002],
    {
      fetchTaskDetailByTaskId: async (taskId) => {
        if (taskId === 2001) {
          return {
            taskId,
            pmsId: 88,
            milestoneId: 13,
          };
        }

        throw new Error('task lookup failed');
      },
      fetchProjectDetail: async () => {
        throw new Error('project lookup failed');
      },
      fetchProjectMilestoneDetail: async () => {
        throw new Error('milestone lookup failed');
      },
    },
  );

  assert.deepEqual(maps, {
    pmsProjectIdsByTaskId: {
      2001: 88,
    },
    pmsLabelsByTaskId: {
      2001: 'PMS-88',
    },
    milestoneLabelsByTaskId: {
      2001: 'ML-13',
    },
    milestoneIdsByTaskId: {
      2001: 13,
    },
  });
});

test('resolveActivityMilestoneTemplateLabels maps milestone values and fallback dashes', () => {
  assert.deepEqual(
    resolveActivityMilestoneTemplateLabels(
      {
        object: 'MILESTONE',
        taskId: '3056',
      },
      {
        pmsLabelsByTaskId: { 3056: '모바일 고도화' },
        milestoneLabelsByTaskId: { 3056: '스프린트 12' },
        milestoneIdsByTaskId: { 3056: 11 },
      },
    ),
    {
      taskId: 3056,
      milestoneId: 11,
      pmsLabel: '모바일 고도화',
      milestoneLabel: '스프린트 12',
    },
  );

  assert.deepEqual(
    resolveActivityMilestoneTemplateLabels(
      {
        object: 'MILESTONE',
      },
      {
        pmsLabelsByTaskId: {},
        milestoneLabelsByTaskId: {},
        milestoneIdsByTaskId: {},
      },
    ),
    {
      pmsLabel: '-',
      milestoneLabel: '-',
    },
  );
});
