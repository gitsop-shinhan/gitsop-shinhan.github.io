import type { RepoRouteInfo } from '@/lib/utils/repo-route';
import { buildRepoBasePath, resolveRepoRouteInfoByProjectId } from '@/lib/utils/repo-route';
import { buildRepositorySecurityTabPath } from '@/lib/utils/security-route';
import { buildPmsTaskDetailPath, buildPmsTicketQueryString } from '@/lib/projects/pms-ticket-route';
import { buildPmsMilestoneDetailPath, buildPmsMilestoneQueryString } from '@/lib/projects/pms-milestone-route';

export type ActivityObjectToken =
  | { kind: 'repo'; value: string }
  | { kind: 'project'; value: string }
  | { kind: 'ticket'; value: string }
  | { kind: 'milestone'; value: string }
  | { kind: 'mr'; value: string }
  | { kind: 'commit'; value: string }
  | { kind: 'branch'; value: string }
  | { kind: 'pipeline'; value: string }
  | { kind: 'security'; value: string };

const REPOSITORY_TOKEN_REGEX = /^repository\s+(.+)$/i;
const PROJECT_TOKEN_REGEX = /^project\s+(\d+)$/i;
const TICKET_TOKEN_REGEX = /^ticket\s+(\d+)$/i;
const MILESTONE_TOKEN_REGEX = /^milestone\s+(\d+)$/i;
const MR_TOKEN_REGEX = /^MR\s*!?(\d+)$/i;
const COMMIT_TOKEN_REGEX = /^commit\s+([A-Za-z0-9][A-Za-z0-9._-]*)$/i;
const BRANCH_TOKEN_REGEX = /^branch\s+([A-Za-z0-9][A-Za-z0-9._/-]*)$/i;
const PIPELINE_TOKEN_REGEX = /^pipeline\s+#?(\d+)$/i;
const SECURITY_TOKEN_REGEX = /^security\s+!?(\d+)$/i;

export const parseActivityObjectToken = (token: string): ActivityObjectToken | null => {
  const normalizedToken = token.trim();
  const repositoryMatch = normalizedToken.match(REPOSITORY_TOKEN_REGEX);
  if (repositoryMatch) {
    return { kind: 'repo', value: repositoryMatch[1] ?? '' };
  }

  const projectMatch = normalizedToken.match(PROJECT_TOKEN_REGEX);
  if (projectMatch) {
    return { kind: 'project', value: projectMatch[1] ?? '' };
  }

  const ticketMatch = normalizedToken.match(TICKET_TOKEN_REGEX);
  if (ticketMatch) {
    return { kind: 'ticket', value: ticketMatch[1] ?? '' };
  }

  const milestoneMatch = normalizedToken.match(MILESTONE_TOKEN_REGEX);
  if (milestoneMatch) {
    return { kind: 'milestone', value: milestoneMatch[1] ?? '' };
  }

  const mrMatch = normalizedToken.match(MR_TOKEN_REGEX);
  if (mrMatch) {
    return { kind: 'mr', value: mrMatch[1] ?? '' };
  }

  const commitMatch = normalizedToken.match(COMMIT_TOKEN_REGEX);
  if (commitMatch) {
    return { kind: 'commit', value: commitMatch[1] ?? '' };
  }

  const branchMatch = normalizedToken.match(BRANCH_TOKEN_REGEX);
  if (branchMatch) {
    return { kind: 'branch', value: branchMatch[1] ?? '' };
  }

  const pipelineMatch = normalizedToken.match(PIPELINE_TOKEN_REGEX);
  if (pipelineMatch) {
    return { kind: 'pipeline', value: pipelineMatch[1] ?? '' };
  }

  const securityMatch = normalizedToken.match(SECURITY_TOKEN_REGEX);
  if (securityMatch) {
    return { kind: 'security', value: securityMatch[1] ?? '' };
  }

  return null;
};

