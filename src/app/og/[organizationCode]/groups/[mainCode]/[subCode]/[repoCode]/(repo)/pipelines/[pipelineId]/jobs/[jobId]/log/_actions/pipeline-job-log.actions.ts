'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import {
  createPipelineJobLogActions,
  type PipelineJobLogActions,
  type PipelineJobLogLoadPayload,
} from '@/components/pipelines/pipeline-job-log-screen/actions';
import type {
  PipelineJobLogData,
  PipelineJobLogSource,
  PipelineJobLogStage,
  PipelineJobLogStatus,
} from '@/components/pipelines/pipeline-job-log-screen/types';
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
import { isJenkinsCicdToolName } from '@/lib/utils/cicd-tool';
import {
  resolveJenkinsPipelineDisplayName,
  resolveJenkinsPipelineIdentityName,
} from '@/lib/utils/jenkins-pipeline';
import {
  getApiClient,
  getBuildPipelineProjectId,
  getBuildPipelinePipelineNameProjectIdBuildId,
  getBuildPipelinePipelineNameProjectIdBuildIdStageId,
  getGitlabrunnerBuildPipelineProjectIdJobJobId,
} from '@/services/apis';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';
import {
  buildPipelineJobLogBackHref,
  buildPipelineJobLogBranchHref,
  buildPipelineJobLogCommitHref,
  buildPipelineJobLogPipelineHref,
} from '@/components/pipelines/pipeline-job-log-screen/navigation';

type CreatePipelineJobLogPageActionsOptions = {
  push: (href: string) => void;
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
  jobName?: string;
  pipelineNm?: string;
  projectNm?: string;
  builds?: BuildPipelineBuild[];
};

type BuildPipelineDetailResponse = {
  result?: {
    detail?: RawRecord;
  };
};

type StageJobMeta = {
  id: string;
  name: string;
  status: PipelineJobLogStatus;
  stageName: string;
  originalOrder: number;
  runnerName?: string;
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
};

type StageAggregate = {
  name: string;
  jobs: PipelineJobLogStage['jobs'];
  originalOrder: number;
  startedAt?: string;
};

