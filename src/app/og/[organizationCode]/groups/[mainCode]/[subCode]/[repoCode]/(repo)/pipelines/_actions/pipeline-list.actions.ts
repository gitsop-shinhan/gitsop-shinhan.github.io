'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import {
  createPipelineListActions,
  type PipelineListDetailItem,
  type PipelineListActions,
  type PipelineListLoadPayload,
  type PipelineManualPlayPayload,
  type PipelineRunPayload,
  type PipelineRetryPayload,
} from '@/components/pipelines/pipeline-list-screen/actions';
import type {
  PipelineListData,
  PipelineListItem,
  PipelineListStage,
  PipelineListStageJob,
  PipelineListStatus,
} from '@/components/pipelines/pipeline-list-screen/types';
import {
  type RawRecord,
  toText,
  toPositiveNumber,
  toRecordArray,
  toIsoDateText,
  toDurationSec,
  inferDurationSecFromRange,
  inferFinishedAtFromStartedAndDuration,
  compareDateAsc,
} from '@/lib/normalizers/primitive';
import {
  resolvePipelineDetailRecord,
  toStageName,
  toStageJobArray,
  getRootJobs as toRootJobArray,
  toJobCreatedAt,
  inferStageStatusFromJobs,
  toRuntimeDurationSec,
  buildDynamicPipelineDetailPath,
} from '@/lib/normalizers/pipeline';
import {
  encodeJenkinsPipelineRouteId,
  parseJenkinsPipelineRouteId,
} from '@/lib/normalizers/pipeline-route';
import {
  resolveManualJobPlayId,
  shouldPromptPipelineVariableInput,
} from '@/lib/pipelines/manual-stage-rerun';
import {
  getApiClient,
  getBuildPipelineProjectId,
  getBuildPipelinePipelineNameProjectIdBuildId,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTrigger,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry,
  getGitProjectsProjectIdRepositoryCommitsCommitId,
  postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay,
} from '@/services/apis';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import {
  isJenkinsCicdToolName,
  supportsPipelineActionsForCicdTool,
} from '@/lib/utils/cicd-tool';
import {
  resolveJenkinsPipelineDisplayName,
  resolveJenkinsPipelineIdentityName,
} from '@/lib/utils/jenkins-pipeline';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';

type CreatePipelineListPageActionsOptions = {
  push: (href: string) => void;
  initialLoadPayload?: PipelineListLoadPayload;
  getCurrentPage?: () => number;
  getReturnTo?: () => string | undefined;
};

type BuildPipelineInfo = {
  adminId?: string;
  projectNm?: string;
  pipelineNm?: string;
  cicdToolNm?: string;
};

type BuildPipelineBuild = {
  actions?: Array<{
    parameters?: Array<{
      name?: string;
      value?: string;
    }>;
  }>;
  displayName?: string;
  timestamp?: string;
  startTime?: string;
  startedAt?: string;
  finishedAt?: string;
  endTime?: string;
  result?: string;
  inProgress?: boolean;
  duration?: number | string;
  durationSec?: number | string;
  duration_time?: number | string;
  durationTime?: number | string;
  id?: string | number;
};

type BuildPipelineItem = {
  id?: number | string;
  sha?: string;
  ref?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  started_at?: string;
  finished_at?: string;
  duration?: number | string;
  durationSec?: number | string;
  duration_time?: number | string;
  durationTime?: number | string;
  web_url?: string;
  projectNm?: string;
  jobName?: string;
  pipelineNm?: string;
  builds?: BuildPipelineBuild[];
};

type BuildPipelineDetailResponse = {
  result?: {
    detail?: RawRecord;
  };
};

type RuntimeJob = {
  stageName: string;
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
};

type PipelineDetailSnapshot = {
  detail: RawRecord;
  stages: PipelineListStage[];
  jobsCount: number;
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
  requiresVariableInput: boolean;
  manualJobId?: number;
};

type CachedPipelineDetailSnapshot = {
  baseStatus: PipelineListStatus;
  snapshot: PipelineDetailSnapshot;
};

type StageJobCandidate = {
  id: string;
  name: string;
  status: PipelineListStatus;
  stageName: string;
  createdAt?: string;
  originalOrder: number;
};

type StageAggregate = {
  name: string;
  jobs: StageJobCandidate[];
  status?: PipelineListStatus;
  createdAt?: string;
  originalOrder: number;
};

const toPipelineStatus = (rawStatus?: string): PipelineListStatus => {
  const normalized = rawStatus?.trim().toLowerCase();

  if (
    normalized === 'success'
    || normalized === 'passed'
    || normalized === 'succeeded'
    || normalized === 'ok'
  ) return 'success';
  if (
    normalized === 'failed'
    || normalized === 'failure'
    || normalized === 'error'
  ) return 'failed';
  if (
    normalized === 'running'
    || normalized === 'in_progress'
    || normalized === 'inprogress'
    || normalized === 'progress'
  ) return 'running';
  if (
    normalized === 'canceled'
    || normalized === 'cancelled'
    || normalized === 'aborted'
  ) return 'canceled';
  if (
    normalized === 'pending'
    || normalized === 'created'
    || normalized === 'waiting'
    || normalized === 'queued'
  ) return 'pending';
  if (normalized === 'manual') return 'manual';
  return 'pending';
};

