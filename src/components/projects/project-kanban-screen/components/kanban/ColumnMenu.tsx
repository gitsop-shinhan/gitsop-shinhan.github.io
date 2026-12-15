'use client';

import { useCallback, useMemo, useState } from 'react';
import { MoreOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Button, Dropdown } from 'antd';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import type { ProjectKanbanScreenActions } from '../../actions';
import type { ProjectKanbanColumn } from '../../types';
import styles from '../../project-kanban-screen.module.css';

type ColumnMenuProps = {
  column: ProjectKanbanColumn;
  actions: ProjectKanbanScreenActions;
  onRunAction: (runner: () => Promise<void> | void) => Promise<void>;
};

export default function ColumnMenu({
  column,
  actions,
  onRunAction,
}: ColumnMenuProps) {
  const t = useTranslations('repository.projectPage.kanban');
  const tCommon = useTranslations('common');
  const [deleteDialogState, setDeleteDialogState] = useState<'confirm' | 'blocked' | null>(null);
  const [isDeleteSubmitting, setIsDeleteSubmitting] = useState(false);

  const items = useMemo<MenuProps['items']>(() => [
    {
      key: 'rename',
      label: t('columnActions.rename'),
      onClick: () => {
        void onRunAction(() => actions.onEditColumnTitle(column));
      },
    },
    {
      key: 'move-left',
      label: t('columnActions.moveLeft'),
      disabled: !column.canMoveLeft,
      onClick: () => {
        void onRunAction(() => actions.onMoveColumn(column, 'left'));
      },
    },
    {
      key: 'move-right',
      label: t('columnActions.moveRight'),
      disabled: !column.canMoveRight,
      onClick: () => {
        void onRunAction(() => actions.onMoveColumn(column, 'right'));
      },
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: t('columnActions.delete'),
      danger: true,
      onClick: () => {
        setDeleteDialogState('confirm');
      },
    },
  ], [actions, column, onRunAction, t]);

  const closeDeleteDialog = useCallback(() => {
    if (isDeleteSubmitting) {
      return;
    }

    setDeleteDialogState(null);
  }, [isDeleteSubmitting]);

  const handleConfirmDelete = useCallback(() => {
    void onRunAction(async () => {
      setIsDeleteSubmitting(true);

      try {
        const result = await actions.onCheckDeleteColumn(column);
        if (!result.canDelete) {
          setDeleteDialogState('blocked');
          return;
        }

        await actions.onDeleteColumn(column);
        setDeleteDialogState(null);
      } finally {
        setIsDeleteSubmitting(false);
      }
    });
  }, [actions, column, onRunAction]);

  return (
    <>
      <Dropdown
        trigger={['click']}
        placement="bottomRight"
        menu={{ items, className: styles.columnMenu }}
      >
        <Button
          color='default'
          variant='outlined'
          size='small'
          icon={<MoreOutlined />}
          aria-label={t('columnActions.rename')}
        />
      </Dropdown>

      <BasicModal
        open={deleteDialogState !== null}
        title={deleteDialogState === 'blocked' ? t('messages.deleteBoardBlockedTitle') : t('confirmDeleteTitle')}
        onCancel={closeDeleteDialog}
        footer={(
          deleteDialogState === 'blocked' ? (
            <BasicModal.ConfirmButton onClick={() => setDeleteDialogState(null)}>
              {tCommon('close')}
            </BasicModal.ConfirmButton>
          ) : (
            <>
              <BasicModal.CancelButton onClick={closeDeleteDialog} disabled={isDeleteSubmitting}>
                {tCommon('cancel')}
              </BasicModal.CancelButton>
              <BasicModal.ConfirmButton
                onClick={handleConfirmDelete}
                loading={isDeleteSubmitting}
              >
                {tCommon('delete')}
              </BasicModal.ConfirmButton>
            </>
          )
        )}
      >
        {deleteDialogState === 'blocked'
          ? t('messages.deleteBoardBlockedDescription')
          : t('confirmDeleteDescription')}
      </BasicModal>
    </>
  );
}
