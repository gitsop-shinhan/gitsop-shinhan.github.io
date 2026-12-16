'use client';

import type { CSSProperties, ReactNode } from 'react';
import ProfileAvatar from '@/components/common/profile-avatar';
import { CheckCircleOutlined, MessageOutlined } from '@/components/common/icons';
import ShiTagBasicStatus, { type ShiTagBasicStatusTone } from '@/components/common/shi-tag/basic-status';
import { getPaletteTokenValue } from '@/lib/theme/paletteToken';
import { theme } from 'antd';
import type { GlobalToken } from 'antd';
import type {
  KanbanBoardAvatar,
  KanbanBoardBadge,
  KanbanBoardBadgeTone,
  KanbanBoardCard,
  KanbanBoardColumn,
  KanbanBoardColumnTone,
} from './types';
import styles from './kanban-board.module.css';

const joinClassNames = (...names: Array<string | undefined | false>) => names.filter(Boolean).join(' ');

type KanbanBoardThemeToken = GlobalToken & {
  colorBgCard?: string;
  marginMD?: number;
};

export const buildKanbanBoardStyleVars = (token: KanbanBoardThemeToken): CSSProperties => {
  const marginMD = token.marginMD ?? 20;

  return {
    ['--kanban-page-bg' as string]: token.colorBgBase,
    ['--kanban-layout-bg' as string]: token.colorBgLayout,
    ['--kanban-panel-bg' as string]: token.colorBgContainer,
    ['--kanban-card-bg' as string]: token.colorBgCard ?? token.colorBgContainer,
    ['--kanban-margin-md' as string]: `${token.marginMD ?? marginMD}px`,
    ['--kanban-fill' as string]: token.colorFill,
    ['--kanban-fill-secondary' as string]: token.colorFillSecondary,
    ['--kanban-fill-alter' as string]: token.colorFillAlter,
    ['--kanban-border' as string]: token.colorBorder,
    ['--kanban-border-secondary' as string]: token.colorBorderSecondary,
    ['--kanban-border-strong' as string]: 'var(--color-border-strong)',
    ['--kanban-text-primary' as string]: token.colorText,
    ['--kanban-text-secondary' as string]: token.colorTextSecondary,
    ['--kanban-text-tertiary' as string]: token.colorTextTertiary,
    ['--kanban-text-disabled' as string]: token.colorTextDisabled,
    ['--kanban-text-placeholder' as string]: token.colorTextPlaceholder,
    ['--kanban-primary' as string]: token.colorPrimary,
    ['--kanban-primary-bg' as string]: token.colorPrimaryBg,
    ['--kanban-primary-hover' as string]: token.colorPrimaryHover,
    ['--kanban-error-bg' as string]: token.colorErrorBg,
    ['--kanban-error-border' as string]: token.colorErrorBorder,
    ['--kanban-error-text' as string]: token.colorErrorText,
    ['--kanban-success-bg' as string]: token.colorSuccessBg,
    ['--kanban-success-text' as string]: token.colorSuccessText,
    ['--kanban-warning-bg' as string]: token.colorWarningBg,
    ['--kanban-warning-text' as string]: token.colorWarningText,
    ['--kanban-shadow' as string]: token.boxShadowSecondary,
    // Both board themes use the same light shadow on ticket hover.
    ['--kanban-card-hover-shadow' as string]: getPaletteTokenValue('boxShadowSecondary', false),
    ['--kanban-shadow-strong' as string]: token.boxShadow,
  };
};

export const useKanbanBoardStyleVars = (): CSSProperties => {
  const { token } = theme.useToken();
  return buildKanbanBoardStyleVars(token);
};

export const resolvePriorityTone = (label: string): KanbanBoardBadgeTone => {
  const normalized = label.trim().toLowerCase();

  if (!normalized) {
    return 'neutral';
  }

  if (normalized.includes('high') || normalized.includes('높음') || normalized.includes('bug')) {
    return 'high';
  }

  if (normalized.includes('medium') || normalized.includes('중간') || normalized.includes('design')) {
    return 'medium';
  }

  if (normalized.includes('low') || normalized.includes('낮음') || normalized.includes('qa')) {
    return 'low';
  }

  return 'neutral';
};

export function AssigneeAvatar({ assignee }: { assignee: KanbanBoardAvatar }) {
  if (assignee.type === 'photo') {
    return (
      <ProfileAvatar
        name={assignee.name}
        avatarSrc={assignee.photoSrc}
        size={24}
        className={styles.assigneePhoto}
      />
    );
  }

  return (
    <ProfileAvatar
      name={assignee.name}
      size={24}
      className={styles.assigneeInitial}
    />
  );
}

export type KanbanBoardCardBodyProps = {
  title: string;
  metaLabels?: string[];
  badges?: KanbanBoardBadge[];
  assigneeLabel?: string;
  assignees?: KanbanBoardAvatar[];
  assigneeSummary?: string;
  extraAssigneeCount?: number;
  commentCount?: number;
  showFooter?: boolean;
};

const resolveBadgeTone = (tone?: KanbanBoardBadgeTone): ShiTagBasicStatusTone => {
  if (tone === 'high') {
    return 'red';
  }

  if (tone === 'medium') {
    return 'green';
  }

  if (tone === 'low') {
    return 'blue';
  }

  return 'neutral';
};

