import type { TranslationValues } from 'next-intl';
import type {
  ProjectMilestoneFormScreenData,
  ProjectMilestoneFormValues,
} from '@/components/projects/project-milestone-form-screen/types';
import { toDateYmd } from '@/lib/projects/pms-form-helpers';
import { buildPmsMilestoneQueryString } from '@/lib/projects/pms-milestone-route';
import { buildPmsMilestoneProjectLabel } from '@/lib/projects/pms-milestone-runtime';
import {
  fetchPmsMilestoneDetailResource,
  resolvePmsMilestoneRouteContext,
  type PmsMilestoneDetailResource,
  type PmsMilestoneRouteContext,
} from '@/services/pms-milestone-detail-api';
import {
  updatePmsProjectMilestone,
  updatePmsTask,
} from '@/services/pms-api';

type TranslationFn = (key: string, values?: TranslationValues) => string;

const toTicketOptionValue = (projectId: string | number, ticketId: string | number) => {
  return `${String(projectId)}:${String(ticketId)}`;
};

const extractTaskIds = (ticketIds?: string[]) => {
  return Array.from(new Set((ticketIds ?? [])
    .map((ticketId) => {
      const [, taskId] = ticketId.split(':');
      const parsed = Number(taskId);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
    })
    .filter((taskId): taskId is number => typeof taskId === 'number')));
};

export const fetchProjectMilestoneEditRouteContext = async (input: {
  routeMilestoneId: string;
  pmsId?: number;
}): Promise<PmsMilestoneRouteContext | null> => {
  return resolvePmsMilestoneRouteContext(input);
};

export const fetchProjectMilestoneEditResource = async (
  routeContext: PmsMilestoneRouteContext,
): Promise<PmsMilestoneDetailResource> => {
  return fetchPmsMilestoneDetailResource(routeContext);
};

export const buildProjectMilestoneEditScreenData = (input: {
  detailError?: unknown;
  detailResource?: PmsMilestoneDetailResource;
  organizationCode: string;
  routeError?: unknown;
  tEdit: TranslationFn;
  tNav: TranslationFn;
}): ProjectMilestoneFormScreenData => {
  if (input.detailResource) {
    const { project, milestone, tasks } = input.detailResource;

    return {
      breadcrumbItems: [
        { label: input.tNav('projects'), href: `/og/${input.organizationCode}/projects` },
        { label: input.tNav('milestones'), href: `/og/${input.organizationCode}/projects/milestones` },
        {
          label: milestone.name,
          href: `/og/${input.organizationCode}/projects/milestones/${encodeURIComponent(String(milestone.milestoneId))}${buildPmsMilestoneQueryString({ pmsId: project.pmsId })}`,
        },
        { label: input.tEdit('title') },
      ],
      title: input.tEdit('title'),
      description: input.tEdit('description'),
      projectOptions: [
        {
          value: String(project.pmsId),
          label: buildPmsMilestoneProjectLabel(project),
          secondaryLabel: project.pmsCode,
        },
      ],
      ticketOptions: tasks.map((task) => ({
        value: toTicketOptionValue(project.pmsId, task.taskId),
        label: task.title || `TICKET-${String(task.taskId)}`,
        secondaryLabel: `TICKET-${String(task.taskId)}`,
      })),
      initialValues: {
        projectId: String(project.pmsId),
        name: milestone.name,
        description: milestone.description ?? '',
        ticketIds: tasks
          .filter((task) => task.milestoneId === milestone.milestoneId)
          .map((task) => toTicketOptionValue(project.pmsId, task.taskId)),
        startDate: milestone.startDate,
        endDate: milestone.endDate,
      },
      disableProjectSelection: true,
      showProjectRequiredMark: false,
      submitButtonLabel: input.tEdit('submitButtonLabel'),
      successMessage: input.tEdit('messages.submitSuccess'),
    };
  }

  const error = input.detailError ?? input.routeError;

  return {
    breadcrumbItems: [
      { label: input.tNav('projects'), href: `/og/${input.organizationCode}/projects` },
      { label: input.tNav('milestones'), href: `/og/${input.organizationCode}/projects/milestones` },
      { label: input.tEdit('title') },
    ],
    title: input.tEdit('title'),
    description: input.tEdit('description'),
    projectOptions: [],
    ticketOptions: [],
    disableProjectSelection: true,
    showProjectRequiredMark: false,
    submitButtonLabel: input.tEdit('submitButtonLabel'),
    successMessage: input.tEdit('messages.submitSuccess'),
    errorMessage: error instanceof Error ? error.message : input.tEdit('notFound'),
  };
};

export const submitProjectMilestoneEdit = async (input: {
  detailResource: PmsMilestoneDetailResource;
  values: ProjectMilestoneFormValues;
}) => {
  const { project, milestone, tasks } = input.detailResource;
  const pmsId = project.pmsId;
  const numericMilestoneId = milestone.milestoneId;
  const existingTaskIds = tasks
    .filter((task) => task.milestoneId === numericMilestoneId)
    .map((task) => task.taskId);
  const requestedTaskIds = extractTaskIds(input.values.ticketIds);
  const addedTaskIds = requestedTaskIds.filter((taskId) => !existingTaskIds.includes(taskId));
  const removedTaskIds = existingTaskIds.filter((taskId) => !requestedTaskIds.includes(taskId));

  await updatePmsProjectMilestone({
    pmsId,
    milestoneId: numericMilestoneId,
    name: input.values.name,
    description: input.values.description ?? '',
    startDate: toDateYmd(input.values.startDate),
    endDate: toDateYmd(input.values.endDate),
    statusColumnId: milestone.statusColumnId,
  });

  await Promise.all([
    ...addedTaskIds.map(async (taskId) => {
      await updatePmsTask({
        pmsId,
        taskId,
        milestoneId: numericMilestoneId,
      });
    }),
    ...removedTaskIds.map(async (taskId) => {
      await updatePmsTask({
        pmsId,
        taskId,
        milestoneId: null,
      });
    }),
  ]);

  return {
    milestoneId: numericMilestoneId,
    pmsId,
  };
};
