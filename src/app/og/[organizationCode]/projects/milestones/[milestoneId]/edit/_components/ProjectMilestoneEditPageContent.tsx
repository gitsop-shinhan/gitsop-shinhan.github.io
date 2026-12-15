'use client';

import { useMemo } from 'react';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import CenteredSpin from '@/components/common/centered-spin';
import { useTranslations } from 'next-intl';
import ProjectMilestoneFormScreen from '@/components/projects/project-milestone-form-screen';
import { createProjectMilestoneFormScreenActions } from '@/components/projects/project-milestone-form-screen/actions';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/lib/providers/auth-provider';
import { buildPmsMilestoneQueryString, parsePmsMilestoneRoute } from '@/lib/projects/pms-milestone-route';
import {
  buildProjectMilestoneEditScreenData,
  fetchProjectMilestoneEditResource,
  fetchProjectMilestoneEditRouteContext,
  submitProjectMilestoneEdit,
} from './project-milestone-edit.runtime';

export default function ProjectMilestoneEditPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { isLoading: isAuthLoading } = useAuth();
  const { isManager } = useUserRole();
  const tNav = useTranslations('nav');
  const tEdit = useTranslations('repository.projectPage.milestoneEdit');
  const organizationCode = params.organizationCode as string;
  const milestoneId = decodeURIComponent(params.milestoneId as string);
  const { explicitPmsId, shouldTryApi } = useMemo(
    () => parsePmsMilestoneRoute(milestoneId, searchParams),
    [milestoneId, searchParams],
  );
  const canEditMilestone = !isAuthLoading && isManager;

  const apiRouteContextQuery = useQuery({
    queryKey: ['pms-milestone-edit', 'route-context', milestoneId, explicitPmsId],
    queryFn: async () => fetchProjectMilestoneEditRouteContext({
      routeMilestoneId: milestoneId,
      pmsId: explicitPmsId,
    }),
    enabled: canEditMilestone && shouldTryApi,
    staleTime: 0,
  });

  const apiDetailQuery = useQuery({
    queryKey: [
      'pms-milestone-edit',
      'detail',
      apiRouteContextQuery.data?.pmsId,
      apiRouteContextQuery.data?.milestoneId,
    ],
    queryFn: async () => fetchProjectMilestoneEditResource(apiRouteContextQuery.data!),
    enabled: canEditMilestone && Boolean(apiRouteContextQuery.data),
    staleTime: 0,
  });

  const data = useMemo(() => {
    return buildProjectMilestoneEditScreenData({
      detailError: apiDetailQuery.error,
      detailResource: apiDetailQuery.data,
      organizationCode,
      routeError: apiRouteContextQuery.error,
      tEdit,
      tNav,
    });
  }, [
    apiDetailQuery.data,
    apiDetailQuery.error,
    apiRouteContextQuery.error,
    organizationCode,
    tEdit,
    tNav,
  ]);

  const actions = useMemo(() => {
    return createProjectMilestoneFormScreenActions({
      onCancel: async () => {
        const milestoneSearch = buildPmsMilestoneQueryString(apiDetailQuery.data?.routeContext);
        router.push(`/og/${organizationCode}/projects/milestones/${encodeURIComponent(milestoneId)}${milestoneSearch}`);
      },
      onProjectChange: async () => {},
      onSubmit: async (values) => {
        if (!apiDetailQuery.data || !apiRouteContextQuery.data) {
          throw new Error(tEdit('notFound'));
        }

        const result = await submitProjectMilestoneEdit({
          detailResource: apiDetailQuery.data,
          values,
        });

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-milestone-detail', 'detail', result.pmsId, result.milestoneId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-milestone-edit', 'detail', result.pmsId, result.milestoneId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-milestones', 'project-resource', result.pmsId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-milestones', result.pmsId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', result.pmsId] }),
        ]);

        return { milestoneId: String(result.milestoneId) };
      },
      onSuccess: async (nextMilestoneId) => {
        const pmsId = apiRouteContextQuery.data?.pmsId;
        router.push(`/og/${organizationCode}/projects/milestones/${encodeURIComponent(nextMilestoneId)}${buildPmsMilestoneQueryString({ pmsId })}`);
      },
    });
  }, [apiDetailQuery.data, apiRouteContextQuery.data, milestoneId, organizationCode, queryClient, router, tEdit]);

  if (isAuthLoading) {
    return null;
  }

  if (!isManager) {
    notFound();
  }

  if (shouldTryApi && (apiRouteContextQuery.isLoading || apiDetailQuery.isLoading)) {
    return <CenteredSpin />;
  }

  return <ProjectMilestoneFormScreen data={data} actions={actions} />;
}
