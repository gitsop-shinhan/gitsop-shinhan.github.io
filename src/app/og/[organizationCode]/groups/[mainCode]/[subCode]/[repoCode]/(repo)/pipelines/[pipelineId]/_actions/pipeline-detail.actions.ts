'use client';

import {
  createPipelineDatailActions,
  type PipelineDatailActions,
  type PipelineDatailLoadPayload,
  type PipelineDatailManualPlayPayload,
  type PipelineDatailRetryPayload,
} from '@/components/pipelines/pipeline-datail-screen/actions';
import type {
  PipelineDatailData,
  PipelineDatailJob,
  PipelineExecutionStatus,
  PipelineJobStatus,
} from '@/components/pipelines/pipeline-datail-screen/types';
import {
  type RawRecord,
  toText,
  toPositiveNumber,
  toRecordArray,
  toIsoDateText,
  toDurationSec,
  inferDurationSecFromRange,
  inferFinishedAtFromStartedAndDuration,
} from '@/lib/normalizers/primitive';
import {
  resolvePipelineDetailRecord,
  toStageName,
  toStageJobArray as toJobArrayFromStage,
  getRootJobs,
  toRuntimeDurationSec,
  buildDynamicPipelineDetailPath,
} from '@/lib/normalizers/pipeline';
import {
  encodeJenkinsPipelineRouteId,
  parseJenkinsPipelineRouteId,
  toPipelineDisplayIid,
} from '@/lib/normalizers/pipeline-route';
import {
  resolveManualJobPlayId,
  shouldPromptPipelineVariableInput,
} from '@/lib/pipelines/manual-stage-rerun';
import {
  isJenkinsCicdToolName,
  supportsPipelineActionsForCicdTool,
} from '@/lib/utils/cicd-tool';
import {
  resolveJenkinsPipelineDisplayName,
  resolveJenkinsPipelineIdentityName,
} from '@/lib/utils/jenkins-pipeline';
import {
  getApiClient,
  getBuildPipelineProjectId,
  getBuildPipelinePipelineNameProjectIdBuildId,
  getBuildPipelinePipelineNameProjectIdBuildIdStageId,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel,
  getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry,
  getGitProjectsProjectIdRepositoryCommitsCommitId,
  postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay,
} from '@/services/apis';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';

const toVariableEntries = (variables?: Record<string, string>) => {
  return Object.entries(variables ?? {}).map(([key, value]) => ({ key, value }));
};

type CreatePipelineDetailPageActionsOptions = {
  push: (href: string) => void;
  initialLoadPayload?: PipelineDatailLoadPayload;
};

type BuildPipelineInfo = {
  adminId?: string;
  projectNm?: string;
  pipelineNm?: string;
  host?: string;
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

const toPipelineExecutionStatus = (rawStatus?: string): PipelineExecutionStatus => {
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
    || normalized === 'manual'
    || normalized === 'created'
    || normalized === 'waiting'
    || normalized === 'queued'
  ) return 'pending';

  return 'pending';
};

const toPipelineJobStatus = (status: unknown, inProgress?: unknown): PipelineJobStatus => {
  if (typeof inProgress === 'boolean') {
    if (inProgress) return 'running';
  }

  const normalized = toText(status)?.toLowerCase();
  if (normalized === 'manual') return 'manual';
  if (normalized === 'skipped') return 'skipped';
  return toPipelineExecutionStatus(normalized);
};

const computePipelineRuntimeFromJobs = (
  jobs: Array<{ stage: string; startedAt?: string; finishedAt?: string; durationSec?: number }>,
) => {
  const stageDurations = new Map<string, number>();
  let jobsDurationTotalSec = 0;
  let hasJobDuration = false;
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

    const stageDurationFromRange = Number.isFinite(startedAtMs) && Number.isFinite(finishedAtMs)
      ? inferDurationSecFromRange(new Date(startedAtMs).toISOString(), new Date(finishedAtMs).toISOString())
      : undefined;
    const stageDurationCandidate = stageDurationFromRange ?? job.durationSec;
    if (typeof stageDurationCandidate !== 'number' || stageDurationCandidate < 0) {
      return;
    }

    const existingStageDuration = stageDurations.get(job.stage);
    if (existingStageDuration === undefined || stageDurationCandidate > existingStageDuration) {
      stageDurations.set(job.stage, stageDurationCandidate);
    }

    if (typeof job.durationSec === 'number' && job.durationSec >= 0) {
      jobsDurationTotalSec += Math.floor(job.durationSec);
      hasJobDuration = true;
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
    jobDurationSec: hasJobDuration ? jobsDurationTotalSec : undefined,
  };
};

