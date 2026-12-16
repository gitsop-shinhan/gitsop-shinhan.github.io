import { clientFeedback } from '@/i18n/client-feedback';
import {
  fetchPmsProjectColumns,
  fetchPmsProjectDetail,
  fetchPmsProjectMembers,
  fetchPmsProjectMilestoneDetail,
  fetchPmsProjectMilestones,
  fetchPmsProjects,
  fetchPmsProjectTasks,
  type PmsKanbanColumnItem,
  type PmsMilestoneItem,
  type PmsProjectItem,
  type PmsProjectMemberItem,
  type PmsTaskItem,
} from '@/services/pms-api';

export type PmsMilestoneRouteContext = {
  pmsId: number;
  milestoneId: number;
};

export type PmsMilestoneProjectResource = {
  project: PmsProjectItem;
  members: PmsProjectMemberItem[];
  milestones: PmsMilestoneItem[];
  tasks: PmsTaskItem[];
  columns: PmsKanbanColumnItem[];
};

export type PmsMilestoneDetailResource = PmsMilestoneProjectResource & {
  routeContext: PmsMilestoneRouteContext;
  milestone: PmsMilestoneItem;
};

const milestoneProjectIdCache = new Map<number, number>();

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

export async function fetchPmsMilestoneProjectResource(
  pmsId: number,
): Promise<PmsMilestoneProjectResource> {
  const numericPmsId = toPositiveInteger(pmsId);
  if (!numericPmsId) {
    throw new Error(clientFeedback('projectId'));
  }

  const [project, members, milestones, tasks, columns] = await Promise.all([
    fetchPmsProjectDetail(numericPmsId),
    fetchPmsProjectMembers(numericPmsId),
    fetchPmsProjectMilestones(numericPmsId),
    fetchPmsProjectTasks(numericPmsId),
    fetchPmsProjectColumns(numericPmsId),
  ]);

  milestones.forEach((milestone) => {
    if (milestone.milestoneId > 0) {
      milestoneProjectIdCache.set(milestone.milestoneId, numericPmsId);
    }
  });

  return {
    project,
    members,
    milestones,
    tasks,
    columns,
  };
}

export async function resolvePmsMilestoneRouteContext(input: {
  routeMilestoneId: string;
  pmsId?: number;
}): Promise<PmsMilestoneRouteContext | null> {
  const explicitPmsId = toPositiveInteger(input.pmsId);
  const explicitMilestoneId = toPositiveInteger(input.routeMilestoneId);

  if (explicitPmsId && explicitMilestoneId) {
    milestoneProjectIdCache.set(explicitMilestoneId, explicitPmsId);
    return {
      pmsId: explicitPmsId,
      milestoneId: explicitMilestoneId,
    };
  }

  if (!explicitMilestoneId) {
    return null;
  }

  const cachedPmsId = milestoneProjectIdCache.get(explicitMilestoneId);
  if (cachedPmsId) {
    return {
      pmsId: cachedPmsId,
      milestoneId: explicitMilestoneId,
    };
  }

  const projects = (await fetchPmsProjects('APPROVED'))
    .filter((project) => project.pmsId > 0)
    .sort((left, right) => right.pmsId - left.pmsId);

  const matches = await Promise.allSettled(projects.map(async (project) => {
    const milestones = await fetchPmsProjectMilestones(project.pmsId);
    if (!milestones.some((milestone) => milestone.milestoneId === explicitMilestoneId)) {
      return null;
    }

    return {
      pmsId: project.pmsId,
      milestoneId: explicitMilestoneId,
    } satisfies PmsMilestoneRouteContext;
  }));

  for (const result of matches) {
    if (result.status !== 'fulfilled' || !result.value) {
      continue;
    }

    milestoneProjectIdCache.set(result.value.milestoneId, result.value.pmsId);
    return result.value;
  }

  return null;
}

export async function fetchPmsMilestoneDetailResource(
  routeContext: PmsMilestoneRouteContext,
): Promise<PmsMilestoneDetailResource> {
  const [projectResource, milestone] = await Promise.all([
    fetchPmsMilestoneProjectResource(routeContext.pmsId),
    fetchPmsProjectMilestoneDetail(routeContext.pmsId, routeContext.milestoneId),
  ]);

  const milestones = projectResource.milestones.some((item) => item.milestoneId === milestone.milestoneId)
    ? projectResource.milestones.map((item) => (item.milestoneId === milestone.milestoneId ? milestone : item))
    : [...projectResource.milestones, milestone];

  milestoneProjectIdCache.set(milestone.milestoneId, routeContext.pmsId);

  return {
    routeContext,
    ...projectResource,
    milestones,
    milestone,
  };
}
