'use client';

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ReloadOutlined, UserOutlined } from '@/components/common/icons';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import RepositoryRefSelect from '@/components/repository/repository-ref-select';
import { Alert, Avatar, Button, Spin, Table, Typography, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useTranslations } from 'next-intl';
import { getRelativeTime } from '@/lib/utils/date';
import type { GitGraphScreenActions } from './actions';
import type { GitGraphCommitItem, GitGraphScreenData } from './types';
import styles from './git-graph-screen.module.css';

const { Text } = Typography;

const GRAPH_MIN_COLUMN_WIDTH = 176;
const GRAPH_MAX_COLUMN_WIDTH = 420;
const GRAPH_PADDING = 14;
const PREFERRED_LANE_GAP = 14;
const REF_LABEL_OFFSET = 12;
const ESTIMATED_REF_CHAR_WIDTH = 6.2;
const REF_LABEL_BASE_WIDTH = 20;
const DEFAULT_ROW_HEIGHT = 76;

type GraphLayout = {
  left: number;
  top: number;
  width: number;
  height: number;
  rowCentersById: Record<string, number>;
};

type GitGraphStyleVars = CSSProperties & {
  '--git-graph-overlay-bg'?: string;
  '--git-graph-divider-color'?: string;
  '--git-graph-lane-color'?: string;
  '--git-graph-main-edge-color'?: string;
  '--git-graph-merge-edge-color'?: string;
  '--git-graph-dot-fill'?: string;
  '--git-graph-dot-stroke'?: string;
  '--git-graph-ref-bg'?: string;
  '--git-graph-ref-border'?: string;
  '--git-graph-ref-text'?: string;
  '--git-graph-ref-count-bg'?: string;
  '--git-graph-ref-count-border'?: string;
  '--git-graph-ref-count-text'?: string;
};

