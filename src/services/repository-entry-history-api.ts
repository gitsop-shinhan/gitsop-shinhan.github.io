import {
  getApiClient,
  getGitProjectsProjectIdRepositoryCommits,
} from '@/services/apis';

interface BlameCommit {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
  author_name?: string;
  author_email?: string;
  committed_date?: string;
}

interface BlameChunk {
  commit?: BlameCommit;
  lines?: string[];
}

interface RepositoryFileBlameResponse {
  resultCode?: number | string;
  resultMessage?: string;
  result?: {
    file?: BlameChunk[];
  };
}

export interface RepositoryLatestCommit {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
  author_name?: string;
  author_email?: string;
  committed_date?: string;
}

interface GetRepositoryEntryLatestCommitParams {
  projectId: number;
  branchName?: string;
  sha?: string;
  path: string;
  type?: string;
}

function getCommitTitle(message?: string, fallbackTitle?: string) {
  if (fallbackTitle?.trim()) {
    return fallbackTitle.trim();
  }

  const firstLine = message?.split('\n').find((line) => line.trim().length > 0);
  return firstLine?.trim() || message;
}

function normalizeCommit(commit?: BlameCommit): RepositoryLatestCommit | undefined {
  if (!commit) {
    return undefined;
  }

  return {
    id: commit.id,
    short_id: commit.short_id || commit.id?.slice(0, 8),
    title: getCommitTitle(commit.message, commit.title),
    message: commit.message,
    author_name: commit.author_name,
    author_email: commit.author_email,
    committed_date: commit.committed_date,
  };
}

function getCommitTimestamp(value?: string) {
  if (!value) {
    return Number.NEGATIVE_INFINITY;
  }

  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
}

function pickLatestBlameCommit(chunks?: BlameChunk[]) {
  let latestCommit: BlameCommit | undefined;
  let latestTimestamp = Number.NEGATIVE_INFINITY;

  for (const chunk of chunks || []) {
    if (!chunk.commit) {
      continue;
    }

    const currentTimestamp = getCommitTimestamp(chunk.commit.committed_date);
    if (!latestCommit || currentTimestamp > latestTimestamp) {
      latestCommit = chunk.commit;
      latestTimestamp = currentTimestamp;
    }
  }

  return latestCommit;
}

async function fetchLatestBlameCommit({
  projectId,
  branchName,
  path,
}: GetRepositoryEntryLatestCommitParams): Promise<RepositoryLatestCommit | undefined> {
  const client = getApiClient();
  const encodedPath = encodeURIComponent(encodeURIComponent(path));
  const response = await client.request<RepositoryFileBlameResponse>({
    method: 'GET',
    url: `/git/projects/${projectId}/repository/files/${encodedPath}/blame`,
    params: {
      ...(branchName ? { branchName } : {}),
    },
  });

  return normalizeCommit(pickLatestBlameCommit(response.data?.result?.file));
}

async function fetchLatestCommitByPath({
  projectId,
  branchName,
  sha,
  path,
}: GetRepositoryEntryLatestCommitParams): Promise<RepositoryLatestCommit | undefined> {
  const response = await getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
    pathParams: { projectId },
    query: {
      ...(branchName ? { branchName } : {}),
      ...(sha ? { sha } : {}),
      path,
      perPage: '1',
    },
  });

  const latestCommit = response?.result?.commits?.[0];
  return normalizeCommit(latestCommit);
}

export async function getRepositoryEntryLatestCommit(
  params: GetRepositoryEntryLatestCommitParams,
): Promise<RepositoryLatestCommit | undefined> {
  if (!params.path) {
    return undefined;
  }

  if (!params.sha && params.type !== 'tree') {
    try {
      const blameCommit = await fetchLatestBlameCommit(params);
      if (blameCommit) {
        return blameCommit;
      }
    } catch {
      // Ignore blame failures and fall back to commit lookup for resilient row rendering.
    }
  }

  try {
    return await fetchLatestCommitByPath(params);
  } catch {
    return undefined;
  }
}
