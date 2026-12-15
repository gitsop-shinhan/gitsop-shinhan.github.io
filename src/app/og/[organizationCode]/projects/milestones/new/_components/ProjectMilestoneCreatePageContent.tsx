'use client';

import { useMemo, useState } from 'react';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import CenteredSpin from '@/components/common/centered-spin';
import { useTranslations } from 'next-intl';
import ProjectMilestoneFormScreen from '@/components/projects/project-milestone-form-screen';
import { createProjectMilestoneFormScreenActions } from '@/components/projects/project-milestone-form-screen/actions';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/lib/providers/auth-provider';
import { buildDefaultMilestoneDates } from '@/lib/projects/milestone-model';
import { toPositiveInteger } from '@/lib/projects/pms-form-helpers';
import { buildPmsMilestoneQueryString } from '@/lib/projects/pms-milestone-route';
import {
  buildProjectMilestoneCreateApprovedProjects,
  buildProjectMilestoneCreateScreenData,
  fetchProjectMilestoneCreateProjects,
  fetchProjectMilestoneCreateTasks,
  submitProjectMilestoneCreate,
} from './project-milestone-create.runtime';

export default function ProjectMilestoneCreatePageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { isLoading: isAuthLoading } = useAuth();
  const { isManager } = useUserRole();
  const tNav = useTranslations('nav');
  const tCreate = useTranslations('repository.projectPage.milestoneCreate');
  const organizationCode = params.organizationCode as string;
  const defaultDates = useMemo(() => buildDefaultMilestoneDates(), []);
  const [selectedProjectId, setSelectedProjectId] = useState<number | undefined>(() => (
    toPositiveInteger(searchParams.get('pmsId'))
  ));
  const canCreateMilestone = !isAuthLoading && isManager;

  const projectsQuery = useQuery({
    queryKey: ['pms-projects', 'milestone-create'],
    queryFn: fetchProjectMilestoneCreateProjects,
    enabled: canCreateMilestone,
    staleTime: 0,
  });

  const approvedProjects = useMemo(() => {
    return buildProjectMilestoneCreateApprovedProjects(projectsQuery.data ?? []);
  }, [projectsQuery.data]);

  const effectiveProjectId = selectedProjectId ?? approvedProjects[0]?.pmsId;

  const projectTasksQuery = useQuery({
    queryKey: ['pms-project-tasks', effectiveProjectId, 'milestone-create'],
    queryFn: async () => fetchProjectMilestoneCreateTasks(effectiveProjectId ?? 0),
    enabled: canCreateMilestone && typeof effectiveProjectId === 'number' && effectiveProjectId > 0,
    staleTime: 0,
  });

  const data = useMemo(() => {
    return buildProjectMilestoneCreateScreenData({
      approvedProjects,
      defaultEndDate: defaultDates.endDate,
      defaultStartDate: defaultDates.startDate,
      effectiveProjectId,
      errorMessage: projectsQuery.error instanceof Error ? projectsQuery.error.message : undefined,
      organizationCode,
      projectTasks: projectTasksQuery.data ?? [],
      tCreate,
      tNav,
    });
  }, [
    approvedProjects,
    defaultDates.endDate,
    defaultDates.startDate,
    effectiveProjectId,
    organizationCode,
    projectTasksQuery.data,
    projectsQuery.error,
    tCreate,
    tNav,
  ]);

  const actions = useMemo(() => {
    return createProjectMilestoneFormScreenActions({
      onCancel: async () => {
        router.push(`/og/${organizationCode}/projects/milestones`);
      },
      onProjectChange: async (projectId) => {
        setSelectedProjectId(toPositiveInteger(projectId));
      },
      onSubmit: async (values) => {
        const result = await submitProjectMilestoneCreate({
          effectiveProjectId,
          tCreate,
          values,
        });

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', result.pmsId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-milestones', result.pmsId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', result.pmsId] }),
        ]);

        return { milestoneId: String(result.milestoneId) };
      },
      onSuccess: async (milestoneId) => {
        router.push(`/og/${organizationCode}/projects/milestones/${encodeURIComponent(milestoneId)}${buildPmsMilestoneQueryString({ pmsId: effectiveProjectId })}`);
      },
    });
  }, [effectiveProjectId, organizationCode, queryClient, router, tCreate]);

  if (isAuthLoading) {
    return null;
  }

  if (!isManager) {
    notFound();
  }

  if (projectsQuery.isLoading && approvedProjects.length === 0) {
    return <CenteredSpin />;
  }

  return <ProjectMilestoneFormScreen data={data} actions={actions} />;
}
