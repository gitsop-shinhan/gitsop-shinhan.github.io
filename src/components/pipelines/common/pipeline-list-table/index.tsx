'use client';

import { useTranslations } from 'next-intl';
import { Button, Space, Table, Typography, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CalendarOutlined, ReloadOutlined, ShiIconTimer } from '@/components/common/icons';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import PipelineStageSummary from '@/components/pipelines/common/pipeline-stage-summary';
import { PipelineStatusTag } from '@/components/pipelines/common/pipeline-status';
import { getRelativeTime } from '@/lib/utils/date';
import { toPipelineDisplayIid } from '@/lib/normalizers/pipeline-route';
import type { PipelineListItem, PipelineListStatus } from '@/components/pipelines/pipeline-list-screen/types';
import styles from '@/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css';

const { Link, Text } = Typography;

type PipelineListActionMode = 'run' | 'cancel' | 'none';

const resolvePipelineListActionMode = (status: PipelineListStatus): PipelineListActionMode => {
  if (status === 'running' || status === 'pending') return 'cancel';
  if (status === 'success') return 'none';
  if (status === 'failed' || status === 'canceled' || status === 'manual') return 'run';
  return 'none';
};

const formatDurationHms = (value?: number) => {
  if (typeof value !== 'number') return '-';
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const seconds = value % 60;
  return `${`${hours}`.padStart(2, '0')}:${`${minutes}`.padStart(2, '0')}:${`${seconds}`.padStart(2, '0')}`;
};

export interface PipelineListTableProps {
  items: PipelineListItem[];
  onSelectPipeline: (pipelineIid: string, branchName?: string) => void;
  onSelectJob?: (pipelineIid: string, jobId: string) => void;
  onOpenBranch?: (branchName: string) => void;
  onOpenCommit?: (commitSha: string, branchName?: string) => void;
  retrySubmitting?: boolean;
  supportsPipelineActions?: boolean;
  onRetryPipeline?: (pipeline: PipelineListItem) => void;
  onCancelPipeline?: (pipeline: PipelineListItem) => void;
}

export default function PipelineListTable({
  items,
  onSelectPipeline,
  onSelectJob,
  onOpenBranch,
  onOpenCommit,
  retrySubmitting = false,
  supportsPipelineActions = false,
  onRetryPipeline,
  onCancelPipeline,
}: PipelineListTableProps) {
  const tCommon = useTranslations('common');
  const tPipeline = useTranslations('pipeline');
  const { token } = theme.useToken();
  const statusKeyMap: Record<PipelineListStatus, string> = {
    success: 'passed',
    failed: 'failed',
    running: 'running',
    canceled: 'canceled',
    pending: 'pending',
    manual: 'manual',
  };

  const columns: ColumnsType<PipelineListItem> = [
    {
      title: tPipeline('list.columns.lastUpdated'),
      dataIndex: 'status',
      key: 'updated',
      width: 220,
      render: (_, record) => (
        <div className={styles.cellStack}>
          <div className={styles.cellLine}>
            <PipelineStatusTag
              status={record.status}
              label={tPipeline(`common.status.${statusKeyMap[record.status]}`)}
              className={styles.statusTag}
            />
          </div>
          <div className={styles.cellLine}>
            <Space size={6}>
              <ShiIconTimer className={styles.metaIcon} />
              <Text>{formatDurationHms(record.durationSec)}</Text>
            </Space>
          </div>
          <div className={styles.cellLine}>
            <Space size={6}>
              <CalendarOutlined className={styles.metaIcon} />
              <Text>{getRelativeTime(record.startedAt ?? '', tCommon)}</Text>
            </Space>
          </div>
        </div>
      ),
    },
    {
      title: tPipeline('list.columns.title'),
      dataIndex: 'iid',
      key: 'title',
      width: 260,
      render: (_, record) => (
        <div className={styles.titleCell}>
          <Link
            className={styles.pipelineNumberLink}
            href="#"
            style={{
              fontSize: token.fontSizeLG,
              fontWeight: token.fontWeightStrong,
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onSelectPipeline(record.iid, record.refName);
            }}
          >
            #{toPipelineDisplayIid(record.iid)}
          </Link>
          <Text className={styles.titlePrimary} ellipsis>
            {record.commitTitle || record.name || '-'}
          </Text>
        </div>
      ),
    },
    {
      title: tPipeline('list.columns.branch'),
      dataIndex: 'refName',
      key: 'branch',
      width: 150,
      render: (_, record) => (
        <div className={styles.centerCell}>
          {onOpenBranch ? (
            <button
              type="button"
              className={styles.tagActionButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenBranch(record.refName);
              }}
            >
              <ShiTagLabel
                type="branch_single"
                value={record.refName || '-'}
                maxWidth={126}
              />
            </button>
          ) : (
            <ShiTagLabel
              type="branch_single"
              value={record.refName || '-'}
              maxWidth={126}
            />
          )}
        </div>
      ),
    },
    {
      title: tPipeline('list.columns.commit'),
      dataIndex: 'commitSha',
      key: 'commit',
      width: 120,
      render: (_, record) => (
        <div className={styles.centerCell}>
          {onOpenCommit ? (
            <button
              type="button"
              className={styles.tagActionButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenCommit(record.commitSha, record.refName);
              }}
            >
              <ShiTagLabel
                type="commit"
                value={record.commitSha && record.commitSha !== '-' ? record.commitSha.slice(0, 8) : '-'}
              />
            </button>
          ) : (
            <ShiTagLabel
              type="commit"
              value={record.commitSha && record.commitSha !== '-' ? record.commitSha.slice(0, 8) : '-'}
            />
          )}
        </div>
      ),
    },
    {
      title: tPipeline('list.columns.stages'),
      dataIndex: 'stages',
      key: 'stages',
      width: 230,
      render: (_, record) => (
        <div className={styles.centerCell}>
          <PipelineStageSummary
            stages={record.stages}
            pipelineDetail={record.pipelineDetail}
            onSelectJob={(jobId) => onSelectJob?.(record.iid, jobId)}
          />
        </div>
      ),
    },
  ];

  if (supportsPipelineActions) {
    columns.push({
      title: '',
      key: 'actions',
      width: 110,
      render: (_, record) => {
        const actionMode = resolvePipelineListActionMode(record.status);

        return (
          <div className={styles.centerCell}>
            {actionMode === 'cancel' ? (
              <Button
                danger
                className={styles.actionButton}
                onClick={(event) => {
                  event.stopPropagation();
                  onCancelPipeline?.(record);
                }}
              >
                {tPipeline('list.actions.cancelRun')}
              </Button>
            ) : null}
            {actionMode === 'run' ? (
              <Button
                className={styles.actionButton}
                icon={<ReloadOutlined />}
                loading={retrySubmitting}
                disabled={retrySubmitting}
                onClick={(event) => {
                  event.stopPropagation();
                  onRetryPipeline?.(record);
                }}
              >
                {tPipeline('list.actions.run')}
              </Button>
            ) : null}
          </div>
        );
      },
    });
  }

  return (
    <div className={styles.tableOutline}>
      <Table
        rowKey={(row) => row.id}
        dataSource={items}
        columns={columns}
        pagination={false}
        onRow={(record) => ({
          style: { cursor: 'pointer' },
          onClick: () => onSelectPipeline(record.iid, record.refName),
        })}
      />
    </div>
  );
}
