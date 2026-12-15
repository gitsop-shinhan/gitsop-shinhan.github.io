'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Skeleton } from 'antd';
import { useTranslations } from 'next-intl';
import ProjectDetailScreen from '@/components/projects/project-detail-screen';
import { createProjectDetailScreenActions } from '@/components/projects/project-detail-screen/actions';
import type {
  ProjectDetailMemberItem,
  ProjectDetailScreenData,
} from '@/components/projects/project-detail-screen/types';
import screenStyles from '@/components/projects/project-detail-screen/project-detail-screen.module.css';
import { useUserRole } from '@/hooks/useUserRole';
import {
  buildProjectEditPath,
  parsePmsProjectRouteParam,
} from '@/lib/projects/pms-project-route';
import { canAccessRequestedProjectDetail } from '@/lib/projects/requested-project-visibility';
import { copyToClipboard } from '@/lib/utils/clipboard';
import {
  buildProjectDetailMemberItems,
  buildProjectDetailMemberRoleOptions,
  buildProjectDetailScreenData,
  fetchProjectDetailMemberDetails,
  fetchProjectDetailMembers,
  fetchProjectDetailProject,
  filterProjectDetailMembers,
  PROJECT_DETAIL_ITBPI_MAPPING_NOT_FOUND_ERROR,
  resolveProjectDetailErrorState,
  resolveProjectDetailHeaderActionType,
  syncProjectDetailFromItbpi,
} from './project-detail.runtime';

type ProjectDetailPageContentProps = {
  organizationCode: string;
  pmsId: string;
};

const PROJECT_DETAIL_MEMBER_PAGE_SIZE = 10;

const resolveProjectClientPageState = (input: {
  rawPmsId: string;
  detailStatus?: string;
}) => {
  const pmsId = parsePmsProjectRouteParam(input.rawPmsId);
  if (!pmsId) {
    return {
      pmsId: undefined,
      canAccessPage: false,
    };
  }

  if (input.detailStatus && !canAccessRequestedProjectDetail(input.detailStatus)) {
    return {
      pmsId,
      canAccessPage: false,
    };
  }

  return {
    pmsId,
    canAccessPage: true,
  };
};