export const buildActivityObjectPath = (input: {
  organizationCode: string;
  routeInfo: RepoRouteInfo;
  token: string;
  mrInfoSeq?: string;
  branchName?: string;
}) => {
  const parsedToken = parseActivityObjectToken(input.token);
  if (!parsedToken) {
    return null;
  }

  const basePath = buildRepoBasePath(input.organizationCode, input.routeInfo);

  if (parsedToken.kind === 'repo') {
    return basePath;
  }

  if (parsedToken.kind === 'mr') {
    const resolvedMrInfoSeq = (
      input.mrInfoSeq?.trim()
      && input.mrInfoSeq.trim() !== '-'
        ? input.mrInfoSeq.trim()
        : parsedToken.value.trim()
    );
    if (!resolvedMrInfoSeq) {
      return null;
    }
    const query = new URLSearchParams();
    query.set('mrInfoSeq', resolvedMrInfoSeq);
    return `${basePath}/merge-requests/${encodeURIComponent(resolvedMrInfoSeq)}?${query.toString()}`;
  }

  if (parsedToken.kind === 'commit') {
    const query = new URLSearchParams();
    const branchName = input.branchName?.trim();
    if (branchName) {
      query.set('branch', branchName);
    }
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return `${basePath}/commits/${encodeURIComponent(parsedToken.value)}${suffix}`;
  }

  if (parsedToken.kind === 'pipeline') {
    return `${basePath}/pipelines/${encodeURIComponent(parsedToken.value)}`;
  }

  if (parsedToken.kind === 'security') {
    return buildRepositorySecurityTabPath({
      organizationCode: input.organizationCode,
      routeInfo: input.routeInfo,
      scanType: 'sast',
      branchName: input.branchName,
      deployCode: parsedToken.value,
    });
  }

  const query = new URLSearchParams();
  query.set('branch', parsedToken.value);
  return `${basePath}?${query.toString()}`;
};

export const resolveActivityObjectPath = async (input: {
  organizationCode: string;
  projectId?: number;
  taskId?: number;
  milestoneId?: number;
  token: string;
  mrInfoSeq?: string;
  branchName?: string;
}) => {
  const parsedToken = parseActivityObjectToken(input.token);
  if (!parsedToken) {
    return null;
  }

  if (parsedToken.kind === 'project') {
    return `/og/${input.organizationCode}/projects/${encodeURIComponent(parsedToken.value)}`;
  }

  if (parsedToken.kind === 'ticket') {
    const detailPath = buildPmsTaskDetailPath(input.organizationCode, parsedToken.value);
    const query = buildPmsTicketQueryString({
      pmsId: input.projectId,
      taskId: input.taskId ?? Number(parsedToken.value),
    });
    return `${detailPath}${query}`;
  }

  if (parsedToken.kind === 'milestone') {
    const detailPath = buildPmsMilestoneDetailPath(input.organizationCode, parsedToken.value);
    const query = buildPmsMilestoneQueryString({
      pmsId: input.projectId,
    });
    return `${detailPath}${query}`;
  }

  if (!input.projectId || input.projectId <= 0) {
    return null;
  }

  const routeInfo = await resolveRepoRouteInfoByProjectId(input.projectId, input.organizationCode);
  if (!routeInfo) {
    return null;
  }

  return buildActivityObjectPath({
    organizationCode: input.organizationCode,
    routeInfo,
    token: input.token,
    mrInfoSeq: input.mrInfoSeq,
    branchName: input.branchName,
  });
};

export const buildActivitySecurityPath = async (input: {
  organizationCode: string;
  projectId?: number;
  branchName?: string;
  deployCode?: string;
  scanType?: string;
}) => {
  if (!input.projectId || input.projectId <= 0) {
    return null;
  }

  const routeInfo = await resolveRepoRouteInfoByProjectId(input.projectId, input.organizationCode);
  if (!routeInfo) {
    return null;
  }

  return buildRepositorySecurityTabPath({
    organizationCode: input.organizationCode,
    routeInfo,
    scanType: input.scanType,
    branchName: input.branchName,
    deployCode: input.deployCode,
  });
};
