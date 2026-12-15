'use client';

import { useMemo, useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Skeleton } from 'antd';
import { useTranslations } from 'next-intl';
import ProjectEditScreen from '@/components/projects/project-edit-screen';
import { createProjectEditScreenActions } from '@/components/projects/project-edit-screen/actions';
import type {
  ProjectEditMemberOption,
  ProjectEditScreenData,
  ProjectEditScreenFormValues,
} from '@/components/projects/project-edit-screen/types';
import screenStyles from '@/components/projects/project-edit-screen/project-edit-screen.module.css';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/lib/providers/auth-provider';
import {
  buildProjectDetailPath,
  parsePmsProjectRouteParam,
} from '@/lib/projects/pms-project-route';
import { canAccessRequestedProjectDetail } from '@/lib/projects/requested-project-visibility';
import {
  fetchProjectEditMemberDetails,
  buildProjectEditMemberSearchOptions,
  buildProjectEditScreenData,
  buildProjectEditSelectedMembers,
  fetchProjectEditDetail,
  fetchProjectEditMemberSearchOptions,
  fetchProjectEditMembers,
  resolveProjectEditErrorMessage,
  submitProjectEdit,
} from './project-edit.runtime';

type ProjectEditPageContentProps = {
  organizationCode: string;
  pmsId: string;
};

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

export default function ProjectEditPageContent({
  organizationCode,
  pmsId: rawPmsId,
}: ProjectEditPageContentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const { isLoading: isAuthLoading } = useAuth();
  const { isManager } = useUserRole();
  const tNav = useTranslations('nav');
  const t = useTranslations('repository.projectPage.edit');

  const routeState = useMemo(() => {
    return resolveProjectClientPageState({ rawPmsId });
  }, [rawPmsId]);
  const pmsId = routeState.pmsId ?? 0;

  const canEditProject = !isAuthLoading && isManager;
  const detailBaseHref = routeState.pmsId
    ? buildProjectDetailPath(organizationCode, routeState.pmsId)
    : `/og/${organizationCode}/projects`;
  const [memberSearchKeyword, setMemberSearchKeyword] = useState('');

  const projectDetailQuery = useQuery({
    queryKey: ['pms-projects', 'detail', pmsId],
    queryFn: async () => fetchProjectEditDetail(pmsId),
    enabled: canEditProject && Boolean(routeState.pmsId),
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
    queryFn: async () => fetchProjectEditMembers(pmsId),
    enabled: canEditProject && Boolean(routeState.pmsId),
    staleTime: 0,
  });

  const memberSearchQuery = useQuery({
    queryKey: ['mgnt-users', 'project-edit', memberSearchKeyword],
    queryFn: async () => fetchProjectEditMemberSearchOptions(memberSearchKeyword),
    enabled: canEditProject && memberSearchKeyword.trim().length > 0,
    staleTime: 0,
  });

  const isLoading = projectDetailQuery.isLoading || projectMembersQuery.isLoading;
  const selectedMemberIds = useMemo(
    () => (projectMembersQuery.data ?? []).map((member) => member.userId),
    [projectMembersQuery.data],
  );

  const memberDetailQuery = useQuery({
    queryKey: ['mgnt-users', 'project-members', selectedMemberIds],
    queryFn: async () => fetchProjectEditMemberDetails(selectedMemberIds),
    enabled: canEditProject && Boolean(routeState.pmsId) && selectedMemberIds.length > 0,
    staleTime: 0,
  });
  const isSelectedMembersLoading = selectedMemberIds.length > 0
    && (memberDetailQuery.isLoading || memberDetailQuery.isFetching);

  const detailHref = detailBaseHref;
  const detail = projectDetailQuery.data;
  const title = detail?.pmsName || detail?.pmsCode || (routeState.pmsId ? `PMS-${routeState.pmsId}` : t('notFound'));

  const selectedMembers = useMemo<ProjectEditMemberOption[]>(() => {
    return buildProjectEditSelectedMembers(
      projectMembersQuery.data ?? [],
      memberDetailQuery.data ?? [],
    );
  }, [memberDetailQuery.data, projectMembersQuery.data]);

  const memberSearchOptions = useMemo<ProjectEditMemberOption[]>(() => {
    return buildProjectEditMemberSearchOptions(memberSearchQuery.data ?? []);
  }, [memberSearchQuery.data]);

  const errorMessage = useMemo(() => {
    const routeErrorMessage = !pageState.canAccessPage ? t('notFound') : undefined;
    return routeErrorMessage ?? resolveProjectEditErrorMessage({
      detailError: projectDetailQuery.error,
      memberError: projectMembersQuery.error,
      memberSearchError: memberSearchQuery.error,
      tEdit: t,
    });
  }, [
    pageState.canAccessPage,
    memberSearchQuery.error,
    projectDetailQuery.error,
    projectMembersQuery.error,
    t,
  ]);

  const data = useMemo<ProjectEditScreenData>(() => {
    return buildProjectEditScreenData({
      detail,
      detailHref,
      errorMessage,
      isProjectMemberSearching: memberSearchQuery.isFetching,
      isSelectedMembersLoading,
      memberSearchOptions,
      organizationCode,
      pmsId,
      selectedMemberIds,
      selectedMembers,
      tEdit: t,
      tNav,
      title,
    });
  }, [
    detail,
      detailHref,
      errorMessage,
      isSelectedMembersLoading,
      memberSearchOptions,
      memberSearchQuery.isFetching,
      organizationCode,
      pmsId,
      selectedMemberIds,
      selectedMembers,
      t,
      tNav,
    title,
  ]);

  const actions = useMemo(() => {
    return createProjectEditScreenActions({
      onCancel: async () => {
        router.push(detailHref);
      },
      onSearchProjectMembers: async (keyword: string) => {
        setMemberSearchKeyword(keyword);
      },
      onSubmit: async (values: ProjectEditScreenFormValues) => {
        await submitProjectEdit({
          currentMembers: projectMembersQuery.data ?? [],
          detail,
          pmsId,
          values,
        });

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-projects'] }),
          queryClient.invalidateQueries({ queryKey: ['pms-projects', 'detail', pmsId] }),
        ]);

        message.success(t('messages.submitSuccess'));
        router.push(detailHref);
      },
    });
  }, [
    detail,
    detailHref,
    message,
    pmsId,
    projectMembersQuery.data,
    queryClient,
    router,
    t,
  ]);

  if (isAuthLoading) {
    return null;
  }

  if (!isManager) {
    notFound();
  }

  if (isLoading) {
    return (
      <div className={screenStyles.screen}>
        <div className={`${screenStyles.contentArea} content-1064-fixed`}>
          <Skeleton active paragraph={{ rows: 8 }} title={{ width: '28%' }} />
        </div>
      </div>
    );
  }

  return <ProjectEditScreen data={data} actions={actions} />;
}
