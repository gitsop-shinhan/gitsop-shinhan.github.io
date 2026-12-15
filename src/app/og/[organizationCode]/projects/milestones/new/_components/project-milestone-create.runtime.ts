import type { TranslationValues } from 'next-intl';
import type {
  ProjectMilestoneFormScreenData,
  ProjectMilestoneFormValues,
} from '@/components/projects/project-milestone-form-screen/types';
import {
  createPmsProjectMilestone,
  fetchPmsProjectTasks,
  fetchPmsProjects,
  type PmsProjectRequestItem,
  updatePmsTask,
} from '@/services/pms-api';
import { buildPmsMilestoneProjectLabel } from '@/lib/projects/pms-milestone-runtime';
import { toDateYmd } from '@/lib/projects/pms-form-helpers';

type TranslationFn = (key: string, values?: TranslationValues) => string;

const toTicketOptionValue = (projectId: number, taskId: number) => `${String(projectId)}:${String(taskId)}`;

const extractTaskIds = (ticketIds?: string[]) => {
  return Array.from(new Set((ticketIds ?? [])
    .map((ticketId) => {
      const [, taskId] = ticketId.split(':');
      const parsed = Number(taskId);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
    })
    .filter((taskId): taskId is number => typeof taskId === 'number')));
};

export const fetchProjectMilestoneCreateProjects = async () => {
  return fetchPmsProjects('APPROVED');
};

export const fetchProjectMilestoneCreateTasks = async (pmsId: number) => {
  return fetchPmsProjectTasks(pmsId);
};

export const buildProjectMilestoneCreateApprovedProjects = (projects: PmsProjectRequestItem[]) => {
  return projects
    .filter((project) => project.pmsId > 0)
    .sort((left, right) => right.pmsId - left.pmsId);
};

export const buildProjectMilestoneCreateScreenData = (input: {
  approvedProjects: PmsProjectRequestItem[];
  defaultEndDate: ProjectMilestoneFormValues['endDate'];
  defaultStartDate: ProjectMilestoneFormValues['startDate'];
  effectiveProjectId?: number;
  errorMessage?: string;
  organizationCode: string;
  projectTasks: Awaited<ReturnType<typeof fetchPmsProjectTasks>>;
  tCreate: TranslationFn;
  tNav: TranslationFn;
}): ProjectMilestoneFormScreenData => {
  return {
    breadcrumbItems: [
      { label: input.tNav('projects'), href: `/og/${input.organizationCode}/projects` },
      { label: input.tNav('milestones'), href: `/og/${input.organizationCode}/projects/milestones` },
      { label: input.tCreate('title') },
    ],
    title: input.tCreate('title'),
    description: input.tCreate('description'),
    projectOptions: input.approvedProjects.map((project) => ({
      value: String(project.pmsId),
      label: buildPmsMilestoneProjectLabel(project),
      secondaryLabel: project.pmsCode,
    })),
    ticketOptions: input.projectTasks.map((task) => ({
      value: toTicketOptionValue(task.pmsId, task.taskId),
      label: task.title || `TICKET-${String(task.taskId)}`,
      secondaryLabel: `TICKET-${String(task.taskId)}`,
    })),
    initialValues: {
      projectId: input.effectiveProjectId ? String(input.effectiveProjectId) : undefined,
      ticketIds: [],
      startDate: input.defaultStartDate,
      endDate: input.defaultEndDate,
    },
    submitButtonLabel: input.tCreate('submitButtonLabel'),
    successMessage: input.tCreate('messages.submitSuccess'),
    errorMessage: input.errorMessage,
  };
};

export const submitProjectMilestoneCreate = async (input: {
  effectiveProjectId?: number;
  tCreate: TranslationFn;
  values: ProjectMilestoneFormValues;
}) => {
  const pmsId = Number(input.values.projectId) > 0
    ? Number(input.values.projectId)
    : input.effectiveProjectId;
  if (!pmsId) {
    throw new Error(input.tCreate('validation.projectRequired'));
  }

  const createdMilestone = await createPmsProjectMilestone({
    pmsId,
    name: input.values.name,
    description: input.values.description ?? '',
    startDate: toDateYmd(input.values.startDate),
    endDate: toDateYmd(input.values.endDate),
  });

  const taskIds = extractTaskIds(input.values.ticketIds);
  await Promise.all(
    taskIds.map(async (taskId) => {
      await updatePmsTask({
        pmsId,
        taskId,
        milestoneId: createdMilestone.milestoneId,
      });
    }),
  );

  return {
    milestoneId: createdMilestone.milestoneId,
    pmsId,
  };
};