const buildRepoBasePath = (payload: PipelineDatailLoadPayload) => {
  return buildRepositoryBasePath({
    organizationCode: payload.organizationCode,
    mainCode: payload.mainCode,
    subCode: payload.subCode,
    repoCode: payload.repoCode,
  });
};

const buildJobLogPath = (
  payload: PipelineDatailLoadPayload,
  pipelineIid: string,
  jobId: string,
) => {
  const basePath = buildRepoBasePath(payload);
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
  if (typeof payload.page === 'number' && payload.page > 1) {
    query.set('page', String(payload.page));
  }

  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : '';
  return `${basePath}/pipelines/${encodeURIComponent(pipelineIid)}/jobs/${encodeURIComponent(jobId)}/log${suffix}`;
};

const buildPipelineListPath = (payload: PipelineDatailLoadPayload) => {
  const basePath = buildRepoBasePath(payload);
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
  if (typeof payload.page === 'number' && payload.page > 1) {
    query.set('page', String(payload.page));
  }

  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : '';

  return `${basePath}/pipelines${suffix}`;
};

const buildBranchFilesPath = (payload: PipelineDatailLoadPayload, branchName: string) => {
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
  payload: PipelineDatailLoadPayload,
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

const mapDetailJobs = (detail: RawRecord): PipelineDatailJob[] => {
  const stages = toRecordArray(detail.stages);
  const jobs: PipelineDatailJob[] = [];
  const seenJobKeys = new Set<string>();

  const pushJob = (job: PipelineDatailJob) => {
    const dedupeKey = `${job.id}::${job.stage}`;
    if (seenJobKeys.has(dedupeKey)) {
      return;
    }
    seenJobKeys.add(dedupeKey);
    jobs.push(job);
  };

  stages.forEach((stage, stageIndex) => {
    const defaultStageName = toText(stage.name)
      ?? toText(stage.displayName)
      ?? toText(stage.stageNm)
      ?? `stage-${stageIndex + 1}`;
    const stageName = toStageName(stage, defaultStageName);
    const stageJobs = toJobArrayFromStage(stage);
    const stageJobRecords = stageJobs.length > 0 ? stageJobs : [stage];

    stageJobRecords.forEach((job, jobIndex) => {
      const resolvedStageName = toStageName(job, stageName);
      const createdAt = toIsoDateText(
        job.created_at
        ?? job.createdAt
        ?? job.createAt
        ?? stage.created_at
        ?? stage.createdAt
        ?? stage.createAt
      );
      const startedAt = toIsoDateText(
        job.timestamp
        ?? job.started_at
        ?? job.startedAt
        ?? job.startTime
        ?? job.start_at
        ?? job.created_at
        ?? job.createdAt
        ?? job.createAt
      );
      const finishedAt = toIsoDateText(job.finished_at ?? job.finishedAt ?? job.endTime ?? job.updated_at);
      const durationSec = toRuntimeDurationSec(job, startedAt, finishedAt);
      const resolvedFinishedAt = finishedAt ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);
      pushJob({
        id: String(job.id ?? job.buildId ?? job.nodeId ?? job.jobId ?? `${resolvedStageName}-${jobIndex + 1}`),
        name: toText(job.name ?? job.displayName ?? job.nodeNm ?? job.jobName) ?? `${resolvedStageName} / job-${jobIndex + 1}`,
        stage: resolvedStageName,
        status: toPipelineJobStatus(job.status ?? job.result ?? job.nodeStatus ?? job.state, job.inProgress),
        runnerName: toText(job.runnerName ?? job.runner ?? stage.runnerName ?? stage.runner),
        createdAt,
        startedAt,
        finishedAt: resolvedFinishedAt,
        durationSec,
      });
    });
  });

  getRootJobs(detail).forEach((job, index) => {
    const stageName = toStageName(job, `stage-${index + 1}`);
    const createdAt = toIsoDateText(
      job.created_at
      ?? job.createdAt
      ?? job.createAt
    );
    const startedAt = toIsoDateText(
      job.timestamp
      ?? job.started_at
      ?? job.startedAt
      ?? job.startTime
      ?? job.start_at
      ?? job.created_at
      ?? job.createdAt
      ?? job.createAt
    );
    const finishedAt = toIsoDateText(job.finished_at ?? job.finishedAt ?? job.endTime ?? job.updated_at);
    const durationSec = toRuntimeDurationSec(job, startedAt, finishedAt);
    const resolvedFinishedAt = finishedAt ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);
    pushJob({
      id: String(job.id ?? job.buildId ?? job.nodeId ?? job.jobId ?? `${stageName}-${index + 1}`),
      name: toText(job.name ?? job.displayName ?? job.nodeNm ?? job.jobName) ?? `${stageName} / job-${index + 1}`,
      stage: stageName,
      status: toPipelineJobStatus(job.status ?? job.result ?? job.nodeStatus ?? job.state, job.inProgress),
      runnerName: toText(job.runnerName ?? job.runner),
      createdAt,
      startedAt,
      finishedAt: resolvedFinishedAt,
      durationSec,
    });
  });

  return jobs;
};

