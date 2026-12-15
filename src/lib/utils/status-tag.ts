import type { ApprovalStatus, MergeRequestStatus } from '@/types/merge-request';
import type {
  PmsProjectStatus,
  PmsRequestedStatus,
} from '@/components/projects/project-list-screen/types';
import type { RequestedProjectApproveStatus } from '@/lib/constants/requested-project-status';
import type { StatusTagTone } from '@/lib/types/status-tag';

export function approvalStatusToTone(status: ApprovalStatus): StatusTagTone {
  switch (status) {
    case 'approved':
      return 'success';
    case 'pending':
      return 'warning';
    case 'changes_requested':
    case 'blocked':
      return 'error';
    case 'mergeable':
      return 'info';
    case 'unknown':
    default:
      return 'neutral';
  }
}

export function mrStatusToTone(status: MergeRequestStatus): StatusTagTone {
  switch (status) {
    case 'open':
      return 'success';
    case 'merged':
      return 'info';
    case 'closed':
      return 'error';
    case 'draft':
    case 'unknown':
    default:
      return 'neutral';
  }
}

export function requestedProjectStatusToTone(status: RequestedProjectApproveStatus): StatusTagTone {
  switch (status) {
    case 'completed':
      return 'success';
    case 'pending':
      return 'warning';
    case 'rejected':
      return 'error';
    case 'cancelled':
    case 'unknown':
    default:
      return 'neutral';
  }
}

export function pmsRequestedStatusToTone(status: PmsRequestedStatus): StatusTagTone {
  switch (status) {
    case 'approved':
      return 'success';
    case 'cancelled':
      return 'warning';
    case 'rejected':
      return 'error';
    case 'pending':
    default:
      return 'neutral';
  }
}

export function pmsProjectStatusToTone(status: PmsProjectStatus): StatusTagTone {
  switch (status) {
    case 'in_progress':
      return 'info';
    case 'scheduled':
    case 'completed':
    default:
      return 'neutral';
  }
}
