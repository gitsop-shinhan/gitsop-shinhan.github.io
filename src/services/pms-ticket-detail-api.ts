import { clientFeedback } from '@/i18n/client-feedback';
import type { QueryClient } from '@tanstack/react-query';
import {
  collectActivityLatestReviewTargets,
  overlayActivityLatestReviewComments,
  type ActivityLatestReviewItem,
} from '@/lib/activity/latest-review-comments';
import {
  collectMilestoneTaskIds,
  fetchMilestoneTemplateLabelMapsByTaskIds,
  resolveActivityMilestoneTemplateLabels,
} from '@/lib/activity/milestone-template-labels';
import { enrichActivityListWithResolvedUsers } from '@/lib/activity/user-enrichment';
import {
  collectActivityRequiredApis,
  mapActivityListToReviewData,
  type ActivityCommitInfo,
  type ActivityListItem,
  type ActivityPipelineInfo,
  type ActivitySecurityPipelineInfo,
} from '@/lib/activity/review-threads';
import { toText } from '@/lib/normalizers/primitive';
import type { ReviewThread } from '@/types/review';
import {
  getApiClient,
  getBuildPipelineProjectId,
  getGitProjectsMergeReviews,
  getGitProjectsProjectIdMergeRequestsRequestIdCommits,
  getUserActivity,
  postUserActivityTaskId,
} from '@/services/apis';
import {
  fetchPmsProjectColumns,
  fetchPmsProjectDetail,
  fetchPmsProjectMembers,
  fetchPmsProjectMilestones,
  fetchPmsProjects,
  fetchPmsProjectTaskDetail,
  fetchPmsProjectTasks,
  type PmsKanbanColumnItem,
  type PmsMilestoneItem,
  type PmsProjectItem,
  type PmsProjectMemberItem,
  type PmsTaskItem,
} from '@/services/pms-api';
import { resolveLinkedTicketSummaryLabel } from '@/lib/merge-requests/linked-ticket-summary-label';
import { resolveProjectOptionLabel } from '@/lib/projects/project-display';
import { resolveUserActivityList } from '@/services/user-activity-list';

export type PmsTicketActivityData = {
  threads: ReviewThread[];
  inlineDiffContextByThreadId: Record<number, {
    oldCode: string;
    newCode: string;
  }>;
};

export type PmsTaskRouteContext = {
  pmsId: number;
  taskId: number;
  mrInfoSeq?: number;
};

export type PmsTicketDetailResource = {
  routeContext: PmsTaskRouteContext;
  project: PmsProjectItem;
  task: PmsTaskItem;
  members: PmsProjectMemberItem[];
  milestones: PmsMilestoneItem[];
  tasks: PmsTaskItem[];
  columns: PmsKanbanColumnItem[];
  activity: PmsTicketActivityData;
};

export type PmsTicketDetailProjectResource = Pick<
  PmsTicketDetailResource,
  'project' | 'members' | 'milestones' | 'tasks' | 'columns'
>;

const EMPTY_ACTIVITY: PmsTicketActivityData = {
  threads: [],
  inlineDiffContextByThreadId: {},
};

const taskRouteContextCache = new Map<number, PmsTaskRouteContext>();

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const normalizeTaskIdFromRoute = (routeTicketId: string) => {
  const trimmed = routeTicketId.trim();
  if (!trimmed) {
    return undefined;
  }
  return toPositiveInteger(trimmed);
};

const resolveLatestPipeline = (pipelines: Array<{
  id?: number | string;
  status?: string;
  ref?: string;
}>): ActivityPipelineInfo | undefined => {
  const latest = [...pipelines].sort((left, right) => Number(right.id ?? 0) - Number(left.id ?? 0))[0];
  if (!latest) {
    return undefined;
  }

  return {
    id: toText(latest.id) ?? undefined,
    status: toText(latest.status) ?? undefined,
    ref: toText(latest.ref) ?? undefined,
  };
};

const resolveLatestSecurityPipeline = (pipelines: Array<{
  builds?: Array<{
    id?: string;
    result?: string;
    inProgress?: boolean;
  }>;
}>): ActivitySecurityPipelineInfo | undefined => {
  const builds = pipelines.flatMap((pipeline) => pipeline.builds ?? []);
  const latestBuild = [...builds].sort((left, right) => Number(right.id ?? 0) - Number(left.id ?? 0))[0];
  if (!latestBuild) {
    return undefined;
  }

  return {
    buildId: toText(latestBuild.id) ?? undefined,
    status: latestBuild.inProgress ? 'running' : toText(latestBuild.result) ?? undefined,
  };
};