const buildEdgePath = (sourceX: number, sourceY: number, targetX: number, targetY: number) => {
  if (sourceX === targetX) {
    return `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;
  }

  const turningY = sourceY + Math.max(12, Math.min(26, (targetY - sourceY) * 0.35));
  return `M ${sourceX} ${sourceY} L ${sourceX} ${turningY} L ${targetX} ${turningY} L ${targetX} ${targetY}`;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const estimateRefChipWidth = (label: string) =>
  Math.ceil(REF_LABEL_BASE_WIDTH + label.length * ESTIMATED_REF_CHAR_WIDTH);

const estimateRefGroupWidth = (branchLabels: string[]) => {
  if (branchLabels.length === 0) return 0;

  const extraCount = Math.max(0, branchLabels.length - 1);
  const extraChipWidth = extraCount > 0 ? 18 + `${extraCount}`.length * 6 : 0;
  const gap = extraChipWidth > 0 ? 4 : 0;
  return estimateRefChipWidth(branchLabels[0]) + extraChipWidth + gap;
};

const getLaneX = (lane: number, maxLane: number, width: number) => {
  if (maxLane <= 0) {
    return GRAPH_PADDING + 8;
  }

  const usableWidth = Math.max(24, width - GRAPH_PADDING * 2);
  const laneGap = Math.min(PREFERRED_LANE_GAP, usableWidth / maxLane);
  return GRAPH_PADDING + lane * laneGap;
};

export interface GitGraphScreenProps {
  data: GitGraphScreenData;
  actions: GitGraphScreenActions;
}

export default function GitGraphScreen({ data, actions }: GitGraphScreenProps) {
  const tCommon = useTranslations('common');
  const tGraph = useTranslations('repository.gitGraph');
  const { token } = theme.useToken();
  const [layout, setLayout] = useState<GraphLayout | null>(null);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreLockRef = useRef(false);

  const sortedCommits = useMemo(
    () => [...data.commits].sort((a, b) => a.row - b.row),
    [data.commits],
  );

  const commitById = useMemo(() => {
    const map = new Map<string, GitGraphCommitItem>();
    sortedCommits.forEach((commit) => {
      map.set(commit.id, commit);
    });
    return map;
  }, [sortedCommits]);

  const maxLane = useMemo(
    () => sortedCommits.reduce((max, commit) => Math.max(max, commit.lane), 0),
    [sortedCommits],
  );

  const graphColumnWidth = useMemo(() => {
    const laneTrackWidth = Math.max(26, maxLane * PREFERRED_LANE_GAP + 10);
    const maxRefGroupWidth = sortedCommits.reduce(
      (max, commit) => Math.max(max, estimateRefGroupWidth(commit.branchLabels)),
      0,
    );

    const desiredWidth = GRAPH_PADDING * 2 + laneTrackWidth + (maxRefGroupWidth > 0 ? maxRefGroupWidth + 10 : 0);
    return clamp(Math.ceil(desiredWidth), GRAPH_MIN_COLUMN_WIDTH, GRAPH_MAX_COLUMN_WIDTH);
  }, [maxLane, sortedCommits]);

  const tableScrollX = useMemo(
    () => Math.max(920, graphColumnWidth + 760),
    [graphColumnWidth],
  );

  const recalculateOverlay = useCallback(() => {
    const root = tableContainerRef.current;
    if (!root) {
      setLayout(null);
      return;
    }

    const fixedLeftScope = root.querySelector('.ant-table-fixed-left') as HTMLElement | null;
    const rowScope: ParentNode = fixedLeftScope || root;

    const rows = Array.from(
      rowScope.querySelectorAll('tr[data-row-key]'),
    ) as HTMLTableRowElement[];
    const firstRow = rows[0] ?? null;
    const lastRow = rows.at(-1) ?? null;
    const firstGraphCell = rowScope.querySelector(`td.${styles.graphCellTd}`) as HTMLElement | null;

    if (!firstRow || !lastRow || !firstGraphCell) {
      if (sortedCommits.length === 0) {
        setLayout(null);
      }
      return;
    }

    const rootRect = root.getBoundingClientRect();
    const firstRowRect = firstRow.getBoundingClientRect();
    const lastRowRect = lastRow.getBoundingClientRect();
    const graphCellRect = firstGraphCell.getBoundingClientRect();

    const rowCentersById: Record<string, number> = {};

    rows.forEach((row) => {
      const rowKey = row.dataset.rowKey;
      if (!rowKey) {
        return;
      }

      const rowRect = row.getBoundingClientRect();
      const rowTop = rowRect.top - firstRowRect.top;
      const rowHeight = rowRect.height || DEFAULT_ROW_HEIGHT;

      rowCentersById[rowKey] = rowTop + rowHeight / 2;
    });

    setLayout({
      left: graphCellRect.left - rootRect.left,
      top: firstRowRect.top - rootRect.top,
      width: graphCellRect.width,
      height: lastRowRect.bottom - firstRowRect.top,
      rowCentersById,
    });
  }, [sortedCommits]);

  useEffect(() => {
    const frameId = requestAnimationFrame(recalculateOverlay);

    const root = tableContainerRef.current;
    let observer: ResizeObserver | null = null;

    if (root) {
      observer = new ResizeObserver(() => {
        recalculateOverlay();
      });
      observer.observe(root);

      const tableBody = root.querySelector('.ant-table-body');
      if (tableBody instanceof HTMLElement) {
        observer.observe(tableBody);
        tableBody.addEventListener('scroll', recalculateOverlay);
      }
    }

    window.addEventListener('resize', recalculateOverlay);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', recalculateOverlay);
      if (root) {
        const tableBody = root.querySelector('.ant-table-body');
        if (tableBody instanceof HTMLElement) {
          tableBody.removeEventListener('scroll', recalculateOverlay);
        }
      }
      observer?.disconnect();
    };
  }, [recalculateOverlay, sortedCommits]);

  useEffect(() => {
    if (!data.infinite.isFetchingNextPage) {
      loadMoreLockRef.current = false;
    }
  }, [data.infinite.isFetchingNextPage]);

  useEffect(() => {
    const shouldAutoLoadMore = data.infinite.hasNextPage
      && !data.infinite.isInitialLoading
      && !data.infinite.isFetchingNextPage
      && !data.infinite.isLoadMoreError;
    if (!shouldAutoLoadMore) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (!entry?.isIntersecting || loadMoreLockRef.current) {
        return;
      }

      loadMoreLockRef.current = true;
      void actions.onLoadMore();
    }, {
      rootMargin: '240px 0px',
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [actions, data.infinite.hasNextPage, data.infinite.isFetchingNextPage, data.infinite.isInitialLoading, data.infinite.isLoadMoreError]);

  const laneGuideIndexes = useMemo(
    () => Array.from({ length: maxLane + 1 }, (_, lane) => lane),
    [maxLane],
  );

  const renderedEdges = useMemo(() => {
    if (!layout) return [];

    return data.edges
      .map((edge) => {
        const sourceCommit = commitById.get(edge.source);
        const targetCommit = commitById.get(edge.target);
        const sourceY = layout.rowCentersById[edge.source];
        const targetY = layout.rowCentersById[edge.target];

        if (!sourceCommit || !targetCommit || sourceY === undefined || targetY === undefined) {
          return null;
        }

        const sourceX = getLaneX(sourceCommit.lane, maxLane, layout.width);
        const targetX = getLaneX(targetCommit.lane, maxLane, layout.width);

        return {
          id: edge.id,
          isMerge: edge.isMerge,
          path: buildEdgePath(sourceX, sourceY, targetX, targetY),
        };
      })
      .filter((edge): edge is { id: string; isMerge: boolean; path: string } => edge !== null);
  }, [commitById, data.edges, layout, maxLane]);

  const renderedRefLabels = useMemo(() => {
    if (!layout) return [];

    return sortedCommits
      .map((commit) => {
        if (commit.branchLabels.length === 0) return null;

        const centerY = layout.rowCentersById[commit.id];
        if (centerY === undefined) return null;

        const primaryLabel = commit.branchLabels[0];
        const extraCount = Math.max(0, commit.branchLabels.length - 1);

        const labelAnchorX = getLaneX(commit.lane, maxLane, layout.width) + REF_LABEL_OFFSET;
        const estimatedPrimaryWidth = estimateRefChipWidth(primaryLabel);
        const estimatedExtraWidth = extraCount > 0 ? 18 + `${extraCount}`.length * 6 : 0;
        const gap = estimatedExtraWidth > 0 ? 4 : 0;
        const estimatedGroupWidth = estimatedPrimaryWidth + estimatedExtraWidth + gap;
        const minLeft = 4;
        const maxLeft = layout.width - estimatedGroupWidth - 4;
        const left = maxLeft >= minLeft ? clamp(labelAnchorX, minLeft, maxLeft) : minLeft;

        const availablePrimaryWidth = layout.width - left - estimatedExtraWidth - gap - 6;
        const primaryMaxWidth = clamp(availablePrimaryWidth, 40, estimatedPrimaryWidth);

        return {
          id: commit.id,
          top: centerY,
          left,
          primaryLabel,
          extraCount,
          primaryMaxWidth,
        };
      })
      .filter(
        (
          item,
        ): item is {
          id: string;
          top: number;
          left: number;
          primaryLabel: string;
          extraCount: number;
          primaryMaxWidth: number;
        } => item !== null,
      );
  }, [layout, maxLane, sortedCommits]);

  const columns = useMemo<ColumnsType<GitGraphCommitItem>>(
    () => [
      {
        title: 'Graph',
        key: 'graph',
        width: graphColumnWidth,
        fixed: 'left',
        onCell: () => ({ className: styles.graphCellTd }),
        render: () => <div className={styles.graphCellPlaceholder} />,
      },
      {
        title: tGraph('message'),
        key: 'title',
        ellipsis: true,
        render: (_value, commit) => (
          <Typography.Link
            className={styles.inlineLink}
            onClick={() => {
              void actions.onSelectCommit(commit.id);
            }}
          >
            {commit.title}
          </Typography.Link>
        ),
      },
      {
        title: tGraph('author'),
        dataIndex: 'authorName',
        key: 'authorName',
        width: 160,
        render: (value: string, commit) => {
          const initial = value.trim().charAt(0).toUpperCase() || '?';

          return (
            <div className={styles.authorCell}>
              <Avatar
                size={24}
                src={commit.authorAvatarUrl}
                icon={<UserOutlined />}
                className={styles.authorAvatar}
              >
                {initial}
              </Avatar>
              <span className={styles.authorName}>{value || '-'}</span>
            </div>
          );
        },
      },
      {
        title: tGraph('date'),
        dataIndex: 'committedAt',
        key: 'committedAt',
        width: 160,
        render: (value: string) => (
          <Typography.Text type="secondary">
            {getRelativeTime(value ?? '', tCommon)}
          </Typography.Text>
        ),
      },
      {
        title: 'Commit SHA',
        key: 'shortId',
        dataIndex: 'shortId',
        width: 140,
        render: (value: string, commit) => (
          <button
            type="button"
            className={styles.tagActionButton}
            onClick={() => {
              void actions.onSelectCommit(commit.id);
            }}
          >
            <ShiTagLabel type="commit" value={value || '-'} className={styles.shaLabel} />
          </button>
        ),
      },
    ],
    [actions, graphColumnWidth, tCommon, tGraph],
  );

  const graphStyleVars = useMemo<GitGraphStyleVars>(
    () => ({
      '--git-graph-overlay-bg': token.colorBgContainer,
      '--git-graph-divider-color': token.colorSplit,
      '--git-graph-lane-color': token.colorSplit,
      '--git-graph-main-edge-color': token.colorTextSecondary,
      '--git-graph-merge-edge-color': token.colorBorderSecondary,
      '--git-graph-dot-fill': token.colorBgContainer,
      '--git-graph-dot-stroke': token.colorPrimary,
      '--git-graph-ref-bg': token.colorSuccessBg,
      '--git-graph-ref-border': token.colorSuccessBorder,
      '--git-graph-ref-text': token.colorSuccessText,
      '--git-graph-ref-count-bg': token.colorFillAlter,
      '--git-graph-ref-count-border': token.colorBorderSecondary,
      '--git-graph-ref-count-text': token.colorTextSecondary,
    }),
    [token],
  );

  const branchRefSelectData = useMemo(() => ({
    selectedType: 'branch' as const,
    selectedName: data.selectedBranch,
    branchOptions: data.branchOptions.map((name) => ({
      type: 'branch' as const,
      name,
    })),
    tagOptions: [],
  }), [data.branchOptions, data.selectedBranch]);

  return (
    <section className={styles.screen} style={graphStyleVars}>
      <div className={styles.toolbar}>
        <div className={styles.leftControls}>
          <RepositoryRefSelect
            data={branchRefSelectData}
            actions={{
              onSelectRef: async (option) => {
                void actions.onChangeBranch(option.name);
              },
            }}
          />
        </div>

        <div className={styles.rightControls}>
          <Text type="secondary" className={styles.summaryText}>
            {tGraph('total', { count: data.totalCount })}
          </Text>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              void actions.onRefresh();
            }}
            loading={data.isRefreshing}
          >
            {tGraph('refresh')}
          </Button>
        </div>
      </div>

      {data.errorMessage ? (
        <Alert
          className={styles.alert}
          type="error"
          showIcon
          title={tGraph('loadFailed')}
          description={data.errorMessage}
        />
      ) : null}

      <div className={styles.tableWrap}>
        <div className={styles.tableContainer} ref={tableContainerRef}>
          {layout ? (
            <div
              className={styles.graphOverlay}
              style={{
                left: layout.left,
                top: layout.top,
                width: layout.width,
                height: layout.height,
              }}
            >
              <svg width={layout.width} height={layout.height}>
                {laneGuideIndexes.map((lane) => {
                  const x = getLaneX(lane, maxLane, layout.width);
                  return (
                    <line
                      key={`lane-${lane}`}
                      x1={x}
                      y1={0}
                      x2={x}
                      y2={layout.height}
                      className={styles.laneGuide}
                    />
                  );
                })}

                {renderedEdges.map((edge) => (
                  <path
                    key={edge.id}
                    d={edge.path}
                    className={edge.isMerge ? styles.mergeEdge : styles.mainEdge}
                  />
                ))}

                {sortedCommits.map((commit) => {
                  const y = layout.rowCentersById[commit.id];
                  if (y === undefined) return null;

                  return (
                    <circle
                      key={`dot-${commit.id}`}
                      cx={getLaneX(commit.lane, maxLane, layout.width)}
                      cy={y}
                      r={4}
                      className={styles.commitDot}
                    />
                  );
                })}
              </svg>

              {renderedRefLabels.map((label) => (
                <div
                  key={`ref-${label.id}`}
                  className={styles.refLabelGroup}
                  style={{ left: label.left, top: label.top }}
                >
                  <span
                    className={styles.refChip}
                    title={label.primaryLabel}
                    style={{ maxWidth: label.primaryMaxWidth }}
                  >
                    {label.primaryLabel}
                  </span>
                  {label.extraCount > 0 ? (
                    <span className={styles.refChipCount}>+{label.extraCount}</span>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          <Table<GitGraphCommitItem>
            rowKey="id"
            columns={columns}
            dataSource={sortedCommits}
            loading={data.isLoading}
            pagination={false}
            locale={{
              emptyText: tGraph('empty'),
            }}
            scroll={{ x: tableScrollX }}
          />
        </div>

        {data.infinite.isLoadMoreError ? (
          <div className={styles.loadMoreWrap}>
            <Button onClick={() => { void actions.onLoadMore(); }}>
              {tCommon('retry')}
            </Button>
          </div>
        ) : null}

        {data.infinite.isFetchingNextPage ? (
          <div className={styles.loadMoreWrap}>
            <Spin size="small" />
          </div>
        ) : null}

        {data.infinite.hasNextPage ? (
          <div ref={sentinelRef} className={styles.loadMoreSentinel} aria-hidden />
        ) : null}
      </div>
    </section>
  );
}
