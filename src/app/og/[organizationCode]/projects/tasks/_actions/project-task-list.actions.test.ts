import assert from 'node:assert/strict';
import test from 'node:test';
import { createProjectTaskListPageActions } from './project-task-list.actions.ts';

class FakeQueryClient {
  constructor() {
    this.cache = new Map();
    this.invalidatedQueryKeys = [];
  }

  getQueryData(queryKey) {
    return this.cache.get(JSON.stringify(queryKey));
  }

  setQueryData(queryKey, updater) {
    const key = JSON.stringify(queryKey);
    const currentData = this.cache.get(key);
    const nextData = typeof updater === 'function'
      ? updater(currentData)
      : updater;

    this.cache.set(key, nextData);
    return nextData;
  }

  async invalidateQueries({ queryKey }) {
    this.invalidatedQueryKeys.push(queryKey);
    return undefined;
  }
}

const TASK_LIST_QUERY_KEY = ['pms-task-list'];

const createTaskRow = (overrides = {}) => ({
  key: 'task-row-1',
  pmsId: 70,
  taskId: 353,
  projectName: '마이데이터 정보제공 고도화 개발',
  taskName: '업무명',
  taskCode: 'TICKET-353',
  taskType: 'TASK',
  priority: 'low',
  statusColumnId: 12,
  progressStatus: 'in_progress',
  progressStatusLabel: '진행 중',
  statusColumnOptions: [
    { columnId: 11, label: '백로그', progressStatus: 'not_started' },
    { columnId: 12, label: '개발 중', progressStatus: 'in_progress' },
    { columnId: 13, label: '릴리즈 완료', progressStatus: 'completed' },
  ],
  assignee: {
    type: 'single',
    name: '김신한',
    userIds: ['kim.shinhan'],
  },
  ...overrides,
});

const createActions = ({
  queryClient,
  updateTask,
  fetchProjectColumns,
}) => {
  return createProjectTaskListPageActions({
    navigate: () => {},
    organizationCode: 'Gitlab',
    queryClient,
    setFilters: () => {},
    setSearchCriteria: () => {},
    updateTask,
    fetchProjectColumns,
  });
};

test('onUpdatePriority sends normalized priority code and updates cache optimistically', async () => {
  const queryClient = new FakeQueryClient();
  const baseRow = createTaskRow();
  const updatedPayloads = [];

  queryClient.setQueryData(TASK_LIST_QUERY_KEY, [baseRow]);

  const actions = createActions({
    queryClient,
    updateTask: async (payload) => {
      updatedPayloads.push(payload);
      return {};
    },
  });

  await actions.onUpdatePriority(baseRow, 'high');

  assert.equal(updatedPayloads.length, 1);
  assert.deepEqual(updatedPayloads[0], {
    pmsId: 70,
    taskId: 353,
    priority: 'P2',
  });

  const cachedRows = queryClient.getQueryData(TASK_LIST_QUERY_KEY) ?? [];
  assert.equal(cachedRows[0]?.priority, 'high');
  assert.equal(
    queryClient.invalidatedQueryKeys.some((queryKey) => JSON.stringify(queryKey) === JSON.stringify(TASK_LIST_QUERY_KEY)),
    true,
  );
});

test('onUpdateProgressStatus resolves status column id before update', async () => {
  const queryClient = new FakeQueryClient();
  const baseRow = createTaskRow({
    statusColumnId: 11,
    progressStatus: 'not_started',
    progressStatusLabel: '백로그',
  });
  const updatedPayloads = [];

  queryClient.setQueryData(TASK_LIST_QUERY_KEY, [baseRow]);

  const actions = createActions({
    queryClient,
    fetchProjectColumns: async () => ([
      { columnId: 11, pmsId: 70, name: '백로그', orderNo: 1 },
      { columnId: 12, pmsId: 70, name: '개발 중', orderNo: 2 },
      { columnId: 13, pmsId: 70, name: '릴리즈 완료', orderNo: 3 },
    ]),
    updateTask: async (payload) => {
      updatedPayloads.push(payload);
      return {};
    },
  });

  await actions.onUpdateProgressStatus(baseRow, 13);

  assert.equal(updatedPayloads.length, 1);
  assert.deepEqual(updatedPayloads[0], {
    pmsId: 70,
    taskId: 353,
    statusColumnId: 13,
  });

  const cachedRows = queryClient.getQueryData(TASK_LIST_QUERY_KEY) ?? [];
  assert.equal(cachedRows[0]?.statusColumnId, 13);
  assert.equal(cachedRows[0]?.progressStatus, 'completed');
  assert.equal(cachedRows[0]?.progressStatusLabel, '릴리즈 완료');
});

test('onUpdatePriority rolls back optimistic cache when API request fails', async () => {
  const queryClient = new FakeQueryClient();
  const baseRow = createTaskRow();

  queryClient.setQueryData(TASK_LIST_QUERY_KEY, [baseRow]);

  const actions = createActions({
    queryClient,
    updateTask: async () => {
      throw new Error('권한이 없습니다.');
    },
  });

  await assert.rejects(
    actions.onUpdatePriority(baseRow, 'high'),
    /권한이 없습니다\./,
  );

  const cachedRows = queryClient.getQueryData(TASK_LIST_QUERY_KEY) ?? [];
  assert.equal(cachedRows[0]?.priority, 'low');
});
