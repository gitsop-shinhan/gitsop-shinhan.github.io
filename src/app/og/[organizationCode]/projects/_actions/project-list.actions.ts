'use client';

import type { QueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import {
  createProjectListScreenActions,
  type ProjectListScreenActions,
} from '@/components/projects/project-list-screen/actions';
import type {
  PmsProjectTabKey,
  PmsRequestedProjectRow,
  PmsRequestedStatusFilter,
  PmsStatusFilter,
  ProjectListReasonModalState,
  ProjectListSearchCriteria,
} from '@/components/projects/project-list-screen/types';
import { isRequestedProjectRow } from '@/components/projects/project-list-screen/types';
import { canAccessRequestedProjectDetail } from '@/lib/projects/requested-project-visibility';
import type { PmsProjectItem } from '@/services/pms-api';
import {
  findRequestedProjectByRow,
  PROJECT_LIST_PAGE_SIZE,
} from '../_components/project-list.model';

type ProjectListToastApi = {
  success: (content: string) => unknown;
};

type ProjectListTranslateFn = (key: string) => string;

type CreateProjectListPageActionsOptions = {
  canManageProjects: boolean;
  cancelRequestedProject: (pmsId: number) => Promise<unknown>;
  currentTab: PmsProjectTabKey;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  messageApi: ProjectListToastApi;
  navigateToCreateProjectRequest: () => void;
  navigateToProject: (pmsId: number) => void;
  projectItems: PmsProjectItem[];
  queryClient: QueryClient;
  setActiveTab: Dispatch<SetStateAction<PmsProjectTabKey>>;
  setAppliedSearchCriteria: Dispatch<SetStateAction<ProjectListSearchCriteria>>;
  setIsFetchingNextPage: Dispatch<SetStateAction<boolean>>;
  setIsLoadMoreError: Dispatch<SetStateAction<boolean>>;
  setReasonModalState: Dispatch<SetStateAction<ProjectListReasonModalState>>;
  setSelectedProjectStatusFilter: Dispatch<SetStateAction<PmsStatusFilter>>;
  setSelectedRequestedStatusFilter: Dispatch<SetStateAction<PmsRequestedStatusFilter>>;
  setVisibleCount: Dispatch<SetStateAction<number>>;
  sourceRowCount: number;
  tList: ProjectListTranslateFn;
};

export const createProjectListPageActions = ({
  canManageProjects,
  cancelRequestedProject,
  currentTab,
  hasNextPage,
  isFetchingNextPage,
  messageApi,
  navigateToCreateProjectRequest,
  navigateToProject,
  projectItems,
  queryClient,
  setActiveTab,
  setAppliedSearchCriteria,
  setIsFetchingNextPage,
  setIsLoadMoreError,
  setReasonModalState,
  setSelectedProjectStatusFilter,
  setSelectedRequestedStatusFilter,
  setVisibleCount,
  sourceRowCount,
  tList,
}: CreateProjectListPageActionsOptions): ProjectListScreenActions => {
  return createProjectListScreenActions({
    onChangeTab: async (nextTab) => {
      if (!canManageProjects) {
        return;
      }

      setActiveTab(nextTab);
      setIsLoadMoreError(false);
    },
    onSearch: async (criteria) => {
      setAppliedSearchCriteria(criteria);
      setIsLoadMoreError(false);
    },
    onChangeStatusFilter: async (nextStatus) => {
      if (currentTab === 'requested') {
        setSelectedRequestedStatusFilter(nextStatus as PmsRequestedStatusFilter);
      } else {
        setSelectedProjectStatusFilter(nextStatus as PmsStatusFilter);
      }

      setIsLoadMoreError(false);
    },
    onCreateProjectRequest: async () => {
      if (!canManageProjects) {
        return;
      }

      navigateToCreateProjectRequest();
    },
    onSelectProject: async (row) => {
      if (isRequestedProjectRow(row) && !canAccessRequestedProjectDetail(row.requestedStatus)) {
        return;
      }

      if (typeof row.pmsId !== 'number' || row.pmsId <= 0) {
        throw new Error(tList('actionFailed'));
      }

      navigateToProject(row.pmsId);
    },
    onRequestedProjectAction: async (row, action) => {
      const matchedProject = findRequestedProjectByRow(row as PmsRequestedProjectRow, projectItems);
      const pmsId = matchedProject?.pmsId;
      if (!pmsId) {
        throw new Error(tList('cancelRequestInvalidId'));
      }

      if (action === 'view_reason') {
        setReasonModalState({
          open: true,
          kind: row.requestedStatus === 'cancelled' ? 'cancelled' : 'rejected',
          reason: matchedProject.reason,
          isLoading: false,
          errorMessage: undefined,
        });
        return;
      }

      await cancelRequestedProject(pmsId);
      await queryClient.invalidateQueries({ queryKey: ['pms-projects'] });
      messageApi.success(tList('cancelRequestSuccess'));
    },
    onCloseReasonModal: async () => {
      setReasonModalState((prev) => ({
        ...prev,
        open: false,
        isLoading: false,
        errorMessage: undefined,
      }));
    },
    onLoadMore: async () => {
      if (!hasNextPage || isFetchingNextPage) {
        return;
      }

      setIsFetchingNextPage(true);
      setIsLoadMoreError(false);

      try {
        setVisibleCount((prev) => Math.min(prev + PROJECT_LIST_PAGE_SIZE, sourceRowCount));
      } catch {
        setIsLoadMoreError(true);
      } finally {
        setIsFetchingNextPage(false);
      }
    },
  });
};
