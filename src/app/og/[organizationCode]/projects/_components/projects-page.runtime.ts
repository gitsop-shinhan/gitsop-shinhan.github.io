import type { TranslationValues } from 'next-intl';
import type {
  PmsProjectTabKey,
  PmsRequestedStatusFilter,
  PmsStatusFilter,
  ProjectListSearchCriteria,
  ProjectListScreenData,
  ProjectListStatusFilter,
} from '@/components/projects/project-list-screen/types';
import {
  cancelPmsProjectRequest,
  fetchPmsProjects,
  type PmsProjectRequestItem,
} from '@/services/pms-api';
import {
  buildAllProjectRows,
  buildRequestedProjectRows,
  buildUniqueProjectSuggestions,
  matchesProjectSearchCriteria,
} from './project-list.model';

type TranslationFn = (key: string, values?: TranslationValues) => string;

export const fetchProjectListProjects = async (input: {
  isManager: boolean;
}) => {
  if (input.isManager) {
    return fetchPmsProjects();
  }

  return fetchPmsProjects('APPROVED');
};

export const cancelProjectListRequestedProject = async (pmsId: number) => {
  return cancelPmsProjectRequest(pmsId);
};

export const buildProjectsPageState = (input: {
  activeTab: PmsProjectTabKey;
  appliedSearchCriteria: ProjectListSearchCriteria;
  isManager: boolean;
  nowTimestamp: number;
  projectItems: PmsProjectRequestItem[];
  selectedProjectStatusFilter: PmsStatusFilter;
  selectedRequestedStatusFilter: PmsRequestedStatusFilter;
  tList: TranslationFn;
  tCommon: TranslationFn;
}) => {
  const allRowsBase = buildAllProjectRows(input.projectItems, input.nowTimestamp);
  const statusFilteredAllRows = input.selectedProjectStatusFilter === 'all'
    ? allRowsBase
    : allRowsBase.filter((row) => row.status === input.selectedProjectStatusFilter);
  const allRows = statusFilteredAllRows.filter((row) => {
    return matchesProjectSearchCriteria(row, input.appliedSearchCriteria);
  });

  const requestedRowsBase = buildRequestedProjectRows(
    input.projectItems,
    input.nowTimestamp,
    input.tList,
    input.tCommon,
  );
  const statusFilteredRequestedRows = input.selectedRequestedStatusFilter === 'all'
    ? requestedRowsBase
    : requestedRowsBase.filter((row) => row.requestedStatus === input.selectedRequestedStatusFilter);
  const requestedRows = statusFilteredRequestedRows.filter((row) => {
    return matchesProjectSearchCriteria(row, input.appliedSearchCriteria);
  });

  const effectiveTab: PmsProjectTabKey = input.isManager ? input.activeTab : 'all';
  const sourceRows = effectiveTab === 'requested' ? requestedRows : allRows;
  const searchScopeRows = effectiveTab === 'requested' ? statusFilteredRequestedRows : statusFilteredAllRows;
  const effectiveStatusFilter: ProjectListStatusFilter = effectiveTab === 'requested'
    ? input.selectedRequestedStatusFilter
    : input.selectedProjectStatusFilter;
  const searchSuggestions = {
    projectNames: buildUniqueProjectSuggestions(searchScopeRows.map((row) => row.projectName)),
    projectIds: buildUniqueProjectSuggestions(searchScopeRows.map((row) => row.projectId)),
  };

  return {
    allRows,
    effectiveStatusFilter,
    effectiveTab,
    requestedRows,
    searchSuggestions,
    sourceRows,
  };
};

export const buildProjectsPageScreenData = (input: {
  allRowCount: number;
  createButtonLabel: string;
  effectiveStatusFilter: ProjectListStatusFilter;
  effectiveTab: PmsProjectTabKey;
  emptyDescription: string;
  error?: unknown;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isInitialLoading: boolean;
  isLoadMoreError: boolean;
  isManager: boolean;
  isError: boolean;
  reasonModal: ProjectListScreenData['reasonModal'];
  requestedRowCount: number;
  rows: ProjectListScreenData['rows'];
  searchCriteria: ProjectListSearchCriteria;
  searchPlaceholder: string;
  searchSuggestions: ProjectListScreenData['searchSuggestions'];
  selectedStatusFilter: ProjectListStatusFilter;
  tList: TranslationFn;
  tNav: TranslationFn;
  title: string;
}): ProjectListScreenData => {
  return {
    breadcrumbItems: [
      { label: input.tNav('projects') },
      { label: input.title },
    ],
    title: input.title,
    createButtonLabel: input.createButtonLabel,
    searchPlaceholder: input.searchPlaceholder,
    emptyDescription: input.emptyDescription,
    canManageProjects: input.isManager,
    activeTab: input.effectiveTab,
    tabs: [
      {
        key: 'all',
        label: input.tList('tabs.all'),
        count: input.allRowCount,
      },
      {
        key: 'requested',
        label: input.tList('tabs.requested'),
        count: input.requestedRowCount,
      },
    ],
    statusFilterOptions: input.effectiveTab === 'requested'
      ? [
          { value: 'approved', label: input.tList('requestedStatus.approved') },
          { value: 'pending', label: input.tList('requestedStatus.pending') },
          { value: 'rejected', label: input.tList('requestedStatus.rejected') },
        ]
      : [
          { value: 'scheduled', label: input.tList('status.scheduled') },
          { value: 'in_progress', label: input.tList('status.inProgress') },
          { value: 'completed', label: input.tList('status.completed') },
        ],
    selectedStatusFilter: input.selectedStatusFilter,
    searchCriteria: input.searchCriteria,
    searchSuggestions: input.searchSuggestions,
    rows: input.rows,
    infinite: {
      hasNextPage: input.hasNextPage,
      isInitialLoading: input.isInitialLoading,
      isFetchingNextPage: input.isFetchingNextPage,
      isLoadMoreError: input.isLoadMoreError,
    },
    reasonModal: input.reasonModal,
    errorMessage: input.isError
      ? (input.error instanceof Error ? input.error.message : input.tList('actionFailed'))
      : undefined,
  };
};