export function KanbanBoardCardBody({
  title,
  metaLabels = [],
  badges = [],
  assigneeLabel,
  assignees = [],
  assigneeSummary,
  extraAssigneeCount,
  commentCount,
  showFooter = true,
}: KanbanBoardCardBodyProps) {
  return (
    <>
      <div className={styles.cardTextWrap}>
        <p className={styles.cardTitle}>{title}</p>
        {(metaLabels.length > 0 || badges.length > 0) ? (
          <div className={styles.cardMeta}>
            {metaLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
            {badges.map((badge) => (
              <ShiTagBasicStatus
                key={badge.key}
                className={styles.cardPriorityTag}
                tone={resolveBadgeTone(badge.tone)}
                value={badge.label}
              />
            ))}
          </div>
        ) : null}
      </div>

      {showFooter ? (
        <div className={styles.cardFooter}>
          <div className={styles.assigneeGroup}>
            {assigneeLabel ? <span className={styles.assigneeLabel}>{assigneeLabel}</span> : null}
            {assignees.length > 0 ? (
              <span className={styles.assigneeAvatars}>
                {assignees.slice(0, 2).map((assignee) => (
                  <AssigneeAvatar key={assignee.key} assignee={assignee} />
                ))}
                {extraAssigneeCount ? (
                  <span className={styles.assigneeExtra}>+{extraAssigneeCount}</span>
                ) : null}
              </span>
            ) : null}
            {assigneeSummary ? (
              <span className={styles.assigneeSummary}>{assigneeSummary}</span>
            ) : null}
          </div>

          {typeof commentCount === 'number' ? (
            <span className={styles.commentWrap}>
              <MessageOutlined />
              <span>{commentCount}</span>
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

type ReadOnlyKanbanBoardProps = {
  columns: KanbanBoardColumn[];
  className?: string;
  compact?: boolean;
  layoutMode?: 'fixed' | 'fluid';
  activeCardKey?: string;
  onCardClick?: (column: KanbanBoardColumn, card: KanbanBoardCard) => void;
  renderColumnActions?: (column: KanbanBoardColumn) => ReactNode;
  renderCardContent?: (column: KanbanBoardColumn, card: KanbanBoardCard) => ReactNode;
};

const resolveColumnClassName = (
  tone: KanbanBoardColumnTone,
  compact: boolean,
  layoutMode: 'fixed' | 'fluid',
) => joinClassNames(
  styles.column,
  layoutMode === 'fluid' && styles.columnFluid,
  compact && styles.columnCompact,
  tone === 'success' && styles.columnCompleted,
  tone === 'draft' && styles.columnDraft,
);

export function ReadOnlyKanbanBoard({
  columns,
  className,
  compact = false,
  layoutMode = 'fixed',
  activeCardKey,
  onCardClick,
  renderColumnActions,
  renderCardContent,
}: ReadOnlyKanbanBoardProps) {
  return (
    <div className={joinClassNames(styles.boardArea, compact && styles.boardAreaCompact, className)}>
      <div className={joinClassNames(styles.boardLaneRow, layoutMode === 'fluid' && styles.boardLaneRowFluid)}>
        {columns.map((column) => (
          <article key={column.key} className={resolveColumnClassName(column.tone, compact, layoutMode)}>
            <div className={styles.columnHeader}>
              <div className={styles.columnHeaderTop}>
                <div className={styles.columnTitleWrap}>
                  {column.tone === 'success' ? (
                    <CheckCircleOutlined className={styles.completedColumnIcon} />
                  ) : null}
                  <span className={styles.columnTitle}>{column.title}</span>
                  <span className={styles.columnCount}>{column.count}</span>
                </div>
                {renderColumnActions?.(column)}
              </div>
            </div>
            <div className={styles.columnBody}>
              <div className={styles.columnCards}>
                {column.cards.map((card) => {
                  const content = renderCardContent
                    ? renderCardContent(column, card)
                    : (
                      <KanbanBoardCardBody
                        title={card.title}
                        metaLabels={card.metaLabels}
                        badges={card.badges}
                        assigneeLabel={card.assigneeLabel}
                        assignees={card.assignees}
                        assigneeSummary={card.assigneeSummary}
                        extraAssigneeCount={card.extraAssigneeCount}
                        commentCount={card.commentCount}
                        showFooter={Boolean(card.assignees?.length || card.assigneeSummary || typeof card.commentCount === 'number')}
                      />
                    );

                  return (
                    <button
                      key={card.key}
                      type='button'
                      className={joinClassNames(
                        styles.card,
                        styles.cardReadOnly,
                        activeCardKey === card.key && styles.cardActive,
                      )}
                      onClick={() => {
                        onCardClick?.(column, card);
                      }}
                    >
                      {content}
                    </button>
                  );
                })}

                {column.cards.length === 0 && column.emptyGuideMessage ? (
                  <div className={styles.emptyCard}>
                    <p>{column.emptyGuideMessage}</p>
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export { styles as kanbanBoardStyles };

export type {
  KanbanBoardAvatar,
  KanbanBoardBadge,
  KanbanBoardBadgeTone,
  KanbanBoardCard,
  KanbanBoardColumn,
  KanbanBoardColumnTone,
} from './types';
