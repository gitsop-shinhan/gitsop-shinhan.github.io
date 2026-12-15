/**
 * 프로젝트 생성 요청 승인 상태 코드
 *  R / O = 승인 대기
 *  C     = 승인 취소
 *  CR    = 승인 완료
 *  R1    = 승인 반려
 */
export type RequestedProjectApproveStatus =
  | 'pending'
  | 'cancelled'
  | 'completed'
  | 'rejected'
  | 'unknown';

export interface ApproveStatusStyle {
  i18nKey: string;
}

export const requestedProjectApproveStatusConfig: Record<
  RequestedProjectApproveStatus,
  ApproveStatusStyle
> = {
  pending: {
    i18nKey: 'statusPending',
  },
  cancelled: {
    i18nKey: 'statusClosed',
  },
  completed: {
    i18nKey: 'statusCompleted',
  },
  rejected: {
    i18nKey: 'statusRejected',
  },
  unknown: {
    i18nKey: 'statusPending',
  },
};

const serverCodeMap: Record<string, RequestedProjectApproveStatus> = {
  O: 'pending',
  R: 'pending',
  C: 'cancelled',
  CR: 'completed',
  R1: 'rejected',
};

const aliasStatusMap: Record<string, RequestedProjectApproveStatus> = {
  open: 'pending',
  requested: 'pending',
  pending: 'pending',
  closed: 'cancelled',
  cancelled: 'cancelled',
  created: 'completed',
  completed: 'completed',
  rejected: 'rejected',
};

export function normalizeApproveStatus(
  approveStatusValue?: string | null,
  createStatusValue?: string | null,
): RequestedProjectApproveStatus {
  const approveStatus = approveStatusValue?.trim().toUpperCase();
  const createStatus = createStatusValue?.trim().toUpperCase();

  if (approveStatus && approveStatus in serverCodeMap) {
    return serverCodeMap[approveStatus];
  }

  if (!approveStatus && createStatus === 'O') {
    return 'pending';
  }

  const key = approveStatusValue?.trim().toLowerCase();
  if (key && key in aliasStatusMap) {
    return aliasStatusMap[key];
  }

  return 'unknown';
}
