'use client';

import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { Spin } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import NoticePreviewContent from '@/components/common/notice-preview-content';
import { LeftOutlined } from '@/components/common/icons';
import { BasicModal } from '@/components/layout';
import type { DashboardPersonalPanelActions } from './actions';
import type { DashboardPersonalPanelNoticeModalLabels } from './types';
import styles from './dashboard-notice-board-modal.module.css';

const buildDefaultLabels = (
  tForest: (key: string) => string,
): Required<DashboardPersonalPanelNoticeModalLabels> => ({
  title: tForest('forest.noticeModal.title'),
  listEmptyMessage: tForest('forest.noticeModal.listEmptyMessage'),
  listErrorMessage: tForest('forest.noticeModal.listErrorMessage'),
  detailErrorMessage: tForest('forest.noticeModal.detailErrorMessage'),
  backButtonAriaLabel: tForest('forest.noticeModal.backButtonAriaLabel'),
});

const formatNoticeDate = (value?: string) => {
  if (!value) {
    return '-';
  }

  const parsed = dayjs(value);
  if (!parsed.isValid()) {
    return '-';
  }

  return parsed.format('YYYY.MM.DD');
};

type DashboardNoticeBoardModalProps = {
  open: boolean;
  labels?: DashboardPersonalPanelNoticeModalLabels;
  actions: DashboardPersonalPanelActions;
  onClose: () => void;
};

export default function DashboardNoticeBoardModal({
  open,
  labels,
  actions,
  onClose,
}: DashboardNoticeBoardModalProps) {
  const tForest = useTranslations('dashboard');
  const defaultLabels = buildDefaultLabels(tForest);
  const resolvedLabels = {
    ...defaultLabels,
    ...labels,
  };
  const [selectedNoticeId, setSelectedNoticeId] = useState<number | null>(null);
  const listQuery = useQuery({
    queryKey: ['dashboardPersonalPanel', 'noticeList'],
    queryFn: async () => {
      if (!actions.loadNoticeList) {
        return [];
      }

      return actions.loadNoticeList();
    },
    enabled: open,
    retry: 1,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
  const selectedNoticeSummary = useMemo(
    () => listQuery.data?.find((notice) => notice.id === selectedNoticeId),
    [listQuery.data, selectedNoticeId],
  );
  const detailQuery = useQuery({
    queryKey: ['dashboardPersonalPanel', 'noticeDetail', selectedNoticeId ?? 0],
    queryFn: async () => {
      if (selectedNoticeId === null) {
        return undefined;
      }

      if (!actions.loadNoticeDetail) {
        return selectedNoticeSummary;
      }

      return actions.loadNoticeDetail(selectedNoticeId);
    },
    enabled: open && selectedNoticeId !== null,
    retry: 1,
    staleTime: 0,
    refetchOnWindowFocus: false,
    placeholderData: () => selectedNoticeSummary,
  });

  useEffect(() => {
    if (!open) {
      setSelectedNoticeId(null);
    }
  }, [open]);

  const activeNotice = detailQuery.data ?? selectedNoticeSummary;
  const isDetailView = selectedNoticeId !== null;

  return (
    <BasicModal
      open={open}
      title={resolvedLabels.title}
      width={560}
      onCancel={onClose}
      bodyClassName={styles.modalBody}
      destroyOnHidden
    >
      {!isDetailView ? (
        listQuery.isPending ? (
          <div className={styles.statusWrap}>
            <Spin />
          </div>
        ) : listQuery.isError ? (
          <div className={styles.statusWrap}>
            <p className={styles.messageText}>
              {listQuery.error instanceof Error && listQuery.error.message
                ? listQuery.error.message
                : resolvedLabels.listErrorMessage}
            </p>
          </div>
        ) : listQuery.data && listQuery.data.length > 0 ? (
          <div className={styles.list}>
            {listQuery.data.map((notice) => (
              <button
                key={notice.id}
                type='button'
                className={styles.listRow}
                onClick={() => {
                  setSelectedNoticeId(notice.id);
                }}
              >
                <span className={styles.listTitle}>{notice.title}</span>
                <span className={styles.listDate}>{formatNoticeDate(notice.createdDttm)}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.statusWrap}>
            <p className={styles.messageText}>{resolvedLabels.listEmptyMessage}</p>
          </div>
        )
      ) : (
        <div className={styles.detail}>
          <div className={styles.detailHeader}>
            <div className={styles.detailHeading}>
              <button
                type='button'
                className={styles.backButton}
                aria-label={resolvedLabels.backButtonAriaLabel}
                onClick={() => {
                  setSelectedNoticeId(null);
                }}
              >
                <LeftOutlined />
              </button>
              <h3 className={styles.detailTitle}>{activeNotice?.title ?? '-'}</h3>
            </div>
            <span className={styles.detailDate}>{formatNoticeDate(activeNotice?.createdDttm)}</span>
          </div>
          <div className={styles.detailBody}>
            {detailQuery.isPending && !activeNotice ? (
              <div className={styles.statusWrap}>
                <Spin />
              </div>
            ) : detailQuery.isError ? (
              <div className={styles.statusWrap}>
                <p className={styles.messageText}>
                  {detailQuery.error instanceof Error && detailQuery.error.message
                    ? detailQuery.error.message
                    : resolvedLabels.detailErrorMessage}
                </p>
              </div>
            ) : activeNotice ? (
              <NoticePreviewContent
                content={activeNotice.content}
                emptyContent={resolvedLabels.detailErrorMessage}
                className={styles.noticeContent}
              />
            ) : (
              <div className={styles.statusWrap}>
                <p className={styles.messageText}>{resolvedLabels.detailErrorMessage}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </BasicModal>
  );
}