const toNumericJobId = (value: string): number | undefined => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return parsed;
};

const loadJenkinsPipelineStageLogRecord = async (
  projectId: number,
  pipelineName: string,
  buildId: number,
  stageId: number,
): Promise<RawRecord> => {
  try {
    const response = await getBuildPipelinePipelineNameProjectIdBuildIdStageId(getApiClient(), {
      pathParams: {
        pipelineName,
        projectId,
        buildId,
        stageId,
      },
    });
    return resolvePipelineDetailRecord(response);
  } catch {
    return {};
  }
};

type JenkinsRuntimeSummary = {
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
};

const toJenkinsRuntimeSummary = (logRecord: RawRecord): JenkinsRuntimeSummary => {
  const logList = toRecordArray(logRecord.logList);
  if (logList.length === 0) {
    const startedAt = toIsoDateText(logRecord.startTime ?? logRecord.startedAt ?? logRecord.timestamp);
    const finishedAt = toIsoDateText(logRecord.endTime ?? logRecord.finishedAt);
    const durationSec = toRuntimeDurationSec(logRecord, startedAt, finishedAt);
    const resolvedFinishedAt = finishedAt ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);
    return {
      startedAt,
      finishedAt: resolvedFinishedAt,
      durationSec,
    };
  }

  let earliestStartedAtMs: number | undefined;
  let latestFinishedAtMs: number | undefined;
  let durationTotalSec = 0;
  let hasDuration = false;

  logList.forEach((logItem) => {
    const startedAt = toIsoDateText(
      logItem.startTime
      ?? logItem.startedAt
      ?? logItem.started_at
      ?? logItem.timestamp
      ?? logItem.created_at,
    );
    const finishedAt = toIsoDateText(
      logItem.endTime
      ?? logItem.finishedAt
      ?? logItem.finished_at
      ?? logItem.updated_at,
    );
    const durationSec = toRuntimeDurationSec(logItem, startedAt, finishedAt);
    const resolvedFinishedAt = finishedAt ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);

    const startedAtMs = startedAt ? new Date(startedAt).getTime() : Number.NaN;
    const finishedAtMs = resolvedFinishedAt ? new Date(resolvedFinishedAt).getTime() : Number.NaN;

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

    if (typeof durationSec === 'number' && durationSec >= 0) {
      durationTotalSec += Math.floor(durationSec);
      hasDuration = true;
    }
  });

  const startedAt = earliestStartedAtMs === undefined
    ? undefined
    : new Date(earliestStartedAtMs).toISOString();
  const finishedAt = latestFinishedAtMs === undefined
    ? undefined
    : new Date(latestFinishedAtMs).toISOString();
  const durationFromRange = inferDurationSecFromRange(startedAt, finishedAt);

  return {
    startedAt,
    finishedAt,
    durationSec: durationFromRange ?? (hasDuration ? durationTotalSec : undefined),
  };
};