export const postPmsTicketComment = async (input: {
  queryClient: QueryClient;
  pmsId: number;
  threadId?: number | null;
  taskId: number;
  message: string;
}) => {
  const taskId = toPositiveInteger(input.taskId);
  const message = toText(input.message)?.trim() ?? '';

  if (!taskId) {
    throw new Error('Invalid taskId');
  }

  if (!message) {
    throw new Error('Invalid ticket comment message');
  }

  const client = getApiClient();
  const response = await postUserActivityTaskId(client, {
    pathParams: {
      taskId: String(taskId),
    },
    body: {
      message,
      ...(input.threadId ? { parentId: input.threadId } : {}),
    },
  });

  const resultCode = Number(response?.resultCode);
  if (Number.isFinite(resultCode) && resultCode !== 200) {
    const resultMessage = toText(response?.resultMessage) ?? '';
    throw new Error(resultMessage || clientFeedback('ticketComment'));
  }

  const { queryClient, pmsId } = input;
  await Promise.all([
    ['pms-project-ticket-activity', taskId],
    ['pms-project-tasks', pmsId],
    ['pms-milestones', 'ticket-detail', pmsId],
    ['pms-milestone-ticket-detail', 'detail', pmsId, taskId],
    ['dashboardUserActivity'],
    ['dashboardUserActivityFeed'],
  ].map(queryKey => queryClient.invalidateQueries({ queryKey })));
};

export const fetchPmsTicketActivityData = async (input: {
  taskId: number;
  project?: PmsProjectItem;
  task?: PmsTaskItem;
}): Promise<PmsTicketActivityData> => {
  const taskId = toPositiveInteger(input.taskId);
  if (!taskId) {
    return EMPTY_ACTIVITY;
  }

  const client = getApiClient();

  try {
    const activityResponse = await getUserActivity(client, {
      pathParams: {},
      query: {
        taskId: String(taskId),
        page: '1',
        pageSize: '200',
      },
    });

    const activityList = resolveUserActivityList<ActivityListItem>(activityResponse);
    if (activityList.length === 0) {
      return EMPTY_ACTIVITY;
    }

    const resolvedMrProjectId = activityList.reduce<number | undefined>((acc, item) => {
      return acc ?? toPositiveInteger(item.projectId);
    }, undefined);
    const resolvedMrInfoSeq = activityList.reduce<string>((acc, item) => {
      if (acc) {
        return acc;
      }
      return toText(item.comments?.mrInfoSeq) || toText(item.mrInfoSeq) || '';
    }, '');

    const activityReviewRefreshTargets = collectActivityLatestReviewTargets(
      activityList,
    );

    const latestReviewsByMrInfoSeq = Object.fromEntries(
      await Promise.all(
        activityReviewRefreshTargets.map(async (targetMrInfoSeq) => {
          try {
            const reviewsResponse = await getGitProjectsMergeReviews(client, {
              pathParams: {},
              query: {
                mrInfoSeq: targetMrInfoSeq,
                page: '1',
                perPage: '9999',
              },
            });

            return [
              targetMrInfoSeq,
              (reviewsResponse?.result?.mrReviews ?? []) as ActivityLatestReviewItem[],
            ] as const;
          } catch {
            return [targetMrInfoSeq, [] as ActivityLatestReviewItem[]] as const;
          }
        }),
      ),
    );

    const activityListWithLatestReviewComments = overlayActivityLatestReviewComments(
      activityList,
      latestReviewsByMrInfoSeq,
    );

    const activityListWithResolvedUsers = await enrichActivityListWithResolvedUsers(
      activityListWithLatestReviewComments,
    );
    const milestoneLabelMaps = await fetchMilestoneTemplateLabelMapsByTaskIds(
      collectMilestoneTaskIds(activityListWithResolvedUsers),
    );

    const requiredApis = collectActivityRequiredApis(activityListWithResolvedUsers);
    let activityCommits: ActivityCommitInfo[] | undefined;
    let latestPipeline: ActivityPipelineInfo | undefined;
    let latestSecurityPipeline: ActivitySecurityPipelineInfo | undefined;

    if (requiredApis.includes('mrCommits') && resolvedMrProjectId && resolvedMrInfoSeq) {
      try {
        const commitsResponse = await getGitProjectsProjectIdMergeRequestsRequestIdCommits(client, {
          pathParams: {
            projectId: resolvedMrProjectId,
            requestId: Number(resolvedMrInfoSeq),
          },
        });
        activityCommits = (commitsResponse?.result?.commits ?? []) as ActivityCommitInfo[];
      } catch {
        activityCommits = undefined;
      }
    }

    if (requiredApis.includes('pipelines') && resolvedMrProjectId) {
      try {
        const pipelineResponse = await getBuildPipelineProjectId(client, {
          pathParams: { projectId: resolvedMrProjectId },
        });
        latestPipeline = resolveLatestPipeline(
          (pipelineResponse?.result?.pipeline ?? []) as Array<{
            id?: number | string;
            status?: string;
            ref?: string;
          }>,
        );
      } catch {
        latestPipeline = undefined;
      }
    }

    if (requiredApis.includes('securityPipeline') && resolvedMrProjectId) {
      try {
        const securityResponse = await client.request<{
          result?: {
            pipeline?: Array<{
              builds?: Array<{
                id?: string;
                result?: string;
                inProgress?: boolean;
              }>;
            }>;
          };
        }>({
          method: 'GET',
          url: `/mngt/sec/pipeline/${resolvedMrProjectId}`,
        });

        latestSecurityPipeline = resolveLatestSecurityPipeline(
          securityResponse.data?.result?.pipeline ?? [],
        );
      } catch {
        latestSecurityPipeline = undefined;
      }
    }

    // The activity API pages newest first. Show the latest ticket comment next to the editor.
    const mapped = mapActivityListToReviewData([...activityListWithResolvedUsers].reverse(), {
      context: {
        fallbackMrInfoSeq: '',
        projectId: resolvedMrProjectId,
        projectLabel: input.project ? resolveProjectOptionLabel(input.project) : undefined,
        pmsLabel: input.project ? resolveProjectOptionLabel(input.project) : undefined,
        ticketLabel: input.task ? resolveLinkedTicketSummaryLabel({
          taskTitle: input.task.title,
          taskId: input.task.taskId,
        }) : undefined,
        taskId: input.task?.taskId,
        commits: activityCommits,
        latestPipeline,
        latestSecurityPipeline,
      },
      resolveContext: (item) => resolveActivityMilestoneTemplateLabels(item, milestoneLabelMaps),
    });

    return {
      threads: mapped.threads,
      inlineDiffContextByThreadId: {},
    };
  } catch {
    return EMPTY_ACTIVITY;
  }
};

