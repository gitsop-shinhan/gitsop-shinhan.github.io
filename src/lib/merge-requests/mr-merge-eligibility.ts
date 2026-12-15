type ApproverProcessLike =
  | {
      total?: number | null;
      processing?: number | null;
    }
  | string
  | null
  | undefined;

export interface MergeRequestApproverUserLike {
  userId?: string | null;
  userNm?: string | null;
  status?: boolean | null;
}

export interface MergeRequestApproverInfoLike {
  process?: ApproverProcessLike;
  mrApproveUsers?: MergeRequestApproverUserLike[] | null;
}

export interface MergeRequestCheckLike {
  mergeStatus?: string | null;
  hasConflicts?: boolean | null;
  rebase?: boolean | null;
  rebaseInProgress?: boolean | null;
}

export type MrMergeEligibilityInput = {
  approvalsSatisfied: boolean;
  approveStatus?: string | null;
  canCurrentUserMerge: boolean;
  isSecurityMergeApproved: boolean;
  mergeCheck?: MergeRequestCheckLike | null;
};

export type MrMergeEligibility = {
  approvalsSatisfied: boolean;
  hasRejectedApproval: boolean;
  isMergeBlockedByConflict: boolean;
  mergeStatus: string;
  rebaseRequired: boolean;
  rebaseInProgress: boolean;
  rebaseDone: boolean;
  shouldShowRebaseAction: boolean;
  canMergeNow: boolean;
  isCountedAsMergeable: boolean;
};

type ResolveMrApprovalsSatisfiedInput = {
  approveStatus?: string | null;
  approverInfo?: MergeRequestApproverInfoLike | null;
};

const getRequestedApproverCount = (
  approverInfo?: MergeRequestApproverInfoLike | null,
  defaultRequired = 1,
) => {
  const process = approverInfo?.process;
  const totalFromProcess =
    process && typeof process === 'object' ? process.total : undefined;

  if (typeof totalFromProcess === 'number' && totalFromProcess > 0) {
    return totalFromProcess;
  }

  const approverCount = (approverInfo?.mrApproveUsers ?? []).length;
  if (approverCount > 0) {
    return approverCount;
  }

  return defaultRequired;
};

const getApprovedApproverCount = (
  approverInfo?: MergeRequestApproverInfoLike | null,
) => (approverInfo?.mrApproveUsers ?? []).filter((user) => user.status === true).length;

const normalizeMergeStatus = (mergeStatus?: string | null) =>
  String(mergeStatus ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

export const isRejectedApproveStatus = (value?: string | null) => {
  const normalized = String(value ?? '').trim().toUpperCase();
  return normalized === 'R1' || normalized === 'R2' || normalized === 'R3';
};

export const resolveMrApprovalsSatisfied = ({
  approveStatus,
  approverInfo,
}: ResolveMrApprovalsSatisfiedInput) => {
  if (approverInfo) {
    const requestedApproverCount = getRequestedApproverCount(approverInfo);
    const approvedApproverCount = getApprovedApproverCount(approverInfo);
    return approvedApproverCount >= requestedApproverCount;
  }

  const normalizedApproveStatus = String(approveStatus ?? '').trim().toUpperCase();
  return normalizedApproveStatus === 'RP' || normalizedApproveStatus === 'RM';
};

export const resolveMrMergeEligibility = ({
  approvalsSatisfied,
  approveStatus,
  canCurrentUserMerge,
  isSecurityMergeApproved,
  mergeCheck,
}: MrMergeEligibilityInput): MrMergeEligibility => {
  const hasRejectedApproval = isRejectedApproveStatus(approveStatus);
  const mergeStatus = normalizeMergeStatus(mergeCheck?.mergeStatus);
  const isMergeBlockedByConflict = mergeCheck?.hasConflicts === true;
  const rebaseRequired = mergeCheck?.rebase === true;
  const rebaseInProgress = mergeCheck?.rebaseInProgress === true;
  const rebaseDone = !rebaseRequired && !rebaseInProgress;
  const shouldShowRebaseAction =
    !hasRejectedApproval && !isMergeBlockedByConflict && (rebaseRequired || rebaseInProgress);
  const canMergeNow =
    rebaseDone
    && approvalsSatisfied
    && !hasRejectedApproval
    && mergeStatus !== 'cannot_be_merged'
    && !isMergeBlockedByConflict
    && isSecurityMergeApproved;

  return {
    approvalsSatisfied,
    hasRejectedApproval,
    isMergeBlockedByConflict,
    mergeStatus,
    rebaseRequired,
    rebaseInProgress,
    rebaseDone,
    shouldShowRebaseAction,
    canMergeNow,
    isCountedAsMergeable: canCurrentUserMerge && canMergeNow,
  };
};
