'use client';

import { BasicModal } from '@/components/layout';
import { useTranslations } from 'next-intl';

export interface RequestedRepoReasonModalProps {
  open: boolean;
  reason?: string | null;
  kind: 'cancelled' | 'rejected';
  onClose: () => void;
}

export default function RequestedRepoReasonModal({
  open,
  reason,
  kind,
  onClose,
}: RequestedRepoReasonModalProps) {
  const tCommon = useTranslations('common');
  const tGroups = useTranslations('groups');

  const title = kind === 'cancelled'
    ? tGroups('cancelReasonTitle')
    : tGroups('rejectReasonTitle');
  const reasonText = reason?.trim() || tGroups('reasonEmpty');

  return (
    <BasicModal
      open={open}
      title={title}
      onCancel={onClose}
      maskClosable={false}
      footer={(
        <BasicModal.CancelButton onClick={onClose}>
          {tCommon('close')}
        </BasicModal.CancelButton>
      )}
    >
      {reasonText}
    </BasicModal>
  );
}