const computePipelineRuntimeFromJobs = (
  jobs: Array<{ stageName: string; startedAt?: string; finishedAt?: string; durationSec?: number }>,
) => {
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

    const stageDurationFromRange = Number.isFinite(startedAtMs) && Number.isFinite(finishedAtMs)
      ? inferDurationSecFromRange(new Date(startedAtMs).toISOString(), new Date(finishedAtMs).toISOString())
      : undefined;
    const stageDurationCandidate = stageDurationFromRange ?? job.durationSec;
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

const toPipelineJobLogStatus = (
  status: unknown,
  inProgress?: unknown,
): PipelineJobLogStatus => {
  if (typeof inProgress === 'boolean' && inProgress) {
    return 'running';
  }

  const normalized = toText(status)?.toLowerCase();

  if (normalized === 'manual') return 'manual';
  if (normalized === 'skipped') return 'skipped';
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

  return 'pending';
};

const toPipelineJobLogSource = (value: unknown): PipelineJobLogSource => {
  const normalized = toText(value)?.toLowerCase();
  if (normalized === 'mr' || normalized === 'merge_request' || normalized === 'merge-request') {
    return 'mr';
  }
  return 'manual';
};

const buildRepoBasePath = (payload: PipelineJobLogLoadPayload) => {
  return buildRepositoryBasePath({
    organizationCode: payload.organizationCode,
    mainCode: payload.mainCode,
    subCode: payload.subCode,
    repoCode: payload.repoCode,
  });
};

const buildJobLogPath = (
  payload: PipelineJobLogLoadPayload,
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

const loadPipelineDetailRecord = async (
  projectId: number,
  pipelineIid: string,
): Promise<RawRecord> => {
  try {
    const detailResponse = await getApiClient().request<BuildPipelineDetailResponse>({
      method: 'GET',
      url: buildDynamicPipelineDetailPath(projectId, pipelineIid),
    });
    return resolvePipelineDetailRecord(detailResponse.data);
  } catch {
    return {};
  }
};

const loadJenkinsPipelineDetailRecord = async (
  projectId: number,
  pipelineName: string,
  buildId: number,
): Promise<RawRecord> => {
  try {
    const detailResponse = await getBuildPipelinePipelineNameProjectIdBuildId(getApiClient(), {
      pathParams: {
        pipelineName,
        projectId,
        buildId,
      },
    });
    return resolvePipelineDetailRecord(detailResponse);
  } catch {
    return {};
  }
};

const loadJenkinsPipelineStageLogRecord = async (
  projectId: number,
  pipelineName: string,
  buildId: number,
  stageId: number,
): Promise<RawRecord> => {
  try {
    const logResponse = await getBuildPipelinePipelineNameProjectIdBuildIdStageId(getApiClient(), {
      pathParams: {
        pipelineName,
        projectId,
        buildId,
        stageId,
      },
    });
    return resolvePipelineDetailRecord(logResponse);
  } catch {
    return {};
  }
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

type ResolvedJenkinsPipelineTarget = {
  job: BuildPipelineItem;
  build: BuildPipelineBuild;
  pipelineName: string;
  displayName?: string;
  buildId: string;
  routeIid: string;
};

const resolveJenkinsTargetPipeline = (
  pipelines: BuildPipelineItem[],
  requestedPipelineIid: string,
  info?: BuildPipelineInfo,
): ResolvedJenkinsPipelineTarget | undefined => {
  const requestedLocator = parseJenkinsPipelineRouteId(requestedPipelineIid);
  const requestedBuildId = requestedLocator?.buildId ?? toText(requestedPipelineIid);

  const targets: ResolvedJenkinsPipelineTarget[] = [];
  const pipelineCount = pipelines.length;
  pipelines.forEach((pipeline, pipelineIndex) => {
    const displayName = resolveJenkinsPipelineDisplayName(pipeline, info?.pipelineNm);
    const pipelineName = resolveJenkinsPipelineIdentityName(pipeline, {
      fallbackPipelineName: info?.pipelineNm,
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
      const routeIid = encodeJenkinsPipelineRouteId(pipelineName, buildId);
      targets.push({
        job: pipeline,
        build,
        pipelineName,
        displayName,
        buildId,
        routeIid,
      });
    });
  });

  if (targets.length === 0) {
    return undefined;
  }

  if (requestedLocator) {
    const matched = targets.find((target) => (
      target.pipelineName === requestedLocator.pipelineName
      && target.buildId === requestedLocator.buildId
    ));
    if (matched) {
      return matched;
    }
  }

  if (requestedBuildId) {
    const matchedByBuildId = targets.find((target) => target.buildId === requestedBuildId);
    if (matchedByBuildId) {
      return matchedByBuildId;
    }
  }

  return [...targets].sort((left, right) => {
    const startedAtDiff = compareDateAsc(
      toIsoDateText(right.build.timestamp ?? right.job.started_at ?? right.job.created_at),
      toIsoDateText(left.build.timestamp ?? left.job.started_at ?? left.job.created_at),
    );
    if (startedAtDiff !== 0) {
      return startedAtDiff;
    }
    return right.buildId.localeCompare(left.buildId);
  })[0];
};

const toJenkinsRawLog = (logRecord: RawRecord): string => {
  const logList = toRecordArray(logRecord.logList);
  if (logList.length > 0) {
    return logList
      .map((item) => toText(item.text ?? item.nodeScript ?? item.message ?? item.log))
      .filter((line): line is string => Boolean(line))
      .join('\n');
  }

  return toText(logRecord.text ?? logRecord.log ?? logRecord.message) ?? '';
};

type JenkinsRuntimeSummary = {
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
};

const toJenkinsRuntimeSummary = (logRecord: RawRecord): JenkinsRuntimeSummary => {
  const logList = toRecordArray(logRecord.logList);
  if (logList.length === 0) {
    return {
      startedAt: toIsoDateText(logRecord.startTime ?? logRecord.startedAt ?? logRecord.timestamp),
      finishedAt: toIsoDateText(logRecord.endTime ?? logRecord.finishedAt),
      durationSec: toRuntimeDurationSec(logRecord),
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

const toNumericJobId = (value: string): number | undefined => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return parsed;
};

const mapStagesAndJobs = (detail: RawRecord) => {
  const stages = toRecordArray(detail.stages);
  const stageByName = new Map<string, StageAggregate>();
  const jobsById = new Map<string, StageJobMeta>();
  let stageCounter = 0;
  let globalJobOrder = 0;

  const ensureStage = (
    stageName: string,
    options?: {
      originalOrderHint?: number;
      startedAt?: string;
    },
  ): StageAggregate => {
    const existing = stageByName.get(stageName);
    if (existing) {
      if (typeof options?.originalOrderHint === 'number') {
        existing.originalOrder = Math.min(existing.originalOrder, options.originalOrderHint);
      }
      if (!existing.startedAt && options?.startedAt) {
        existing.startedAt = options.startedAt;
      }
      return existing;
    }

    const created: StageAggregate = {
      name: stageName,
      jobs: [],
      originalOrder: options?.originalOrderHint ?? stageCounter,
      startedAt: options?.startedAt,
    };
    stageCounter += 1;
    stageByName.set(stageName, created);
    return created;
  };

  const pushStageJob = (
    stageName: string,
    job: PipelineJobLogStage['jobs'][number],
    options?: {
      originalOrderHint?: number;
      startedAt?: string;
    },
  ) => {
    const stage = ensureStage(stageName, options);
    if (stage.jobs.some((existing) => existing.id === job.id)) {
      return;
    }
    stage.jobs.push(job);
  };

  const upsertJobMeta = (jobMeta: StageJobMeta) => {
    const existing = jobsById.get(jobMeta.id);
    if (!existing) {
      jobsById.set(jobMeta.id, jobMeta);
      return;
    }

    jobsById.set(jobMeta.id, {
      ...existing,
      ...jobMeta,
      stageName: existing.stageName || jobMeta.stageName,
      originalOrder: Math.min(existing.originalOrder, jobMeta.originalOrder),
      startedAt: existing.startedAt ?? jobMeta.startedAt,
      finishedAt: existing.finishedAt ?? jobMeta.finishedAt,
      durationSec: existing.durationSec ?? jobMeta.durationSec,
      runnerName: existing.runnerName ?? jobMeta.runnerName,
    });
  };

  stages.forEach((stage, stageIndex) => {
    const defaultStageName = toText(stage.name)
      ?? toText(stage.displayName)
      ?? toText(stage.stageNm)
      ?? `stage-${stageIndex + 1}`;
    const stageName = toStageName(stage, defaultStageName);
    const stageJobs = toJobArrayFromStage(stage);
    const stageJobRecords = stageJobs.length > 0 ? stageJobs : [stage];
    const stageStartedAt = toIsoDateText(
      stage.started_at
      ?? stage.startedAt
      ?? stage.startTime
      ?? stage.created_at
      ?? stage.createdAt
      ?? stage.timestamp
    );

    ensureStage(stageName, {
      originalOrderHint: stageIndex,
      startedAt: stageStartedAt,
    });

    const jobs = stageJobRecords.map((job, jobIndex) => {
      const resolvedStageName = toStageName(job, stageName);
      const id = String(job.id ?? job.buildId ?? job.nodeId ?? job.jobId ?? `${stageName}-${jobIndex + 1}`);
      const name = toText(job.name ?? job.displayName ?? job.nodeNm ?? job.jobName) ?? `${stageName} / job-${jobIndex + 1}`;
      const status = toPipelineJobLogStatus(job.status ?? job.result ?? job.nodeStatus ?? job.state, job.inProgress);
      const startedAt = toIsoDateText(
        job.timestamp
        ?? job.created_at
        ?? job.createdAt
        ?? job.started_at
        ?? job.startedAt
        ?? job.startTime
      );
      const finishedAt = toIsoDateText(job.finished_at ?? job.finishedAt ?? job.endTime ?? job.updated_at);
      const durationSec = toRuntimeDurationSec(job, startedAt, finishedAt);
      const resolvedFinishedAt = finishedAt ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);

      upsertJobMeta({
        id,
        name,
        status,
        stageName: resolvedStageName,
        originalOrder: globalJobOrder,
        runnerName: toText(job.runnerName ?? job.runner ?? stage.runnerName ?? stage.runner),
        startedAt,
        finishedAt: resolvedFinishedAt,
        durationSec,
      });
      globalJobOrder += 1;

      return {
        id,
        name,
        status,
      };
    });

    jobs.forEach((job) => {
      const jobMeta = jobsById.get(job.id);
      const jobStageName = jobMeta?.stageName ?? defaultStageName;
      pushStageJob(jobStageName, job, {
        originalOrderHint: stageIndex,
        startedAt: jobMeta?.startedAt ?? stageStartedAt,
      });
    });
  });

  getRootJobs(detail).forEach((job, index) => {
    const stageName = toStageName(job, `stage-${index + 1}`);
    const id = String(job.id ?? job.buildId ?? job.nodeId ?? job.jobId ?? `${stageName}-${index + 1}`);
    const name = toText(job.name ?? job.displayName ?? job.nodeNm ?? job.jobName) ?? `${stageName} / job-${index + 1}`;
    const status = toPipelineJobLogStatus(job.status ?? job.result ?? job.nodeStatus ?? job.state, job.inProgress);
    const startedAt = toIsoDateText(
      job.timestamp
      ?? job.created_at
      ?? job.createdAt
      ?? job.started_at
      ?? job.startedAt
      ?? job.startTime
    );
    const finishedAt = toIsoDateText(job.finished_at ?? job.finishedAt ?? job.endTime ?? job.updated_at);
    const durationSec = toRuntimeDurationSec(job, startedAt, finishedAt);
    const resolvedFinishedAt = finishedAt ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSec);

    upsertJobMeta({
      id,
      name,
      status,
      stageName,
      originalOrder: globalJobOrder,
      runnerName: toText(job.runnerName ?? job.runner),
      startedAt,
      finishedAt: resolvedFinishedAt,
      durationSec,
    });
    globalJobOrder += 1;

    pushStageJob(stageName, {
      id,
      name,
      status,
    }, {
      originalOrderHint: stages.length + index,
      startedAt,
    });
  });

  const mappedStages: PipelineJobLogStage[] = Array.from(stageByName.values())
    .map((stage) => {
      const jobs = [...stage.jobs].sort((left, right) => {
        const leftMeta = jobsById.get(left.id);
        const rightMeta = jobsById.get(right.id);
        const startedAtDiff = compareDateAsc(leftMeta?.startedAt, rightMeta?.startedAt);
        if (startedAtDiff !== 0) {
          return startedAtDiff;
        }

        const originalOrderDiff = (leftMeta?.originalOrder ?? Number.POSITIVE_INFINITY)
          - (rightMeta?.originalOrder ?? Number.POSITIVE_INFINITY);
        if (originalOrderDiff !== 0) {
          return originalOrderDiff;
        }

        return left.name.localeCompare(right.name);
      });

      const earliestJobStartedAt = jobs.reduce<string | undefined>((earliest, job) => {
        const candidate = jobsById.get(job.id)?.startedAt;
        if (!candidate) return earliest;
        if (!earliest) return candidate;
        return compareDateAsc(candidate, earliest) < 0 ? candidate : earliest;
      }, stage.startedAt);

      return {
        name: stage.name,
        jobs,
        originalOrder: stage.originalOrder,
        startedAt: earliestJobStartedAt,
      };
    })
    .sort((left, right) => {
      const startedAtDiff = compareDateAsc(left.startedAt, right.startedAt);
      if (startedAtDiff !== 0) {
        return startedAtDiff;
      }

      const originalOrderDiff = left.originalOrder - right.originalOrder;
      if (originalOrderDiff !== 0) {
        return originalOrderDiff;
      }

      return left.name.localeCompare(right.name);
    })
    .map((stage) => ({
      name: stage.name,
      jobs: stage.jobs,
    }));

  return {
    stages: mappedStages,
    jobsById,
  };
};

const createFallbackJobLogData = (payload: PipelineJobLogLoadPayload): PipelineJobLogData => ({
  pipelineIid: payload.pipelineIid,
  pipelineName: payload.pipelineIid ? `Pipeline #${toPipelineDisplayIid(payload.pipelineIid)}` : 'Pipeline',
  jobId: payload.jobId,
  jobName: payload.jobId ? `Job #${payload.jobId}` : 'Job',
  status: 'pending',
  stageName: '-',
  branchName: payload.ref ?? '-',
  commitSha: payload.sha ?? '-',
  source: 'manual',
  stages: [],
  rawLog: '',
});

export const createPipelineJobLogPageActions = (
  options: CreatePipelineJobLogPageActionsOptions,
): PipelineJobLogActions => {
  let latestLoadPayload: PipelineJobLogLoadPayload | null = null;
  let latestResolvedPipelineIid: string | undefined;

  const requirePayload = () => {
    if (!latestLoadPayload) {
      throw new Error(clientFeedback('pipelineLog'));
    }
    return latestLoadPayload;
  };

  const resolvePipelineIid = () => {
    if (latestResolvedPipelineIid) {
      return latestResolvedPipelineIid;
    }
    return requirePayload().pipelineIid;
  };

  return createPipelineJobLogActions({
    // UI 연동:
    // - 로그 페이지 최초 진입 시 데이터 로딩
    // - 로그 로딩 실패 후 "다시 시도" 버튼
    // 권장 API(@gitsop/api-sdk):
    // - getBuildPipelineProjectId(projectId, { ref, sha })
    // - getGitlabrunnerBuildPipelineProjectIdJobJobId(projectId, jobId)
    // - getBuildPipelinePipelineNameProjectIdBuildId(pipelineName, projectId, buildId)
    // - getBuildPipelinePipelineNameProjectIdBuildIdStageId(pipelineName, projectId, buildId, stageId)
    // - (개별 상세 보강) /gitlabrunner/build/pipeline/{projectId}/{pipelineId} (SDK 고정 샘플 경로 대신 client.request 사용)
    onLoadJobLog: async (payload, callbacks) => {
      latestLoadPayload = payload;

      if (payload.projectId <= 0) {
        const emptyData = createFallbackJobLogData(payload);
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
      const isJenkinsPipeline = isJenkinsCicdToolName(primaryInfo?.cicdToolNm);
      const requestedPipelineIid = payload.pipelineIid?.trim() ?? '';
      const resolvedJenkinsTarget = isJenkinsPipeline
        ? resolveJenkinsTargetPipeline(pipelines, requestedPipelineIid, primaryInfo)
        : undefined;
      const targetPipeline = isJenkinsPipeline
        ? resolvedJenkinsTarget?.job
        : (
          requestedPipelineIid
            ? pipelines.find((item) => String(item.id ?? '') === requestedPipelineIid)
            : undefined
        );
      const resolvedPipelineIid = isJenkinsPipeline
        ? (
          resolvedJenkinsTarget?.routeIid
          || requestedPipelineIid
        )
        : (requestedPipelineIid || String(targetPipeline?.id ?? ''));
      if (!resolvedPipelineIid || !targetPipeline) {
        const emptyData = createFallbackJobLogData(payload);
        callbacks?.onUpdate?.(emptyData);
        callbacks?.onComplete?.(emptyData);
        return emptyData;
      }
      latestResolvedPipelineIid = resolvedPipelineIid;
      const listPipelineStartedAt = toIsoDateText(
        resolvedJenkinsTarget?.build.timestamp
        ?? targetPipeline.started_at
        ?? targetPipeline.created_at,
      );
      const listPipelineFinishedAt = toIsoDateText(targetPipeline?.finished_at ?? targetPipeline?.updated_at);

      const jenkinsPipelineName = resolvedJenkinsTarget?.pipelineName;
      const jenkinsPipelineDisplayName = resolvedJenkinsTarget?.displayName ?? jenkinsPipelineName;
      const jenkinsBuildId = toPositiveNumber(resolvedJenkinsTarget?.buildId);

      const loadCurrentPipelineDetail = async () => {
        if (isJenkinsPipeline) {
          if (jenkinsPipelineName && jenkinsBuildId) {
            return loadJenkinsPipelineDetailRecord(payload.projectId, jenkinsPipelineName, jenkinsBuildId);
          }
          return {};
        }
        return loadPipelineDetailRecord(payload.projectId, resolvedPipelineIid);
      };

      const detail = await loadCurrentPipelineDetail();

      const { stages, jobsById } = mapStagesAndJobs(detail);
      const firstJob = stages[0]?.jobs[0];
      const selectedJobMeta = jobsById.get(payload.jobId) ?? (firstJob ? jobsById.get(firstJob.id) : undefined);
      const resolvedJobId = selectedJobMeta?.id ?? payload.jobId;
      const pipelineRuntime = computePipelineRuntimeFromJobs(Array.from(jobsById.values()));

      let rawLog = '';
      let jenkinsStageRuntime: JenkinsRuntimeSummary | undefined;
      if (isJenkinsPipeline) {
        const jenkinsStageId = toNumericJobId(resolvedJobId);
        if (jenkinsPipelineName && jenkinsBuildId && jenkinsStageId) {
          const jenkinsLogRecord = await loadJenkinsPipelineStageLogRecord(
            payload.projectId,
            jenkinsPipelineName,
            jenkinsBuildId,
            jenkinsStageId,
          );
          jenkinsStageRuntime = toJenkinsRuntimeSummary(jenkinsLogRecord);
          rawLog = toJenkinsRawLog(jenkinsLogRecord);
        } else {
          rawLog = '';
        }
      } else {
        try {
          const numericJobId = toNumericJobId(resolvedJobId);
          if (numericJobId) {
            const logResponse = await getGitlabrunnerBuildPipelineProjectIdJobJobId(getApiClient(), {
              pathParams: {
                projectId: payload.projectId,
                jobId: numericJobId,
              },
            });
            rawLog = toText(logResponse?.result?.logs) ?? '';
          } else {
            rawLog = '';
          }
        } catch {
          rawLog = '';
        }
      }

      // 소요시간은 상세 API를 한 번 더 조회해 최신 상태 기준으로 계산한다.
      const durationDetail = await loadCurrentPipelineDetail();
      const durationDetailJobs = mapStagesAndJobs(durationDetail).jobsById;
      const durationRuntime = computePipelineRuntimeFromJobs(Array.from(durationDetailJobs.values()));
      const durationStartedAt = durationRuntime.startedAt
        ?? toIsoDateText(durationDetail.started_at ?? durationDetail.startedAt ?? durationDetail.startTime);
      const durationFinishedAt = durationRuntime.finishedAt
        ?? toIsoDateText(durationDetail.finished_at ?? durationDetail.finishedAt ?? durationDetail.endTime);
      const selectedStartedAt = jenkinsStageRuntime?.startedAt ?? selectedJobMeta?.startedAt;
      const selectedFinishedAt = jenkinsStageRuntime?.finishedAt ?? selectedJobMeta?.finishedAt;
      const selectedDurationSec = jenkinsStageRuntime?.durationSec ?? selectedJobMeta?.durationSec;

      const startedAt = selectedStartedAt
        ?? durationStartedAt
        ?? pipelineRuntime.startedAt
        ?? toIsoDateText(detail.started_at ?? detail.startedAt ?? detail.startTime)
        ?? listPipelineStartedAt;
      const durationSecCandidate =
        durationRuntime.durationSec
        ?? pipelineRuntime.durationSec
        ?? selectedDurationSec
        ?? toRuntimeDurationSec(durationDetail, startedAt, durationFinishedAt)
        ?? toRuntimeDurationSec(detail, startedAt, selectedFinishedAt)
        ?? toDurationSec(detail.duration ?? detail.durationSec ?? detail.duration_time ?? detail.durationTime)
        ?? inferDurationSecFromRange(listPipelineStartedAt, listPipelineFinishedAt);
      const finishedAt = durationFinishedAt
        ?? pipelineRuntime.finishedAt
        ?? selectedFinishedAt
        ?? toIsoDateText(detail.finished_at ?? detail.finishedAt ?? detail.endTime)
        ?? inferFinishedAtFromStartedAndDuration(startedAt, durationSecCandidate)
        ?? listPipelineFinishedAt;

      const nextData: PipelineJobLogData = {
        pipelineIid: resolvedPipelineIid,
        pipelineName:
          toText(detail.name ?? detail.pipelineNm ?? detail.pipelineName)
          ?? jenkinsPipelineDisplayName
          ?? `Pipeline #${toPipelineDisplayIid(resolvedPipelineIid)}`,
        jobId: resolvedJobId,
        jobName: selectedJobMeta?.name ?? payload.jobId,
        status:
          selectedJobMeta?.status
          ?? toPipelineJobLogStatus(
            detail.status
            ?? (
              isJenkinsPipeline && resolvedJenkinsTarget
                ? resolvedJenkinsTarget.build.result
                : targetPipeline.status
            ),
            isJenkinsPipeline ? resolvedJenkinsTarget?.build.inProgress : undefined,
          ),
        stageName: selectedJobMeta?.stageName ?? '-',
        branchName: isJenkinsPipeline && resolvedJenkinsTarget
          ? resolveJenkinsBuildRefName(targetPipeline, resolvedJenkinsTarget.build)
          : (targetPipeline.ref || payload.ref || '-'),
        commitSha: isJenkinsPipeline && resolvedJenkinsTarget
          ? resolveJenkinsBuildCommitSha(targetPipeline, resolvedJenkinsTarget.build)
          : (targetPipeline.sha || payload.sha || '-'),
        commitTitle: toText(detail.commitTitle ?? detail.commitMsg ?? detail.title),
        source: toPipelineJobLogSource(detail.source),
        startedAt,
        finishedAt,
        durationSec:
          durationSecCandidate
          ?? inferDurationSecFromRange(startedAt, finishedAt),
        runnerName: selectedJobMeta?.runnerName,
        stages,
        rawLog,
        isLive:
          (selectedJobMeta?.status === 'running' || selectedJobMeta?.status === 'pending')
          && !selectedFinishedAt,
      };

      if (!nextData.pipelineName || nextData.pipelineName === 'Pipeline #') {
        nextData.pipelineName = primaryInfo?.projectNm || payload.repoCode;
      }

      callbacks?.onUpdate?.(nextData);
      callbacks?.onComplete?.(nextData);
      return nextData;
    },

    onBackToPipelineDetail: async () => {
      const payload = requirePayload();
      options.push(buildPipelineJobLogBackHref({
        ...payload,
        pipelineIid: resolvePipelineIid(),
      }));
    },

    onOpenPipeline: async (pipelineIid: string) => {
      const payload = requirePayload();
      const normalizedPipelineIid = pipelineIid.trim();
      if (!normalizedPipelineIid) {
        return;
      }

      options.push(buildPipelineJobLogPipelineHref(payload, normalizedPipelineIid));
    },

    onOpenCommit: async (commitSha: string, branchName?: string) => {
      const payload = requirePayload();
      const normalizedCommitSha = commitSha.trim();
      if (!normalizedCommitSha || normalizedCommitSha === '-') {
        return;
      }

      options.push(buildPipelineJobLogCommitHref(payload, normalizedCommitSha, branchName));
    },

    onOpenBranch: async (branchName: string) => {
      const payload = requirePayload();
      const normalizedBranchName = branchName.trim();
      if (!normalizedBranchName || normalizedBranchName === '-') {
        return;
      }

      options.push(buildPipelineJobLogBranchHref(payload, normalizedBranchName));
    },

    // UI 연동:
    // - 우측 related jobs 목록에서 다른 job 클릭
    // 권장 API(@gitsop/api-sdk):
    // - 이동 후 onLoadJobLog에서 cicdToolNm에 맞는 로그 API를 다시 호출
    onSelectStageJob: async (jobId: string) => {
      const payload = requirePayload();
      const pipelineIid = resolvePipelineIid();
      options.push(buildJobLogPath(payload, pipelineIid, jobId));
    },
  });
};
