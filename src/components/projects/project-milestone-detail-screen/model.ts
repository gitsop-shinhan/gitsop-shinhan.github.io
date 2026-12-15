import {
  getMilestoneAssigneeLabel,
} from '@/lib/projects/milestone-model';
import { buildProjectDetailMetaItems } from '@/lib/projects/project-detail-meta';
import { buildPmsMilestoneSummaries } from '@/lib/projects/pms-milestone-runtime';
import type { TranslationValues } from 'next-intl';
import type { PmsMilestoneDetailResource, PmsMilestoneProjectResource } from '@/services/pms-milestone-detail-api';
import type { ProjectMilestoneDetailScreenData } from './types';

type TranslationFn = (key: string, values?: TranslationValues) => string;

type BuildProjectMilestoneDetailScreenDataFromPmsOptions = {
  resource: PmsMilestoneProjectResource | PmsMilestoneDetailResource;
  milestoneId: string;
  organizationCode: string;
  tNav: TranslationFn;
  tDetail: TranslationFn;
  tCommon: TranslationFn;
  now?: Date;
  resolvedAssigneeMaps?: {
    displayNameByUserId?: Map<string, string>;
    avatarSrcByUserId?: Map<string, string>;
  };
};

export const buildProjectMilestoneDetailScreenDataFromPms = ({
  resource,
  milestoneId,
  organizationCode,
  tNav,
  tDetail,
  tCommon,
  now = new Date(),
  resolvedAssigneeMaps,
}: BuildProjectMilestoneDetailScreenDataFromPmsOptions): ProjectMilestoneDetailScreenData => {
  const summaries = buildPmsMilestoneSummaries(resource, now, resolvedAssigneeMaps);
  const summary = summaries.find((item) => item.milestone.id === milestoneId);

  if (!summary) {
    return {
      breadcrumbItems: [
        { label: tNav('projects') },
        { label: tNav('milestones') },
      ],
      title: tDetail('titleFallback'),
      metaItems: [],
      progressPercent: 0,
      status: 'not_started',
      infoItems: [],
      description: '',
      ticketRows: [],
      errorMessage: tDetail('notFound'),
    };
  }

  return {
    breadcrumbItems: [
      { label: tNav('projects'), href: `/og/${organizationCode}/projects` },
      { label: tNav('milestones'), href: `/og/${organizationCode}/projects/milestones` },
      { label: summary.milestone.name },
    ],
    title: summary.milestone.name,
    metaItems: buildProjectDetailMetaItems({
      createdByName: summary.milestone.authorName,
      createdAt: summary.milestone.createdAt,
      updatedAt: summary.milestone.updatedAt,
      tCommon,
      tDetail,
    }),
    progressPercent: summary.progressPercent,
    status: summary.status,
    infoItems: [
      { label: tDetail('info.startDate'), value: summary.milestone.startDate, tone: 'secondary' },
      { label: tDetail('info.endDate'), value: summary.milestone.endDate, tone: 'secondary' },
      { label: tDetail('info.project'), value: summary.project.name },
    ],
    description: summary.milestone.description,
    ticketRows: summary.tickets.map((ticket) => ({
      key: ticket.id,
      ticketId: ticket.id,
      code: ticket.code,
      title: ticket.title,
      type: ticket.type,
      priority: ticket.priority,
      progressStatus: ticket.progressStatus,
      statusColumnId: ticket.statusColumnId,
      progressBoardName: ticket.statusColumnName,
      assigneeLabel: getMilestoneAssigneeLabel([ticket]),
      assigneeCount: ticket.assigneeNames.length,
      assigneeAvatarSrc: ticket.assigneeAvatarSrc,
    })),
  };
};