const toStatusFromUnknown = (status: unknown, inProgress?: unknown): PipelineListStatus => {
  if (typeof inProgress === 'boolean') {
    return inProgress ? 'running' : toPipelineStatus(toText(status));
  }
  return toPipelineStatus(toText(status));
};

const isVolatilePipelineStatus = (status: PipelineListStatus) => {
  return status === 'running' || status === 'pending';
};

const toVariableEntries = (variables?: Record<string, string>) => {
  return Object.entries(variables ?? {}).map(([key, value]) => ({ key, value }));
};

const toPipelineListDetailItem = (
  item: PipelineListItem,
  snapshot?: PipelineDetailSnapshot,
  commitTitle?: string,
  avatarUrl?: string,
): PipelineListDetailItem => {
  const nextItem: PipelineListDetailItem = {
    iid: item.iid,
    triggeredBy: snapshot
      ? (
        toText(
          snapshot.detail.triggeredBy
          ?? snapshot.detail.userNm
          ?? snapshot.detail.userName
          ?? snapshot.detail.authorName,
        ) ?? item.triggeredBy
      )
      : item.triggeredBy,
    jobsCount: snapshot?.jobsCount && snapshot.jobsCount > 0 ? snapshot.jobsCount : item.jobsCount,
  };

  if (commitTitle ?? item.commitTitle) {
    nextItem.commitTitle = commitTitle ?? item.commitTitle;
  }
  if (avatarUrl) {
    nextItem.triggeredByAvatarUrl = avatarUrl;
  }
  if (snapshot?.startedAt ?? item.startedAt) {
    nextItem.startedAt = snapshot?.startedAt ?? item.startedAt;
  }
  if (typeof (snapshot?.durationSec ?? item.durationSec) === 'number') {
    nextItem.durationSec = snapshot?.durationSec ?? item.durationSec;
  }
  if (snapshot?.stages ?? item.stages) {
    nextItem.stages = snapshot?.stages ?? item.stages;
  }
  if (snapshot?.detail ?? item.pipelineDetail) {
    nextItem.pipelineDetail = snapshot?.detail ?? item.pipelineDetail;
  }
  if (snapshot?.requiresVariableInput !== undefined) {
    nextItem.requiresVariableInput = snapshot.requiresVariableInput;
  }

  return nextItem;
};

const compareCreatedAtAsc = compareDateAsc;

const toStageCreatedAt = toJobCreatedAt;

const toStageJobCandidate = (
  job: RawRecord,
  fallbackStageName: string,
  originalOrder: number,
): StageJobCandidate => {
  const stageName = toStageName(job, fallbackStageName);
  const id = String(
    job.id
    ?? job.buildId
    ?? job.nodeId
    ?? job.jobId
    ?? `${stageName}-job-${originalOrder + 1}`
  );
  const name = toText(job.name)
    ?? toText(job.displayName)
    ?? toText(job.nodeNm)
    ?? toText(job.jobName)
    ?? `${stageName} / job-${originalOrder + 1}`;

  return {
    id,
    name,
    status: toStatusFromUnknown(
      job.status ?? job.result ?? job.nodeStatus ?? job.state,
      job.inProgress
    ),
    stageName,
    createdAt: toJobCreatedAt(job),
    originalOrder,
  };
};

const toRuntimeJob = (
  source: RawRecord,
  stageName: string,
): RuntimeJob => {
  const startedAt = toIsoDateText(
    source.timestamp
    ?? source.createdAt
    ?? source.created_at
    ?? source.started_at
    ?? source.startedAt
    ?? source.startTime
    ?? source.start_at
    ?? source.createAt
    ?? source.created_at
    ?? source.createdAt,
  );
  const finishedAt = toIsoDateText(
    source.finished_at
    ?? source.finishedAt
    ?? source.endTime
    ?? source.end_at
    ?? source.endAt
    ?? source.updated_at
    ?? source.updatedAt,
  );
  const durationSec = toRuntimeDurationSec(source, startedAt, finishedAt);
  const resolvedFinishedAt = finishedAt ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);

  return {
    stageName,
    startedAt,
    finishedAt: resolvedFinishedAt,
    durationSec,
  };
};

const mapRuntimeJobsFromDetail = (detail: RawRecord): RuntimeJob[] => {
  const runtimeJobs: RuntimeJob[] = [];
  const stages = toRecordArray(detail.stages);
  const seenRuntimeJobKeys = new Set<string>();

  const pushRuntimeJob = (source: RawRecord, stageName: string) => {
    const runtimeJobId = String(
      source.id
      ?? source.buildId
      ?? source.nodeId
      ?? source.jobId
      ?? `${stageName}-runtime-${runtimeJobs.length + 1}`,
    );
    const dedupeKey = `${runtimeJobId}::${stageName}`;
    if (seenRuntimeJobKeys.has(dedupeKey)) {
      return;
    }
    seenRuntimeJobKeys.add(dedupeKey);
    runtimeJobs.push(toRuntimeJob(source, stageName));
  };

  stages.forEach((stage, stageIndex) => {
    const defaultStageName = toText(stage.name)
      ?? toText(stage.displayName)
      ?? toText(stage.stageNm)
      ?? `stage-${stageIndex + 1}`;
    const stageName = toStageName(stage, defaultStageName);
    const stageJobs = toStageJobArray(stage);
    const stageJobRecords = stageJobs.length > 0 ? stageJobs : [stage];
    stageJobRecords.forEach((job) => {
      pushRuntimeJob(job, toStageName(job, stageName));
    });
  });

  toRootJobArray(detail).forEach((job, index) => {
    const stageName = toStageName(job, `stage-${index + 1}`);
    pushRuntimeJob(job, stageName);
  });

  return runtimeJobs;
};

