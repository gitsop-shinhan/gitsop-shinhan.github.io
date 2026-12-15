import type { PipelineJobLogLoadPayload } from './actions';
import { buildRepositoryBasePath } from '../../../lib/utils/repository-path';

const buildRepoBasePath = (payload: PipelineJobLogLoadPayload) => {
  return buildRepositoryBasePath({
    organizationCode: payload.organizationCode,
    mainCode: payload.mainCode,
    subCode: payload.subCode,
    repoCode: payload.repoCode,
  });
};

const appendNavigationQuery = (
  query: URLSearchParams,
  payload: PipelineJobLogLoadPayload,
  options?: {
    includePage?: boolean;
    includeRef?: boolean;
    includeSha?: boolean;
  },
) => {
  if (options?.includeRef !== false && payload.ref) {
    query.set('ref', payload.ref);
  }
  if (options?.includeSha !== false && payload.sha) {
    query.set('sha', payload.sha);
  }
  if (payload.gitType) {
    query.set('gitType', payload.gitType);
  }
  if (options?.includePage && typeof payload.page === 'number' && payload.page > 1) {
    query.set('page', String(payload.page));
  }
};

export const buildPipelineJobLogPipelineHref = (
  payload: PipelineJobLogLoadPayload,
  pipelineIid: string,
) => {
  const query = new URLSearchParams();
  appendNavigationQuery(query, payload, { includePage: true });
  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : '';

  return `${buildRepoBasePath(payload)}/pipelines/${encodeURIComponent(pipelineIid)}${suffix}`;
};

export const buildPipelineJobLogBackHref = (payload: PipelineJobLogLoadPayload) => {
  return buildPipelineJobLogPipelineHref(payload, payload.pipelineIid);
};

export const buildPipelineJobLogCommitHref = (
  payload: PipelineJobLogLoadPayload,
  commitSha: string,
  branchName?: string,
) => {
  const query = new URLSearchParams();
  const normalizedBranchName = branchName?.trim();
  if (normalizedBranchName) {
    query.set('branch', normalizedBranchName);
  }
  appendNavigationQuery(query, payload, { includeRef: false, includeSha: false });
  const queryString = query.toString();
  const suffix = queryString ? `?${queryString}` : '';

  return `${buildRepoBasePath(payload)}/commits/${encodeURIComponent(commitSha)}${suffix}`;
};

export const buildPipelineJobLogBranchHref = (
  payload: PipelineJobLogLoadPayload,
  branchName: string,
) => {
  const query = new URLSearchParams();
  query.set('branch', branchName);
  if (payload.gitType) {
    query.set('gitType', payload.gitType);
  }

  const queryString = query.toString();
  return queryString ? `${buildRepoBasePath(payload)}?${queryString}` : buildRepoBasePath(payload);
};
