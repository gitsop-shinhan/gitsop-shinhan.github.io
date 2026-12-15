'use client';

import type { ReactNode } from 'react';
import { CheckCircleOutlined } from '@ant-design/icons';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Button, Input } from 'antd';
import { useTranslations } from 'next-intl';
import { kanbanBoardStyles } from '@/components/common/kanban-board';
import { PlusOutlined } from '@/components/common/icons';
import type { ProjectKanbanScreenActions } from '../../actions';
import type { ProjectKanbanCard, ProjectKanbanColumn, ProjectKanbanScreenData } from '../../types';
import ColumnMenu from './ColumnMenu';

type KanbanColumnProps = {
  column: ProjectKanbanColumn;
  data: ProjectKanbanScreenData;
  actions: ProjectKanbanScreenActions;
  onRunAction: (runner: () => Promise<void> | void) => Promise<void>;
  isDropTarget: boolean;
  isInteractionLocked: boolean;
  dropZoneId: string;
  renderCard: (card: ProjectKanbanCard) => ReactNode;
};

export default function KanbanColumn({
  column,
  data,
  actions,
  onRunAction,
  isDropTarget,
  isInteractionLocked,
  dropZoneId,
  renderCard,
}: KanbanColumnProps) {
  const t = useTranslations('repository.projectPage.kanban');
  const tCommon = useTranslations('common');
  const isCompleted = column.tone === 'success';
  const isDraft = column.tone === 'draft';
  const isEditing = Boolean(column.isTitleEditing);
  const canEditTitle = Boolean(column.columnId) && !isDraft && !isInteractionLocked;

  const { setNodeRef } = useDroppable({
    id: dropZoneId,
    disabled: isDraft || !column.columnId || data.isCardMovePending,
    data: {
      type: 'column',
      columnKey: column.key,
    },
  });

  const renderHeaderTitle = () => {
    if (isEditing) {
      return (
        <Input
          autoFocus
          value={column.titleInputValue}
          maxLength={data.columnTitleMaxLength}
          placeholder={data.columnTitlePlaceholder}
          className={kanbanBoardStyles.columnTitleInput}
          onChange={(event) => {
            const nextValue = event.target.value;

            if (column.columnId) {
              void actions.onChangeColumnTitle(column, nextValue);
              return;
            }

            void actions.onCreateBoardTitleChange(nextValue);
          }}
          onPressEnter={() => {
            void onRunAction(() => {
              if (column.columnId) {
                return actions.onSubmitColumnTitle(column);
              }

              return actions.onSubmitCreateBoard();
            });
          }}
          onBlur={() => {
            const nextValue = column.titleInputValue?.trim();

            if (!nextValue) {
              void onRunAction(() => {
                if (column.columnId) {
                  return actions.onCancelColumnTitle(column);
                }

                return actions.onCancelCreateBoard();
              });
              return;
            }

            void onRunAction(() => {
              if (column.columnId) {
                return actions.onSubmitColumnTitle(column);
              }

              return actions.onSubmitCreateBoard();
            });
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') {
              return;
            }

            if (column.columnId) {
              void actions.onCancelColumnTitle(column);
              return;
            }

            void actions.onCancelCreateBoard();
          }}
        />
      );
    }

    const titleContent = (
      <>
        {isCompleted ? (
          <CheckCircleOutlined className={kanbanBoardStyles.completedColumnIcon} />
        ) : null}
        <span className={kanbanBoardStyles.columnTitle}>{column.title}</span>
        <span className={kanbanBoardStyles.columnCount}>{column.count}</span>
      </>
    );

    if (canEditTitle) {
      return (
        <button
          type="button"
          className={kanbanBoardStyles.columnTitleButton}
          aria-label={t('columnActions.rename')}
          onClick={() => {
            void onRunAction(() => actions.onEditColumnTitle(column));
          }}
        >
          {titleContent}
        </button>
      );
    }

    return (
      <div className={kanbanBoardStyles.columnTitleWrap}>
        {titleContent}
      </div>
    );
  };

  const renderHeaderActions = () => {
    if (isDraft) {
      return (
        <Button
          color='default'
          variant='outlined'
          size='small'
          icon={<PlusOutlined />}
          disabled
          aria-label={data.addBoardLabel}
        />
      );
    }

    return (
      <div className={kanbanBoardStyles.columnActionGroup}>
        {column.canManage ? (
          <ColumnMenu column={column} actions={actions} onRunAction={onRunAction} />
        ) : null}
        {column.canAddCard ? (
          <Button
            color='default'
            variant='outlined'
            size='small'
            icon={<PlusOutlined />}
            onClick={() => {
              void onRunAction(() => actions.onCreateCard(column));
            }}
            aria-label={data.createCardAriaLabel}
          />
        ) : null}
      </div>
    );
  };

  return (
    <article
      className={[
        kanbanBoardStyles.column,
        isCompleted ? kanbanBoardStyles.columnCompleted : '',
        isDraft ? kanbanBoardStyles.columnDraft : '',
        isDropTarget ? kanbanBoardStyles.columnDropTarget : '',
      ].filter(Boolean).join(' ')}
    >
      <div className={kanbanBoardStyles.columnHeader}>
        <div className={kanbanBoardStyles.columnHeaderTop}>
          {renderHeaderTitle()}
          {renderHeaderActions()}
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={[
          kanbanBoardStyles.columnBody,
          isDropTarget ? kanbanBoardStyles.columnBodyDropTarget : '',
        ].filter(Boolean).join(' ')}
      >
        <SortableContext
          items={column.cards.map((card) => card.key)}
          strategy={verticalListSortingStrategy}
        >
          <div className={kanbanBoardStyles.columnCards}>
            {column.cards.map((card) => renderCard(card))}

            {column.cards.length === 0 && column.emptyGuideMessage ? (
              <div className={kanbanBoardStyles.emptyCard}>
                <p>{column.emptyGuideMessage}</p>
              </div>
            ) : null}
          </div>
        </SortableContext>

        {column.canLoadMore ? (
          <Button
            color='default'
            variant='filled'
            size='large'
            block
            onClick={() => {
              void onRunAction(() => actions.onLoadMore(column));
            }}
          >
            <PlusOutlined />
            <span>{data.loadMoreLabel}</span>
          </Button>
        ) : null}

        {isEditing && !column.columnId ? (
          <Button
            color='default'
            variant='filled'
            size='large'
            block
            onClick={() => {
              void actions.onCancelCreateBoard();
            }}
          >
            {tCommon('cancel')}
          </Button>
        ) : null}
      </div>
    </article>
  );
}
