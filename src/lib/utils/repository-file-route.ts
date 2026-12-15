const DEFAULT_REPOSITORY_BRANCH = 'dev';

const decodePathSegmentSafely = (segment: string) => {
  if (!segment.includes('%')) {
    return segment;
  }

  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

const splitPathSegments = (value: string) =>
  value
    .split('/')
    .filter((segment) => segment.length > 0);

const normalizeRefValue = (value?: string) => value?.trim() || DEFAULT_REPOSITORY_BRANCH;

const encodePathSegments = (value: string) =>
  splitPathSegments(value)
    .map((segment) => encodeURIComponent(decodePathSegmentSafely(segment)))
    .join('/');

export interface RepositoryBlobRouteInfo {
  branchName: string;
  filePath: string;
  filePathSegments: string[];
  isLegacyBranchPath: boolean;
}

interface ResolveRepositoryBlobRouteParams {
  searchBranch?: string | null;
  rawFilePathSegments?: string[];
  defaultBranch?: string;
}

interface BuildRepositoryBlobHrefParams {
  basePath: string;
  branchName?: string;
  filePath: string;
  queryString?: string;
}

interface BuildRepositoryFilesHrefParams {
  basePath: string;
  branchName?: string;
  sha?: string;
  queryString?: string;
}

export function resolveRepositoryBlobRoute({
  searchBranch,
  rawFilePathSegments = [],
  defaultBranch = DEFAULT_REPOSITORY_BRANCH,
}: ResolveRepositoryBlobRouteParams): RepositoryBlobRouteInfo {
  const normalizedRawSegments = rawFilePathSegments
    .filter(Boolean)
    .map((segment) => decodePathSegmentSafely(segment));
  const normalizedSearchBranch = searchBranch?.trim() || '';
  const legacyBranchSegments = normalizedSearchBranch
    ? splitPathSegments(normalizedSearchBranch)
    : [];

  // Exported blob routes contain just the path. Only strip an explicit legacy ref.
  const isLegacyBranchPath = legacyBranchSegments.length > 0
    && normalizedRawSegments.length > legacyBranchSegments.length
    && legacyBranchSegments.every((segment, index) => normalizedRawSegments[index] === segment);

  const branchName = normalizedSearchBranch || defaultBranch;
  const filePathSegments = isLegacyBranchPath
    ? normalizedRawSegments.slice(legacyBranchSegments.length)
    : normalizedRawSegments;

  return {
    branchName,
    filePath: filePathSegments.join('/'),
    filePathSegments,
    isLegacyBranchPath,
  };
}

export function buildRepositoryBlobHref({
  basePath,
  branchName,
  filePath,
  queryString,
}: BuildRepositoryBlobHrefParams) {
  const normalizedBranchName = branchName?.trim() || DEFAULT_REPOSITORY_BRANCH;
  const normalizedFilePath = encodePathSegments(filePath);
  const query = new URLSearchParams(queryString);

  if (normalizedBranchName) {
    query.set('branch', normalizedBranchName);
  }

  const nextQueryString = query.toString();
  const suffix = nextQueryString ? `?${nextQueryString}` : '';

  return `${basePath}/blob/${normalizedFilePath}${suffix}`;
}

export function buildRepositoryFilesHref({
  basePath,
  branchName,
  sha,
  queryString,
}: BuildRepositoryFilesHrefParams) {
  const normalizedBranchName = normalizeRefValue(branchName);
  const normalizedSha = sha?.trim();
  const query = new URLSearchParams(queryString);

  query.delete('projectId');
  query.delete('prjId');
  query.delete('path');
  query.delete('page');
  query.delete('perPage');

  if (normalizedSha) {
    query.set('branch', normalizedBranchName);
    query.set('sha', normalizedSha);
    query.delete('tag');
  } else {
    query.set('branch', normalizedBranchName);
    query.delete('tag');
    query.delete('sha');
  }

  const nextQueryString = query.toString();
  const suffix = nextQueryString ? `?${nextQueryString}` : '';

  return `${basePath}${suffix}`;
}
