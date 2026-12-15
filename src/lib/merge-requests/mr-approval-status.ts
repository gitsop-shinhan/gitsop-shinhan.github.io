import { MR_APPROVE_STATUS } from '../constants/mr-status.ts';
import { resolveMrApprovalsSatisfied, type MergeRequestApproverInfoLike } from './mr-merge-eligibility.ts';
import type { ApprovalStatus } from '@/types/merge-request';

interface ResolveApprovalStatusInput {
  approveStatus?: string | null;
  approverInfo?: MergeRequestApproverInfoLike | null;
}

interface ShouldIncludeApprovalNeededItemInput extends ResolveApprovalStatusInput {
  currentUserHasApproved: boolean;
}

export function toApprovalStatus(approveStatus?: string | null): ApprovalStatus {
  switch (approveStatus) {
    case MR_APPROVE_STATUS.REJECTED: return 'changes_requested';
    case MR_APPROVE_STATUS.APPROVED: return 'approved';
    case MR_APPROVE_STATUS.MERGED: return 'approved';
    case MR_APPROVE_STATUS.REQUEST: return 'pending';
    default: return 'pending';
  }
}

export function resolveApprovalStatus({
  approveStatus,
  approverInfo,
}: ResolveApprovalStatusInput): ApprovalStatus {
  const baseStatus = toApprovalStatus(approveStatus);

  if (baseStatus === 'changes_requested') {
    return baseStatus;
  }

  return resolveMrApprovalsSatisfied({ approveStatus, approverInfo })
    ? 'approved'
    : 'pending';
}

export function shouldIncludeApprovalNeededItem({
  approveStatus,
  approverInfo,
  currentUserHasApproved,
}: ShouldIncludeApprovalNeededItemInput) {
  if (currentUserHasApproved) {
    return false;
  }

  if (!approverInfo) {
    return toApprovalStatus(approveStatus) === 'pending';
  }

  return resolveApprovalStatus({ approveStatus, approverInfo }) === 'pending';
}
