'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState } from 'react';
import type { CSSProperties } from 'react';
import {
  Alert,
  Button,
  Result,
  message,
  theme,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import BackButton from '@/components/common/back-button';
import { BasicModal } from '@/components/layout';
import { useTranslations } from 'next-intl';
import TicketDetailContent from './TicketDetailContent';
import type { ProjectMilestoneTicketDetailScreenActions } from './actions';
import type { ProjectMilestoneTicketDetailScreenData } from './types';
import { useTicketDetailActivityComposer } from '@/components/projects/project-ticket-detail-panel/use-ticket-detail-activity-composer';
import styles from './project-milestone-ticket-detail-screen.module.css';

type ProjectMilestoneTicketDetailScreenProps = {
  data: ProjectMilestoneTicketDetailScreenData;
  actions: ProjectMilestoneTicketDetailScreenActions;
};

function DeleteTicketSuccessToast({ messageText }: { messageText: string }) {
  return (
    <div className={styles.toastWrap}>
      <Alert
        type='info'
        showIcon
        title={<span className={styles.toastText}>{messageText}</span>}
        className={styles.toast}
      />
    </div>
  );
}

export default function ProjectMilestoneTicketDetailScreen({
  data,
  actions,
}: ProjectMilestoneTicketDetailScreenProps) {
  const [messageApi, contextHolder] = message.useMessage();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteToastMessage, setDeleteToastMessage] = useState<string | undefined>(undefined);
  const { token } = theme.useToken();
  const t = useTranslations('repository.projectPage.milestoneBrowser.ticketDetail');
  const tCommon = useTranslations('common');
  const deleteRedirectTimerRef = useRef<number | undefined>(undefined);

  const rootStyle = useMemo(() => ({
    '--milestone-font-family': 'var(--font-family)',
    '--milestone-border-color': token.colorBorderSecondary,
    '--milestone-panel-bg': token.colorBgContainer,
    '--milestone-panel-subtle-bg': token.colorFillAlter,
    '--milestone-grid-bg': token.colorBgLayout,
    '--milestone-primary': token.colorPrimary,
    '--milestone-primary-bg': token.colorPrimaryBg,
    '--milestone-timeline-bar-fill': token.colorPrimary,
    '--milestone-timeline-bar-text': token.colorText,
    '--milestone-text-secondary': token.colorTextSecondary,
    '--milestone-text-tertiary': token.colorTextTertiary,
  } as CSSProperties), [token]);

  useEffect(() => {
    if (!deleteToastMessage) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      setDeleteToastMessage(undefined);
    }, 2400);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [deleteToastMessage]);

  useEffect(() => {
    return () => {
      if (deleteRedirectTimerRef.current) {
        window.clearTimeout(deleteRedirectTimerRef.current);
      }
    };
  }, []);

  const handleDelete = useCallback(async () => {
    if (!data.panel) {
      return;
    }

    setIsDeleting(true);

    try {
      await actions.onDelete(data.panel.ticketId);
      setIsDeleteConfirmOpen(false);
      setDeleteToastMessage(t('messages.deleteSuccess'));

      if (deleteRedirectTimerRef.current) {
        window.clearTimeout(deleteRedirectTimerRef.current);
      }

      deleteRedirectTimerRef.current = window.setTimeout(() => {
        void actions.onOpenTaskList();
      }, 1000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('messages.deleteFailed');
      messageApi.error(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  }, [actions, data.panel, messageApi, t]);

  const activityComposer = useTicketDetailActivityComposer({
    enabled: typeof actions.onAddComment === 'function',
    onSubmitComment: actions.onAddComment,
  });

  if (!data.panel || data.errorMessage) {
    return (
      <div className={styles.screen} style={rootStyle}>
        {contextHolder}
        <div className={`${styles.contentArea} content-1064-fixed`}>
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
          <Result
            status='error'
            title={t('loadFailed')}
            subTitle={data.errorMessage ?? t('notFound')}
          />
        </div>
      </div>
    );
  }

  const panel = data.panel;

  return (
    <div className={styles.screen} style={rootStyle}>
      {contextHolder}
      <div className={`${styles.contentArea} content-1064-fixed`}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />

        <section className={styles.surface}>
          <TicketDetailContent
            panel={panel}
            headerLeading={(
              <BackButton
                className={styles.backButton}
                ariaLabel={t('backButton')}
                onClick={() => {
                  void actions.onBack();
                }}
              />
            )}
            activityComposer={{
              showComposer: activityComposer.showComposer,
              draft: activityComposer.draft,
              activeThreadId: activityComposer.activeThreadId,
              canSubmit: activityComposer.canSubmit,
              focusComposerSignal: activityComposer.focusComposerSignal,
              onDraftChange: activityComposer.handleDraftChange,
              onSubmit: async () => {
                await activityComposer.handleSubmit();
              },
              onReply: activityComposer.handleReply,
              onCancel: activityComposer.handleCancel,
            }}
            headerActions={(
              <>
                <Button
                  size='small'
                  disabled={isDeleting}
                  onClick={() => {
                    void actions.onEdit(panel.ticketId);
                  }}
                >
                  {panel.editButtonLabel}
                </Button>
                <Button
                  size='small'
                  danger
                  disabled={isDeleting}
                  onClick={() => {
                    setIsDeleteConfirmOpen(true);
                  }}
                >
                  {tCommon('delete')}
                </Button>
              </>
            )}
            onOpenMilestone={panel.canOpenLinkedMilestone
              ? (milestoneId) => {
                  void actions.onOpenMilestone(milestoneId);
                }
              : undefined}
            onOpenMergeRequest={actions.onOpenMergeRequest
              ? (mergeRequestId) => {
                  void actions.onOpenMergeRequest?.(mergeRequestId);
                }
              : undefined}
          />
        </section>
      </div>

      <BasicModal
        open={isDeleteConfirmOpen}
        title={t('messages.deleteConfirmTitle')}
        onCancel={() => {
          if (isDeleting) {
            return;
          }
          setIsDeleteConfirmOpen(false);
        }}
        maskClosable={!isDeleting}
        footer={(
          <>
            <BasicModal.CancelButton
              key='cancel'
              disabled={isDeleting}
              onClick={() => {
                setIsDeleteConfirmOpen(false);
              }}
            >
              {tCommon('cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton
              key='delete'
              loading={isDeleting}
              disabled={isDeleting}
              onClick={() => {
                void handleDelete();
              }}
            >
              {tCommon('delete')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        {t('messages.deleteConfirmDescription', {
          taskName: panel.title,
        })}
      </BasicModal>

      {deleteToastMessage ? <DeleteTicketSuccessToast messageText={deleteToastMessage} /> : null}
    </div>
  );
}
