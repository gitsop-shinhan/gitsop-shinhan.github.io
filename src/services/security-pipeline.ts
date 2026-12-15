import type { PipelineListStatus } from '@/components/pipelines/pipeline-list-screen/types';
import {
  type RawRecord,
  toRecord,
  toRecordArray,
  toPositiveNumber,
  toText,
} from '@/lib/normalizers/primitive';
import { resolvePipelineDetailRecord } from '@/lib/normalizers/pipeline';
import {
  getApiClient,
  getMngtSecPipelineProjectId,
  getMngtSecPipelineProjectIdBuildId,
  getMngtSecPipelineProjectIdBuildIdStageId,
  getMngtSecTriggerProjectId,
} from '@/services/apis';
import {
  buildSecurityPipelineTriggerQuery,
  type SecurityPipelineTriggerPayload,
} from './security-pipeline.trigger';

type SecurityPipelineBuild = {
  id: string;
  status: PipelineListStatus;
  projectName: string;
  jobName: string;
  rawBuild: RawRecord;
};

export type SecurityPipelineSnapshot = {
  buildId: string;
  status: PipelineListStatus;
  projectName: string;
  jobName: string;
  detail: RawRecord;
};

export type { SecurityPipelineTriggerPayload } from './security-pipeline.trigger';

const toSecurityPipelineNumericId = (value: string | number) => toPositiveNumber(value);

const toPipelineStatus = (value: unknown, inProgress?: unknown): PipelineListStatus => {
  if (typeof inProgress === 'boolean' && inProgress) {
    return 'running';
  }

  const normalized = toText(value)?.toLowerCase();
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
  if (normalized === 'manual') return 'manual';
  return 'pending';
};

const sortBuildsDesc = (left: SecurityPipelineBuild, right: SecurityPipelineBuild) => {
  const rightId = Number(right.id);
  const leftId = Number(left.id);
  if (Number.isFinite(rightId) && Number.isFinite(leftId) && rightId !== leftId) {
    return rightId - leftId;
  }

  return right.id.localeCompare(left.id);
};

const resolveSecurityPipelineBuilds = (response: unknown): SecurityPipelineBuild[] => {
  const root = toRecord(response);
  const result = toRecord(root?.result);
  const pipelines = toRecordArray(result?.pipeline);
  const builds: SecurityPipelineBuild[] = [];

  pipelines.forEach((pipeline) => {
    const pipelineBuilds = toRecordArray(pipeline.builds);
    pipelineBuilds.forEach((build) => {
      const id = toText(build.id) ?? String(build.id ?? '');
      if (!id) {
        return;
      }

      builds.push({
        id,
        status: toPipelineStatus(build.result ?? build.status, build.inProgress),
        projectName: toText(pipeline.projectNm) ?? '-',
        jobName: toText(pipeline.jobName ?? pipeline.pipelineNm) ?? `Security Pipeline #${id}`,
        rawBuild: build,
      });
    });
  });

  return builds;
};

export const resolveLatestSecurityPipelineBuild = (response: unknown): SecurityPipelineBuild | null => {
  const builds = resolveSecurityPipelineBuilds(response);
  if (builds.length === 0) {
    return null;
  }

  return [...builds].sort(sortBuildsDesc)[0] ?? null;
};

export const fetchLatestSecurityPipelineSnapshot = async (
  projectId: number,
  systemEnv?: string,
): Promise<SecurityPipelineSnapshot | null> => {
  const client = getApiClient();
  const listResponse = await getMngtSecPipelineProjectId(client, {
    pathParams: { projectId },
    query: {
      systemEnv: systemEnv || undefined,
    },
  });
  const latestBuild = resolveLatestSecurityPipelineBuild(listResponse);
  if (!latestBuild) {
    return null;
  }

  const numericBuildId = toSecurityPipelineNumericId(latestBuild.id);
  if (!numericBuildId) {
    return null;
  }

  const detailResponse = await getMngtSecPipelineProjectIdBuildId(client, {
    pathParams: {
      projectId,
      buildId: numericBuildId,
    },
    query: {
      systemEnv: systemEnv || undefined,
    },
  });

  return {
    buildId: latestBuild.id,
    status: latestBuild.status,
    projectName: latestBuild.projectName,
    jobName: latestBuild.jobName,
    detail: resolvePipelineDetailRecord(detailResponse),
  };
};

export const fetchSecurityPipelineSnapshotByBuildId = async (
  projectId: number,
  buildId: string,
  systemEnv?: string,
): Promise<SecurityPipelineSnapshot> => {
  const client = getApiClient();
  const numericBuildId = toSecurityPipelineNumericId(buildId);

  if (!numericBuildId) {
    return {
      buildId,
      status: 'pending',
      projectName: '-',
      jobName: `Security Pipeline #${buildId}`,
      detail: {},
    };
  }

  const detailResponse = await getMngtSecPipelineProjectIdBuildId(client, {
    pathParams: {
      projectId,
      buildId: numericBuildId,
    },
    query: {
      systemEnv: systemEnv || undefined,
    },
  });
  const detail = resolvePipelineDetailRecord(detailResponse);

  return {
    buildId,
    status: toPipelineStatus(detail.status),
    projectName: '-',
    jobName: toText(detail.name) ?? `Security Pipeline #${buildId}`,
    detail,
  };
};

export const fetchSecurityPipelineStageLog = async (
  projectId: number,
  buildId: string,
  stageId: string,
  systemEnv?: string,
) => {
  const numericBuildId = toSecurityPipelineNumericId(buildId);
  const numericStageId = toSecurityPipelineNumericId(stageId);

  if (!numericBuildId || !numericStageId) {
    return {};
  }

  const response = await getMngtSecPipelineProjectIdBuildIdStageId(getApiClient(), {
    pathParams: {
      projectId,
      buildId: numericBuildId,
      stageId: numericStageId,
    },
    query: {
      systemEnv: systemEnv || undefined,
    },
  });

  return resolvePipelineDetailRecord(response);
};

export const triggerSecurityPipeline = async (
  projectId: number,
  payload: SecurityPipelineTriggerPayload,
) => getMngtSecTriggerProjectId(getApiClient(), {
  pathParams: {
    projectId,
  },
  query: buildSecurityPipelineTriggerQuery(payload),
});
