'use client';

import { useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { message } from 'antd';
import OrganizationMergeRequestsScreen from '@/components/merge-requests/organization-merge-requests-screen';
import { createOrganizationMergeRequestsScreenActions } from '@/components/merge-requests/organization-merge-requests-screen/actions';
import type {
  OrganizationMergeRequestsScreenData,
} from '@/components/merge-requests/organization-merge-requests-screen/types';
import { repositories } from '@/demo/repositories';
import type { MRTableRow } from '@/types/merge-request';
import { useMergeRequests } from '../_hooks/useMergeRequests';

export default function OrganizationMergeRequestsPageContent() {
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;
  const tMR = useTranslations('mr');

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
  } = useMergeRequests();

  const repositoryPath = useCallback((name: string) => {
    const repo = repositories.find(item => item.name === name.trim());
    return repo ? `/og/${organizationCode}/groups/${repo.path_with_namespace}` : undefined;
  }, [organizationCode]);

  const openMRDetail = useCallback((
    id: number,
    projectName: string,
    options?: { section?: 'activity' },
  ) => {
    const base = repositoryPath(projectName);
    if (base) router.push(`${base}/merge-requests/${id}${options?.section ? '?section=activity' : ''}`);
  }, [repositoryPath, router]);

  const handleSelectMR = useCallback((id: number) => {
    const tableRow = paginatedTableData.find((row) => row.id === id);
    const listItem = myMRList.find((row) => row.id === id);
    const projectName = tableRow?.projectName ?? listItem?.projectName ?? '';

    if (!projectName) {
      return;
    }

    openMRDetail(id, projectName);
  }, [openMRDetail, myMRList, paginatedTableData]);

  const handleSelectJikirino = useCallback((row: MRTableRow) => {
    if (!row.projectName) {
      return;
    }

    const base = repositoryPath(row.projectName);
    const query = new URLSearchParams({ scanType: 'sast' });
    if (row.sourceBranch) query.set('branch', row.sourceBranch);
    if (base) router.push(`${base}/securities?${query}`);
  }, [repositoryPath, router]);

  const handleSelectPipeline = useCallback((row: MRTableRow) => {
    if (!row.projectName || !row.pipelineIid) return;
    const base = repositoryPath(row.projectName);
    const query = row.sourceBranch ? '?branch=' + encodeURIComponent(row.sourceBranch) : '';
    if (base) router.push(`${base}/pipelines/${encodeURIComponent(row.pipelineIid)}${query}`);
  }, [repositoryPath, router]);

  const handleClickMyMRButton = useCallback(async (id: number) => {
    const item = myMRList.find((candidate) => candidate.id === id);

    if (!item) {
      return;
    }

    if (myMRTab === 'rejected') {
      openMRDetail(id, item.projectName, { section: 'activity' });
      return;
    }

    if (myMRTab === 'approvalNeeded') {
      openMRDetail(id, item.projectName);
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
  }, [openMRDetail, mergeMyMR, myMRList, myMRTab, notifyMyMR, tMR]);

  const data = useMemo<OrganizationMergeRequestsScreenData>(() => ({
    breadcrumbLabel: tMR('breadcrumb.mergeRequests'),
    pageTitle: tMR('table.cardTitle'),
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
    updatedAtSortActive,
    updatedAtSortOrder,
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
