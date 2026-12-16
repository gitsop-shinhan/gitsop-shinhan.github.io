'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import {
  createPipelineDatailActions,
  type PipelineDatailActions,
  type PipelineDatailLoadPayload,
} from '@/components/pipelines/pipeline-datail-screen/actions';
import type { PipelineDatailData } from '@/components/pipelines/pipeline-datail-screen/types';
import { toText } from '@/lib/normalizers/primitive';
import { buildRepositoryBasePath } from '@/lib/utils/repository-path';
import { fetchSecurityPipelineSnapshotByBuildId } from '@/services/security-pipeline';
import { mapSecurityPipelineJobs, toSecurityPipelineExecutionStatus } from '../../_utils/security-pipeline-view';

type CreateSecurityPipelineDetailPageActionsOptions = {
  push: (href: string) => void;
  secId: string;
  preservedQueryString: string;
  systemEnv?: string;
  initialLoadPayload?: PipelineDatailLoadPayload;
};

const appendQuery = (pathname: string, queryString: string) => (
  queryString ? `${pathname}?${queryString}` : pathname
);

const buildRepoBasePath = (payload: PipelineDatailLoadPayload) => {
  return buildRepositoryBasePath({
    organizationCode: payload.organizationCode,
    mainCode: payload.mainCode,
    subCode: payload.subCode,
    repoCode: payload.repoCode,
  });
};

const buildSecurityExecutionPath = (
  payload: PipelineDatailLoadPayload,
  secId: string,
  preservedQueryString: string,
) => appendQuery(
  `${buildRepoBasePath(payload)}/securities/${encodeURIComponent(secId)}`,
  preservedQueryString,
);

const buildSecurityStageLogPath = (
  payload: PipelineDatailLoadPayload,
  secId: string,
  buildId: string,
  stageId: string,
  preservedQueryString: string,
) => appendQuery(
  `${buildRepoBasePath(payload)}/securities/${encodeURIComponent(secId)}/pipelines/${encodeURIComponent(buildId)}/stages/${encodeURIComponent(stageId)}/log`,
  preservedQueryString,
);

export const createSecurityPipelineDetailPageActions = (
  options: CreateSecurityPipelineDetailPageActionsOptions,
): PipelineDatailActions => {
  let latestLoadPayload = options.initialLoadPayload ?? null;

  const requirePayload = () => {
    if (!latestLoadPayload) {
      throw new Error(clientFeedback('securityDetail'));
    }

    return latestLoadPayload;
  };

  return createPipelineDatailActions({
    onLoadDetail: async (payload) => {
      latestLoadPayload = payload;
      if (payload.projectId <= 0) {
        return {
          name: '',
          pipelineIid: payload.pipelineIid,
          projectName: payload.repoCode,
          refName: payload.ref ?? '-',
          commitSha: '-',
          triggeredBy: '-',
          status: 'pending',
          supportsPipelineActions: false,
          requiresVariableInput: false,
          jobs: [],
        } satisfies PipelineDatailData;
      }

      const snapshot = await fetchSecurityPipelineSnapshotByBuildId(
        payload.projectId,
        payload.pipelineIid,
        options.systemEnv,
      );
      const jobs = mapSecurityPipelineJobs(snapshot.detail);

      return {
        name: snapshot.jobName,
        pipelineIid: snapshot.buildId,
        projectName: snapshot.projectName || payload.repoCode,
        supportsPipelineActions: false,
        requiresVariableInput: false,
        refName: payload.ref ?? '-',
        commitSha: '-',
        commitTitle: clientFeedback('securityPipeline'),
        triggeredBy: '-',
        status: toSecurityPipelineExecutionStatus(snapshot.detail.status ?? snapshot.status),
        createdAt: jobs[0]?.startedAt,
        startedAt: jobs[0]?.startedAt,
        durationSec: jobs.reduce((acc, job) => acc + (job.durationSec ?? 0), 0),
        environment: payload.ref ?? '-',
        jobs,
      } satisfies PipelineDatailData;
    },
    onBackToList: () => {
      const payload = requirePayload();
      options.push(buildSecurityExecutionPath(payload, options.secId, options.preservedQueryString));
    },
    onOpenBranch: (branchName: string) => {
      const payload = requirePayload();
      const normalizedBranchName = toText(branchName)?.trim();
      if (!normalizedBranchName || normalizedBranchName === '-') {
        return;
      }

      options.push(appendQuery(buildRepoBasePath(payload), `branch=${encodeURIComponent(normalizedBranchName)}`));
    },
    onOpenCommit: () => {},
    onOpenInGitlab: () => {},
    onShouldPromptRetryVariables: async () => false,
    onRetryPipeline: async () => {},
    onCancelPipeline: async () => {},
    onRetryJob: async () => {},
    onSelectJob: (jobId: string) => {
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