const enrichJobsWithJenkinsRuntime = async (
  jobs: PipelineDatailJob[],
  projectId: number,
  pipelineName: string,
  buildId: number,
): Promise<PipelineDatailJob[]> => {
  if (jobs.length === 0) {
    return jobs;
  }

  const enrichedJobs = await Promise.all(
    jobs.map(async (job) => {
      const stageId = toNumericJobId(job.id);
      if (!stageId) {
        return job;
      }

      const logRecord = await loadJenkinsPipelineStageLogRecord(projectId, pipelineName, buildId, stageId);
      const runtime = toJenkinsRuntimeSummary(logRecord);
      const startedAt = runtime.startedAt ?? job.startedAt;
      const durationSec = runtime.durationSec ?? job.durationSec;
      const finishedAt = runtime.finishedAt
        ?? job.finishedAt
        ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);

      return {
        ...job,
        startedAt,
        finishedAt,
        durationSec,
      };
    }),
  );

  return enrichedJobs;
};

type ResolvedJenkinsPipelineTarget = {
  job: BuildPipelineItem;
  build: BuildPipelineBuild;
  pipelineName: string;
  displayName?: string;
  buildId: string;
  routeIid: string;
};

const resolveTargetPipeline = (
  pipelines: BuildPipelineItem[],
  pipelineIid: string,
): BuildPipelineItem | undefined => {
  return pipelines.find((item) => String(item.id ?? '') === pipelineIid);
};

