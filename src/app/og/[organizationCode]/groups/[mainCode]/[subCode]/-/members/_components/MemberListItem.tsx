'use client';

import { useState } from 'react';
import { Button, Dropdown } from 'antd';
import { CloseOutlined, MoreOutlined } from '@/components/common/icons';
import ProfileAvatar from '@/components/common/profile-avatar';
import { BasicModal } from '@/components/layout';
import { useTranslations } from 'next-intl';
import type { GroupMember } from '../_hooks/useGroupMembersPage';
import styles from './MemberListItem.module.css';

export interface MemberListItemProps {
  member: GroupMember;
  groupName?: string;
  onRemove?: (member: GroupMember) => Promise<void> | void;
  disabled?: boolean;
  actionType?: 'menu' | 'close';
  showDivider?: boolean;
}

export default function MemberListItem({
  member,
  groupName = '',
  onRemove,
  disabled = false,
  actionType = onRemove ? 'menu' : undefined,
  showDivider = true,
}: MemberListItemProps) {
  const t = useTranslations('groupMembers');
  const [isRemoveConfirmOpen, setIsRemoveConfirmOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const displayName = member.userNm || member.userId;
  const trimmedGroupName = groupName.trim();
  const groupLabel = trimmedGroupName
    ? t('groupNameLabel', { groupName: trimmedGroupName })
    : t('removeMemberFallbackGroupLabel');

  const handleRemove = async () => {
    try {
      setIsRemoving(true);
      await Promise.resolve(onRemove?.(member));
      setIsRemoveConfirmOpen(false);
    } catch {
      // Keep the modal open so the caller can surface the failure state.
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <>
      <div className={[styles.row, !showDivider && styles.rowNoDivider].filter(Boolean).join(' ')}>
        <div className={styles.leading}>
          <ProfileAvatar name={displayName} className={styles.avatar} />

          <div className={styles.content}>
            <div className={styles.user}>
              <span className={styles.name}>{displayName}</span>
              <span className={styles.id}>{member.userId}</span>
            </div>
          </div>
        </div>

        {onRemove && actionType === 'menu' ? (
          <Dropdown
            menu={{
              items: [
                {
                  key: 'remove',
                  label: t('removeMember'),
                  onClick: () => setIsRemoveConfirmOpen(true),
                  disabled,
                },
              ],
            }}
            trigger={['click']}
            placement="bottomRight"
          >
            <Button
              icon={<MoreOutlined className={styles.actionIcon} />}
              shape="circle"
              size="small"
              disabled={disabled}
              className={styles.actionButton}
              onClick={(e) => e.stopPropagation()}
            />
          </Dropdown>
        ) : null}

        {onRemove && actionType === 'close' ? (
          <Button
            icon={<CloseOutlined className={styles.actionIcon} />}
            shape="circle"
            size="small"
            disabled={disabled}
            className={styles.actionButton}
            onClick={() => {
              void Promise.resolve(onRemove(member));
            }}
          />
        ) : null}
      </div>

      {actionType === 'menu' ? (
        <BasicModal
          open={isRemoveConfirmOpen}
          title={t('removeMemberTitle')}
          onCancel={() => setIsRemoveConfirmOpen(false)}
          maskClosable={false}
          footer={(
            <>
              <BasicModal.CancelButton
                onClick={() => setIsRemoveConfirmOpen(false)}
                disabled={isRemoving}
              >
                {t('removeMemberCancel')}
              </BasicModal.CancelButton>
              <BasicModal.ConfirmButton
                loading={isRemoving}
                disabled={isRemoving}
                onClick={() => {
                  void handleRemove();
                }}
              >
                {t('removeMemberOk')}
              </BasicModal.ConfirmButton>
            </>
          )}
        >
          {t('removeMemberContent', { name: displayName, groupLabel })}
        </BasicModal>
      ) : null}
    </>
  );
}
