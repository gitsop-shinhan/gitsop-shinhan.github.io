'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { App, Button, Empty, Input, Spin, Typography } from 'antd';
import SolPagination from '@/components/common/sol-pagination';
import PipelineListTable from '@/components/pipelines/common/pipeline-list-table';
import type { PipelineListItem } from '@/components/pipelines/pipeline-list-screen/types';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import styles from '@/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css';
import type { MergeRequestDetailActions } from '../actions';
import { BasicModal } from '@/components/layout';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';

const { Text } = Typography;

const PAGE_SIZE = 5;
const PAGE_QUERY_KEY = 'pipelinePage';
const RETRY_REFRESH_DELAY_MS = 500;

const parsePageParam = (value: string | null) => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
};

export interface PipelinesTabProps {
  items: PipelineListItem[];
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
  actions: Pick<
    MergeRequestDetailActions,
    'onSelectPipeline'
    | 'onSelectJob'
    | 'onOpenBranch'
    | 'onOpenCommit'
    | 'onShouldPromptRetryVariables'
    | 'onRetryPipeline'
    | 'onCancelPipeline'
  >;
}

export default function PipelinesTab({
  items,
  isLoading,
  hasError,
  onRetry,
  actions,
}: PipelinesTabProps) {
  const { message } = App.useApp();
  const t = useTranslations('mr');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const envRowSeqRef = useRef(2);
  const [cancelTargetPipeline, setCancelTargetPipeline] = useState<PipelineListItem | null>(null);
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [retryTargetPipeline, setRetryTargetPipeline] = useState<PipelineListItem | null>(null);
  const [retrySubmitting, setRetrySubmitting] = useState(false);
  const [retryEnvRows, setRetryEnvRows] = useState<Array<{ id: string; envKey: string; envValue: string }>>([
    { id: 'mr-pipeline-retry-env-1', envKey: '', envValue: '' },
  ]);
  const currentPageFromUrl = parsePageParam(searchParams.get(PAGE_QUERY_KEY));
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = currentPageFromUrl > totalPages ? 1 : currentPageFromUrl;

  const buildPageHref = useCallback((nextPage: number) => {
    const nextSearchParams = new URLSearchParams(searchParams.toString());

    if (nextPage <= 1) {
      nextSearchParams.delete(PAGE_QUERY_KEY);
    } else {
      nextSearchParams.set(PAGE_QUERY_KEY, String(nextPage));
    }

    const query = nextSearchParams.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);

  const handlePageChange = useCallback((nextPage: number) => {
    router.push(buildPageHref(nextPage));
  }, [buildPageHref, router]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (currentPageFromUrl > totalPages) {
      router.replace(buildPageHref(1));
    }
  }, [buildPageHref, currentPageFromUrl, isLoading, router, totalPages]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
  }, [currentPage, items]);

  const resetRetryEnvRows = () => {
    envRowSeqRef.current = 2;
    setRetryEnvRows([{ id: 'mr-pipeline-retry-env-1', envKey: '', envValue: '' }]);
  };

  const closeRetryPipelineModal = () => {
    if (retrySubmitting) return;
    setRetryTargetPipeline(null);
    resetRetryEnvRows();
  };

  const toVariableMap = () => Object.fromEntries(
    retryEnvRows
      .map((row) => [row.envKey.trim(), row.envValue] as const)
      .filter(([key]) => key.length > 0),
  );

  const updateRetryEnvRow = (rowId: string, field: 'envKey' | 'envValue', value: string) => {
    setRetryEnvRows((prev) => prev.map((row) => (row.id === rowId ? { ...row, [field]: value } : row)));
  };

  const addRetryEnvRow = () => {
    setRetryEnvRows((prev) => [
      ...prev,
      { id: `mr-pipeline-retry-env-${envRowSeqRef.current++}`, envKey: '', envValue: '' },
    ]);
  };

  const removeRetryEnvRow = (rowId: string) => {
    setRetryEnvRows((prev) => (prev.length <= 1 ? prev : prev.filter((row) => row.id !== rowId)));
  };

  const executeRetryPipeline = async (pipeline: PipelineListItem, variables?: Record<string, string>) => {
    if (!actions.onRetryPipeline) {
      return;
    }

    setRetrySubmitting(true);
    try {
      await actions.onRetryPipeline({
        pipelineIid: pipeline.iid,
        variables,
      });
      void message.success(t('detail.pipelinesTab.retrySuccess', { pipelineIid: pipeline.iid }));
      setRetryTargetPipeline(null);
      resetRetryEnvRows();
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_REFRESH_DELAY_MS));
      await onRetry();
    } catch {
      void message.error(t('detail.pipelinesTab.retryFailed'));
    } finally {
      setRetrySubmitting(false);
    }
  };

  const executeCancelPipeline = async () => {
    if (!actions.onCancelPipeline || !cancelTargetPipeline) {
      return;
    }

    setCancelSubmitting(true);
    try {
      await actions.onCancelPipeline(cancelTargetPipeline.iid);
      void message.success(t('detail.pipelinesTab.cancelSuccess', { pipelineIid: cancelTargetPipeline.iid }));
      setCancelTargetPipeline(null);
      onRetry();
    } catch {
      void message.error(t('detail.pipelinesTab.cancelFailed'));
    } finally {
      setCancelSubmitting(false);
    }
  };

  const handleRetryPipelineAction = async (pipeline: PipelineListItem) => {
    if (!actions.onRetryPipeline) {
      return;
    }

    const shouldPromptRetryVariables = await actions.onShouldPromptRetryVariables?.(pipeline.iid);
    if (shouldPromptRetryVariables) {
      setRetryTargetPipeline(pipeline);
      resetRetryEnvRows();
      return;
    }

    await executeRetryPipeline(pipeline);
  };

  return (
    <>
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
          <Spin size="large" />
        </div>
      ) : hasError ? (
        <Empty image={(<RepositoryEmptyStateImage />)} description={t('detail.pipelinesTab.loadFailed')}>
          <Button onClick={onRetry}>{t('detail.pipelinesTab.retry')}</Button>
        </Empty>
      ) : items.length === 0 ? (
        <div className={styles.embeddedEmptyState}>
          <Empty image={(<RepositoryEmptyStateImage />)} description={t('detail.emptyPipelines')} />
        </div>
      ) : (
        <>
          <PipelineListTable
            items={paginatedItems}
            onSelectPipeline={(pipelineIid, branchName) => actions.onSelectPipeline?.(pipelineIid, branchName)}
            onSelectJob={(pipelineIid, jobId) => actions.onSelectJob?.(pipelineIid, jobId)}
            onOpenBranch={actions.onOpenBranch}
            onOpenCommit={actions.onOpenCommit}
            retrySubmitting={retrySubmitting}
            supportsPipelineActions={Boolean(actions.onRetryPipeline && actions.onCancelPipeline)}
            onRetryPipeline={(pipeline) => {
              void handleRetryPipelineAction(pipeline);
            }}
            onCancelPipeline={(pipeline) => setCancelTargetPipeline(pipeline)}
          />
          {items.length > 0 ? (
            <div className={styles.paginationWrap}>
              <SolPagination
                current={currentPage}
                pageSize={PAGE_SIZE}
                total={items.length}
                onChange={handlePageChange}
              />
            </div>
          ) : null}
        </>
      )}

      <BasicModal
        open={!!retryTargetPipeline}
        title={retryTargetPipeline
          ? t('detail.pipelinesTab.retryModalTitleWithIid', { pipelineIid: retryTargetPipeline.iid })
          : t('detail.pipelinesTab.retryModalTitle')}
        onCancel={closeRetryPipelineModal}
        width={620}
        footer={[
          <BasicModal.CancelButton key='cancel' onClick={closeRetryPipelineModal} disabled={retrySubmitting}>
            {t('detail.pipelinesTab.cancel')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton
            key='retry'
            loading={retrySubmitting}
            onClick={() => retryTargetPipeline && void executeRetryPipeline(retryTargetPipeline, toVariableMap())}
          >
            {t('detail.pipelinesTab.run')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        <div className={styles.runModalBlock}>
          <div className={styles.cancelModalLine}>
            <Text strong>{t('detail.pipelinesTab.commit')}</Text>
            <button
              type='button'
              className={styles.tagActionButton}
              onClick={() => retryTargetPipeline && actions.onOpenCommit?.(retryTargetPipeline.commitSha, retryTargetPipeline.refName)}
            >
              <ShiTagLabel type="commit" value={retryTargetPipeline?.commitSha?.slice(0, 8) || '-'} />
            </button>
            <Text>{retryTargetPipeline?.commitTitle || '-'}</Text>
          </div>
        </div>

        <div className={styles.runModalBlock}>
          <div className={styles.runModalLabel}>{t('detail.pipelinesTab.addVariables')}</div>
          <div className={styles.runEnvHeadRow}>
            <div>{t('detail.pipelinesTab.key')}</div>
            <div>{t('detail.pipelinesTab.value')}</div>
            <div />
          </div>

          <div className={styles.runEnvRows}>
            {retryEnvRows.map((row) => (
              <div key={row.id} className={styles.runEnvRow}>
                <Input
                  value={row.envKey}
                  placeholder={t('detail.pipelinesTab.keyPlaceholder')}
                  onChange={(event) => updateRetryEnvRow(row.id, 'envKey', event.target.value)}
                />
                <Input
                  value={row.envValue}
                  placeholder={t('detail.pipelinesTab.valuePlaceholder')}
                  onChange={(event) => updateRetryEnvRow(row.id, 'envValue', event.target.value)}
                />
                <Button onClick={() => removeRetryEnvRow(row.id)} disabled={retryEnvRows.length <= 1}>
                  {t('detail.pipelinesTab.delete')}
                </Button>
              </div>
            ))}
          </div>

          <Button type='dashed' onClick={addRetryEnvRow}>
            {t('detail.pipelinesTab.addVariable')}
          </Button>
        </div>
      </BasicModal>

      <BasicModal
        open={!!cancelTargetPipeline}
        title={cancelTargetPipeline
          ? t('detail.pipelinesTab.cancelModalTitleWithIid', { pipelineIid: cancelTargetPipeline.iid })
          : t('detail.pipelinesTab.cancelModalTitle')}
        onCancel={() => {
          if (cancelSubmitting) return;
          setCancelTargetPipeline(null);
        }}
        footer={[
          <BasicModal.CancelButton
            key='close'
            onClick={() => setCancelTargetPipeline(null)}
            disabled={cancelSubmitting}
          >
            {t('detail.pipelinesTab.close')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton
            key='confirm'
            danger
            loading={cancelSubmitting}
            onClick={() => void executeCancelPipeline()}
          >
            {t('detail.pipelinesTab.cancelRun')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        <Text>{t('detail.pipelinesTab.cancelConfirmDescription')}</Text>
      </BasicModal>
    </>
  );
}
