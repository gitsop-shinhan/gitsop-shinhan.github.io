import type { TranslationValues } from 'next-intl';
import type {
  ProjectMilestoneTicketFormScreenData,
  ProjectMilestoneTicketFormValues,
} from '@/components/projects/project-milestone-ticket-form-screen/types';
import type {
  MilestonePriority,
} from '@/lib/projects/milestone-model';
import {
  toNumberOrUndefined,
  normalizePmsAssigneeField,
  parsePmsAssigneeIds,
} from '@/lib/projects/pms-form-helpers';
import {
  normalizePmsTaskPriority,
  resolvePmsTaskPriorityCode,
} from '@/lib/projects/pms-task-normalizer';
import {
  buildMilestonePriorityToneOptions,
  buildMilestoneTicketTypeOptions,
  buildPmsTaskAssigneeOptions,
  buildPmsTaskColumnOptions,
} from '@/lib/projects/pms-task-options';
import { buildPmsTaskDetailPath } from '@/lib/projects/pms-ticket-route';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import {
  fetchPmsTicketDetailResource,
  resolvePmsTaskRouteContext,
  type PmsTaskRouteContext,
  type PmsTicketDetailResource,
} from '@/services/pms-ticket-detail-api';
import {
  updatePmsTask,
  type UpdatePmsTaskPayload,
  type PmsTaskItem,
} from '@/services/pms-api';

type TranslationFn = (key: string, values?: TranslationValues) => string;

export const fetchProjectMilestoneTicketEditRouteContext = async (input: {
  routeTicketId: string;
  pmsId?: number;
  taskId?: number;
  mrInfoSeq?: number;
}): Promise<PmsTaskRouteContext | null> => {
  return resolvePmsTaskRouteContext(input);
};

export const fetchProjectMilestoneTicketEditResource = async (
  routeContext: PmsTaskRouteContext,
): Promise<PmsTicketDetailResource> => {
  return fetchPmsTicketDetailResource(routeContext);
};

export const buildProjectMilestoneTicketEditScreenData = (input: {
  detailError?: unknown;
  detailLinkSearchParams: string;
  detailResource?: PmsTicketDetailResource;
  displayNameByUserId?: Map<string, string>;
  organizationCode: string;
  routeError?: unknown;
  tDetail: TranslationFn;
  tEdit: TranslationFn;
  tMilestoneDetail: TranslationFn;
  tNav: TranslationFn;
}): ProjectMilestoneTicketFormScreenData => {
  if (input.detailResource) {
    const { project, task, members, columns, routeContext } = input.detailResource;
    const priorityTone = normalizePmsTaskPriority(task.priority) as MilestonePriority;
    const sortedColumns = [...columns].sort((left, right) => left.orderNo - right.orderNo);
    const progressStatus = typeof task.statusColumnId === 'number'
      ? String(task.statusColumnId)
      : undefined;

    return {
      breadcrumbItems: [
        { label: input.tNav('projects'), href: `/og/${input.organizationCode}/projects` },
        { label: input.tNav('taskList'), href: `/og/${input.organizationCode}/projects/tasks` },
        {
          label: task.title || input.tDetail('titleFallback'),
          href: `${buildPmsTaskDetailPath(input.organizationCode, routeContext.taskId)}${input.detailLinkSearchParams}`,
        },
        { label: input.tEdit('title') },
      ],
      title: input.tEdit('title'),
      description: input.tEdit('description'),
      projectOptions: [
        {
          value: String(project.pmsId),
          label: project.pmsName || '-',
          secondaryLabel: project.pmsCode || undefined,
        },
      ],
      ticketTypeOptions: buildMilestoneTicketTypeOptions(input.tMilestoneDetail),
      progressStatusOptions: buildPmsTaskColumnOptions(sortedColumns),
      priorityOptions: buildMilestonePriorityToneOptions(input.tMilestoneDetail),
      assigneeOptions: buildPmsTaskAssigneeOptions(members, {
        displayNameByUserId: input.displayNameByUserId,
      }),
      initialValues: {
        projectId: String(project.pmsId),
        title: task.title,
        description: task.description ?? '',
        ticketType: normalizeProjectTaskTypeCode(task.type),
        progressStatus,
        priority: priorityTone,
        assigneeIds: parsePmsAssigneeIds(task.assigneeId),
      },
      disableProjectSelection: true,
      submitButtonLabel: input.tEdit('submitButtonLabel'),
      successMessage: input.tEdit('messages.submitSuccess'),
    };
  }

  const error = input.detailError ?? input.routeError;

  return {
    breadcrumbItems: [
      { label: input.tNav('projects'), href: `/og/${input.organizationCode}/projects` },
      { label: input.tNav('taskList'), href: `/og/${input.organizationCode}/projects/tasks` },
      { label: input.tEdit('title') },
    ],
    title: input.tEdit('title'),
    description: input.tEdit('description'),
    projectOptions: [],
    ticketTypeOptions: buildMilestoneTicketTypeOptions(input.tMilestoneDetail),
    progressStatusOptions: [],
    priorityOptions: buildMilestonePriorityToneOptions(input.tMilestoneDetail),
    assigneeOptions: [],
    disableProjectSelection: true,
    submitButtonLabel: input.tEdit('submitButtonLabel'),
    successMessage: input.tEdit('messages.submitSuccess'),
    errorMessage: error instanceof Error ? error.message : input.tEdit('notFound'),
  };
};

export const submitProjectMilestoneTicketEdit = async (input: {
  detailResource: PmsTicketDetailResource;
  values: ProjectMilestoneTicketFormValues;
  updateTask?: (payload: UpdatePmsTaskPayload) => Promise<PmsTaskItem>;
}) => {
  const { routeContext, task } = input.detailResource;
  const updateTask = input.updateTask ?? updatePmsTask;
  const nextPriority = input.values.priority ?? normalizePmsTaskPriority(task.priority);
  const nextStatusColumnId = toNumberOrUndefined(input.values.progressStatus) ?? task.statusColumnId;

  return updateTask({
    pmsId: routeContext.pmsId,
    taskId: routeContext.taskId,
    title: input.values.title,
    description: input.values.description ?? '',
    type: input.values.ticketType ?? task.type,
    priority: resolvePmsTaskPriorityCode(nextPriority),
    assigneeId: normalizePmsAssigneeField(input.values.assigneeIds, ''),
    milestoneId: task.milestoneId,
    statusColumnId: nextStatusColumnId,
    orderNo: task.orderNo,
    lastMovedAt: task.lastMovedAt,
  });
};
