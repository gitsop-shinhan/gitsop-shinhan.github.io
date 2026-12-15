'use client';

import { useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { message } from 'antd';
import OrganizationMergeRequestsScreen from '@/components/merge-requests/organization-merge-requests-screen';
import { createOrganizationMergeRequestsScreenActions } from '@/components/merge-requests/organization-merge-requests-screen/actions';
import type {
  OrganizationMergeRequestsScreenData,
  OrganizationMergeRequestsVariant,
} from '@/components/merge-requests/organization-merge-requests-screen/types';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';
import type { MRTableRow } from '@/types/merge-request';
import { useMergeRequests } from '../_hooks/useMergeRequests';

const DEPLOYMENT_TARGET_BRANCHES = ['dev', 'master', 'main'] as const;

type OrganizationMergeRequestsPageContentProps = {
  variant?: OrganizationMergeRequestsVariant;
};

export default function OrganizationMergeRequestsPageContent({
  variant = 'merge-requests',
}: OrganizationMergeRequestsPageContentProps) {
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const tMR = useTranslations('mr');
  const tNav = useTranslations('nav');
  const targetBranches = variant === 'deployments' ? DEPLOYMENT_TARGET_BRANCHES : undefined;

  const {
    myMRTab,
    setMyMRTab,
    mrListTab,
    setMrListTab,
    range,
    setRange,
    myMRList,
    myMRLoading,
    mrListLoading,
    mrListEnrichLoading,
    mrListEnrichPercent,
    paginatedTableData,
    updatedAtSortOrder,
    updatedAtSortActive,
    tableFilters,
    myMRCounts,
    mrListCounts,
    searchKeyword,
    setSearchKeyword,
    mrListPage,
    mrListPageSize,
    mrListTotalCount,
    setMrListPage,
    toggleUpdatedAtSort,
    changeTableFilters,
    mergeMyMR,
    notifyMyMR,
  } = useMergeRequests({ targetBranches });

  const buildMRDetailPath = useCallback((
    id: number,
    projectName: string,
    options?: { section?: 'activity' },
  ) => {
    const normalizedProjectName = projectName.trim();
    const parts = normalizedProjectName.split('-');
    const mainCode = parts[0] ?? '';
    const subCode = parts.length >= 3 ? parts[1] : '-';
    const nextQuery = new URLSearchParams();

    if (options?.section) {
      nextQuery.set('section', options.section);
    }

    const queryString = nextQuery.toString();
    const basePath = `${buildRepositoryBasePath({
      organizationCode,
      mainCode,
      subCode,
      repoCode: normalizedProjectName,
    })}/merge-requests/${id}`;
    return queryString ? `${basePath}?${queryString}` : basePath;
  }, [organizationCode]);

  const buildRepoSecuritiesPath = useCallback((
    projectName: string,
    sourceBranch?: string,
  ) => {
    const normalizedProjectName = projectName.trim();
    const parts = normalizedProjectName.split('-');
    const mainCode = parts[0] ?? '';
    const subCode = parts.length >= 3 ? parts[1] : '-';
    const nextQuery = new URLSearchParams();
    nextQuery.set('scanType', 'sast');

    if (sourceBranch) {
      nextQuery.set('branch', sourceBranch);
    }

    const queryString = nextQuery.toString();
    const basePath = `${buildRepositoryBasePath({
      organizationCode,
      mainCode,
      subCode,
      repoCode: normalizedProjectName,
    })}/securities`;
    return queryString ? `${basePath}?${queryString}` : basePath;
  }, [organizationCode]);

  const buildRepoPipelinePath = useCallback((
    projectName: string,
    pipelineIid?: string,
    sourceBranch?: string,
  ) => {
    const normalizedProjectName = projectName.trim();
    const normalizedPipelineIid = pipelineIid?.trim();

    if (!normalizedProjectName || !normalizedPipelineIid) {
      return '';
    }

    const parts = normalizedProjectName.split('-');
    const mainCode = parts[0] ?? '';
    const subCode = parts.length >= 3 ? parts[1] : '-';
    const nextQuery = new URLSearchParams();

    if (sourceBranch) {
      nextQuery.set('branch', sourceBranch);
    }

    const queryString = nextQuery.toString();
    const basePath = buildRepositoryBasePath({
      organizationCode,
      mainCode,
      subCode,
      repoCode: normalizedProjectName,
    });
    return queryString ? `${basePath}/pipelines/${encodeURIComponent(normalizedPipelineIid)}?${queryString}` : `${basePath}/pipelines/${encodeURIComponent(normalizedPipelineIid)}`;
  }, [organizationCode]);

  const handleSelectMR = useCallback((id: number) => {
    const tableRow = paginatedTableData.find((row) => row.id === id);
    const listItem = myMRList.find((row) => row.id === id);
    const projectName = tableRow?.projectName ?? listItem?.projectName ?? '';

    if (!projectName) {
      return;
    }

    router.push(buildMRDetailPath(id, projectName));
  }, [buildMRDetailPath, myMRList, paginatedTableData, router]);

  const handleSelectJikirino = useCallback((row: MRTableRow) => {
    if (!row.projectName) {
      return;
    }

    router.push(buildRepoSecuritiesPath(row.projectName, row.sourceBranch));
  }, [buildRepoSecuritiesPath, router]);

  const handleSelectPipeline = useCallback((row: MRTableRow) => {
    if (!row.projectName || !row.pipelineIid) {
      return;
    }

    router.push(buildRepoPipelinePath(row.projectName, row.pipelineIid, row.sourceBranch));
  }, [buildRepoPipelinePath, router]);

  const handleClickMyMRButton = useCallback(async (id: number) => {
    const item = myMRList.find((candidate) => candidate.id === id);

    if (!item) {
      return;
    }

    if (myMRTab === 'rejected') {
      router.push(buildMRDetailPath(id, item.projectName, { section: 'activity' }));
      return;
    }

    if (myMRTab === 'approvalNeeded') {
      router.push(buildMRDetailPath(id, item.projectName));
      return;
    }

    if (myMRTab === 'pendingApproval') {
      try {
        await notifyMyMR(id);
        message.success(tMR('detail.notifySuccess'));
      } catch {
        message.error(tMR('detail.notifyFailed'));
      }
      return;
    }

    if (myMRTab !== 'mergeable') {
      return;
    }

    await mergeMyMR(id);
  }, [buildMRDetailPath, mergeMyMR, myMRList, myMRTab, notifyMyMR, router, tMR]);

  const data = useMemo<OrganizationMergeRequestsScreenData>(() => ({
    variant,
    breadcrumbLabel: variant === 'deployments'
      ? tNav('deployTransfer')
      : tMR('breadcrumb.mergeRequests'),
    pageTitle: variant === 'deployments'
      ? tNav('deployTransfer')
      : tMR('table.cardTitle'),
    myMRTab,
    mrListTab,
    range,
    myMRList,
    myMRLoading,
    mrListLoading,
    mrListEnrichLoading,
    mrListEnrichPercent,
    paginatedTableData,
    updatedAtSortOrder,
    updatedAtSortActive,
    tableFilters,
    myMRCounts,
    mrListCounts,
    searchKeyword,
    mrListPage,
    mrListPageSize,
    mrListTotalCount,
  }), [
    myMRCounts,
    myMRList,
    myMRLoading,
    myMRTab,
    mrListCounts,
    mrListEnrichLoading,
    mrListEnrichPercent,
    mrListLoading,
    mrListPage,
    mrListPageSize,
    mrListTab,
    mrListTotalCount,
    paginatedTableData,
    tableFilters,
    range,
    searchKeyword,
    tMR,
    tNav,
    updatedAtSortActive,
    updatedAtSortOrder,
    variant,
  ]);

  const actions = useMemo(
    () => createOrganizationMergeRequestsScreenActions({
      onSelectMR: handleSelectMR,
      onSelectPipeline: handleSelectPipeline,
      onSelectJikirino: handleSelectJikirino,
      onClickMyMRButton: handleClickMyMRButton,
      onChangeMyMRTab: setMyMRTab,
      onChangeMRListTab: setMrListTab,
      onChangeRange: setRange,
      onChangeSearchKeyword: setSearchKeyword,
      onChangeMRListPage: setMrListPage,
      onToggleUpdatedAtSort: toggleUpdatedAtSort,
      onChangeTableFilters: changeTableFilters,
    }),
    [
      changeTableFilters,
      handleClickMyMRButton,
      handleSelectPipeline,
      handleSelectJikirino,
      handleSelectMR,
      setMrListPage,
      setMrListTab,
      setMyMRTab,
      setRange,
      setSearchKeyword,
      toggleUpdatedAtSort,
    ],
  );

  return <OrganizationMergeRequestsScreen data={data} actions={actions} />;
}
