import { resolveProjectOptionLabel } from '../projects/project-display.ts';

type ActivityMilestoneTaskSource = {
  object?: string;
  taskId?: string | number | null;
};

export type ActivityMilestoneTemplateLabelMaps = {
  pmsProjectIdsByTaskId: Record<number, number>;
  pmsLabelsByTaskId: Record<number, string>;
  milestoneLabelsByTaskId: Record<number, string>;
  milestoneIdsByTaskId: Record<number, number>;
};

type MilestoneTemplateLabelDeps = {
  fetchTaskDetailByTaskId?: (taskId: number) => Promise<{
    taskId: number;
    pmsId: number;
    milestoneId?: number;
  }>;
  fetchProjectDetail?: (pmsId: number) => Promise<{
    pmsId: number;
    pmsName?: string;
    pmsCode?: string;
  }>;
  fetchProjectMilestoneDetail?: (pmsId: number, milestoneId: number) => Promise<{
    pmsId: number;
    milestoneId: number;
    name: string;
  }>;
};

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const normalizeObject = (value?: string) => String(value ?? '').trim().toUpperCase();

export const isMilestoneActivityObject = (value?: string) => normalizeObject(value) === 'MILESTONE';

export const collectMilestoneTaskIds = (
  activityList: ActivityMilestoneTaskSource[],
) => {
  const ids = new Set<number>();

  activityList.forEach((item) => {
    if (!isMilestoneActivityObject(item.object)) {
      return;
    }

    const taskId = toPositiveInteger(item.taskId);
    if (taskId) {
      ids.add(taskId);
    }
  });

  return [...ids];
};

export const fetchMilestoneTemplateLabelMapsByTaskIds = async (
  taskIds: number[],
  deps: MilestoneTemplateLabelDeps = {},
): Promise<ActivityMilestoneTemplateLabelMaps> => {
  const uniqueTaskIds = [...new Set(taskIds.filter((taskId) => Number.isFinite(taskId) && taskId > 0))];
  const pmsApi = (
    deps.fetchTaskDetailByTaskId
    && deps.fetchProjectDetail
    && deps.fetchProjectMilestoneDetail
  )
    ? null
    : await import('../../services/pms-api.ts');
  const fetchTaskDetailByTaskId = deps.fetchTaskDetailByTaskId ?? pmsApi?.fetchPmsTaskDetailByTaskId;
  const fetchProjectDetail = deps.fetchProjectDetail ?? pmsApi?.fetchPmsProjectDetail;
  const fetchProjectMilestoneDetail = deps.fetchProjectMilestoneDetail ?? pmsApi?.fetchPmsProjectMilestoneDetail;

  if (uniqueTaskIds.length === 0) {
    return {
      pmsProjectIdsByTaskId: {},
      pmsLabelsByTaskId: {},
      milestoneLabelsByTaskId: {},
      milestoneIdsByTaskId: {},
    };
  }

  if (!fetchTaskDetailByTaskId || !fetchProjectDetail || !fetchProjectMilestoneDetail) {
    throw new Error('Milestone template label fetchers are not available.');
  }

  const taskResults = await Promise.all(uniqueTaskIds.map(async (taskId) => {
    try {
      return [taskId, await fetchTaskDetailByTaskId(taskId)] as const;
    } catch {
      return [taskId, null] as const;
    }
  }));

  const taskEntries = taskResults.filter((
    entry,
  ): entry is readonly [number, { taskId: number; pmsId: number; milestoneId?: number }] => Boolean(entry[1]));
  const taskByTaskId = new Map(taskEntries);
  const uniquePmsIds = [...new Set(
    [...taskByTaskId.values()]
      .map((task) => toPositiveInteger(task?.pmsId))
      .filter((value): value is number => typeof value === 'number'),
  )];

  const projectResults = await Promise.all(uniquePmsIds.map(async (pmsId) => {
    try {
      return [pmsId, await fetchProjectDetail(pmsId)] as const;
    } catch {
      return [pmsId, null] as const;
    }
  }));
  const projectByPmsId = new Map(projectResults);

  const milestonePairs = [...new Set(
    [...taskByTaskId.values()]
      .map((task) => {
        const pmsId = toPositiveInteger(task?.pmsId);
        const milestoneId = toPositiveInteger(task?.milestoneId);
        return pmsId && milestoneId ? `${String(pmsId)}:${String(milestoneId)}` : '';
      })
      .filter(Boolean),
  )];

  const milestoneResults = await Promise.all(milestonePairs.map(async (pair) => {
    const [pmsIdText, milestoneIdText] = pair.split(':');
    const pmsId = Number(pmsIdText);
    const milestoneId = Number(milestoneIdText);

    try {
      return [pair, await fetchProjectMilestoneDetail(pmsId, milestoneId)] as const;
    } catch {
      return [pair, null] as const;
    }
  }));
  const milestoneByPair = new Map(milestoneResults);

  const pmsLabelsByTaskId: Record<number, string> = {};
  const pmsProjectIdsByTaskId: Record<number, number> = {};
  const milestoneLabelsByTaskId: Record<number, string> = {};
  const milestoneIdsByTaskId: Record<number, number> = {};

  taskByTaskId.forEach((task, taskId) => {
    const pmsId = toPositiveInteger(task.pmsId);
    const milestoneId = toPositiveInteger(task.milestoneId);
    const project = pmsId ? projectByPmsId.get(pmsId) : null;
    const milestone = pmsId && milestoneId
      ? milestoneByPair.get(`${String(pmsId)}:${String(milestoneId)}`)
      : null;

    if (pmsId) {
      pmsProjectIdsByTaskId[taskId] = pmsId;
      pmsLabelsByTaskId[taskId] = project
        ? resolveProjectOptionLabel(project)
        : `PMS-${String(pmsId)}`;
    }

    if (milestoneId) {
      milestoneIdsByTaskId[taskId] = milestoneId;
      milestoneLabelsByTaskId[taskId] = milestone?.name?.trim() || `ML-${String(milestoneId)}`;
    }
  });

  return {
    pmsProjectIdsByTaskId,
    pmsLabelsByTaskId,
    milestoneLabelsByTaskId,
    milestoneIdsByTaskId,
  };
};

export const resolveActivityMilestoneTemplateLabels = (
  item: ActivityMilestoneTaskSource,
  maps: ActivityMilestoneTemplateLabelMaps,
) => {
  if (!isMilestoneActivityObject(item.object)) {
    return {};
  }

  const taskId = toPositiveInteger(item.taskId);
  if (!taskId) {
    return {
      pmsLabel: '-',
      milestoneLabel: '-',
    };
  }

  const milestoneId = maps.milestoneIdsByTaskId[taskId];

  return {
    taskId,
    milestoneId,
    pmsLabel: maps.pmsLabelsByTaskId[taskId]?.trim() || '-',
    milestoneLabel: maps.milestoneLabelsByTaskId[taskId]?.trim() || (milestoneId ? `ML-${String(milestoneId)}` : '-'),
  };
};
