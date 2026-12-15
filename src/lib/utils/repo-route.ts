import { getApiClient, getGitProjectsProjectId } from '@/services/apis';
import { buildOrganizationMemoryCacheKey } from '@/lib/cache/organization-query';
import {
  buildRepositoryBasePath,
  buildRepositoryDisplayLabel,
  parseRepositoryNamespacePath,
} from '@/lib/utils/repository-path';

export type RepoRouteInfo = {
  mainCode: string;
  subCode: string;
  repoCode: string;
};

const PROJECT_ROUTE_CACHE = new Map<string, RepoRouteInfo>();
const PROJECT_ROUTE_IN_FLIGHT = new Map<string, Promise<RepoRouteInfo | null>>();

const normalizeSegment = (value?: string | null) => value?.trim() ?? '';

const getProjectRoutePath = (project?: {
  path_with_namespace?: string;
  namespace?: { full_path?: string };
  path?: string;
  name?: string;
  description?: string | null;
  groupPath?: string;
}) => {
  const directPath = normalizeSegment(project?.path_with_namespace);
  if (directPath) {
    return directPath;
  }

  const namespacePath = normalizeSegment(project?.namespace?.full_path);
  const repoPath = normalizeSegment(project?.path);
  if (namespacePath && repoPath) {
    return `${namespacePath}/${repoPath}`;
  }

  const groupPath = normalizeSegment(project?.groupPath);
  const fallbackRepoPath = repoPath
    || normalizeSegment(project?.name)
    || normalizeSegment(project?.description);
  if (groupPath && fallbackRepoPath) {
    return `${groupPath}/${fallbackRepoPath}`;
  }

  return '';
};

export const resolveRepoRouteInfoByProjectId = async (
  projectId: number,
  organizationCode: string,
): Promise<RepoRouteInfo | null> => {
  if (!organizationCode || !Number.isFinite(projectId) || projectId <= 0) {
    return null;
  }

  const cacheKey = buildOrganizationMemoryCacheKey(organizationCode, projectId);
  const cached = PROJECT_ROUTE_CACHE.get(cacheKey);
  if (cached) {
    return cached;
  }

  const inFlight = PROJECT_ROUTE_IN_FLIGHT.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const resolvingPromise = (async () => {
    const response = await getGitProjectsProjectId(getApiClient(), {
      pathParams: { projectId },
    });
    const parsed = parseRepositoryNamespacePath(getProjectRoutePath(response?.result?.project));
    if (!parsed) {
      return null;
    }
    PROJECT_ROUTE_CACHE.set(cacheKey, parsed);
    return parsed;
  })().finally(() => {
    PROJECT_ROUTE_IN_FLIGHT.delete(cacheKey);
  });

  PROJECT_ROUTE_IN_FLIGHT.set(cacheKey, resolvingPromise);
  return resolvingPromise;
};

export const buildRepoBasePath = (
  organizationCode: string,
  routeInfo: RepoRouteInfo,
) => {
  return buildRepositoryBasePath({
    organizationCode,
    mainCode: routeInfo.mainCode,
    subCode: routeInfo.subCode,
    repoCode: routeInfo.repoCode,
  });
};

export const buildRepoDisplayLabel = (routeInfo: RepoRouteInfo) => buildRepositoryDisplayLabel(routeInfo);