const normalizePipelineIid = (value: unknown): string | undefined => {
  const text = typeof value === 'string' ? value.trim() : String(value ?? '').trim();
  return text || undefined;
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

const resolveJenkinsBuildRefName = (pipeline: BuildPipelineItem, build: BuildPipelineBuild) => {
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

const resolveJenkinsBuildCommitSha = (pipeline: BuildPipelineItem, build: BuildPipelineBuild) => {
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

const toJenkinsPipelineExecutionStatus = (build: BuildPipelineBuild, fallbackStatus?: string) => {
  if (typeof build.inProgress === 'boolean' && build.inProgress) {
    return 'running' as const;
  }
  return toPipelineExecutionStatus(toText(build.result) ?? fallbackStatus);
};

const resolveJenkinsTargetPipeline = (
  pipelines: BuildPipelineItem[],
  requestedPipelineIid: string,
  fallbackPipelineName?: string,
): ResolvedJenkinsPipelineTarget | undefined => {
  const requestedLocator = parseJenkinsPipelineRouteId(requestedPipelineIid);
  const requestedBuildId = requestedLocator?.buildId ?? normalizePipelineIid(requestedPipelineIid);

  const allTargets: ResolvedJenkinsPipelineTarget[] = [];
  const pipelineCount = pipelines.length;
  pipelines.forEach((pipeline, pipelineIndex) => {
    const displayName = resolveJenkinsPipelineDisplayName(pipeline, fallbackPipelineName);
    const pipelineName = resolveJenkinsPipelineIdentityName(pipeline, {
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
      const buildId = normalizePipelineIid(build.id ?? `${pipelineIndex + 1}-${buildIndex + 1}`);
      if (!buildId) {
        return;
      }
      const routeIid = encodeJenkinsPipelineRouteId(pipelineName, buildId);
      allTargets.push({
        job: pipeline,
        build,
        pipelineName,
        displayName,
        buildId,
        routeIid,
      });
    });
  });

  if (allTargets.length === 0) {
    return undefined;
  }

  if (requestedLocator) {
    const matched = allTargets.find((target) => (
      target.pipelineName === requestedLocator.pipelineName
      && target.buildId === requestedLocator.buildId
    ));
    if (matched) {
      return matched;
    }
  }

  if (requestedBuildId) {
    const matchedByBuildId = allTargets.find((target) => target.buildId === requestedBuildId);
    if (matchedByBuildId) {
      return matchedByBuildId;
    }
  }

  return [...allTargets].sort((left, right) => {
    const timestampDiff = new Date(right.build.timestamp ?? '').getTime() - new Date(left.build.timestamp ?? '').getTime();
    if (Number.isFinite(timestampDiff) && timestampDiff !== 0) {
      return timestampDiff;
    }
    return right.buildId.localeCompare(left.buildId);
  })[0];
};

const createFallbackDetailData = (payload: PipelineDatailLoadPayload): PipelineDatailData => ({
  name: payload.pipelineIid ? `Pipeline #${toPipelineDisplayIid(payload.pipelineIid)}` : 'Pipeline',
  pipelineIid: payload.pipelineIid,
  projectName: payload.repoCode,
  supportsPipelineActions: true,
  requiresVariableInput: false,
  refName: payload.ref ?? '-',
  commitSha: payload.sha ?? '-',
  triggeredBy: '-',
  status: 'pending',
  jobs: [],
});

export const createPipelineDetailPageActions = (
  options: CreatePipelineDetailPageActionsOptions,
): PipelineDatailActions => {
  let latestLoadPayload: PipelineDatailLoadPayload | null = options.initialLoadPayload ?? null;
  let latestResolvedPipelineIid: string | undefined;
  let latestGitlabRunnerId: number | undefined;
  let latestPipelineWebUrl: string | undefined;
  let latestCicdToolName: string | undefined;
  let latestRequiresVariableInput = false;
  let latestManualJobId: number | undefined;

  const requirePayload = () => {
    if (!latestLoadPayload) {
      throw new Error('Pipeline detail context가 없습니다. onLoadDetail를 먼저 호출해주세요.');
    }
    return latestLoadPayload;
  };

  const requireProjectId = () => {
    const payload = requirePayload();
    if (payload.projectId <= 0) {
      throw new Error('projectId가 없어 Pipeline API를 호출할 수 없습니다.');
    }
    return payload.projectId;
  };

  const resolveGitlabRunnerId = () => {
    if (latestGitlabRunnerId && latestGitlabRunnerId > 0) {
      return latestGitlabRunnerId;
    }
    return requireProjectId();
  };

  const resolvePipelineIid = (candidate?: string) => {
    const normalizedCandidate = candidate?.trim();
    if (normalizedCandidate) {
      return normalizedCandidate;
    }
    if (latestResolvedPipelineIid) {
      return latestResolvedPipelineIid;
    }
    return requirePayload().pipelineIid;
  };

  return createPipelineDatailActions({
    // UI 연동:
    // - 상세 헤더의 뒤로가기 버튼 클릭
    // 권장 API(@gitsop/api-sdk):
    // - API 호출 없이 목록 라우트로 이동만 수행
    onBackToList: () => {
      const payload = requirePayload();
      if (payload.returnTo) {
        options.push(payload.returnTo);
        return;
      }
      options.push(buildPipelineListPath(payload));
    },

    onOpenBranch: (branchName: string) => {
      const normalizedBranchName = toText(branchName)?.trim();
      if (!normalizedBranchName || normalizedBranchName === '-') {
        return;
      }

      const payload = requirePayload();
      options.push(buildBranchFilesPath(payload, normalizedBranchName));
    },

    onOpenCommit: (commitSha: string, branchName?: string) => {
      const normalizedCommitSha = toText(commitSha)?.trim();
      if (!normalizedCommitSha || normalizedCommitSha === '-') {
        return;
      }

      const payload = requirePayload();
      options.push(buildCommitDetailPath(payload, normalizedCommitSha, branchName));
    },

    // UI 연동:
    // - 상세 페이지 최초 진입 시 데이터 로딩
    // - 상세 로딩 실패 후 "다시 시도" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineProjectId(projectId, { ref, sha })
    // - (개별 상세 보강) /gitlabrunner/build/pipeline/{projectId}/{pipelineId} (SDK 고정 샘플 경로 대신 client.request 사용)
    onLoadDetail: async (payload, callbacks) => {
      latestLoadPayload = payload;
      latestResolvedPipelineIid = undefined;
      latestGitlabRunnerId = undefined;
      latestPipelineWebUrl = undefined;
      latestCicdToolName = undefined;
      latestRequiresVariableInput = false;
      latestManualJobId = undefined;

      if (payload.projectId <= 0) {
        const emptyData = createFallbackDetailData(payload);
        callbacks?.onUpdate?.(emptyData);
        callbacks?.onComplete?.(emptyData);
        return emptyData;
      }

      const listResponse = await getBuildPipelineProjectId(getApiClient(), {
        pathParams: { projectId: payload.projectId },
        query: {
          ref: payload.ref,
          sha: payload.sha,
        },
      });

      const infos = (listResponse?.result?.info ?? []) as BuildPipelineInfo[];
      const pipelines = (listResponse?.result?.pipeline ?? []) as BuildPipelineItem[];
      const primaryInfo = infos[0];
      latestCicdToolName = toText(primaryInfo?.cicdToolNm);
      latestGitlabRunnerId = toPositiveNumber(primaryInfo?.adminId) ?? payload.projectId;

      const isJenkinsPipeline = isJenkinsCicdToolName(latestCicdToolName);
      const resolvedJenkinsTarget = isJenkinsPipeline
        ? resolveJenkinsTargetPipeline(
          pipelines,
          payload.pipelineIid,
          toText(primaryInfo?.pipelineNm),
        )
        : undefined;

      const targetPipeline = isJenkinsPipeline
        ? resolvedJenkinsTarget?.job
        : resolveTargetPipeline(pipelines, payload.pipelineIid);
      const resolvedPipelineIid = isJenkinsPipeline
        ? (
          resolvedJenkinsTarget?.routeIid
          ?? normalizePipelineIid(payload.pipelineIid)
        )
        : normalizePipelineIid(targetPipeline?.id ?? payload.pipelineIid);
      if (!resolvedPipelineIid) {
        const emptyData = createFallbackDetailData(payload);
        callbacks?.onUpdate?.(emptyData);
        callbacks?.onComplete?.(emptyData);
        return emptyData;
      }
      latestResolvedPipelineIid = resolvedPipelineIid;
      latestPipelineWebUrl = toText(targetPipeline?.web_url);
      const resolvedCommitSha = isJenkinsPipeline && resolvedJenkinsTarget && targetPipeline
        ? resolveJenkinsBuildCommitSha(targetPipeline, resolvedJenkinsTarget.build)
        : (targetPipeline?.sha || payload.sha || '-');
      const resolvedRefName = isJenkinsPipeline && resolvedJenkinsTarget && targetPipeline
        ? resolveJenkinsBuildRefName(targetPipeline, resolvedJenkinsTarget.build)
        : (targetPipeline?.ref || payload.ref);
      const commitTitlePromise = fetchCommitTitleBySha(
        payload.projectId,
        resolvedCommitSha,
      );
      const resolvedJenkinsBuildId = toPositiveNumber(resolvedJenkinsTarget?.buildId);

      let detail: RawRecord = {};
      if (isJenkinsPipeline) {
        if (resolvedJenkinsBuildId && resolvedJenkinsTarget?.pipelineName) {
          try {
            const detailResponse = await getBuildPipelinePipelineNameProjectIdBuildId(getApiClient(), {
              pathParams: {
                pipelineName: resolvedJenkinsTarget.pipelineName,
                projectId: payload.projectId,
                buildId: resolvedJenkinsBuildId,
              },
            });
            detail = resolvePipelineDetailRecord(detailResponse);
          } catch {
            detail = {};
          }
        }
      } else {
        try {
          const detailResponse = await getApiClient().request<BuildPipelineDetailResponse>({
            method: 'GET',
            url: buildDynamicPipelineDetailPath(payload.projectId, resolvedPipelineIid),
          });
          detail = resolvePipelineDetailRecord(detailResponse.data);
        } catch {
          detail = {};
        }
      }

      const jobs = mapDetailJobs(detail);
      const jobsWithJenkinsRuntime = isJenkinsPipeline && resolvedJenkinsTarget?.pipelineName && resolvedJenkinsBuildId
        ? await enrichJobsWithJenkinsRuntime(
          jobs,
          payload.projectId,
          resolvedJenkinsTarget.pipelineName,
          resolvedJenkinsBuildId,
        )
        : jobs;
      const runtimeFromJobs = computePipelineRuntimeFromJobs(jobsWithJenkinsRuntime);
      const status = isJenkinsPipeline && resolvedJenkinsTarget
        ? toJenkinsPipelineExecutionStatus(
          resolvedJenkinsTarget.build,
          toText(detail.status) ?? targetPipeline?.status,
        )
        : toPipelineExecutionStatus(toText(detail.status) ?? targetPipeline?.status);
      const fallbackStartedAt = toIsoDateText(
        detail.started_at
        ?? detail.startedAt
        ?? detail.startTime
        ?? detail.createAt
        ?? detail.created_at
        ?? resolvedJenkinsTarget?.build.startTime
        ?? resolvedJenkinsTarget?.build.startedAt
        ?? resolvedJenkinsTarget?.build.timestamp
        ?? targetPipeline?.started_at
        ?? targetPipeline?.created_at,
      );
      const fallbackFinishedAt = toIsoDateText(
        detail.finished_at
        ?? detail.finishedAt
        ?? detail.endTime
        ?? detail.endAt
        ?? detail.updated_at
        ?? detail.updatedAt
        ?? resolvedJenkinsTarget?.build.finishedAt
        ?? resolvedJenkinsTarget?.build.endTime
        ?? targetPipeline?.finished_at
        ?? targetPipeline?.updated_at,
      );
      const startedAt = runtimeFromJobs.startedAt ?? fallbackStartedAt;
      const createdAt = toIsoDateText(
        detail.created_at
        ?? detail.createdAt
        ?? detail.createAt
        ?? resolvedJenkinsTarget?.build.timestamp
        ?? targetPipeline?.created_at
        ?? fallbackStartedAt,
      );
      const jobDurationSec = runtimeFromJobs.jobDurationSec;
      const durationSecCandidate =
        runtimeFromJobs.durationSec
        ?? toRuntimeDurationSec(detail, startedAt, runtimeFromJobs.finishedAt ?? fallbackFinishedAt)
        ?? toDurationSec(detail.duration ?? detail.durationSec ?? detail.duration_time ?? detail.durationTime)
        ?? toDurationSec(
          resolvedJenkinsTarget?.build.duration
          ?? resolvedJenkinsTarget?.build.durationSec
          ?? resolvedJenkinsTarget?.build.duration_time
          ?? resolvedJenkinsTarget?.build.durationTime,
        )
        ?? toDurationSec(
          targetPipeline?.duration
          ?? targetPipeline?.durationSec
          ?? targetPipeline?.duration_time
          ?? targetPipeline?.durationTime
        )
        ?? inferDurationSecFromRange(startedAt, runtimeFromJobs.finishedAt ?? fallbackFinishedAt);
      const finishedAt = runtimeFromJobs.finishedAt
        ?? fallbackFinishedAt
        ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSecCandidate);
      const durationSec = durationSecCandidate ?? inferDurationSecFromRange(startedAt, finishedAt);
      const totalDurationSec = inferDurationSecFromRange(createdAt, finishedAt);

      const nextData: PipelineDatailData = {
        name: toText(detail.name ?? detail.pipelineNm ?? detail.pipelineName)
          ?? (resolvedJenkinsTarget ? `${resolvedJenkinsTarget.displayName ?? resolvedJenkinsTarget.pipelineName} #${resolvedJenkinsTarget.buildId}` : undefined)
          ?? `Pipeline #${toPipelineDisplayIid(resolvedPipelineIid)}`,
        pipelineIid: resolvedPipelineIid,
        projectName: primaryInfo?.projectNm || payload.repoCode,
        supportsPipelineActions: supportsPipelineActionsForCicdTool(latestCicdToolName),
        requiresVariableInput: shouldPromptPipelineVariableInput(detail),
        refName: resolvedRefName || '-',
        commitSha: resolvedCommitSha,
        commitTitle: (
          await commitTitlePromise
        ) ?? toText(detail.commitTitle ?? detail.commitMsg ?? detail.title),
        triggeredBy: toText(detail.triggeredBy ?? detail.userNm ?? detail.userName) ?? '-',
        status,
        createdAt,
        startedAt,
        finishedAt,
        durationSec,
        totalDurationSec,
        jobDurationSec,
        runnerDescription: toText(detail.runnerDescription ?? detail.runnerName ?? primaryInfo?.host),
        environment: toText(detail.environment ?? detail.env ?? detail.deployEnv),
        jobs: jobsWithJenkinsRuntime,
      };
      latestRequiresVariableInput = nextData.requiresVariableInput === true;
      latestManualJobId = resolveManualJobPlayId(detail);

      callbacks?.onUpdate?.(nextData);
      callbacks?.onComplete?.(nextData);
      return nextData;
    },

    // UI 연동:
    // - 파이프라인/잡 다이어그램의 Job row 클릭
    // 권장 API(@gitsop/api-sdk):
    // - 상세 화면에서는 API 호출 없이 라우팅만 수행하고, 로그 페이지에서 getGitlabrunnerBuildPipelineProjectIdJobJobId 호출
    onSelectJob: (jobId: string) => {
      const payload = requirePayload();
      const pipelineIid = resolvePipelineIid();
      options.push(buildJobLogPath(payload, pipelineIid, jobId));
    },

    // UI 연동:
    // - (상세 헤더 액션 버튼 연결 시) "Open in Gitlab"
    // 권장 API(@gitsop/api-sdk):
    // - 목록 API(getBuildPipelineProjectId)에서 받은 pipeline.web_url 사용
    onOpenInGitlab: () => {
      if (typeof window === 'undefined' || !latestPipelineWebUrl) {
        return;
      }
      window.open(latestPipelineWebUrl, '_blank', 'noopener,noreferrer');
    },

    onShouldPromptRetryVariables: async () => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return false;
      }
      return latestRequiresVariableInput;
    },

    // UI 연동:
    // - (상세 헤더 액션 버튼 연결 시) "Pipeline 재실행"
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry(gitlabrunnerId, { pipelineId, projectId })
    onRetryPipeline: async (payload: PipelineDatailRetryPayload) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = requireProjectId();
      if (payload.variables !== undefined) {
        if (!latestManualJobId) {
          throw new Error('manual job id가 없어 수동 실행을 트리거할 수 없습니다.');
        }

        await postGitlabrunnerBuildPipelineProjectIdJobJobIdPlay(getApiClient(), {
          pathParams: {
            projectId,
            jobId: latestManualJobId,
          },
          body: toVariableEntries(payload.variables),
        });
        return;
      }

      const gitlabRunnerId = resolveGitlabRunnerId();
      const targetPipelineIid = resolvePipelineIid(payload.pipelineIid);

      await getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          pipelineId: targetPipelineIid,
          projectId: String(projectId),
        },
      });
    },

    onPlayManualJob: async (payload: PipelineDatailManualPlayPayload) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = requireProjectId();
      const manualJobId = toPositiveNumber(payload.jobId);
      if (!manualJobId) {
        throw new Error('manual job id가 유효하지 않아 수동 실행을 트리거할 수 없습니다.');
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
    // - (상세 헤더 액션 버튼 연결 시) "Pipeline 중지"
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel(gitlabrunnerId, { pipelineId, projectId })
    onCancelPipeline: async (pipelineIid: string) => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = requireProjectId();
      const gitlabRunnerId = resolveGitlabRunnerId();
      const targetPipelineIid = resolvePipelineIid(pipelineIid);

      await getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerCancel(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          pipelineId: targetPipelineIid,
          projectId: String(projectId),
        },
      });
    },

    // UI 연동:
    // - (상세 Job 액션 버튼 연결 시) "Job 재실행"
    // 권장 API(@gitsop/api-sdk):
    // - 현재 SDK에 job 단위 retry 엔드포인트가 없어 pipeline retry API로 대체
    onRetryJob: async () => {
      if (!supportsPipelineActionsForCicdTool(latestCicdToolName)) {
        return;
      }

      const projectId = requireProjectId();
      const gitlabRunnerId = resolveGitlabRunnerId();
      const targetPipelineIid = resolvePipelineIid();

      await getBuildPipelineGitlabrunnerGitlabrunnerIdTriggerRetry(getApiClient(), {
        pathParams: { gitlabrunnerId: gitlabRunnerId },
        query: {
          pipelineId: targetPipelineIid,
          projectId: String(projectId),
        },
      });
    },
  });
};