const computePipelineRuntimeFromJobs = (jobs: RuntimeJob[]) => {
  const stageDurations = new Map<string, number>();
  let earliestStartedAtMs: number | undefined;
  let latestFinishedAtMs: number | undefined;

  jobs.forEach((job) => {
    const startedAtMs = job.startedAt ? new Date(job.startedAt).getTime() : Number.NaN;
    const finishedAtMs = job.finishedAt ? new Date(job.finishedAt).getTime() : Number.NaN;

    if (Number.isFinite(startedAtMs)) {
      earliestStartedAtMs = earliestStartedAtMs === undefined
        ? startedAtMs
        : Math.min(earliestStartedAtMs, startedAtMs);
    }
    if (Number.isFinite(finishedAtMs)) {
      latestFinishedAtMs = latestFinishedAtMs === undefined
        ? finishedAtMs
        : Math.max(latestFinishedAtMs, finishedAtMs);
    }

    const stageRangeDurationSec = Number.isFinite(startedAtMs) && Number.isFinite(finishedAtMs)
      ? inferDurationSecFromRange(new Date(startedAtMs).toISOString(), new Date(finishedAtMs).toISOString())
      : undefined;
    const stageDurationCandidate = stageRangeDurationSec ?? job.durationSec;
    if (typeof stageDurationCandidate !== 'number' || stageDurationCandidate < 0) {
      return;
    }

    const existingStageDuration = stageDurations.get(job.stageName);
    if (existingStageDuration === undefined || stageDurationCandidate > existingStageDuration) {
      stageDurations.set(job.stageName, stageDurationCandidate);
    }
  });

  const startedAt = earliestStartedAtMs === undefined
    ? undefined
    : new Date(earliestStartedAtMs).toISOString();
  const finishedAt = latestFinishedAtMs === undefined
    ? undefined
    : new Date(latestFinishedAtMs).toISOString();

  const durationFromRange = inferDurationSecFromRange(startedAt, finishedAt);
  const durationFromStages = stageDurations.size > 0
    ? Array.from(stageDurations.values()).reduce((acc, duration) => acc + duration, 0)
    : undefined;

  return {
    startedAt,
    finishedAt,
    durationSec: durationFromRange ?? durationFromStages,
  };
};

const mapDetailStages = (detail: RawRecord): PipelineListStage[] => {
  const stageRecords = toRecordArray(detail.stages);
  const stagesByName = new Map<string, StageAggregate>();
  let globalJobOrder = 0;

  const ensureStage = (
    stageName: string,
    defaults?: {
      status?: PipelineListStatus;
      createdAt?: string;
      originalOrder?: number;
    },
  ) => {
    const existing = stagesByName.get(stageName);
    if (existing) {
      if (existing.status === undefined && defaults?.status) {
        existing.status = defaults.status;
      }
      if (existing.createdAt === undefined && defaults?.createdAt) {
        existing.createdAt = defaults.createdAt;
      }
      return existing;
    }

    const created: StageAggregate = {
      name: stageName,
      jobs: [],
      status: defaults?.status,
      createdAt: defaults?.createdAt,
      originalOrder: defaults?.originalOrder ?? Number.MAX_SAFE_INTEGER,
    };
    stagesByName.set(stageName, created);
    return created;
  };

  stageRecords.forEach((stage, index) => {
    const defaultStageName = toText(stage.name)
      ?? toText(stage.displayName)
      ?? toText(stage.stageNm)
      ?? `stage-${index + 1}`;
    const stageName = toStageName(stage, defaultStageName);
    const stageAggregate = ensureStage(stageName, {
      status: toStatusFromUnknown(stage.status ?? stage.result ?? stage.state, stage.inProgress),
      createdAt: toStageCreatedAt(stage),
      originalOrder: index,
    });

    const stageJobRecords = toStageJobArray(stage);
    const stageCandidates = stageJobRecords.length > 0 ? stageJobRecords : [stage];
    stageCandidates.forEach((job) => {
      stageAggregate.jobs.push(toStageJobCandidate(job, stageName, globalJobOrder));
      globalJobOrder += 1;
    });
  });

  toRootJobArray(detail).forEach((job, index) => {
    const fallbackStageName = `stage-${stageRecords.length + index + 1}`;
    const candidate = toStageJobCandidate(job, fallbackStageName, globalJobOrder);
    globalJobOrder += 1;

    const stageAggregate = ensureStage(candidate.stageName, {
      originalOrder: stageRecords.length + index,
    });
    stageAggregate.jobs.push(candidate);
  });

  const stageList = Array.from(stagesByName.values());

  stageList.forEach((stage) => {
    const sortedJobs = [...stage.jobs].sort((left, right) => {
      const createdAtDiff = compareCreatedAtAsc(left.createdAt, right.createdAt);
      if (createdAtDiff !== 0) {
        return createdAtDiff;
      }
      return left.originalOrder - right.originalOrder;
    });

    const dedupedJobs: StageJobCandidate[] = [];
    const seenJobIds = new Set<string>();
    sortedJobs.forEach((job) => {
      if (seenJobIds.has(job.id)) {
        return;
      }
      seenJobIds.add(job.id);
      dedupedJobs.push(job);
    });

    stage.jobs = dedupedJobs;
  });

  stageList.sort((left, right) => {
    const leftCreatedAt = left.jobs[0]?.createdAt ?? left.createdAt;
    const rightCreatedAt = right.jobs[0]?.createdAt ?? right.createdAt;
    const createdAtDiff = compareCreatedAtAsc(leftCreatedAt, rightCreatedAt);
    if (createdAtDiff !== 0) {
      return createdAtDiff;
    }
    return left.originalOrder - right.originalOrder;
  });

  return stageList.map((stage) => {
    const jobs: PipelineListStageJob[] = stage.jobs.map((job) => ({
      id: job.id,
      name: job.name,
      status: job.status,
    }));

    return {
      name: stage.name,
      status: jobs.length > 0
        ? inferStageStatusFromJobs(jobs)
        : (stage.status ?? 'pending'),
      jobs: jobs.length > 0 ? jobs : undefined,
    };
  });
};

