'use client';

import { Alert } from 'antd';
import { useTranslations } from 'next-intl';
import styles from './MemberDeleteSuccessToast.module.css';

export interface MemberDeleteSuccessToastProps {
  memberName: string;
  groupName: string;
}

export default function MemberDeleteSuccessToast({
  memberName,
  groupName,
}: MemberDeleteSuccessToastProps) {
  const t = useTranslations('groupMembers');
  const trimmedMemberName = memberName.trim();
  const trimmedGroupName = groupName.trim();
  const displayName = trimmedMemberName || t('removeMemberFallbackName');
  const groupLabel = trimmedGroupName
    ? t('groupNameLabel', { groupName: trimmedGroupName })
    : t('removeMemberFallbackGroupLabel');

  return (
    <div className={styles.toastWrap}>
      <Alert
        type='success'
        showIcon
        title={(
          <span className={styles.message}>
            {t('removeMemberSuccess', { name: displayName, groupLabel })}
          </span>
        )}
        className={styles.toast}
      />
    </div>
  );
}
