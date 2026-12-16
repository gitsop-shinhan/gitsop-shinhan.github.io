'use client';

import { sitePath } from '@/lib/utils/site-path';
import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import Image from 'next/image';
import { Empty, Table, theme } from 'antd';
import { MessageOutlined } from '@/components/common/icons';
import { useTranslations } from 'next-intl';
import type { FilterValue, SorterResult, SortOrder } from 'antd/es/table/interface';
import type { ColumnsType } from 'antd/es/table';
import type { MRTableRow, ApprovalStatus, PipelineStatus } from '@/types/merge-request';
import { PipelineStatusTag } from '@/components/pipelines/common/pipeline-status';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import ShiTag_ApprovalStatus from '@/components/common/shi-tag/approval-status';
import {
  createTableMultiFilterDropdown,
  renderTableFilterIcon,
} from '@/components/common/table-filter-dropdown';
import {
  buildFixedTableMRApprovalFilterOptions,
  type TableMRFilters,
  type TableMRUpdatedAtSortOrder,
} from '@/lib/merge-requests/table-mr-controls';
import type { TableMRActions } from './actions';
import ProfileAvatar from '@/components/common/profile-avatar';
import styles from './index.module.css';

export type { MRTableRow };
export type { TableMRFilters, TableMRUpdatedAtSortOrder } from '@/lib/merge-requests/table-mr-controls';

