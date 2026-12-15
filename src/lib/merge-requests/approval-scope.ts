import type { MergeRequestApprovalScope } from '@/components/merge-requests/mr-detail-screen/types';

export const resolveApprovalScope = ({
  approverUserIds,
}: {
  approverUserIds: string[];
}): MergeRequestApprovalScope =>
  approverUserIds.some((id) => typeof id === 'string' && id.trim().length > 0)
    ? 'assignedApprovers'
    : 'allMembers';