const loadPipelineDetailSnapshot = async (
  projectId: number,
  pipelineIid: string,
  client: ReturnType<typeof getApiClient>,
  cicdToolName?: string,
): Promise<PipelineDetailSnapshot> => {
  const isJenkinsPipeline = isJenkinsCicdToolName(cicdToolName);

  let detail: RawRecord = {};
  if (isJenkinsPipeline) {
    const locator = parseJenkinsPipelineRouteId(pipelineIid);
    const buildId = toPositiveNumber(locator?.buildId);
    if (locator?.pipelineName && buildId) {
      const response = await getBuildPipelinePipelineNameProjectIdBuildId(client, {
        pathParams: {
          pipelineName: locator.pipelineName,
          projectId,
          buildId,
        },
      });
      detail = resolvePipelineDetailRecord(response);
    }
  } else {
    const response = await client.request<BuildPipelineDetailResponse>({
      method: 'GET',
      url: buildDynamicPipelineDetailPath(projectId, pipelineIid),
    });
    detail = resolvePipelineDetailRecord(response.data);
  }

  const stages = mapDetailStages(detail);
  const jobsCount = stages.reduce((acc, stage) => acc + (stage.jobs?.length ?? 0), 0);
  const runtimeSummary = computePipelineRuntimeFromJobs(mapRuntimeJobsFromDetail(detail));
  const fallbackStartedAt = toIsoDateText(
    detail.started_at
    ?? detail.startedAt
    ?? detail.startTime
    ?? detail.created_at
    ?? detail.createAt,
  );
  const fallbackFinishedAt = toIsoDateText(
    detail.finished_at
    ?? detail.finishedAt
    ?? detail.endTime
    ?? detail.endAt
    ?? detail.updated_at,
  );
  const startedAt = runtimeSummary.startedAt ?? fallbackStartedAt;
  const durationSecCandidate =
    runtimeSummary.durationSec
    ?? toRuntimeDurationSec(detail, startedAt, runtimeSummary.finishedAt ?? fallbackFinishedAt)
    ?? toDurationSec(detail.duration ?? detail.durationSec ?? detail.duration_time ?? detail.durationTime)
    ?? inferDurationSecFromRange(startedAt, runtimeSummary.finishedAt ?? fallbackFinishedAt);
  const finishedAt = runtimeSummary.finishedAt
    ?? fallbackFinishedAt
    ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSecCandidate);
  const durationSec = durationSecCandidate ?? inferDurationSecFromRange(startedAt, finishedAt);

  return {
    detail,
    stages,
    jobsCount,
    startedAt,
    finishedAt,
    durationSec,
    requiresVariableInput: shouldPromptPipelineVariableInput(detail),
    manualJobId: resolveManualJobPlayId(detail),
  };
};

const mapPipelinesToItems = (pipelines: BuildPipelineItem[]): PipelineListItem[] => {
  return [...pipelines]
    .sort((left, right) => Number(right.id ?? 0) - Number(left.id ?? 0))
    .map((pipeline, index) => {
      const iid = String(pipeline.id ?? `pipeline-${index + 1}`);
      const commitSha = pipeline.sha ?? '-';
      const startedAt = toIsoDateText(pipeline.started_at ?? pipeline.created_at);
      const finishedAt = toIsoDateText(pipeline.finished_at ?? pipeline.updated_at);
      const durationSec =
        toDurationSec(
          pipeline.duration
          ?? pipeline.durationSec
          ?? pipeline.duration_time
          ?? pipeline.durationTime,
        )
        ?? inferDurationSecFromRange(startedAt, finishedAt);

      return {
        id: `pipeline-${iid}`,
        iid,
        name: `Pipeline #${iid}`,
        status: toPipelineStatus(pipeline.status),
        refName: pipeline.ref ?? '-',
        commitSha,
        commitTitle: commitSha === '-' ? clientFeedback('pipelineRun') : `Commit ${commitSha.slice(0, 8)}`,
        commitSummary: pipeline.web_url,
        triggeredBy: '-',
        jobsCount: 0,
        startedAt,
        durationSec,
        stages: [],
      };
    });
};