export interface TableMRProps {
  data: MRTableRow[];
  actions?: TableMRActions;
  hiddenColumns?: string[];
  titleHighlightKeyword?: string;
  updatedAtSortOrder?: TableMRUpdatedAtSortOrder;
  updatedAtSortActive?: boolean;
  onToggleUpdatedAtSort?: () => void;
  filters?: Partial<TableMRFilters>;
  onFiltersChange?: (filters: TableMRFilters) => void;
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const renderHighlightedText = (value: string, keyword?: string) => {
  const normalizedKeyword = keyword?.trim();

  if (!normalizedKeyword) {
    return value;
  }

  const loweredKeyword = normalizedKeyword.toLowerCase();
  const pattern = new RegExp(`(${escapeRegExp(normalizedKeyword)})`, 'gi');
  const segments = value.split(pattern);

  if (segments.length <= 1) {
    return value;
  }

  return segments.map((segment, index) => (
    segment.toLowerCase() === loweredKeyword
      ? <mark key={`${segment}-${index}`} className={styles.cellTitleHighlight}>{segment}</mark>
      : segment
  ));
};

export default function TableMR({
  data,
  actions,
  hiddenColumns = [],
  titleHighlightKeyword,
  updatedAtSortOrder,
  updatedAtSortActive = true,
  onToggleUpdatedAtSort,
  filters,
  onFiltersChange,
}: TableMRProps) {
  const t = useTranslations('mr');
  const { token } = theme.useToken();
  const jikirinoIconSize = token.controlHeightSM;
  const jikirinoColumnWidth = token.controlHeightSM * 4;
  const hasRowSelectAction = typeof actions?.onSelectRow === 'function';
  const isExternallyControlledFilters = typeof onFiltersChange === 'function';

  const authorFilterOptions = useMemo(() => {
    const unique = [...new Set(data.map((d) => d.author).filter(Boolean))];
    return unique.map((name) => ({ label: name, value: name }));
  }, [data]);

  const approvalFilterOptions = useMemo(() => {
    return buildFixedTableMRApprovalFilterOptions(t);
  }, [t]);

  const resetLabel = t('table.filterReset');
  const doneLabel = t('table.filterDone');
  const tableUpdatedAtSortOrder: SortOrder = onToggleUpdatedAtSort && updatedAtSortActive
    ? updatedAtSortOrder === 'asc' ? 'ascend' : 'descend'
    : null;

  const handleTableChange = (
    _pagination: unknown,
    nextFilters: Record<string, FilterValue | null>,
    sorter: SorterResult<MRTableRow> | SorterResult<MRTableRow>[],
    extra: { action: 'paginate' | 'sort' | 'filter' },
  ) => {
    if (onToggleUpdatedAtSort && extra.action === 'sort') {
      const nextSorter = Array.isArray(sorter) ? sorter[0] : sorter;
      const nextOrder = nextSorter?.columnKey === 'updatedAt'
        ? nextSorter.order
        : undefined;

      if (nextOrder && nextOrder !== tableUpdatedAtSortOrder) {
        onToggleUpdatedAtSort();
      }
    }

    if (onFiltersChange && extra.action === 'filter') {
      onFiltersChange({
        author: Array.isArray(nextFilters.author)
          ? nextFilters.author.map(String).filter(Boolean)
          : [],
        approvalStatus: Array.isArray(nextFilters.approvalStatus)
          ? nextFilters.approvalStatus.map(String).filter(Boolean) as ApprovalStatus[]
          : [],
      });
    }
  };

  const columns: ColumnsType<MRTableRow> = [
    {
      title: <span className={styles.headerText}>{t('table.updatedAt')}</span>,
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 140,
      sorter: onToggleUpdatedAtSort ? true : undefined,
      sortDirections: onToggleUpdatedAtSort ? ['ascend', 'descend', 'ascend'] : undefined,
      sortOrder: onToggleUpdatedAtSort && updatedAtSortActive
        ? updatedAtSortOrder === 'asc' ? 'ascend' : 'descend'
        : undefined,
      render: (text: string) => (
        <span className={styles.cellUpdatedAt}>{text}</span>
      ),
    },
    {
      title: <span className={styles.headerText}>{t('table.project')}</span>,
      dataIndex: 'projectName',
      key: 'projectName',
      width: 200,
      render: (text: string) => (
        <span className={styles.cellProject}>{text}</span>
      ),
    },
    {
      title: <span className={styles.headerText}>{t('table.title')}</span>,
      dataIndex: 'title',
      key: 'title',
      render: (_: string, record: MRTableRow) => (
        <div className={styles.cellTitle}>
          <span
            className={styles.cellTitleMain}
            onClick={(event) => {
              event.stopPropagation();
              actions?.onSelectRow?.(record.id);
            }}
          >
            {renderHighlightedText(record.title, titleHighlightKeyword)}
          </span>
          <span className={styles.cellTitleSub}>
            !{record.mrIid}
            {record.issueKey && ` ∙ ${record.issueKey}`}
            {record.createdAt && ` ∙ ${record.createdAt}`}
          </span>
        </div>
      ),
    },
    {
      title: <span className={styles.headerText}>{t('table.author')}</span>,
      dataIndex: 'author',
      key: 'author',
      width: 240,
      filterDropdown: createTableMultiFilterDropdown({
        options: authorFilterOptions,
        resetLabel,
        doneLabel,
      }),
      filterIcon: renderTableFilterIcon,
      filteredValue: isExternallyControlledFilters ? (filters?.author ?? null) : undefined,
      filterMultiple: true,
      onFilter: isExternallyControlledFilters
        ? undefined
        : (value, record) => record.author === String(value),
      render: (text: string, record) => (
        <div className={styles.cellAuthor}>
          <ProfileAvatar name={text} avatarSrc={record.authorAvatarUrl} size={32} />
          <span className={styles.cellAuthorName}>{text}</span>
        </div>
      ),
    },
    {
      title: <span className={styles.headerText}>{t('table.pipeline')}</span>,
      dataIndex: 'pipelineStatus',
      key: 'pipelineStatus',
      width: 140,
      render: (status: PipelineStatus | undefined, record: MRTableRow) => {
        if (!status || status === 'no_pipeline' || !record.pipelineIid || !actions?.onSelectPipeline) {
          return <span className={styles.cellProgressText}>-</span>;
        }
        return (
          <button
            type="button"
            className={styles.pipelineButton}
            onClick={(event) => {
              event.stopPropagation();
              actions?.onSelectPipeline?.(record);
            }}
          >
            <PipelineStatusTag status={status} />
          </button>
        );
      },
    },
    {
      title: <span className={styles.headerText}>{t('table.approvalStatus')}</span>,
      dataIndex: 'approvalStatus',
      key: 'approvalStatus',
      width: 140,
      filterDropdown: createTableMultiFilterDropdown({
        options: approvalFilterOptions,
        resetLabel,
        doneLabel,
      }),
      filterIcon: renderTableFilterIcon,
      filteredValue: isExternallyControlledFilters ? (filters?.approvalStatus ?? null) : undefined,
      filterMultiple: true,
      onFilter: isExternallyControlledFilters
        ? undefined
        : (value, record) => record.approvalStatus === String(value),
      render: (status: ApprovalStatus) => (
        <ShiTag_ApprovalStatus status={status} />
      ),
    },
    {
      title: <span className={styles.headerText}>{t('table.approvalProgress')}</span>,
      dataIndex: 'approvalProgress',
      key: 'approvalProgress',
      width: 100,
      align: 'center',
      render: (progress?: string) => (
        <div className={styles.cellProgress}>
          <span className={styles.cellProgressText}>{progress ?? '-'}</span>
        </div>
      ),
    },
    {
      title: <span className={styles.headerText}>{t('table.jikirino')}</span>,
      dataIndex: 'isJikirinoEnabled',
      key: 'jikirino',
      width: jikirinoColumnWidth,
      align: 'center',
      render: (isJikirinoEnabled?: boolean, record?: MRTableRow) => (
        <div className={styles.cellJikirino}>
          {isJikirinoEnabled && record ? (
            <button
              type="button"
              className={styles.cellJikirinoButton}
              aria-label={t('table.jikirino')}
              onClick={(event) => {
                event.stopPropagation();
                actions?.onSelectJikirino?.(record);
              }}
            >
              <Image
                src={sitePath('/assets/images/rino.svg')}
                alt={t('table.jikirino')}
                width={jikirinoIconSize}
                height={jikirinoIconSize}
                className={styles.cellJikirinoIcon}
              />
            </button>
          ) : null}
        </div>
      ),
    },
    {
      title: <span className={styles.headerText}>{t('table.comment')}</span>,
      dataIndex: 'commentCount',
      key: 'commentCount',
      width: 100,
      align: 'center',
      render: (count?: number) => (
        <div className={styles.cellComment}>
          <MessageOutlined className={styles.cellCommentIcon} />
          <span className={styles.cellCommentText}>{count ?? 0}</span>
        </div>
      ),
    },
  ];

  const visibleColumns = hiddenColumns.length > 0
    ? columns.filter((col) => !hiddenColumns.includes(col.key as string))
    : columns;

  const emptyContent = (
    <Empty
      className={`${styles.emptyState} page-empty-state`}
      image={(<RepositoryEmptyStateImage />)}
      description={(
        <div className={styles.emptyText}>
          <p>{t('table.emptyTitle')}</p>
          <p>{t('table.emptyDescription')}</p>
        </div>
      )}
    />
  );

  const tableWrapperStyle = {
    ['--table-mr-jikirino-icon-size' as const]: `${jikirinoIconSize}px`,
  } as CSSProperties;

  return (
    <div
      className={styles.tableWrapper}
      style={tableWrapperStyle}
    >
      <Table
        columns={visibleColumns}
        dataSource={data}
        pagination={false}
        size="medium"
        scroll={{ x: 1280 }}
        locale={{ emptyText: emptyContent }}
        onChange={handleTableChange}
        onRow={(record) => ({
          className: hasRowSelectAction ? styles.clickableRow : undefined,
          onClick: () => actions?.onSelectRow?.(record.id),
        })}
      />
    </div>
  );
}
