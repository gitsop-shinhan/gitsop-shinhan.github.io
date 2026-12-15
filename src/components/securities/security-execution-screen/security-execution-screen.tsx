'use client';

import { DownloadOutlined, FormOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BackButton from '@/components/common/back-button';
import ProfileAvatar from '@/components/common/profile-avatar';
import ShiIcon_SecuritySeverityMarker from '@/components/common/shi-icon/security-severity-marker';
import { Alert, Button, Descriptions, Empty, Input, Spin, Table, Typography, message } from 'antd';
import type { TableColumnsType } from 'antd';
import { useTranslations } from 'next-intl';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import { BasicModal } from '@/components/layout';
import { PipelineStatusTag } from '@/components/pipelines/common/pipeline-status';
import { formatTimestamp, formatTimestampWithSeconds } from '@/lib/utils/date';
import type { SecurityExecutionScreenActions } from './actions';
import type { SecurityCommentModalState } from './security-comment-modal-state';
import type {
  SecurityExecutionScreenData,
  SecurityExecutionVulnerabilityDetail,
  SecurityExecutionVulnerabilityRow,
} from './types';
import styles from './security-execution-screen.module.css';

export interface SecurityExecutionScreenProps {
  data: SecurityExecutionScreenData;
  actions: SecurityExecutionScreenActions;
}

const { Title } = Typography;

const resolveSeverityMeta = (
  detail: SecurityExecutionVulnerabilityDetail,
  metaList: SecurityExecutionScreenData['summary']['severityMeta'],
) => {
  const matched = metaList.find((meta) => detail.severityText.includes(meta.label));
  if (matched) {
    return matched;
  }
  return {
    level: 'low',
    label: detail.severityText || '-',
    color: 'var(--color-severity-low)',
    shape: 'circle',
    count: 0,
  } as const;
};

export default function SecurityExecutionScreen({ data, actions }: SecurityExecutionScreenProps) {
  const t = useTranslations('repository.securityPage.detailPage');
  const [messageApi, contextHolder] = message.useMessage();
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [commentModalState, setCommentModalState] = useState<SecurityCommentModalState | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [isCommentStateLoading, setIsCommentStateLoading] = useState(false);
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lockRef = useRef(false);
  const isDetailMode = Boolean(data.selectedVulnerability);
  const isPipelineNavigable = Boolean(data.summary.pipelineBuildId);
  const isDownloadDisabled = Boolean(data.isLoading || data.isLoadingMore);
  const isReadonlyCommentModal = commentModalState?.mode === 'readonly';
  const isReadonlyCommentAction = data.summary.approveCheck === true;
  const commentActionLabel = isReadonlyCommentAction ? t('commentModal.readonlyTitle') : t('commentAction');
  const isCommentSubmitDisabled = !commentDraft.trim();

  useEffect(() => {
    if (!data.isLoadingMore) {
      lockRef.current = false;
    }
  }, [data.isLoadingMore]);

  useEffect(() => {
    const shouldObserve = !isDetailMode
      && data.hasMore
      && !data.isLoading
      && !data.isLoadingMore
      && !data.errorMessage;

    if (!shouldObserve) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (!entry?.isIntersecting || lockRef.current) {
        return;
      }
      lockRef.current = true;
      void Promise.resolve(actions.onLoadMore())
        .finally(() => {
          lockRef.current = false;
        });
    }, { rootMargin: '320px 0px' });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [actions, data.errorMessage, data.hasMore, data.isLoading, data.isLoadingMore, isDetailMode]);

  const onActionError = useCallback((error: unknown) => {
    messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
  }, [messageApi, t]);

  const handleDownload = useCallback(() => {
    void Promise.resolve(actions.onDownload()).catch(onActionError);
  }, [actions, onActionError]);

  const handleCloseCommentModal = useCallback(() => {
    setCommentModalState(null);
    setCommentDraft('');
    setIsCommentModalOpen(false);
  }, []);

  const handleOpenCommentModal = useCallback(() => {
    setIsCommentStateLoading(true);
    void Promise.resolve(actions.onLoadCommentState())
      .then((nextState) => {
        setCommentModalState(nextState);
        setCommentDraft(nextState.mode === 'readonly' ? '' : nextState.comment);
        setIsCommentModalOpen(true);
      })
      .catch(onActionError)
      .finally(() => {
        setIsCommentStateLoading(false);
      });
  }, [actions, onActionError]);

  const handleSubmitComment = useCallback(async () => {
    if (commentModalState?.mode !== 'create') {
      return;
    }

    const trimmedComment = commentDraft.trim();
    if (!trimmedComment) {
      return;
    }

    setIsCommentSubmitting(true);
    try {
      await Promise.resolve(actions.onSubmitComment({
        comment: trimmedComment,
      }));
      messageApi.success(t('commentModal.createSuccess'));
      handleCloseCommentModal();
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('commentModal.submitError'));
    } finally {
      setIsCommentSubmitting(false);
    }
  }, [actions, commentDraft, commentModalState?.mode, handleCloseCommentModal, messageApi, t]);

  const tableColumns = useMemo<TableColumnsType<SecurityExecutionVulnerabilityRow>>(() => [
    {
      title: t('table.detectedAt'),
      dataIndex: 'detectedAt',
      key: 'detectedAt',
      width: 170,
      render: (detectedAt: string) => formatTimestamp(detectedAt),
    },
    {
      title: t('table.severity'),
      dataIndex: 'severityText',
      key: 'severity',
      width: 120,
      render: (severityText: string) => {
        const matched = data.summary.severityMeta.find((meta) => severityText.includes(meta.label));
        return (
          <span className={styles.tableSeverity}>
            <ShiIcon_SecuritySeverityMarker level={matched?.level ?? 'low'} size={12} />
            {severityText || '-'}
          </span>
        );
      },
    },
    {
      title: t('table.title'),
      dataIndex: 'title',
      key: 'title',
      width: 420,
      render: (value: string, row) => (
        <button
          type="button"
          className={styles.titleButton}
          onClick={(event) => {
            event.stopPropagation();
            void Promise.resolve(actions.onSelectVulnerability(row.vulnDataId)).catch(onActionError);
          }}
        >
          {value}
          <span className={styles.titleSub}>{row.vulnDataId}</span>
        </button>
      ),
    },
    {
      title: t('table.checkerType'),
      dataIndex: 'checkerType',
      key: 'checkerType',
      width: 130,
    },
    {
      title: t('table.fileName'),
      dataIndex: 'fileName',
      key: 'fileName',
      width: 190,
    },
    {
      title: t('table.functionName'),
      dataIndex: 'functionName',
      key: 'functionName',
      width: 190,
    },
    {
      title: t('table.language'),
      dataIndex: 'language',
      key: 'language',
      width: 120,
    },
    {
      title: t('table.line'),
      dataIndex: 'line',
      key: 'line',
      width: 90,
    },
    {
      title: t('table.tool'),
      dataIndex: 'tool',
      key: 'tool',
      width: 110,
    },
  ], [actions, data.summary.severityMeta, onActionError, t]);

  const summaryBadges = (
    <div className={styles.summaryBadges}>
      <ShiTagLabel type="branch_single" value={data.summary.branchName} />
      {data.summary.pipelineBuildId ? (
        <ShiTagLabel
          type="pipeline"
          value={`${t('table.securityPipeline')} #${data.summary.pipelineBuildId}`}
          showIcon={false}
          onClick={() => {
            void Promise.resolve(actions.onOpenPipeline()).catch(onActionError);
          }}
        />
      ) : null}
      {data.summary.severityMeta.map((meta) => (
        <span key={meta.level} className={styles.summaryBadge}>
          <ShiIcon_SecuritySeverityMarker level={meta.level} size={12} />
          {meta.label} {data.summary.severityCounts[meta.level] ?? 0}
        </span>
      ))}
    </div>
  );

  const detail = data.selectedVulnerability;
  const detailSeverityMeta = detail ? resolveSeverityMeta(detail, data.summary.severityMeta) : null;

  const detailRows = detail ? [
    { label: t('detail.detectedAt'), value: detail.detectedAt },
    {
      label: t('detail.severity'),
      value: (
        <span className={styles.tableSeverity}>
          <ShiIcon_SecuritySeverityMarker level={detailSeverityMeta?.level ?? 'low'} size={12} />
          {detail.severityText || '-'}
        </span>
      ),
    },
    { label: t('detail.id'), value: detail.id },
    { label: t('detail.type'), value: detail.type },
    { label: t('detail.language'), value: detail.language },
    { label: t('detail.reference'), value: detail.reference },
    { label: t('detail.checkerType'), value: detail.checkerType },
    { label: t('detail.checkerKey'), value: detail.checkerKey },
    { label: t('detail.checkerDescription'), value: detail.checkerDescription },
    { label: t('detail.line'), value: detail.line },
    { label: t('detail.fileName'), value: detail.fileName },
    { label: t('detail.functionName'), value: detail.functionName },
    { label: t('detail.path'), value: detail.path },
    {
      label: t('detail.sourceCode'),
      value: <pre className={styles.sourceCode}>{detail.sourceCode || '-'}</pre>,
    },
    { label: t('detail.asFlag'), value: detail.asFlag },
    { label: t('detail.issueComment'), value: detail.issueComment },
    { label: t('detail.issueStatus'), value: detail.issueStatus },
    { label: t('detail.assignee'), value: detail.assignee },
  ] : [];

  return (
    <div className={styles.screen}>
      {contextHolder}

      <div className={styles.titleRow}>
        <div className={styles.titleMain}>
          <BackButton
            ariaLabel={t('backButton')}
            onClick={() => {
              void Promise.resolve(actions.onBack()).catch(onActionError);
            }}
          />
          <Title level={3} className={styles.title}>
            {detail ? detail.title : formatTimestampWithSeconds(data.summary.detectedAt)}
          </Title>
        </div>
        {!isDetailMode ? (
          <div className={styles.titleActions}>
            <Button
              icon={<DownloadOutlined />}
              className={styles.downloadActionButton}
              disabled={isDownloadDisabled}
              onClick={handleDownload}
            >
              {t('export')}
            </Button>
            <Button
              icon={<FormOutlined />}
              className={styles.commentActionButton}
              loading={isCommentStateLoading}
              onClick={handleOpenCommentModal}
            >
              {commentActionLabel}
            </Button>
          </div>
        ) : null}
      </div>

      {!detail ? (
        <div className={styles.metaBlock}>
          <div className={styles.executionRow}>
            {isPipelineNavigable ? (
              <button
                type="button"
                className={styles.pipelineStatusButton}
                onClick={() => {
                  void Promise.resolve(actions.onOpenPipeline()).catch(onActionError);
                }}
              >
                <PipelineStatusTag
                  status={data.summary.pipelineStatus ?? data.summary.status}
                  hoverable={false}
                />
              </button>
            ) : (
              <PipelineStatusTag status={data.summary.pipelineStatus ?? data.summary.status} />
            )}
            <span className={styles.executionDivider}>·</span>
            <span>{t('deployCodeId', { id: data.summary.deployCode })}</span>
            <span className={styles.executionDivider}>·</span>
            <span>{t('executionId', { id: data.summary.executionId })}</span>
          </div>
          {summaryBadges}
        </div>
      ) : null}

      {data.errorMessage ? (
        <Alert
          type="error"
          showIcon
          title={data.errorMessage}
          action={(
            <Button
              size="small"
              onClick={() => {
                void Promise.resolve(actions.onRetry()).catch(onActionError);
              }}
            >
              {t('retry')}
            </Button>
          )}
          className={styles.errorAlert}
        />
      ) : data.isLoading ? (
        <div className={styles.loadingWrap}>
          <Spin />
        </div>
      ) : detail ? (
        <div className={styles.detailWrap}>
          <Descriptions
            bordered
            column={1}
            size="small"
            className={styles.detailDescriptions}
            labelStyle={{ width: 143 }}
          >
            {detailRows.map((row) => (
              <Descriptions.Item key={row.label} label={row.label}>
                {row.value}
              </Descriptions.Item>
            ))}
          </Descriptions>
        </div>
      ) : data.visibleVulnerabilities.length === 0 ? (
        <div className={styles.emptyWrap}>
          <Empty image={(<RepositoryEmptyStateImage />)} description={data.emptyDescription ?? t('emptyDescription')} />
        </div>
      ) : (
        <>
          <div className={styles.tableWrap}>
            <Table
              rowKey="vulnDataId"
              dataSource={data.visibleVulnerabilities}
              columns={tableColumns}
              pagination={false}
              size="middle"
              onRow={(record) => ({
                onClick: () => {
                  void Promise.resolve(actions.onSelectVulnerability(record.vulnDataId)).catch(onActionError);
                },
              })}
            />
          </div>
          {data.isLoadingMore ? (
            <div className={styles.loadMore}>
              <Spin size="small" />
            </div>
          ) : null}
          {data.hasMore ? <div ref={sentinelRef} className={styles.sentinel} /> : null}
        </>
      )}

      <BasicModal
        open={isCommentModalOpen && Boolean(commentModalState)}
        title={isReadonlyCommentModal ? t('commentModal.readonlyTitle') : t('commentModal.title')}
        onCancel={handleCloseCommentModal}
        width={760}
        footer={(
          isReadonlyCommentModal
            ? (
              <BasicModal.ConfirmButton
                className={styles.commentModalFooterButton}
                onClick={handleCloseCommentModal}
              >
                {t('commentModal.confirm')}
              </BasicModal.ConfirmButton>
            ) : (
              <>
                <BasicModal.CancelButton
                  className={styles.commentModalFooterButton}
                  onClick={handleCloseCommentModal}
                  disabled={isCommentSubmitting}
                >
                  {t('commentModal.cancel')}
                </BasicModal.CancelButton>
                <BasicModal.ConfirmButton
                  className={styles.commentModalFooterButton}
                  onClick={() => void handleSubmitComment()}
                  loading={isCommentSubmitting}
                  disabled={isCommentSubmitDisabled}
                >
                  {t('commentModal.create')}
                </BasicModal.ConfirmButton>
              </>
            )
        )}
      >
        {isReadonlyCommentModal ? (
          <div className={styles.commentReadonlyBody}>
            <div className={styles.commentReadonlySection}>
              <p className={styles.commentReadonlyLabel}>{t('commentModal.authorLabel')}</p>
              <div className={styles.commentReadonlyAuthor}>
                <ProfileAvatar
                  name={commentModalState?.author?.userName ?? '-'}
                  avatarSrc={commentModalState?.author?.userProfile}
                  size={36}
                />
                <span className={styles.commentReadonlyAuthorName}>
                  {commentModalState?.author?.userName ?? '-'}
                </span>
              </div>
            </div>
            <div className={styles.commentReadonlySection}>
              <p className={styles.commentReadonlyLabel}>{t('commentModal.readonlyFieldLabel')}</p>
              <p className={styles.commentReadonlyComment}>{commentModalState?.comment || '-'}</p>
            </div>
          </div>
        ) : (
          <div className={styles.commentModalBody}>
            <p className={styles.commentModalDescription}>{t('commentModal.description')}</p>
            <div className={styles.commentModalField}>
              <span className={styles.commentModalLabel}>
                <span className={styles.commentModalRequired}>*</span>
                {t('commentModal.fieldLabel')}
              </span>
              <Input.TextArea
                placeholder={t('commentModal.placeholder')}
                autoSize={{ minRows: 1, maxRows: 7 }}
                maxLength={1000}
                value={commentDraft}
                onChange={(event) => setCommentDraft(event.target.value)}
              />
            </div>
          </div>
        )}
      </BasicModal>
    </div>
  );
}
