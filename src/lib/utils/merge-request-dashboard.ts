import { hasIdentity } from '@/lib/auth/user-identity';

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

export interface MergeRequestApproverResponseLike {
  result?: {
    mrApproveInfoVo?: MergeRequestApproverInfoLike | null;
    approverInfo?: MergeRequestApproverInfoLike | null;
  };
}

export interface MergeRequestCheckLike {
  mergeStatus?: string | null;
  hasConflicts?: boolean | null;
  rebase?: boolean | null;
  rebaseInProgress?: boolean | null;
}

export const splitCommaValues = (value?: string | null) =>
  String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const getApproverInfo = (response?: MergeRequestApproverResponseLike | null) =>
  response?.result?.mrApproveInfoVo ?? response?.result?.approverInfo;

export const getRequestedApproverCount = (
  approverInfo?: MergeRequestApproverInfoLike | null,
  options?: { defaultRequired?: number },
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

  return options?.defaultRequired ?? 1;
};

export const getApprovedApproverCount = (
  approverInfo?: MergeRequestApproverInfoLike | null,
) => (approverInfo?.mrApproveUsers ?? []).filter((user) => user.status === true).length;

export const formatApprovalProgress = (
  approverInfo?: MergeRequestApproverInfoLike | null,
  options?: { defaultRequired?: number },
) => {
  const process = approverInfo?.process;
  if (typeof process === 'string' && process.trim()) {
    return process.trim();
  }

  return `${getApprovedApproverCount(approverInfo)}/${getRequestedApproverCount(approverInfo, options)}`;
};

export const isPendingApprovalByCounts = (requestedApproverCount: number, approvedApproverCount: number) =>
  requestedApproverCount > approvedApproverCount
  || (requestedApproverCount === 0 && approvedApproverCount === 0);

export const hasCurrentUserApproved = (
  currentUserCandidateIds: string[],
  approverInfo?: MergeRequestApproverInfoLike | null,
) => {
  if (currentUserCandidateIds.length === 0) {
    return false;
  }

  return (approverInfo?.mrApproveUsers ?? []).some(
    (user) => user.status === true && hasIdentity(currentUserCandidateIds, user.userId),
  );
};

export const normalizeMergeStatus = (mergeStatus?: string | null) =>
  String(mergeStatus ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

export const hasConflictMergeState = (mergeCheck?: MergeRequestCheckLike | null) =>
  mergeCheck?.hasConflicts === true || normalizeMergeStatus(mergeCheck?.mergeStatus) === 'cannot_be_merged';

export const hasRebaseMergeState = (mergeCheck?: MergeRequestCheckLike | null) =>
  mergeCheck?.rebase === true || mergeCheck?.rebaseInProgress === true;