export const createPmsTicketDetailResource = (input: {
  routeContext: PmsTaskRouteContext;
  projectResource: PmsTicketDetailProjectResource;
  task: PmsTaskItem;
  activity: PmsTicketActivityData;
}): PmsTicketDetailResource => {
  const resolvedRouteContext = {
    pmsId: input.routeContext.pmsId,
    taskId: input.task.taskId,
    mrInfoSeq: input.task.mrInfoSeq ?? input.routeContext.mrInfoSeq,
  } satisfies PmsTaskRouteContext;

  taskRouteContextCache.set(input.task.taskId, resolvedRouteContext);

  return {
    routeContext: resolvedRouteContext,
    ...input.projectResource,
    task: input.task,
    activity: input.activity,
  };
};

export async function resolvePmsTaskRouteContext(input: {
  routeTicketId: string;
  pmsId?: number;
  taskId?: number;
  mrInfoSeq?: number;
}): Promise<PmsTaskRouteContext | null> {
  const explicitPmsId = toPositiveInteger(input.pmsId);
  const explicitTaskId = toPositiveInteger(input.taskId) ?? normalizeTaskIdFromRoute(input.routeTicketId);
  const explicitMrInfoSeq = toPositiveInteger(input.mrInfoSeq);

  if (explicitPmsId && explicitTaskId) {
    const routeContext = {
      pmsId: explicitPmsId,
      taskId: explicitTaskId,
      mrInfoSeq: explicitMrInfoSeq,
    } satisfies PmsTaskRouteContext;
    taskRouteContextCache.set(explicitTaskId, routeContext);
    return {
      ...routeContext,
    };
  }

  if (!explicitTaskId) {
    return null;
  }

  const cachedRouteContext = taskRouteContextCache.get(explicitTaskId);
  if (cachedRouteContext) {
    return {
      ...cachedRouteContext,
      mrInfoSeq: cachedRouteContext.mrInfoSeq ?? explicitMrInfoSeq,
    };
  }

  const projects = (await fetchPmsProjects())
    .filter((project) => project.pmsId > 0)
    .sort((left, right) => right.pmsId - left.pmsId);

  const matches = await Promise.allSettled(projects.map(async (project) => {
    const tasks = await fetchPmsProjectTasks(project.pmsId);
    const matchedTask = tasks.find((task) => task.taskId === explicitTaskId);
    if (!matchedTask) {
      return null;
    }

    return {
      pmsId: project.pmsId,
      taskId: matchedTask.taskId,
      mrInfoSeq: matchedTask.mrInfoSeq ?? explicitMrInfoSeq,
    } satisfies PmsTaskRouteContext;
  }));

  for (const result of matches) {
    if (result.status !== 'fulfilled' || !result.value) {
      continue;
    }

    taskRouteContextCache.set(result.value.taskId, result.value);
    return result.value;
  }

  return null;
}

export async function fetchPmsTicketDetailResource(
  routeContext: PmsTaskRouteContext,
): Promise<PmsTicketDetailResource> {
  const [project, task, members, milestones, tasks, columns] = await Promise.all([
    fetchPmsProjectDetail(routeContext.pmsId),
    fetchPmsProjectTaskDetail(routeContext.pmsId, routeContext.taskId),
    fetchPmsProjectMembers(routeContext.pmsId),
    fetchPmsProjectMilestones(routeContext.pmsId),
    fetchPmsProjectTasks(routeContext.pmsId),
    fetchPmsProjectColumns(routeContext.pmsId),
  ]);

  const activity = await fetchPmsTicketActivityData({
    taskId: routeContext.taskId,
    project,
    task,
  });

  return createPmsTicketDetailResource({
    routeContext,
    projectResource: {
      project,
      members,
      milestones,
      tasks,
      columns,
    },
    task,
    activity,
  });
}