export default function ProjectDetailPageContent({
  organizationCode,
  pmsId: rawPmsId,
}: ProjectDetailPageContentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const { isManager } = useUserRole();
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const t = useTranslations('repository.projectPage.detail');

  const [memberSearchKeyword, setMemberSearchKeyword] = useState('');
  const [selectedMemberRole, setSelectedMemberRole] = useState('all');
  const [visibleMemberCount, setVisibleMemberCount] = useState(PROJECT_DETAIL_MEMBER_PAGE_SIZE);

  const routeState = useMemo(() => {
    return resolveProjectClientPageState({ rawPmsId });
  }, [rawPmsId]);
  const pmsId = routeState.pmsId ?? 0;

  const projectDetailQuery = useQuery({
    queryKey: ['pms-projects', 'detail', pmsId],
    queryFn: async () => fetchProjectDetailProject(pmsId),
    enabled: Boolean(routeState.pmsId),
    staleTime: 0,
  });

  const pageState = useMemo(() => {
    return resolveProjectClientPageState({
      rawPmsId,
      detailStatus: projectDetailQuery.data?.status,
    });
  }, [projectDetailQuery.data?.status, rawPmsId]);

  const projectMembersQuery = useQuery({
    queryKey: ['pms-projects', 'detail', pmsId, 'members'],
    queryFn: async () => fetchProjectDetailMembers(pmsId),
    enabled: Boolean(routeState.pmsId),
    staleTime: 0,
  });
  const memberIds = useMemo(
    () => (projectMembersQuery.data ?? []).map((member) => member.userId),
    [projectMembersQuery.data],
  );
  const memberDetailQuery = useQuery({
    queryKey: ['mgnt-users', 'project-members', memberIds],
    queryFn: async () => fetchProjectDetailMemberDetails(memberIds),
    enabled: Boolean(routeState.pmsId) && memberIds.length > 0,
    staleTime: 0,
  });
  const isMemberLoading = projectMembersQuery.isLoading
    || (memberIds.length > 0 && (memberDetailQuery.isLoading || memberDetailQuery.isFetching));

  const isLoading = projectDetailQuery.isLoading;

  const memberItems = useMemo<ProjectDetailMemberItem[]>(() => {
    return buildProjectDetailMemberItems(
      projectMembersQuery.data ?? [],
      memberDetailQuery.data ?? [],
    );
  }, [memberDetailQuery.data, projectMembersQuery.data]);

  const filteredMembers = useMemo(() => {
    return filterProjectDetailMembers({
      memberItems,
      memberSearchKeyword,
      selectedMemberRole,
    });
  }, [memberItems, memberSearchKeyword, selectedMemberRole]);

  const memberRoleOptions = useMemo(() => {
    return buildProjectDetailMemberRoleOptions(projectMembersQuery.data ?? [], t);
  }, [projectMembersQuery.data, t]);

  const { pageErrorMessage, memberErrorMessage } = useMemo(() => {
    const routeErrorMessage = !pageState.canAccessPage ? t('notFound') : undefined;
    return resolveProjectDetailErrorState({
      detailError: routeErrorMessage ?? projectDetailQuery.error,
      memberDetailError: memberDetailQuery.error,
      memberError: projectMembersQuery.error,
      tDetail: t,
    });
  }, [
    pageState.canAccessPage,
    memberDetailQuery.error,
    projectDetailQuery.error,
    projectMembersQuery.error,
    t,
  ]);

  useEffect(() => {
    if (!projectDetailQuery.error) {
      return;
    }

    console.error('[Project Detail] Failed to load project detail.', {
      pmsId,
      error: projectDetailQuery.error,
    });
  }, [pmsId, projectDetailQuery.error]);

  useEffect(() => {
    if (!projectMembersQuery.error) {
      return;
    }

    console.error('[Project Detail] Failed to load project members.', {
      pmsId,
      error: projectMembersQuery.error,
    });
  }, [pmsId, projectMembersQuery.error]);

  useEffect(() => {
    if (!memberDetailQuery.error) {
      return;
    }

    console.error('[Project Detail] Failed to load project member details.', {
      pmsId,
      memberIds,
      error: memberDetailQuery.error,
    });
  }, [memberDetailQuery.error, memberIds, pmsId]);

  const detail = projectDetailQuery.data;
  const creatorUserId = detail?.requesterId?.trim() || '';
  const creatorDetailQuery = useQuery({
    queryKey: ['mgnt-users', 'project-detail-creator', creatorUserId],
    queryFn: async () => {
      const [creatorDetail] = await fetchProjectDetailMemberDetails([creatorUserId]);
      return creatorDetail;
    },
    enabled: Boolean(routeState.pmsId) && creatorUserId.length > 0,
    staleTime: 0,
  });

  useEffect(() => {
    setVisibleMemberCount(PROJECT_DETAIL_MEMBER_PAGE_SIZE);
  }, [memberSearchKeyword, selectedMemberRole, memberItems.length]);

  const visibleMembers = useMemo(() => {
    return filteredMembers.slice(0, visibleMemberCount);
  }, [filteredMembers, visibleMemberCount]);
  const hasMoreMembers = visibleMembers.length < filteredMembers.length;
  const title = detail?.pmsName || detail?.pmsCode || (routeState.pmsId ? `PMS-${routeState.pmsId}` : t('notFound'));
  const headerActionType = useMemo(() => {
    return resolveProjectDetailHeaderActionType({
      isManager,
      projectCode: detail?.pmsCode,
    });
  }, [detail?.pmsCode, isManager]);

  const syncItbpiMutation = useMutation({
    mutationFn: async () => {
      if (!detail) {
        throw new Error(t('messages.syncFailed'));
      }

      await syncProjectDetailFromItbpi({
        detail,
        currentMembers: projectMembersQuery.data ?? [],
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pms-projects'] }),
        queryClient.invalidateQueries({ queryKey: ['pms-projects', 'detail', pmsId] }),
        queryClient.invalidateQueries({ queryKey: ['pms-projects', 'detail', pmsId, 'members'] }),
      ]);
    },
  });
  const {
    mutateAsync: syncFromItbpi,
    isPending: isSyncingFromItbpi,
  } = syncItbpiMutation;

  const data = useMemo<ProjectDetailScreenData>(() => {
    return buildProjectDetailScreenData({
      detail,
      errorMessage: pageErrorMessage,
      filteredMembers: visibleMembers,
      isManager,
      isMemberLoading,
      memberCount: memberItems.length,
      memberErrorMessage,
      memberRoleOptions,
      memberSearchValue: memberSearchKeyword,
      organizationCode,
      pmsId,
      selectedMemberRole,
      headerActionType,
      isSyncingFromItbpi,
      hasMoreMembers,
      tDetail: t,
      tCommon,
      tNav,
      title,
      creatorUserName: creatorDetailQuery.data?.userNm,
    });
  }, [
    creatorDetailQuery.data?.userNm,
    detail,
    pageErrorMessage,
    visibleMembers,
    isManager,
    memberItems.length,
    memberErrorMessage,
    memberRoleOptions,
    memberSearchKeyword,
    organizationCode,
    pmsId,
    isMemberLoading,
    selectedMemberRole,
    headerActionType,
    isSyncingFromItbpi,
    hasMoreMembers,
    t,
    tCommon,
    tNav,
    title,
  ]);

  const actions = useMemo(() => {
    return createProjectDetailScreenActions({
      onBack: async () => {
        if (typeof window !== 'undefined' && window.history.length > 1) {
          router.back();
          return;
        }

        router.push(`/og/${organizationCode}/projects`);
      },
      onCopyPmsId: async () => {
        const value = String(detail?.pmsId ?? pmsId).trim();
        const copied = await copyToClipboard(value);
        if (!copied) {
          message.error(t('messages.copyPmsIdFailed'));
          return;
        }

        message.success(t('messages.copyPmsIdSuccess'));
      },
      onEdit: async () => {
        if (!isManager) {
          return;
        }

        if (!routeState.pmsId) {
          return;
        }

        router.push(buildProjectEditPath(organizationCode, routeState.pmsId));
      },
      onSyncFromItbpi: async () => {
        try {
          await syncFromItbpi();
          message.success(t('messages.syncSuccess'));
        } catch (error) {
          if (error instanceof Error && error.message === PROJECT_DETAIL_ITBPI_MAPPING_NOT_FOUND_ERROR) {
            message.error(t('messages.syncMappingNotFound'));
            return;
          }

          message.error(error instanceof Error ? error.message : t('messages.syncFailed'));
        }
      },
      onChangeMemberRole: async (role: string) => {
        setSelectedMemberRole(role);
      },
      onChangeMemberSearch: async (keyword: string) => {
        setMemberSearchKeyword(keyword);
      },
      onLoadMoreMembers: async () => {
        setVisibleMemberCount((currentCount) => {
          if (currentCount >= filteredMembers.length) {
            return currentCount;
          }

          return currentCount + PROJECT_DETAIL_MEMBER_PAGE_SIZE;
        });
      },
    });
  }, [
    detail?.pmsId,
    filteredMembers.length,
    isManager,
    message,
    organizationCode,
    pmsId,
    routeState.pmsId,
    router,
    syncFromItbpi,
    t,
  ]);

  if (routeState.pmsId && isLoading) {
    return (
      <div className={screenStyles.screen}>
        <div className={screenStyles.contentFixed}>
          <Skeleton active paragraph={{ rows: 6 }} title={{ width: '32%' }} />
        </div>
      </div>
    );
  }

  return <ProjectDetailScreen data={data} actions={actions} />;
}
