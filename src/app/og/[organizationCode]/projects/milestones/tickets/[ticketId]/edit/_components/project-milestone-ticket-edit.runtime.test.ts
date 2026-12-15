import assert from 'node:assert/strict';
import test from 'node:test';
import type { PmsTicketDetailResource } from '@/services/pms-ticket-detail-api';
import {
  buildProjectMilestoneTicketEditScreenData,
  submitProjectMilestoneTicketEdit,
} from './project-milestone-ticket-edit.runtime.ts';

const t = (key: string) => key;

const createDetailResource = (): PmsTicketDetailResource => ({
  routeContext: {
    pmsId: 5,
    taskId: 3048,
    mrInfoSeq: 63004,
  },
  project: {
    pmsId: 5,
    pmsName: 'authhardening',
    pmsCode: 'AH-01',
    title: 'authhardening',
    content: '',
    description: '',
    startDate: '2026-03-01',
    endDate: '2026-03-31',
    status: 'APPROVED',
    linkedPms: false,
    useMattermost: false,
  },
  task: {
    taskId: 3048,
    pmsId: 5,
    type: 'BUG',
    statusColumnId: 102,
    priority: 'P1',
    severity: 'S2',
    title: '관리자 강제 로그아웃 API 응답 통일',
    description: '보안 정책 적용 후 API 응답 포맷을 통일해 운영 혼선을 줄였다.',
    assigneeId: 'seo.junho',
    milestoneId: 2010,
    mrInfoSeq: 63004,
    orderNo: 1,
    lastMovedAt: '2026-03-19T18:20:00',
    createdAt: '2026-03-18T11:45:00',
    updatedAt: '2026-03-19T18:20:00',
  },
  members: [
    {
      pmsId: 5,
      userId: 'seo.junho',
      userNm: '서준호',
      role: 'MEMBER',
      createdAt: '2026-03-18T08:46:00',
    },
  ],
  milestones: [],
  tasks: [],
  columns: [
    { columnId: 103, pmsId: 5, name: '완료', orderNo: 3, columnType: 'CLOSED' },
    { columnId: 101, pmsId: 5, name: '백로그', orderNo: 1, columnType: 'OPEN' },
    { columnId: 102, pmsId: 5, name: '진행 중', orderNo: 2, columnType: 'NORMAL' },
  ],
  activity: {
    threads: [],
    inlineDiffContextByThreadId: {},
  },
});

test('milestone ticket edit uses project board columns as progress status options', () => {
  const detailResource = createDetailResource();
  const screenData = buildProjectMilestoneTicketEditScreenData({
    detailResource,
    detailLinkSearchParams: '?pmsId=5&taskId=3048&mrInfoSeq=63004',
    organizationCode: 'Gitlab',
    tDetail: t,
    tEdit: t,
    tMilestoneDetail: t,
    tNav: t,
  });

  assert.deepEqual(screenData.progressStatusOptions, [
    { value: '101', label: '백로그' },
    { value: '102', label: '진행 중' },
    { value: '103', label: '완료' },
  ]);
  assert.equal(screenData.initialValues?.progressStatus, '102');
});

test('milestone ticket edit submit sends selected board column id as statusColumnId', async () => {
  const detailResource = createDetailResource();
  let submittedStatusColumnId: number | undefined;

  await submitProjectMilestoneTicketEdit({
    detailResource,
    values: {
      title: detailResource.task.title,
      description: detailResource.task.description,
      ticketType: 'BUG',
      progressStatus: '103',
      priority: 'high',
      assigneeIds: ['seo.junho'],
    },
    updateTask: async (payload) => {
      submittedStatusColumnId = payload.statusColumnId;
      return {
        ...detailResource.task,
        statusColumnId: payload.statusColumnId,
      };
    },
  });

  assert.equal(submittedStatusColumnId, 103);
});

test('milestone ticket edit submit keeps existing statusColumnId when no progress status is provided', async () => {
  const detailResource = createDetailResource();
  let submittedStatusColumnId: number | undefined;

  await submitProjectMilestoneTicketEdit({
    detailResource,
    values: {
      title: detailResource.task.title,
    },
    updateTask: async (payload) => {
      submittedStatusColumnId = payload.statusColumnId;
      return {
        ...detailResource.task,
        statusColumnId: payload.statusColumnId,
      };
    },
  });

  assert.equal(submittedStatusColumnId, 102);
});
