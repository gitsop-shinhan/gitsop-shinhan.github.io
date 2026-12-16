'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import { useEffect, useMemo, useRef, useState } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { useTranslations } from 'next-intl';
import ProjectCreateRequestScreen from '@/components/projects/project-create-request-screen';
import { createProjectCreateRequestScreenActions } from '@/components/projects/project-create-request-screen/actions';
import type {
  ProjectCreateRequestFormValues,
  ProjectMemberOption,
  ProjectCreateRequestScreenData,
} from '@/components/projects/project-create-request-screen/types';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/lib/providers/auth-provider';
import {
  buildProjectCreateKanbanTemplateOptions,
  buildProjectCreateProjectMemberOptions,
  buildProjectCreateScreenData,
  checkProjectCreateProjectIdAvailability,
  fetchProjectCreateItbpiProjectMembers,
  fetchProjectCreateItbpiProjects,
  fetchProjectCreateMemberSearchOptions,
  fetchProjectCreateTemplates,
  generateProjectCreateProjectId,
  submitProjectCreateRequest,
} from './project-create-request.runtime';

export default function ProjectCreateRequestPageContent() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isLoading: isAuthLoading } = useAuth();
  const { isManager } = useUserRole();
  const tNav = useTranslations('nav');
  const tCreate = useTranslations('repository.projectPage.create');
  const [memberSearchKeyword, setMemberSearchKeyword] = useState('');
  const [prefilledProjectMemberOptions, setPrefilledProjectMemberOptions] = useState<ProjectMemberOption[]>([]);
  const [isApplyingItbpiProject, setIsApplyingItbpiProject] = useState(false);
  const projectIdGenerationCountRef = useRef(0);
  const itbpiMembersRequestIdRef = useRef(0);
  const itbpiProjectToastMessageRef = useRef<string | undefined>(undefined);

  const organizationCode = params.organizationCode as string;
  const canCreateProject = !isAuthLoading && isManager;

  const templateQuery = useQuery({
    queryKey: ['pms-templates'],
    queryFn: fetchProjectCreateTemplates,
    enabled: canCreateProject,
    staleTime: 0,
  });

  const itbpiProjectQuery = useQuery({
    queryKey: ['itbpi-project-mappings'],
    queryFn: fetchProjectCreateItbpiProjects,
    enabled: canCreateProject,
    staleTime: 0,
  });

  useEffect(() => {
    if (itbpiProjectQuery.status !== 'error') {
      itbpiProjectToastMessageRef.current = undefined;
      return;
    }

    const errorMessage = itbpiProjectQuery.error instanceof Error
      ? itbpiProjectQuery.error.message
      : clientFeedback('itbpiList');
    if (itbpiProjectToastMessageRef.current === errorMessage) {
      return;
    }

    itbpiProjectToastMessageRef.current = errorMessage;
    void message.error(errorMessage);
  }, [itbpiProjectQuery.error, itbpiProjectQuery.status]);

  const kanbanTemplateOptions = useMemo(() => {
    return buildProjectCreateKanbanTemplateOptions(templateQuery.data ?? []);
  }, [templateQuery.data]);

  const memberSearchQuery = useQuery({
    queryKey: ['mgnt-users', memberSearchKeyword],
    queryFn: async () => fetchProjectCreateMemberSearchOptions(memberSearchKeyword),
    enabled: canCreateProject && memberSearchKeyword.trim().length > 0,
    staleTime: 0,
  });

  const projectMemberOptions = useMemo(() => {
    return buildProjectCreateProjectMemberOptions({
      memberSearchKeyword,
      prefilledProjectMemberOptions,
      searchedProjectMemberOptions: memberSearchQuery.data ?? [],
    });
  }, [memberSearchKeyword, memberSearchQuery.data, prefilledProjectMemberOptions]);

  const data = useMemo<ProjectCreateRequestScreenData>(() => {
    return buildProjectCreateScreenData({
      isItbpiProjectDisabled: itbpiProjectQuery.status === 'error',
      isItbpiProjectLoading: itbpiProjectQuery.isLoading,
      isProjectMemberSearching: memberSearchQuery.isFetching || isApplyingItbpiProject,
      itbpiProjects: itbpiProjectQuery.data ?? [],
      kanbanTemplateOptions,
      organizationCode,
      projectMemberOptions,
      tCreate,
      tNav,
    });
  }, [
    itbpiProjectQuery.data,
    itbpiProjectQuery.isLoading,
    itbpiProjectQuery.status,
    isApplyingItbpiProject,
    kanbanTemplateOptions,
    memberSearchQuery.isFetching,
    organizationCode,
    projectMemberOptions,
    tCreate,
    tNav,
  ]);

  const actions = useMemo(() => {
    return createProjectCreateRequestScreenActions({
      onCancel: async () => {
        router.push(`/og/${organizationCode}/projects`);
      },
      onGenerateProjectId: async () => {
        const generationCount = projectIdGenerationCountRef.current;
        projectIdGenerationCountRef.current += 1;
        return generateProjectCreateProjectId(generationCount);
      },
      onCheckProjectId: async (projectId: string) => {
        return checkProjectCreateProjectIdAvailability({
          projectId,
          tCreate,
        });
      },
      onSearchProjectMembers: async (keyword: string) => {
        setMemberSearchKeyword(keyword);
      },
      onSelectItbpiProject: async (projectCode: string) => {
        const requestId = itbpiMembersRequestIdRef.current + 1;
        itbpiMembersRequestIdRef.current = requestId;
        const trimmedProjectCode = projectCode.trim();
        if (!trimmedProjectCode) {
          setPrefilledProjectMemberOptions([]);
          setIsApplyingItbpiProject(false);
          return {
            projectMemberValues: [],
          };
        }

        setMemberSearchKeyword('');
        setPrefilledProjectMemberOptions([]);
        setIsApplyingItbpiProject(true);

        try {
          const {
            memberOptions,
            projectMemberValues,
          } = await fetchProjectCreateItbpiProjectMembers(trimmedProjectCode);
          if (itbpiMembersRequestIdRef.current !== requestId) {
            return {
              projectMemberValues: [],
            };
          }

          setPrefilledProjectMemberOptions(memberOptions);

          return {
            projectMemberValues,
          };
        } finally {
          if (itbpiMembersRequestIdRef.current === requestId) {
            setIsApplyingItbpiProject(false);
          }
        }
      },
      onSubmit: async (values: ProjectCreateRequestFormValues) => {
        await submitProjectCreateRequest(values);

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-projects'] }),
          queryClient.invalidateQueries({ queryKey: ['pms-projects', 'all'] }),
        ]);

        router.push(
          `/og/${organizationCode}/projects?tab=requested`,
        );
      },
    });
  }, [organizationCode, queryClient, router, tCreate]);

  if (isAuthLoading) {
    return null;
  }

  if (!isManager) {
    notFound();
  }

  return <ProjectCreateRequestScreen data={data} actions={actions} />;
}
