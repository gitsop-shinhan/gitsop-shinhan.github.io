import type { TranslationValues } from 'next-intl';
import { buildProjectMilestoneBrowserTicketDetailPanelDataFromPms } from '@/components/projects/project-milestone-browser-screen/ticket-detail.model';
import type { ProjectMilestoneTicketDetailScreenData } from '@/components/projects/project-milestone-ticket-detail-screen/types';
import {
  fetchPmsTicketDetailResource,
  resolvePmsTaskRouteContext,
  type PmsTaskRouteContext,
  type PmsTicketDetailResource,
} from '@/services/pms-ticket-detail-api';

type TranslationFn = (key: string, values?: TranslationValues) => string;

type BuildProjectMilestoneTicketDetailScreenDataOptions = {
  detailResource?: PmsTicketDetailResource;
  detailError?: unknown;
  organizationCode: string;
  now: Date;
  resolvedUserById?: Map<string, {
    name: string;
    avatarSrc?: string;
  }>;
  tCommon: TranslationFn;
  tDetail: TranslationFn;
  tMilestoneDetail: TranslationFn;
  tNav: TranslationFn;
};

export const fetchProjectMilestoneTicketRouteContext = async (input: {
  routeTicketId: string;
  pmsId?: number;
  taskId?: number;
  mrInfoSeq?: number;
}): Promise<PmsTaskRouteContext | null> => {
  return resolvePmsTaskRouteContext(input);
};

export const fetchProjectMilestoneTicketDetailResource = async (
  routeContext: PmsTaskRouteContext,
): Promise<PmsTicketDetailResource> => {
  return fetchPmsTicketDetailResource(routeContext);
};

export const buildProjectMilestoneTicketDetailScreenData = ({
  detailResource,
  detailError,
  organizationCode,
  now,
  resolvedUserById,
  tCommon,
  tDetail,
  tMilestoneDetail,
  tNav,
}: BuildProjectMilestoneTicketDetailScreenDataOptions): ProjectMilestoneTicketDetailScreenData => {
  if (detailResource) {
    const panel = buildProjectMilestoneBrowserTicketDetailPanelDataFromPms({
      resource: detailResource,
      tDetail,
      tMilestoneDetail,
      tCommon,
      now,
      resolvedUserById,
    });

    return {
      breadcrumbItems: [
        { label: tNav('projects'), href: `/og/${organizationCode}/projects` },
        { label: tNav('taskList'), href: `/og/${organizationCode}/projects/tasks` },
        { label: panel.title },
      ],
      panel,
    };
  }

  return {
    breadcrumbItems: [
      { label: tNav('projects'), href: `/og/${organizationCode}/projects` },
      { label: tNav('taskList'), href: `/og/${organizationCode}/projects/tasks` },
    ],
    errorMessage: detailError instanceof Error
      ? detailError.message
      : tDetail('notFound'),
  };
};