const toJenkinsBuildParameterValue = (
  build: BuildPipelineBuild,
  candidateKeys: string[],
): string | undefined => {
  const normalizedCandidateKeys = candidateKeys.map((key) => key.trim().toLowerCase());

  const actions = Array.isArray(build.actions) ? build.actions : [];
  for (const action of actions) {
    const parameters = Array.isArray(action.parameters) ? action.parameters : [];
    for (const parameter of parameters) {
      const name = toText(parameter.name)?.toLowerCase();
      if (!name || !normalizedCandidateKeys.includes(name)) {
        continue;
      }

      const value = toText(parameter.value);
      if (value) {
        return value;
      }
    }
  }

  return undefined;
};

const resolveJenkinsBuildRefName = (
  pipeline: BuildPipelineItem,
  build: BuildPipelineBuild,
) => {
  return (
    toJenkinsBuildParameterValue(build, [
      'targetBranch',
      'branch',
      'ref',
      'sourceBranch',
      'source_branch',
      'gitBranch',
      'git_branch',
    ])
    ?? toText(pipeline.ref)
    ?? '-'
  );
};

const resolveJenkinsBuildCommitSha = (
  pipeline: BuildPipelineItem,
  build: BuildPipelineBuild,
) => {
  return (
    toJenkinsBuildParameterValue(build, [
      'sha',
      'commit',
      'commitSha',
      'commit_sha',
      'revision',
      'rev',
    ])
    ?? toText(pipeline.sha)
    ?? '-'
  );
};

const mapJenkinsPipelinesToItems = (
  pipelines: BuildPipelineItem[],
  fallbackPipelineName?: string,
): PipelineListItem[] => {
  const flattenedItems: PipelineListItem[] = [];
  const pipelineCount = pipelines.length;

  pipelines.forEach((pipeline, pipelineIndex) => {
    const pipelineName = resolveJenkinsPipelineDisplayName(pipeline, fallbackPipelineName);
    const routePipelineName = resolveJenkinsPipelineIdentityName(pipeline, {
      fallbackPipelineName,
      pipelineIndex,
      pipelineCount,
    });
    const builds = Array.isArray(pipeline.builds) && pipeline.builds.length > 0
      ? pipeline.builds
      : [{
        id: pipeline.id,
        timestamp: pipeline.started_at ?? pipeline.created_at,
        result: pipeline.status,
        inProgress: pipeline.status === 'running',
      } satisfies BuildPipelineBuild];

    builds.forEach((build, buildIndex) => {
      const buildId = toText(build.id) ?? String(build.id ?? `${pipelineIndex + 1}-${buildIndex + 1}`);
      const iid = encodeJenkinsPipelineRouteId(routePipelineName, buildId);
      const commitSha = resolveJenkinsBuildCommitSha(pipeline, build);
      const startedAt = toIsoDateText(
        build.timestamp
        ?? build.startTime
        ?? build.startedAt
        ?? pipeline.started_at
        ?? pipeline.created_at,
      );
      const finishedAt = toIsoDateText(
        build.finishedAt
        ?? build.endTime
        ?? pipeline.finished_at
        ?? pipeline.updated_at,
      );
      const durationSec =
        toDurationSec(build.duration ?? build.durationSec ?? build.duration_time ?? build.durationTime)
        ?? toDurationSec(pipeline.duration ?? pipeline.durationSec ?? pipeline.duration_time ?? pipeline.durationTime)
        ?? inferDurationSecFromRange(startedAt, finishedAt);

      flattenedItems.push({
        id: `pipeline-${iid}`,
        iid,
        name: pipelineName ? `${pipelineName} #${buildId}` : `Pipeline #${buildId}`,
        status: toStatusFromUnknown(build.result ?? pipeline.status, build.inProgress),
        refName: resolveJenkinsBuildRefName(pipeline, build),
        commitSha,
        commitTitle: commitSha === '-' ? (pipelineName ?? `Pipeline #${buildId}`) : `Commit ${commitSha.slice(0, 8)}`,
        commitSummary: toText(build.displayName) ?? pipeline.web_url,
        triggeredBy: '-',
        jobsCount: 0,
        startedAt,
        durationSec,
        stages: [],
      });
    });
  });

  return flattenedItems.sort((left, right) => {
    const startedAtDiff = compareDateAsc(right.startedAt, left.startedAt);
    if (startedAtDiff !== 0) {
      return startedAtDiff;
    }

    return right.iid.localeCompare(left.iid);
  });
};

const normalizeCommitShaKey = (value?: string): string | undefined => {
  const normalized = toText(value)?.trim().toLowerCase();
  return normalized || undefined;
};

