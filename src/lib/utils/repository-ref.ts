export type RepositoryRefType = 'branch' | 'tag' | 'commit';

const DEFAULT_REPOSITORY_BRANCH = 'dev';

const normalizeText = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

export interface RepositoryRefState {
  branchName: string;
  tagName?: string;
  sha?: string;
  currentRefType: RepositoryRefType;
  currentRefName: string;
}

interface ResolveRepositoryRefStateParams {
  searchBranch?: string | null;
  searchTag?: string | null;
  searchSha?: string | null;
  defaultBranch?: string;
}

interface ApplyRepositoryBranchSelectionParams {
  branchName: string;
}

interface ApplyRepositoryTagSelectionParams {
  branchName?: string;
  tagName: string;
  sha: string;
  defaultBranch?: string;
}

interface ApplyRepositoryCommitSelectionParams {
  branchName?: string;
  sha: string;
  defaultBranch?: string;
}

export interface RepositoryRevisionQuery {
  branchName?: string;
  sha?: string;
}

export function resolveRepositoryRefState({
  searchBranch,
  searchTag,
  searchSha,
  defaultBranch = DEFAULT_REPOSITORY_BRANCH,
}: ResolveRepositoryRefStateParams): RepositoryRefState {
  const branchName = normalizeText(searchBranch) ?? defaultBranch;
  const tagName = normalizeText(searchTag);
  const sha = normalizeText(searchSha);

  if (tagName && sha) {
    return {
      branchName,
      tagName,
      sha,
      currentRefType: 'tag',
      currentRefName: tagName,
    };
  }

  if (sha) {
    return {
      branchName,
      sha,
      currentRefType: 'commit',
      currentRefName: sha,
    };
  }

  return {
    branchName,
    currentRefType: 'branch',
    currentRefName: branchName,
  };
}

export function applyRepositoryBranchSelection(
  params: URLSearchParams,
  { branchName }: ApplyRepositoryBranchSelectionParams,
) {
  params.set('branch', branchName);
  params.delete('tag');
  params.delete('sha');
}

export function applyRepositoryTagSelection(
  params: URLSearchParams,
  {
    branchName,
    tagName,
    sha,
    defaultBranch = DEFAULT_REPOSITORY_BRANCH,
  }: ApplyRepositoryTagSelectionParams,
) {
  params.set('branch', normalizeText(branchName) ?? defaultBranch);
  params.set('tag', tagName);
  params.set('sha', sha);
}

export function applyRepositoryCommitSelection(
  params: URLSearchParams,
  {
    branchName,
    sha,
    defaultBranch = DEFAULT_REPOSITORY_BRANCH,
  }: ApplyRepositoryCommitSelectionParams,
) {
  params.set('branch', normalizeText(branchName) ?? defaultBranch);
  params.set('sha', sha);
  params.delete('tag');
}

export function applyRepositoryRefStateToSearchParams(
  params: URLSearchParams,
  state: RepositoryRefState,
) {
  params.set('branch', state.branchName);

  if (state.currentRefType === 'tag' && state.tagName && state.sha) {
    params.set('tag', state.tagName);
    params.set('sha', state.sha);
    return;
  }

  if (state.currentRefType === 'commit' && state.sha) {
    params.delete('tag');
    params.set('sha', state.sha);
    return;
  }

  params.delete('tag');
  params.delete('sha');
}

export function toRepositoryRevisionQuery(
  state: Pick<RepositoryRefState, 'branchName' | 'currentRefType' | 'sha'>,
): RepositoryRevisionQuery {
  return {
    ...(state.branchName ? { branchName: state.branchName } : {}),
    ...(state.currentRefType !== 'branch' && state.sha ? { sha: state.sha } : {}),
  };
}
