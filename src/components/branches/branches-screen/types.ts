export type BranchMrStatus = 'open' | 'closed' | 'merged' | 'none';

export type BranchItem = {
  id: string;
  name: string;
  commitShortId: string;
  commitTitle: string;
  updatedAt: string;
  authorName: string;
  authorAvatarUrl?: string;
  authorAvatarLoading?: boolean;
  isDefault: boolean;
  isProtected: boolean;
  canDelete: boolean;
  mrStatus: BranchMrStatus;
};

export type BranchCreateInput = {
  name: string;
  ref: string;
};

export type BranchesScreenData = {
  projectName: string;
  items: BranchItem[];
  sourceBranchOptions: string[];
  isBranchListLoading?: boolean;
  isMrStatusLoading?: boolean;
};