const fetchCommitTitleBySha = async (
  projectId: number,
  commitSha?: string,
): Promise<string | undefined> => {
  const normalizedSha = toText(commitSha)?.trim();
  if (!normalizedSha || normalizedSha === '-') {
    return undefined;
  }

  try {
    const response = await getGitProjectsProjectIdRepositoryCommitsCommitId(getApiClient(), {
      pathParams: {
        projectId,
        commitId: normalizedSha,
      },
    });
    const commit = response?.result?.commits;
    return toText(commit?.title ?? commit?.message);
  } catch {
    return undefined;
  }
};

const loadCommitTitleMap = async (
  projectId: number,
  commitShas: string[],
): Promise<Map<string, string>> => {
  const uniqueCommitShas = Array.from(
    new Set(
      commitShas
        .map((sha) => toText(sha)?.trim())
        .filter((sha): sha is string => Boolean(sha && sha !== '-')),
    ),
  );
  const titleMap = new Map<string, string>();

  if (uniqueCommitShas.length === 0) {
    return titleMap;
  }

  const results = await Promise.allSettled(
    uniqueCommitShas.map(async (sha) => ({
      sha,
      title: await fetchCommitTitleBySha(projectId, sha),
    })),
  );

  results.forEach((result) => {
    if (result.status !== 'fulfilled') {
      return;
    }

    const normalizedKey = normalizeCommitShaKey(result.value.sha);
    const title = toText(result.value.title);
    if (!normalizedKey || !title) {
      return;
    }
    titleMap.set(normalizedKey, title);
  });

  return titleMap;
};

const buildRepoBasePath = (payload: PipelineListLoadPayload) => {
  return buildRepositoryBasePath({
    organizationCode: payload.organizationCode,
    mainCode: payload.mainCode,
    subCode: payload.subCode,
    repoCode: payload.repoCode,
  });
};

const buildPipelineContextQuery = (
  payload: PipelineListLoadPayload,
  options?: {
    page?: number;
  },
) => {
  const query = new URLSearchParams();

  if (payload.ref) {
    query.set('ref', payload.ref);
  }
  if (payload.sha) {
    query.set('sha', payload.sha);
  }
  if (payload.gitType) {
    query.set('gitType', payload.gitType);
  }
  if (typeof options?.page === 'number' && options.page > 1) {
    query.set('page', String(options.page));
  }

  return query;
};

const buildPipelineDetailPath = (
  payload: PipelineListLoadPayload,
  pipelineIid: string,
  options?: {
    page?: number;
    returnTo?: string;
  },
) => {
  const basePath = buildRepoBasePath(payload);
  const query = buildPipelineContextQuery(payload, options);
  if (options?.returnTo) {
    query.set('returnTo', options.returnTo);
  }
  const queryString = query.toString();
  return `${basePath}/pipelines/${encodeURIComponent(pipelineIid)}${queryString ? `?${queryString}` : ''}`;
};

const buildJobLogPath = (
  payload: PipelineListLoadPayload,
  pipelineIid: string,
  jobId: string,
  options?: {
    page?: number;
  },
) => {
  const basePath = buildRepoBasePath(payload);
  const query = buildPipelineContextQuery(payload, options);
  const queryString = query.toString();
  return `${basePath}/pipelines/${encodeURIComponent(pipelineIid)}/jobs/${encodeURIComponent(jobId)}/log${queryString ? `?${queryString}` : ''}`;
};

const buildBranchFilesPath = (payload: PipelineListLoadPayload, branchName: string) => {
  const basePath = buildRepoBasePath(payload);
  const query = new URLSearchParams();
  const normalizedBranchName = branchName.trim();
  if (normalizedBranchName) {
    query.set('branch', normalizedBranchName);
  }
  if (payload.gitType) {
    query.set('gitType', payload.gitType);
  }

  const queryString = query.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
};

const buildCommitDetailPath = (
  payload: PipelineListLoadPayload,
  commitSha: string,
  branchName?: string,
) => {
  const basePath = buildRepoBasePath(payload);
  const query = new URLSearchParams();
  const normalizedBranchName = toText(branchName)?.trim();
  if (normalizedBranchName) {
    query.set('branch', normalizedBranchName);
  }
  if (payload.gitType) {
    query.set('gitType', payload.gitType);
  }

  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : '';
  return `${basePath}/commits/${encodeURIComponent(commitSha)}${suffix}`;
};

