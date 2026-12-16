'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Alert, Button, Empty, Form, Input, Select, Spin, Table, Tabs, Typography, message } from 'antd';
import type { TableColumnsType } from 'antd';
import ShiCard_SecurityOverview from '@/components/common/shi-card/security-overview';
import ShiIcon_SecuritySeverityMarker from '@/components/common/shi-icon/security-severity-marker';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { useTranslations } from 'next-intl';
import PipelineStageSummary from '@/components/pipelines/common/pipeline-stage-summary';
import { BasicModal } from '@/components/layout';
import { formatTimestamp } from '@/lib/utils/date';
import type { SecuritiesScreenActions } from './actions';
import { resolveSecuritiesEmptyState } from './securities-screen.empty-state';
import {
  getSecurityPipelineCellMode,
  isValidSecurityPipelineImageTag,
} from './securities-screen.presentation';
import { resolveRunPipelineFormValues } from './securities-screen.runtime';
import type {
  SecuritiesScreenData,
  SecurityExecutionRow,
  SecurityPipelineRunPayload,
  SecurityScanType,
} from './types';
import styles from './securities-screen.module.css';

export interface SecuritiesScreenProps {
  data: SecuritiesScreenData;
  actions: SecuritiesScreenActions;
  variant?: 'organization' | 'repository';
  customSearchControl?: ReactNode;
}

const { Title, Text } = Typography;
const SCAN_TYPE_ORDER = ['sast', 'opensource', 'dast', 'container'] as const;

