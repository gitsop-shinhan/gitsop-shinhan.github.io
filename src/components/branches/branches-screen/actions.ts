import type { BranchCreateInput } from './types';

export type BranchesScreenActions = {
  onSelectBranch: (branchName: string) => void;
  onOpenCreateMr: (branchName: string) => void;
  onCreateBranch: (input: BranchCreateInput) => Promise<void>;
  onDeleteBranch: (branchName: string) => Promise<void>;
};

export const createBranchesScreenActions = (
  overrides: Partial<BranchesScreenActions> = {}
): BranchesScreenActions => ({
  onSelectBranch: () => {},
  onOpenCreateMr: () => {},
  onCreateBranch: async () => {},
  onDeleteBranch: async () => {},
  ...overrides,
});