export const createPipelineListPageActions = (
  options: CreatePipelineListPageActionsOptions,
): PipelineListActions => {
  let latestLoadPayload: PipelineListLoadPayload | null = options.initialLoadPayload ?? null;
  let latestGitlabRunnerId: number | undefined;
  let latestCicdToolName: string | undefined;
  const cachedPipelineDetailsByIid = new Map<string, CachedPipelineDetailSnapshot>();
  const cachedCommitTitlesBySha = new Map<string, string>();
  const cachedAvatarUrlsByName = new Map<string, ResolvedProfileEntry>();

  const requirePayload = () => {
    if (!latestLoadPayload) {
      throw new Error(clientFeedback('pipelineList'));
    }
    return latestLoadPayload;
  };

  const requireProjectId = () => {
    const payload = requirePayload();
    if (payload.projectId <= 0) {
      throw new Error(clientFeedback('pipelineProject'));
    }
    return payload.projectId;
  };

  const resolveGitlabRunnerId = () => {
    if (latestGitlabRunnerId && latestGitlabRunnerId > 0) {
      return latestGitlabRunnerId;
    }

    const projectId = requireProjectId();
    return projectId;
  };

  const resolvePipelineDetailSnapshot = async (
    pipelineIid: string,
    baseStatus: PipelineListStatus = 'pending',
  ) => {
    const cachedDetail = cachedPipelineDetailsByIid.get(pipelineIid);
    if (cachedDetail) {
      return cachedDetail.snapshot;
    }

    const payload = requirePayload();
    const snapshot = await loadPipelineDetailSnapshot(
      payload.projectId,
      pipelineIid,
      getApiClient(),
      latestCicdToolName,
    );

    cachedPipelineDetailsByIid.set(pipelineIid, {
      baseStatus,
      snapshot,
    });

    return snapshot;
  };

  return createPipelineListActions({
    // UI 연동:
    // - 목록 페이지 최초 진입 시 데이터 로딩
    // - 목록 로딩 실패 후 "다시 시도" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineProjectId(projectId, { ref, sha })
    // - (개별 상세 보강) /gitlabrunner/build/pipeline/{projectId}/{pipelineId} (SDK는 고정 샘플 경로만 생성되어 client.request로 호출)
    onLoadList: async (payload, callbacks) => {
      latestLoadPayload = payload;
      const client = getApiClient();

      if (payload.projectId <= 0) {
        const emptyData: PipelineListData = {
          projectName: payload.repoCode,
          supportsPipelineActions: true,
          items: [],
        };
        callbacks?.onUpdate?.(emptyData);
        callbacks?.onComplete?.(emptyData);
        return emptyData;
      }

      const response = await getBuildPipelineProjectId(client, {
        pathParams: { projectId: payload.projectId },
        query: {
          ref: payload.ref,
          sha: payload.sha,
        },
      });

      const infos = (response?.result?.info ?? []) as BuildPipelineInfo[];
      const pipelines = (response?.result?.pipeline ?? []) as BuildPipelineItem[];
      const primaryInfo = infos[0];
      latestCicdToolName = toText(primaryInfo?.cicdToolNm);
      latestGitlabRunnerId = toPositiveNumber(primaryInfo?.adminId) ?? payload.projectId;
      const baseItems = isJenkinsCicdToolName(latestCicdToolName)
        ? mapJenkinsPipelinesToItems(pipelines, toText(primaryInfo?.pipelineNm))
        : mapPipelinesToItems(pipelines);

      const nextData: PipelineListData = {
        projectName: primaryInfo?.projectNm || payload.repoCode,
        supportsPipelineActions: supportsPipelineActionsForCicdTool(latestCicdToolName),
        items: baseItems,
      };

      callbacks?.onUpdate?.(nextData);
      callbacks?.onComplete?.(nextData);
      return nextData;
    },

    onLoadPageDetails: async ({ items }) => {
      const payload = requirePayload();
      if (payload.projectId <= 0 || items.length === 0) {
        return [];
      }

      const client = getApiClient();
      const itemsNeedingDetailRefresh = items.filter((item) => {
        const cached = cachedPipelineDetailsByIid.get(item.iid);
        if (!cached) {
          return true;
        }
        if (cached.baseStatus !== item.status) {
          return true;
        }
        return isVolatilePipelineStatus(item.status);
      });

      const detailResults = await Promise.allSettled(
        itemsNeedingDetailRefresh.map(async (item) => ({
          pipelineIid: item.iid,
          baseStatus: item.status,
          snapshot: await loadPipelineDetailSnapshot(
            payload.projectId,
            item.iid,
            client,
            latestCicdToolName,
          ),
        })),
      );

      detailResults.forEach((result) => {
        if (result.status !== 'fulfilled') {
          return;
        }
        cachedPipelineDetailsByIid.set(result.value.pipelineIid, {
          baseStatus: result.value.baseStatus,
          snapshot: result.value.snapshot,
        });
      });

      const missingCommitShas = items.flatMap((item) => {
        const normalizedSha = normalizeCommitShaKey(item.commitSha);
        if (!normalizedSha || cachedCommitTitlesBySha.has(normalizedSha)) {
          return [];
        }
        return [item.commitSha];
      });
      if (missingCommitShas.length > 0) {
        const commitTitleMap = await loadCommitTitleMap(payload.projectId, missingCommitShas);
        commitTitleMap.forEach((title, normalizedSha) => {
          cachedCommitTitlesBySha.set(normalizedSha, title);
        });
      }

      const enrichedItems = items.map((item) => {
        const cachedDetail = cachedPipelineDetailsByIid.get(item.iid);
        const normalizedSha = normalizeCommitShaKey(item.commitSha);
        const commitTitle = normalizedSha ? cachedCommitTitlesBySha.get(normalizedSha) : undefined;
        return toPipelineListDetailItem(item, cachedDetail?.snapshot, commitTitle);
      });

      const missingTriggeredByNames = Array.from(new Set(
        enrichedItems.flatMap((item) => {
          const normalizedName = item.triggeredBy?.trim();
          if (!normalizedName || normalizedName === '-' || cachedAvatarUrlsByName.has(normalizedName)) {
            return [];
          }
          return [normalizedName];
        }),
      ));
      if (missingTriggeredByNames.length > 0) {
        const avatarUrlByName = await resolveProfilesByUserNames(missingTriggeredByNames, client);
        avatarUrlByName.forEach((entry, username) => {
          cachedAvatarUrlsByName.set(username, entry);
        });
      }

      return enrichedItems.map((item) => {
        const avatarUrl = getAvatarUrlByUserNameFromResolvedProfiles(cachedAvatarUrlsByName, item.triggeredBy);
        return avatarUrl
          ? { ...item, triggeredByAvatarUrl: avatarUrl }
          : item;
      });
    },

    onShouldPromptRetryVariables: async (pipelineIid: string) => {
      const payload = requirePayload();
      if (payload.projectId <= 0 || isJenkinsCicdToolName(latestCicdToolName)) {
        return false;
      }

      const snapshot = await resolvePipelineDetailSnapshot(pipelineIid);
      return snapshot.requiresVariableInput;
    },

    // UI 연동:
    // - 목록 테이블 row 클릭
    // 권장 API(@gitsop/api-sdk):
    // - 상세 화면 진입 후 getGitlabrunnerBuildPipelineProjectId13786 등 상세/로그 API 사용
    onSelectPipeline: (pipelineIid: string) => {
      const payload = requirePayload();
      options.push(buildPipelineDetailPath(payload, pipelineIid, {
        page: options.getCurrentPage?.(),
        returnTo: options.getReturnTo?.(),
      }));
    },

    onSelectJob: (pipelineIid: string, jobId: string) => {
      const payload = requirePayload();
      options.push(buildJobLogPath(payload, pipelineIid, jobId, {
        page: options.getCurrentPage?.(),
      }));
    },

    onOpenBranch: (branchName: string) => {
      const normalizedBranchName = toText(branchName)?.trim();
      if (!normalizedBranchName || normalizedBranchName === '-') {
        return;
      }

      const payload = latestLoadPayload;
      if (!payload) {
        return;
      }
      options.push(buildBranchFilesPath(payload, normalizedBranchName));
    },

    onOpenCommit: (commitSha: string, branchName?: string) => {
      const normalizedCommitSha = toText(commitSha)?.trim();
      if (!normalizedCommitSha || normalizedCommitSha === '-') {
        return;
      }

      const payload = latestLoadPayload;
      if (!payload) {
        return;
      }
      options.push(buildCommitDetailPath(payload, normalizedCommitSha, branchName));
    },

    // UI 연동:
    // - 행 우측 "실행" 버튼 -> 재실행 모달 -> "실행" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry(gitlabrunnerId, { pipelineId, projectId })
    onRetryPipeline: async (payload: PipelineRetryPayload) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = requireProjectId();
      if (payload.variables !== undefined) {
        const snapshot = await resolvePipelineDetailSnapshot(payload.pipelineIid);
        if (!snapshot.manualJobId) {
          throw new Error(clientFeedback('missingJob'));
        }

        await postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay(getApiClient(), {
          pathParams: {
            projectId,
            jobId: snapshot.manualJobId,
          },
          body: toVariableEntries(payload.variables),
        });
        return;
      }

      const gitlabRunnerId = resolveGitlabRunnerId();

      await getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          pipelineId: payload.pipelineIid,
          projectId: String(projectId),
        },
      });
    },

    onPlayManualJob: async (payload: PipelineManualPlayPayload) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = requireProjectId();
      const manualJobId = toPositiveNumber(payload.jobId);
      if (!manualJobId) {
        throw new Error(clientFeedback('invalidJob'));
      }
      await postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay(getApiClient(), {
        pathParams: {
          projectId,
          jobId: manualJobId,
        },
        body: toVariableEntries(payload.variables),
      });
    },

    // UI 연동:
    // - 행 우측 "실행 취소" 버튼 -> 중지 확인 모달 -> "중지" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel(gitlabrunnerId, { pipelineId, projectId })
    onCancelPipeline: async (pipelineIid: string) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = requireProjectId();
      const gitlabRunnerId = resolveGitlabRunnerId();

      await getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          pipelineId: pipelineIid,
          projectId: String(projectId),
        },
      });
    },

    // UI 연동:
    // - 우상단 "새로운 Pipeline 실행" 버튼 -> 실행 모달 -> "실행" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineGitlabrunnerGitlabrunnerIdTrigger(gitlabrunnerId, { targetBranch, gitType })
    // 참고:
    // - variables는 현재 API query 스펙에 정의되어 있지 않아 서버 확장 전까지는 전달하지 않습니다.
    onRunPipeline: async (payload: PipelineRunPayload) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const branch = payload.branch.trim();
      if (!branch) {
        throw new Error(clientFeedback('pipelineBranch'));
      }

      const gitlabRunnerId = resolveGitlabRunnerId();
      const context = requirePayload();

      await getBuildPipelineGitlabrunnerGitlabrunnerIdTrigger(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          targetBranch: branch,
          gitType: context.gitType || 'Gitlab',
        },
      });
    },
  });
};