export default function SecuritiesScreen({
  data,
  actions,
  variant = 'organization',
  customSearchControl,
}: SecuritiesScreenProps) {
  const t = useTranslations('repository.securityPage');
  const [messageApi, contextHolder] = message.useMessage();
  const [runPipelineForm] = Form.useForm<SecurityPipelineRunPayload>();

  const [selectedBranch, setSelectedBranch] = useState<string | undefined>(data.selectedBranch);
  const [searchKeyword, setSearchKeyword] = useState(data.searchKeyword ?? '');
  const [runModalOpen, setRunModalOpen] = useState(false);
  const [runSubmitting, setRunSubmitting] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lockRef = useRef(false);
  const runPipelineInitialValues = useMemo(
    () => resolveRunPipelineFormValues(data),
    [data],
  );

  useEffect(() => {
    setSelectedBranch(data.selectedBranch);
  }, [data.selectedBranch]);

  useEffect(() => {
    setSearchKeyword(data.searchKeyword ?? '');
  }, [data.searchKeyword]);

  useEffect(() => {
    if (runModalOpen) {
      runPipelineForm.setFieldsValue(runPipelineInitialValues);
    }
  }, [
    runModalOpen,
    runPipelineInitialValues,
    runPipelineForm,
  ]);

  useEffect(() => {
    if (!data.isLoadingMore) {
      lockRef.current = false;
    }
  }, [data.isLoadingMore]);

  const handleBranchChange = async (nextBranch: string | undefined) => {
    setSelectedBranch(nextBranch);

    try {
      await actions.onBranchChange(nextBranch ?? '');
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  };

  const handleRetry = async () => {
    try {
      await actions.onRetry();
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  };

  const shouldObserve = data.hasMore
    && !data.isLoading
    && !data.isLoadingMore
    && !data.errorMessage;

  useEffect(() => {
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
        .catch((error) => {
          messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
        })
        .finally(() => {
          lockRef.current = false;
        });
    }, { rootMargin: '320px 0px' });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [actions, messageApi, shouldObserve, t]);

  const openRunPipelineModal = () => {
    setRunModalOpen(true);
  };

  const closeRunPipelineModal = () => {
    if (runSubmitting) {
      return;
    }

    setRunModalOpen(false);
  };

  const handleRunSecurityPipeline = async () => {
    const values = await runPipelineForm.validateFields();
    setRunSubmitting(true);

    try {
      await actions.onRunSecurityPipeline({
        branch: values.branch.trim(),
        imageTag: values.imageTag.trim(),
        deployCode: values.deployCode.trim(),
      });
      messageApi.success(t('runDialog.success'));
      setRunModalOpen(false);
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('runDialog.error'));
    } finally {
      setRunSubmitting(false);
    }
  };

  const handleScanTypeChange = async (nextScanType: SecurityScanType) => {
    try {
      await actions.onScanTypeChange(nextScanType);
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  };

  const handleSearchChange = async (nextKeyword: string) => {
    setSearchKeyword(nextKeyword);

    try {
      await actions.onSearchChange(nextKeyword);
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  };

  const handleSelectExecution = useCallback(async (executionId: string) => {
    try {
      await actions.onSelectExecution(executionId);
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  }, [actions, messageApi, t]);

  const handleSelectPipelineBuild = useCallback(async (executionId: string, pipelineBuildId?: string) => {
    if (!pipelineBuildId) {
      return;
    }

    try {
      await actions.onSelectPipelineBuild(executionId, pipelineBuildId);
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : t('actionFailed'));
    }
  }, [actions, messageApi, t]);

  const tableColumns = useMemo<TableColumnsType<SecurityExecutionRow>>(() => {
    const columns: TableColumnsType<SecurityExecutionRow> = [];

    if (data.showRepositoryColumn) {
      columns.push({
        title: data.repositoryColumnTitle ?? t('table.repositoryName'),
        dataIndex: 'repositoryName',
        key: 'repositoryName',
        width: 220,
        render: (value: string | undefined) => value || '-',
      });
    }

    columns.push(
      {
        title: t('table.deployCode'),
        dataIndex: 'deployCode',
        key: 'deployCode',
        width: 150,
        render: (value: string) => value || '-',
      },
      {
        title: t('table.title'),
        dataIndex: 'detectedAt',
        key: 'title',
        width: 220,
        render: (_value: string, row) => (
          <button
            type="button"
            className={styles.detectedAtCellButton}
            onClick={(event) => {
              event.stopPropagation();
              void handleSelectExecution(row.id);
            }}
          >
            <Text>{formatTimestamp(row.detectedAt)}</Text>
            <Text type="secondary">{row.executionId}</Text>
          </button>
        ),
      },
      {
        title: t('table.severity'),
        dataIndex: 'severityCounts',
        key: 'severity',
        width: 380,
        render: (severityCounts: SecurityExecutionRow['severityCounts']) => (
          <div className={styles.severityGroup}>
            {data.overview.map((item) => (
              <div key={item.level} className={styles.severityItem}>
                <ShiIcon_SecuritySeverityMarker level={item.level} size={12} />
                <span className={styles.severityValue}>
                  {item.label} {severityCounts[item.level] ?? 0}
                </span>
              </div>
            ))}
          </div>
        ),
      },
      {
        title: t('table.securityPipeline'),
        dataIndex: 'pipelineDetail',
        key: 'pipelineDetail',
        width: 220,
        render: (_value: SecurityExecutionRow['pipelineDetail'], row) => {
          const mode = getSecurityPipelineCellMode({
            isPipelineLoading: row.isPipelineLoading,
            pipelineDetail: row.pipelineDetail,
          });

          if (mode === 'loading') {
            return <Spin size="small" />;
          }

          if (mode === 'detail') {
            return (
              <PipelineStageSummary
                pipelineDetail={row.pipelineDetail}
                onSelectJob={() => {
                  void handleSelectPipelineBuild(row.id, row.pipelineBuildId);
                }}
              />
            );
          }

          return '-';
        },
      },
    );

    return columns;
  }, [
    data.overview,
    data.repositoryColumnTitle,
    data.showRepositoryColumn,
    handleSelectExecution,
    handleSelectPipelineBuild,
    t,
  ]);

  const table = (
    <Table
      rowKey="id"
      dataSource={data.rows}
      columns={tableColumns}
      pagination={false}
      size="medium"
      onRow={(record) => ({
        onClick: () => {
          void handleSelectExecution(record.id);
        },
      })}
    />
  );

  const showBranchSelect = data.showBranchSelect ?? true;
  const showRunSecurityPipelineButton = data.showRunSecurityPipelineButton ?? false;
  const showScanTypeTabs = data.showScanTypeTabs ?? false;
  const showSearchInput = data.showSearchInput ?? false;
  const showFilters = showSearchInput;
  const resolvedTitle = data.title ?? data.activeScanType?.toUpperCase() ?? t('title');
  const emptyStateVariant = data.emptyStateVariant ?? 'boxed';
  const emptyState = resolveSecuritiesEmptyState({
    emptyStateVariant: data.emptyStateVariant,
    emptyDescription: data.emptyDescription ?? t('emptyDescription'),
    emptyPromptDescription: data.emptyPromptDescription,
  });
  const searchControl = showSearchInput
    ? (customSearchControl ?? (
      <Input.Search
        value={searchKeyword}
        placeholder={data.searchPlaceholder ?? t('searchPlaceholder')}
        onChange={(event) => {
          void handleSearchChange(event.target.value);
        }}
        onSearch={(value) => {
          void handleSearchChange(value);
        }}
        className={styles.searchInput}
        allowClear
        size="medium"
      />
    ))
    : null;
  const scanTabItems = SCAN_TYPE_ORDER.map((scanType) => ({
    key: scanType,
    label: t(`tabs.${scanType}`),
  }));

  return (
    <div className={styles.screen}>
      {contextHolder}

      <div className={styles.titleRow} data-variant={variant}>
        <div className={styles.titleBlock}>
          <Title level={2} className={styles.title}>{resolvedTitle}</Title>
          {showBranchSelect ? (
            <Select
              value={selectedBranch}
              placeholder={t('branchPlaceholder')}
              options={data.branchOptions.map((branch) => ({ value: branch, label: branch }))}
              onChange={handleBranchChange}
              className={styles.branchSelect}
              allowClear
              size="medium"
            />
          ) : null}
        </div>
        {showRunSecurityPipelineButton ? (
          <Button
            type="primary"
            className={styles.runSecurityPipelineButton}
            onClick={openRunPipelineModal}
          >
            {t('runDialog.trigger')}
          </Button>
        ) : null}
      </div>

      {showFilters ? (
        <div className={styles.filtersRow}>
          {searchControl ? (
            <div className={styles.searchControlWrap}>
              {searchControl}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className={styles.overviewGrid}>
        {data.overview.map((item) => (
          <ShiCard_SecurityOverview
            key={item.level}
            level={item.level}
            label={item.label}
            count={item.count}
          />
        ))}
      </div>

      <div className={styles.resultsSection}>
        {showScanTypeTabs && data.activeScanType ? (
          <Tabs
            type="card"
            activeKey={data.activeScanType}
            items={scanTabItems}
            onChange={(value) => {
              void handleScanTypeChange(value as SecurityScanType);
            }}
            className={styles.scanTabs}
          />
        ) : null}

        <div className={styles.resultArea}>
          {data.errorMessage ? (
            <Alert
              type="error"
              showIcon
              title={data.errorMessage || t('error')}
              action={(
                <Button size="small" type="default" onClick={handleRetry}>
                  {t('retry')}
                </Button>
              )}
              className={styles.errorAlert}
            />
          ) : data.isLoading ? (
            <div className={styles.loadingWrap}>
              <Spin />
            </div>
          ) : data.rows.length === 0 ? (
            <div className={emptyStateVariant === 'plain' ? styles.emptyWrapPlain : styles.emptyWrap}>
              <Empty
                image={(<RepositoryEmptyStateImage />)}
                description={<span className={styles.emptyDescription}>{emptyState.description}</span>}
              />
            </div>
          ) : (
            <>
              <div className={styles.tableWrap}>
                {table}
              </div>
              {data.isLoadingMore ? (
                <div className={styles.loadMore}>
                  <Spin size="small" />
                </div>
              ) : null}
              {data.hasMore ? <div ref={sentinelRef} className={styles.loadMoreSentinel} aria-hidden /> : null}
            </>
          )}
        </div>
      </div>

      <BasicModal
        open={runModalOpen}
        title={t('runDialog.title')}
        onCancel={closeRunPipelineModal}
        bodyClassName={styles.runDialogBody}
        destroyOnHidden={false}
        maskClosable={!runSubmitting}
        closable={!runSubmitting}
        width={520}
        footer={(
          <div className={styles.runDialogFooter}>
            <BasicModal.CancelButton onClick={closeRunPipelineModal} disabled={runSubmitting}>
              {t('runDialog.cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton
              loading={runSubmitting}
              onClick={() => { void handleRunSecurityPipeline(); }}
            >
              {t('runDialog.submit')}
            </BasicModal.ConfirmButton>
          </div>
        )}
      >
        <Form<SecurityPipelineRunPayload> form={runPipelineForm} layout="vertical" initialValues={runPipelineInitialValues}>
          <div>
            <Form.Item<SecurityPipelineRunPayload>
              label={t('runDialog.fields.branch')}
              name="branch"
              rules={[{ required: true, message: t('runDialog.validation.branchRequired') }]}
            >
              <Select
                options={data.branchOptions.map((branch) => ({ label: branch, value: branch }))}
                className={styles.runDialogSelect}
              />
            </Form.Item>

            <Form.Item<SecurityPipelineRunPayload>
              label={t('runDialog.fields.imageTag')}
              name="imageTag"
              rules={[
                { required: true, message: t('runDialog.validation.imageTagRequired') },
                {
                  validator: async (_rule, value) => {
                    if (typeof value === 'string' && isValidSecurityPipelineImageTag(value)) {
                      return;
                    }

                    throw new Error(t('runDialog.validation.imageTagInvalid'));
                  },
                },
              ]}
            >
              <Input placeholder={t('runDialog.placeholders.imageTag')} maxLength={8} />
            </Form.Item>

            <Form.Item<SecurityPipelineRunPayload>
              label={t('runDialog.fields.deployCode')}
              name="deployCode"
              rules={[
                { required: true, message: t('runDialog.validation.deployCodeRequired') },
              ]}
            >
              <Input placeholder={t('runDialog.placeholders.deployCode')} />
            </Form.Item>
          </div>
        </Form>
      </BasicModal>
    </div>
  );
}
