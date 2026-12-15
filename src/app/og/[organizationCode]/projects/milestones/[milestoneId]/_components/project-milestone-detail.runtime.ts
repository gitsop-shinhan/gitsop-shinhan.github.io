import type { TranslationValues } from 'next-intl';
import { buildProjectMilestoneDetailScreenDataFromPms } from '@/components/projects/project-milestone-detail-screen/model';
import type { ProjectMilestoneDetailScreenData } from '@/components/projects/project-milestone-detail-screen/types';
import {
  fetchPmsMilestoneDetailResource,
  resolvePmsMilestoneRouteContext,
  type PmsMilestoneDetailResource,
  type PmsMilestoneRouteContext,
} from '@/services/pms-milestone-detail-api';

type TranslationFn = (key: string, values?: TranslationValues) => string;

export const fetchProjectMilestoneDetailRouteContext = async (input: {
  routeMilestoneId: string;
  pmsId?: number;
}): Promise<PmsMilestoneRouteContext | null> => {
  return resolvePmsMilestoneRouteContext(input);
};

export const fetchProjectMilestoneDetailResource = async (
  routeContext: PmsMilestoneRouteContext,
): Promise<PmsMilestoneDetailResource> => {
  return fetchPmsMilestoneDetailResource(routeContext);
};

export const buildProjectMilestoneDetailPageData = (input: {
  canManage: boolean;
  detailError?: unknown;
  detailResource?: PmsMilestoneDetailResource;
  milestoneId: string;
  now: Date;
  organizationCode: string;
  resolvedAssigneeMaps?: {
    displayNameByUserId?: Map<string, string>;
    avatarSrcByUserId?: Map<string, string>;
  };
  routeError?: unknown;
  tCommon: TranslationFn;
  tDetail: TranslationFn;
  tNav: TranslationFn;
}): ProjectMilestoneDetailScreenData => {
  if (input.detailResource) {
    const detailData = buildProjectMilestoneDetailScreenDataFromPms({
      resource: input.detailResource,
      milestoneId: String(input.detailResource.milestone.milestoneId || input.milestoneId),
      organizationCode: input.organizationCode,
      tNav: input.tNav,
      tDetail: input.tDetail,
      tCommon: input.tCommon,
      now: input.now,
      resolvedAssigneeMaps: input.resolvedAssigneeMaps,
    });

    return {
      ...detailData,
      canManage: input.canManage,
    };
  }

  const error = input.detailError ?? input.routeError;
  const errorMessage = error instanceof Error
    ? error.message
    : input.tDetail('notFound');

  return {
    breadcrumbItems: [
      { label: input.tNav('projects') },
      { label: input.tNav('milestones') },
    ],
    title: input.tDetail('titleFallback'),
    canManage: input.canManage,
    metaItems: [],
    progressPercent: 0,
    status: 'not_started',
    infoItems: [],
    description: '',
    ticketRows: [],
    errorMessage,
  };
};
