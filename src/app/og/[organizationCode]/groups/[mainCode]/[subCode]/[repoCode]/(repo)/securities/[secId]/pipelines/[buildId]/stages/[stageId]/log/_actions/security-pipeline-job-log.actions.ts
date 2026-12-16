'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import {
  createPipelineJobLogActions,
  type PipelineJobLogActions,
  type PipelineJobLogLoadPayload,
} from '@/components/pipelines/pipeline-job-log-screen/actions';
import type { PipelineJobLogData } from '@/components/pipelines/pipeline-job-log-screen/types';
import { toRecordArray, toText } from '@/lib/normalizers/primitive';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';
import {
  fetchSecurityPipelineSnapshotByBuildId,
  fetchSecurityPipelineStageLog,
} from '@/services/security-pipeline';
import {
  mapSecurityPipelineStages,
  resolveSecurityPipelineRawLog,
  toSecurityPipelineJobLogStatus,
} from '../../../../../_utils/security-pipeline-view';

type CreateSecurityPipelineJobLogPageActionsOptions = {
  push: (href: string) => void;
  secId: string;
  preservedQueryString: string;
  systemEnv?: string;
  initialLoadPayload?: PipelineJobLogLoadPayload;
};

const appendQuery = (pathname: string, queryString: string) => (
  queryString ? `${pathname}?${queryString}` : pathname
);

const buildRepoBasePath = (payload: PipelineJobLogLoadPayload) => {
  return buildRepositoryBasePath({
    organizationCode: payload.organizationCode,
    mainCode: payload.mainCode,
    subCode: payload.subCode,
    repoCode: payload.repoCode,
  });
};

const buildSecurityStageLogPath = (
  payload: PipelineJobLogLoadPayload,
  secId: string,
  buildId: string,
  stageId: string,
  preservedQueryString: string,
) => appendQuery(
  `${buildRepoBasePath(payload)}/securities/${encodeURIComponent(secId)}/pipelines/${encodeURIComponent(buildId)}/stages/${encodeURIComponent(stageId)}/log`,
  preservedQueryString,
);

const buildSecurityPipelineDetailPath = (
  payload: PipelineJobLogLoadPayload,
  secId: string,
  buildId: string,
  preservedQueryString: string,
) => appendQuery(
  `${buildRepoBasePath(payload)}/securities/${encodeURIComponent(secId)}/pipelines/${encodeURIComponent(buildId)}`,
  preservedQueryString,
);

export const createSecurityPipelineJobLogPageActions = (
  options: CreateSecurityPipelineJobLogPageActionsOptions,
): PipelineJobLogActions => {
  let latestLoadPayload = options.initialLoadPayload ?? null;

  const requirePayload = () => {
    if (!latestLoadPayload) {
      throw new Error(clientFeedback('securityLog'));
    }

    return latestLoadPayload;
  };

  return createPipelineJobLogActions({
    onLoadJobLog: async (payload) => {
      latestLoadPayload = payload;
      if (payload.projectId <= 0) {
        return {
          pipelineIid: payload.pipelineIid,
          pipelineName: 'Security Pipeline',
          jobId: payload.jobId,
          jobName: payload.jobId,
          status: 'pending',
          stageName: payload.jobId,
          branchName: payload.ref ?? '-',
          commitSha: '-',
          source: 'manual',
          stages: [],
          rawLog: '',
        } satisfies PipelineJobLogData;
      }

      const snapshot = await fetchSecurityPipelineSnapshotByBuildId(
        payload.projectId,
        payload.pipelineIid,
        options.systemEnv,
      );
      const stages = mapSecurityPipelineStages(snapshot.detail);
      const selectedStage = stages.find((stage) => stage.jobs.some((job) => job.id === payload.jobId))
        ?? stages.find((stage) => stage.name === payload.jobId)
        ?? stages[0];
      const selectedJob = selectedStage?.jobs.find((job) => job.id === payload.jobId) ?? selectedStage?.jobs[0];
      const logRecord = selectedJob
        ? await fetchSecurityPipelineStageLog(
          payload.projectId,
          payload.pipelineIid,
          selectedJob.id,
          options.systemEnv,
        )
        : {};
      const logList = toRecordArray(logRecord.logList);

      return {
        pipelineIid: payload.pipelineIid,
        pipelineName: snapshot.jobName,
        jobId: selectedJob?.id ?? payload.jobId,
        jobName: selectedJob?.name ?? payload.jobId,
        status: toSecurityPipelineJobLogStatus(
          selectedJob?.status ?? logRecord.status ?? logRecord.nodeStatus,
          logRecord.inProgress,
        ),
        stageName: selectedStage?.name ?? toText(logRecord.stageNm) ?? payload.jobId,
        branchName: payload.ref ?? '-',
        commitSha: '-',
        source: 'manual',
        startedAt: toText(logList[0]?.startTime),
        durationSec: undefined,
        stages,
        rawLog: resolveSecurityPipelineRawLog(logRecord),
      } satisfies PipelineJobLogData;
    },
    onBackToPipelineDetail: async () => {
      const payload = requirePayload();
      options.push(buildSecurityPipelineDetailPath(
        payload,
        options.secId,
        payload.pipelineIid,
        options.preservedQueryString,
      ));
    },
    onSelectStageJob: async (jobId: string) => {
      const payload = requirePayload();
      options.push(buildSecurityStageLogPath(
        payload,
        options.secId,
        payload.pipelineIid,
        jobId,
        options.preservedQueryString,
      ));
    },
  });
};
