import { getPmsClosedColumnIds, type PmsTaskColumnLike } from '@/lib/projects/pms-task-normalizer';
import {
  fetchPmsMyProjectSummary,
  fetchPmsProjectColumns,
  type PmsTaskItem,
} from '@/services/pms-api';

export type DashboardMyProjectSummary = {
  projectCount: number;
  inProgressCount: number;
};

const createEmptySummary = (projectCount = 0): DashboardMyProjectSummary => ({
  projectCount,
  inProgressCount: 0,
});

const extractUniqueProjectIds = (tasks: PmsTaskItem[]) => {
  return Array.from(new Set(tasks.map((task) => task.pmsId)));
};

const fetchProjectClosedColumnIds = async (pmsId: number) => {
  const columns = await fetchPmsProjectColumns(pmsId);

  return {
    pmsId,
    closedColumnIds: getPmsClosedColumnIds(columns as PmsTaskColumnLike[]),
  };
};

export async function fetchDashboardMyProjectSummary(): Promise<DashboardMyProjectSummary> {
  const myProjectSummary = await fetchPmsMyProjectSummary();
  if (myProjectSummary.tasks.length === 0) {
    return createEmptySummary(myProjectSummary.projectCount);
  }

  const uniqueProjectIds = extractUniqueProjectIds(myProjectSummary.tasks);
  const settled = await Promise.allSettled(uniqueProjectIds.map(fetchProjectClosedColumnIds));
  const closedColumnIdsByProject = new Map<number, Set<number>>();

  for (const result of settled) {
    if (result.status !== 'fulfilled') {
      continue;
    }

    closedColumnIdsByProject.set(result.value.pmsId, result.value.closedColumnIds);
  }

  if (closedColumnIdsByProject.size === 0) {
    const firstError = settled.find((result) => result.status === 'rejected');
    if (firstError && firstError.status === 'rejected') {
      throw firstError.reason;
    }
  }

  const inProgressCount = myProjectSummary.tasks.reduce((count, task) => {
    const closedColumnIds = closedColumnIdsByProject.get(task.pmsId);
    if (!closedColumnIds) {
      return count;
    }

    return closedColumnIds.has(task.statusColumnId ?? 0) ? count : count + 1;
  }, 0);

  return {
    projectCount: myProjectSummary.projectCount,
    inProgressCount,
  };
}
