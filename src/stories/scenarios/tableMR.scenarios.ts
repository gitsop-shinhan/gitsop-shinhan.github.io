import type { ComponentProps } from 'react';
import type TableMR from '@/components/merge-requests/table-mr';
import type { MRTableRow } from '@/components/merge-requests/table-mr';
import { createTableMRActions } from '@/components/merge-requests/table-mr/actions';

type TableMRProps = ComponentProps<typeof TableMR>;

const baseRows: MRTableRow[] = [
  {
    key: '101',
    id: 101,
    mrIid: '101',
    pipelineIid: '401',
    title: 'MR 대시보드 페이지네이션 적용',
    issueKey: 'GIT-101',
    sourceBranch: 'main',
    createdAt: '5분 전',
    updatedAt: '1분 전',
    projectName: 'gitsop-web',
    author: 'Kim',
    reviewers: ['Lee', 'Park'],
    mrState: 'open',
    approvalStatus: 'pending',
    approvalProgress: '1/2',
    isJikirinoEnabled: true,
    pipelineStatus: 'running',
    commentCount: 4,
  },
  {
    key: '102',
    id: 102,
    mrIid: '102',
    pipelineIid: '402',
    title: 'MR 리스트 상세 보조 조회 범위 조정',
    issueKey: 'GIT-102',
    sourceBranch: 'release/1.0.0',
    createdAt: '20분 전',
    updatedAt: '12분 전',
    projectName: 'gitsop-api',
    author: 'Lee',
    reviewers: ['Kim'],
    mrState: 'open',
    approvalStatus: 'approved',
    approvalProgress: '2/2',
    isJikirinoEnabled: true,
    pipelineStatus: 'passed',
    commentCount: 1,
  },
  {
    key: '103',
    id: 103,
    mrIid: '103',
    pipelineIid: '403',
    title: '검색 조건 유지 처리',
    issueKey: 'GIT-103',
    createdAt: '1시간 전',
    updatedAt: '50분 전',
    projectName: 'gitsop-admin',
    author: 'Park',
    reviewers: ['Kim', 'Choi'],
    mrState: 'merged',
    approvalStatus: 'approved',
    approvalProgress: '2/2',
    isJikirinoEnabled: false,
    pipelineStatus: 'passed',
    commentCount: 7,
  },
  {
    key: '104',
    id: 104,
    mrIid: '104',
    pipelineIid: '404',
    title: '닫힌 MR 표기 보정',
    issueKey: 'GIT-104',
    createdAt: '2시간 전',
    updatedAt: '90분 전',
    projectName: 'gitsop-ops',
    author: 'Choi',
    reviewers: ['Han'],
    mrState: 'closed',
    approvalStatus: 'changes_requested',
    approvalProgress: '0/1',
    isJikirinoEnabled: false,
    pipelineStatus: 'failed',
    commentCount: 2,
  },
  {
    key: '105',
    id: 105,
    mrIid: '105',
    pipelineIid: '405',
    title: '페이지 이동 후 상세 조회 재실행',
    issueKey: 'GIT-105',
    sourceBranch: 'feature/search',
    createdAt: '3시간 전',
    updatedAt: '2시간 전',
    projectName: 'gitsop-ui',
    author: 'Han',
    reviewers: ['Kim', 'Lee'],
    mrState: 'open',
    approvalStatus: 'pending',
    approvalProgress: '0/2',
    isJikirinoEnabled: true,
    pipelineStatus: 'pending',
    commentCount: 0,
  },
];

export const tableMRScenarios: {
  happyPath: TableMRProps;
  highlightedTitle: TableMRProps;
  externallyFiltered: TableMRProps;
  updatedAtSortedAsc: TableMRProps;
  emptyResult: TableMRProps;
  error: TableMRProps;
} = {
  happyPath: {
    data: baseRows,
    actions: createTableMRActions({
      onSelectRow: () => {},
      onSelectPipeline: () => {},
      onSelectJikirino: () => {},
    }),
  },
  highlightedTitle: {
    data: baseRows,
    titleHighlightKeyword: 'MR',
    updatedAtSortOrder: 'desc',
    updatedAtSortActive: false,
    onToggleUpdatedAtSort: () => {},
    actions: createTableMRActions({
      onSelectRow: () => {},
      onSelectPipeline: () => {},
      onSelectJikirino: () => {},
    }),
  },
  externallyFiltered: {
    data: baseRows.filter((row) => row.author === 'Kim'),
    filters: {
      author: ['Kim'],
      approvalStatus: [],
    },
    actions: createTableMRActions({
      onSelectRow: () => {},
      onSelectPipeline: () => {},
      onSelectJikirino: () => {},
    }),
    onFiltersChange: () => {},
  },
  updatedAtSortedAsc: {
    data: [...baseRows].reverse(),
    updatedAtSortOrder: 'asc',
    updatedAtSortActive: true,
    onToggleUpdatedAtSort: () => {},
    actions: createTableMRActions({
      onSelectRow: () => {},
      onSelectPipeline: () => {},
      onSelectJikirino: () => {},
    }),
  },
  emptyResult: {
    data: [],
    actions: createTableMRActions({
      onSelectRow: () => {},
    }),
  },
  error: {
    data: [
      {
        key: '201',
        id: 201,
        mrIid: '201',
        title: '세부 조회 실패 fallback',
        sourceBranch: 'main',
        createdAt: '방금 전',
        updatedAt: '방금 전',
        projectName: 'gitsop-worker',
        author: 'System',
        reviewers: [],
        mrState: 'open',
        approvalStatus: 'pending',
        isJikirinoEnabled: false,
        pipelineStatus: 'no_pipeline',
        commentCount: 0,
      },
    ],
    actions: createTableMRActions({
      onSelectRow: () => {},
    }),
  },
};
