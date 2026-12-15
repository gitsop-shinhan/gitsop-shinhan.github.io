import type { MRCreateType } from '@/components/merge-requests/mr-create-screen/actions';

const SPECIAL_BRANCH_NAMES = new Set(['main', 'test']);
const normalizeBranchName = (branchName: string) => branchName.trim().toLowerCase();

export const filterSourceBranchOptionsByCreateType = <T extends { value: string }>(
  mrCreateType: MRCreateType,
  branchOptions: T[],
) => {
  if (mrCreateType === 'general') {
    return branchOptions.filter((branch) => (
      !SPECIAL_BRANCH_NAMES.has(normalizeBranchName(branch.value))
    ));
  }

  return branchOptions;
};

export const filterTargetBranchOptionsByCreateType = <T extends { value: string }>(
  mrCreateType: MRCreateType,
  branchOptions: T[],
) => {
  if (mrCreateType === 'releaseTransfer') {
    return branchOptions.filter((branch) => (
      SPECIAL_BRANCH_NAMES.has(normalizeBranchName(branch.value))
    ));
  }

  return branchOptions.filter((branch) => (
    !SPECIAL_BRANCH_NAMES.has(normalizeBranchName(branch.value))
  ));
};

export const pickDefaultTargetBranch = (
  branchNames: string[],
  repositoryDefaultBranch?: string,
) => {
  const normalizedDefaultBranch = repositoryDefaultBranch?.trim();
  if (normalizedDefaultBranch && branchNames.includes(normalizedDefaultBranch)) {
    return normalizedDefaultBranch;
  }

  if (branchNames.includes('master')) return 'master';
  if (branchNames.includes('main')) return 'main';
  if (branchNames.includes('develop')) return 'develop';
  return branchNames[0] ?? '';
};
