import {
  getApiClient,
  getGitProjectsProjectIdRepositoryTree,
} from '@/services/apis';
import type { TreeFile } from '@/types/repository';

export const REPOSITORY_TREE_STALE_TIME = 0;
const DEFAULT_REPOSITORY_TREE_PER_PAGE = 100;

type FetchRepositoryTreeEntriesParams = {
  projectId: number;
  branchName?: string;
  sha?: string;
  path?: string;
};

type FetchRepositoryTreePageParams = FetchRepositoryTreeEntriesParams & {
  page?: number;
  perPage?: number;
};

type RepositoryTreeResponse = Awaited<ReturnType<typeof getGitProjectsProjectIdRepositoryTree>>;

export type RepositoryTreePageResult = {
  files: TreeFile[];
  page: number;
  nextPage?: number;
  perPage: number;
};

function parsePositiveInt(value?: string) {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return parsed;
}

function buildRepositoryTreeQuery(
  branchName?: string,
  path?: string,
  sha?: string,
  page = 1,
  perPage = DEFAULT_REPOSITORY_TREE_PER_PAGE,
) {
  return {
    ...(branchName ? { branchName } : {}),
    ...(sha ? { sha } : {}),
    ...(path ? { path } : {}),
    page: String(page),
    perPage: String(perPage),
  } as Record<string, string>;
}

export function getRepositoryTreeQueryKey(
  projectId: number,
  branchName?: string,
  path?: string,
  sha?: string,
) {
  return ['repositoryTree', projectId, branchName ?? '', path ?? '', sha ?? ''] as const;
}

export function getRepositoryTreeInfiniteQueryKey(
  projectId: number,
  branchName?: string,
  path?: string,
  sha?: string,
  perPage = DEFAULT_REPOSITORY_TREE_PER_PAGE,
) {
  return [
    'repositoryTreeInfinite',
    projectId,
    branchName ?? '',
    path ?? '',
    sha ?? '',
    String(perPage),
  ] as const;
}

export function resolveRepositoryTreePageResult(
  response: RepositoryTreeResponse | undefined,
  requestedPage: number,
  requestedPerPage: number,
): RepositoryTreePageResult {
  const files = ((response?.result?.files || []) as TreeFile[]);
  const headerMap = (response?.result?.headerMap ?? {}) as Record<string, string | undefined>;
  const resolvedPage = parsePositiveInt(headerMap['x-page']) ?? requestedPage;
  const resolvedPerPage = parsePositiveInt(headerMap['x-per-page']) ?? requestedPerPage;
  const explicitNextPage = parsePositiveInt(headerMap['x-next-page']);

  let nextPage: number | undefined;
  if (explicitNextPage && explicitNextPage > resolvedPage) {
    nextPage = explicitNextPage;
  } else if (files.length < resolvedPerPage) {
    nextPage = undefined;
  } else {
    nextPage = resolvedPage + 1;
  }

  return {
    files,
    page: resolvedPage,
    nextPage,
    perPage: resolvedPerPage,
  };
}

export async function fetchRepositoryTreePage({
  projectId,
  branchName,
  sha,
  path,
  page = 1,
  perPage = DEFAULT_REPOSITORY_TREE_PER_PAGE,
}: FetchRepositoryTreePageParams): Promise<RepositoryTreePageResult> {
  const response = await getGitProjectsProjectIdRepositoryTree(getApiClient(), {
    pathParams: { projectId },
    query: buildRepositoryTreeQuery(branchName, path, sha, page, perPage),
  });

  return resolveRepositoryTreePageResult(response, page, perPage);
}

export async function fetchRepositoryTreeEntries({
  projectId,
  branchName,
  sha,
  path,
}: FetchRepositoryTreeEntriesParams): Promise<TreeFile[]> {
  const allFiles: TreeFile[] = [];

  for (let page = 1; page; ) {
    const result = await fetchRepositoryTreePage({
      projectId,
      branchName,
      sha,
      path,
      page,
      perPage: DEFAULT_REPOSITORY_TREE_PER_PAGE,
    });

    allFiles.push(...result.files);
    page = result.nextPage ?? 0;
  }

  return allFiles;
}
