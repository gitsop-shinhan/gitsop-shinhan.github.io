'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { useTranslations } from 'next-intl';
import ProjectListScreen from '@/components/projects/project-list-screen';
import type {
  PmsProjectTabKey,
  PmsRequestedStatusFilter,
  PmsStatusFilter,
  ProjectListSearchCriteria,
  ProjectListScreenData,
} from '@/components/projects/project-list-screen/types';
import { useUserRole } from '@/hooks/useUserRole';
import { buildProjectDetailPath } from '@/lib/projects/pms-project-route';
import { createProjectListPageActions } from '../_actions/project-list.actions';
import {
  PROJECT_LIST_PAGE_SIZE,
  resolveProjectTab,
} from './project-list.model';
import {
  buildProjectsPageScreenData,
  buildProjectsPageState,
  cancelProjectListRequestedProject,
  fetchProjectListProjects,
} from './projects-page.runtime';

export default function ProjectsPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { isManager } = useUserRole();
  const tNav = useTranslations('nav');
  const t = useTranslations('repository.projectPage.list');
  const tCommon = useTranslations('common');
  const { message } = App.useApp();

  const organizationCode = params.organizationCode as string;

  const [activeTab, setActiveTab] = useState<PmsProjectTabKey>(() => {
    return resolveProjectTab(searchParams.get('tab'), isManager);
  });
  const [appliedSearchCriteria, setAppliedSearchCriteria] = useState<ProjectListSearchCriteria>({});
  const [selectedProjectStatusFilter, setSelectedProjectStatusFilter] = useState<PmsStatusFilter>('all');
  const [selectedRequestedStatusFilter, setSelectedRequestedStatusFilter] = useState<PmsRequestedStatusFilter>('all');
  const [visibleCount, setVisibleCount] = useState(PROJECT_LIST_PAGE_SIZE);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const [isLoadMoreError, setIsLoadMoreError] = useState(false);
  const [reasonModalState, setReasonModalState] = useState<ProjectListScreenData['reasonModal']>({
    open: false,
    kind: 'rejected',
    isLoading: false,
  });

  const {
    data: projectItems = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['pms-projects', isManager ? 'manager-all' : 'approved-only'],
    queryFn: async () => fetchProjectListProjects({ isManager }),
    staleTime: 0,
  });

  const cancelRequestedProjectMutation = useMutation({
    mutationFn: cancelProjectListRequestedProject,
  });

  useEffect(() => {
    setActiveTab(resolveProjectTab(searchParams.get('tab'), isManager));
  }, [isManager, searchParams]);

  useEffect(() => {
    if (!isManager) {
      setActiveTab('all');
    }
  }, [isManager]);

  const nowTimestamp = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now.getTime();
  }, []);

  const {
    allRows,
    effectiveStatusFilter,
    effectiveTab,
    requestedRows,
    searchSuggestions,
    sourceRows,
  } = useMemo(() => {
    return buildProjectsPageState({
      activeTab,
      appliedSearchCriteria,
      isManager,
      nowTimestamp,
      projectItems,
      selectedProjectStatusFilter,
      selectedRequestedStatusFilter,
      tCommon,
      tList: t,
    });
  }, [
    activeTab,
    appliedSearchCriteria,
    isManager,
    nowTimestamp,
    projectItems,
    selectedProjectStatusFilter,
    selectedRequestedStatusFilter,
    t,
    tCommon,
  ]);

  useEffect(() => {
    setVisibleCount(PROJECT_LIST_PAGE_SIZE);
  }, [
    appliedSearchCriteria,
    effectiveTab,
    projectItems,
    selectedProjectStatusFilter,
    selectedRequestedStatusFilter,
  ]);

  const visibleRows = useMemo(() => {
    return sourceRows.slice(0, visibleCount);
  }, [sourceRows, visibleCount]);

  const hasNextPage = visibleCount < sourceRows.length;

  const data = useMemo<ProjectListScreenData>(() => {
    return buildProjectsPageScreenData({
      allRowCount: allRows.length,
      createButtonLabel: t('createRequest'),
      effectiveStatusFilter,
      effectiveTab,
      emptyDescription: t('empty'),
      error,
      hasNextPage,
      isError,
      isFetchingNextPage,
      isInitialLoading: isLoading,
      isLoadMoreError,
      isManager,
      reasonModal: reasonModalState,
      requestedRowCount: requestedRows.length,
      rows: visibleRows,
      searchCriteria: appliedSearchCriteria,
      searchPlaceholder: t('searchPlaceholder'),
      searchSuggestions,
      selectedStatusFilter: effectiveStatusFilter,
      tList: t,
      tNav,
      title: t('title'),
    });
  }, [
    allRows.length,
    appliedSearchCriteria,
    effectiveStatusFilter,
    effectiveTab,
    error,
    hasNextPage,
    isError,
    isFetchingNextPage,
    isLoading,
    isLoadMoreError,
    isManager,
    reasonModalState,
    requestedRows.length,
    searchSuggestions,
    t,
    tNav,
    visibleRows,
  ]);

  const actions = useMemo(
    () => createProjectListPageActions({
      canManageProjects: isManager,
      cancelRequestedProject: cancelRequestedProjectMutation.mutateAsync,
      currentTab: effectiveTab,
      hasNextPage,
      isFetchingNextPage,
      messageApi: message,
      navigateToCreateProjectRequest: () => {
        router.push(`/og/${organizationCode}/projects/new`);
      },
      navigateToProject: (pmsId) => {
        router.push(buildProjectDetailPath(organizationCode, pmsId));
      },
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
      sourceRowCount: sourceRows.length,
      tList: t,
    }),
    [
      cancelRequestedProjectMutation,
      hasNextPage,
      isFetchingNextPage,
      isManager,
      message,
      organizationCode,
      projectItems,
      queryClient,
      router,
      sourceRows.length,
      t,
      effectiveTab,
    ],
  );

  return <ProjectListScreen data={data} actions={actions} />;
}
