export interface RepositoryBranchFallbackCandidate {
  name?: string | null;
}

interface ResolvePreferredRepositoryBranchParams {
  searchBranch?: string | null;
  branches?: RepositoryBranchFallbackCandidate[];
}

export function resolvePreferredRepositoryBranch({
  searchBranch,
  branches = [],
}: ResolvePreferredRepositoryBranchParams): string {
  const resolvedSearchBranch = searchBranch?.trim();
  if (resolvedSearchBranch) {
    return resolvedSearchBranch;
  }

  const branchNames = branches
    .map((branch) => branch.name?.trim())
    .filter((branchName): branchName is string => Boolean(branchName));
  return ['dev', 'main', 'master'].find((branchName) => branchNames.includes(branchName))
    ?? branchNames[0]
    ?? 'main';
}
