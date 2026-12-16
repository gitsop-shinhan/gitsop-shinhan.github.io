'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  PauseOutlined,
  SearchOutlined,
  SettingFilled,
} from '@/components/common/icons';
import { App, Button, Empty, Input, Select, Space, Spin, Tabs, Typography, theme } from 'antd';
import type { TabsProps } from 'antd';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import SolPagination from '@/components/common/sol-pagination';
import TabCountBadge from '@/components/common/tab-count-badge';
import PipelineListTable from '@/components/pipelines/common/pipeline-list-table';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import type {
  PipelineListActions,
  PipelineListDetailItem,
  PipelineListLoadPayload,
  PipelineVariableMap,
} from './actions';
import { toPipelineDisplayIid } from '@/lib/normalizers/pipeline-route';
import {
  PIPELINE_RUNNING_REFRESH_INTERVAL_MS,
  shouldRefreshPipelineListWhileRunning,
} from '@/lib/pipelines/refresh-policy';
import { canPlayManualPipelineJob } from '@/lib/pipelines/manual-job-play';
import type {
  PipelineListData,
  PipelineListItem,
  PipelineListStatus,
} from './types';
import styles from './pipeline-list-screen.module.css';

const { Text } = Typography;

type PipelineSearchField = 'branch' | 'status';
type PipelineStatusFilterKey = PipelineListStatus;
type PipelineSearchFilters = Partial<Record<PipelineSearchField, string>>;

type PipelineSearchOption = {
  value: string;
  label: string;
  status?: PipelineStatusFilterKey;
};

type PipelineScreenStyleVars = CSSProperties & {
  '--pipeline-surface-bg'?: string;
  '--pipeline-search-bg'?: string;
  '--pipeline-search-dropdown-bg'?: string;
  '--pipeline-surface-muted'?: string;
  '--pipeline-surface-subtle'?: string;
  '--pipeline-border'?: string;
  '--pipeline-border-secondary'?: string;
  '--pipeline-text'?: string;
  '--pipeline-text-secondary'?: string;
  '--pipeline-text-tertiary'?: string;
  '--pipeline-primary'?: string;
  '--pipeline-link-hover'?: string;
  '--pipeline-primary-bg'?: string;
  '--pipeline-primary-hover-bg'?: string;
  '--pipeline-success'?: string;
  '--pipeline-success-bg'?: string;
  '--pipeline-error'?: string;
  '--pipeline-error-bg'?: string;
  '--pipeline-warning'?: string;
  '--pipeline-warning-bg'?: string;
  '--pipeline-shadow'?: string;
};

type ExtendedPipelineListToken = ReturnType<typeof theme.useToken>['token'] & {
  selectorBg?: string;
};

const pipelineSearchFieldOrder: PipelineSearchField[] = ['branch', 'status'];

const normalizeText = (value: string) => value.trim().toLowerCase();

const isPipelineStatus = (value: string): value is PipelineListStatus => (
  value === 'success'
  || value === 'failed'
  || value === 'running'
  || value === 'canceled'
  || value === 'pending'
  || value === 'manual'
);

const getPipelineStatusLabel = (
  status: PipelineListStatus,
  pipelineStatusFilterOptions: Array<{ value: PipelineStatusFilterKey; label: string }>,
) => pipelineStatusFilterOptions.find((option) => option.value === status)?.label ?? status;

const PAGE_SIZE = 5;
const RETRY_REFRESH_DELAY_MS = 500;

function SearchStatusBadge({ status, label }: { status: PipelineStatusFilterKey; label: string }) {
  if (status === 'running') {
    return (
      <span className={`${styles.searchStatusTag} ${styles.searchStatusTagRunning}`}>
        <span className={`${styles.searchStatusIcon} ${styles.searchStatusIconRunning}`}>
          <span className={styles.stageIconProgressGlyph} />
        </span>
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'success') {
    return (
      <span className={`${styles.searchStatusTag} ${styles.searchStatusTagSuccess}`}>
        <span className={`${styles.searchStatusIcon} ${styles.searchStatusIconSuccess}`}>
          <CheckOutlined />
        </span>
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'failed') {
    return (
      <span className={`${styles.searchStatusTag} ${styles.searchStatusTagFailed}`}>
        <span className={`${styles.searchStatusIcon} ${styles.searchStatusIconFailed}`}>
          <CloseOutlined />
        </span>
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'pending') {
    return (
      <span className={`${styles.searchStatusTag} ${styles.searchStatusTagPending}`}>
        <span className={`${styles.searchStatusIcon} ${styles.searchStatusIconPending}`}>
          <PauseOutlined />
        </span>
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'canceled') {
    return (
      <span className={`${styles.searchStatusTag} ${styles.searchStatusTagCanceled}`}>
        <span className={`${styles.searchStatusIcon} ${styles.searchStatusIconCanceled}`}>
          <span className={styles.stageIconSlash}>{'\\'}</span>
        </span>
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className={`${styles.searchStatusTag} ${styles.searchStatusTagManual}`}>
      <span className={`${styles.searchStatusIcon} ${styles.searchStatusIconManual}`}>
        <SettingFilled />
      </span>
      <span>{label}</span>
    </span>
  );
}

export interface PipelineListScreenProps {
  data?: PipelineListData;
  actions: PipelineListActions;
  loadPayload?: PipelineListLoadPayload;
  currentPage?: number;
  activeFilterTab?: 'all' | 'finished';
  onFilterTabChange?: (tab: 'all' | 'finished') => void;
  onPageChange?: (page: number, options?: { history?: 'push' | 'replace' }) => void;
}

export default function PipelineListScreen({
  data,
  actions,
  loadPayload,
  currentPage,
  activeFilterTab,
  onFilterTabChange,
  onPageChange,
}: PipelineListScreenProps) {
  const { message } = App.useApp();
  const tPipeline = useTranslations('pipeline');
  const { token } = theme.useToken();
  const extendedToken = token as ExtendedPipelineListToken;
  const pipelineSearchFieldLabelMap = useMemo<Record<PipelineSearchField, string>>(() => ({
    branch: tPipeline('list.search.fields.branch'),
    status: tPipeline('list.search.fields.status'),
  }), [tPipeline]);
  const pipelineStatusFilterOptions = useMemo<Array<{ value: PipelineStatusFilterKey; label: string }>>(() => ([
    { value: 'running', label: tPipeline('common.status.running') },
    { value: 'failed', label: tPipeline('common.status.failed') },
    { value: 'manual', label: tPipeline('common.status.manual') },
    { value: 'success', label: tPipeline('common.status.passed') },
    { value: 'pending', label: tPipeline('common.status.pending') },
    { value: 'canceled', label: tPipeline('common.status.canceled') },
  ]), [tPipeline]);
  const resolvedActiveFilterTab = activeFilterTab ?? 'all';
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [pendingSearchField, setPendingSearchField] = useState<PipelineSearchField | null>(null);
  const [searchFilters, setSearchFilters] = useState<PipelineSearchFilters>({});
  const [highlightedOptionIndex, setHighlightedOptionIndex] = useState(-1);
  const [cancelTargetPipeline, setCancelTargetPipeline] = useState<PipelineListItem | null>(null);
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [retryTargetPipeline, setRetryTargetPipeline] = useState<PipelineListItem | null>(null);
  const [retrySubmitting, setRetrySubmitting] = useState(false);
  const [retryEnvRows, setRetryEnvRows] = useState<Array<{ id: string; envKey: string; envValue: string }>>([
    { id: 'retry-env-1', envKey: '', envValue: '' },
  ]);
  const [manualPlayTarget, setManualPlayTarget] = useState<{
    pipelineIid: string;
    jobId: string;
    commitSha: string;
    commitTitle?: string;
    refName: string;
  } | null>(null);
  const [manualPlaySubmitting, setManualPlaySubmitting] = useState(false);
  const [manualPlayEnvRows, setManualPlayEnvRows] = useState<Array<{ id: string; envKey: string; envValue: string }>>([
    { id: 'manual-play-env-1', envKey: '', envValue: '' },
  ]);
  const [runModalOpen, setRunModalOpen] = useState(false);
  const [runSubmitting, setRunSubmitting] = useState(false);
  const [runBranch, setRunBranch] = useState('');
  const [internalCurrentPage, setInternalCurrentPage] = useState(1);
  const [loadedData, setLoadedData] = useState<PipelineListData | null>(data ?? null);
  const [detailItemsByIid, setDetailItemsByIid] = useState<Record<string, PipelineListDetailItem>>({});
  const [isLoadingList, setIsLoadingList] = useState(
    Boolean(!data && loadPayload && actions.onLoadList),
  );
  const [hasLoadError, setHasLoadError] = useState(false);
  const searchRootRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const autoRefreshInFlightRef = useRef(false);
  const envRowSeqRef = useRef(2);
  const manualPlayEnvRowSeqRef = useRef(2);
  const didInitPaginationRef = useRef(false);
  const onPageChangeRef = useRef(onPageChange);
  const resolvedData = useMemo<PipelineListData>(
    () => loadedData ?? data ?? { projectName: '', items: [] },
    [data, loadedData],
  );
  const shouldAutoRefreshList = shouldRefreshPipelineListWhileRunning(resolvedData);
  const screenStyleVars = useMemo<PipelineScreenStyleVars>(() => ({
    '--pipeline-surface-bg': token.colorBgContainer,
    '--pipeline-search-bg': extendedToken.selectorBg ?? token.colorBgElevated ?? token.colorBgContainer,
    '--pipeline-search-dropdown-bg': token.colorBgElevated ?? token.colorBgContainer,
    '--pipeline-surface-muted': token.colorFillAlter ?? token.colorBgLayout,
    '--pipeline-surface-subtle': token.colorBgElevated ?? token.colorBgContainer,
    '--pipeline-border': token.colorBorder,
    '--pipeline-border-secondary': token.colorBorderSecondary ?? token.colorBorder,
    '--pipeline-text': token.colorText,
    '--pipeline-text-secondary': token.colorTextSecondary,
    '--pipeline-text-tertiary': token.colorTextTertiary ?? token.colorTextSecondary,
    '--pipeline-primary': token.colorPrimary,
    '--pipeline-link-hover': token.colorLinkHover,
    '--pipeline-primary-bg': token.colorPrimaryBg,
    '--pipeline-primary-hover-bg': token.colorPrimaryBgHover ?? token.colorPrimaryBg,
    '--pipeline-success': token.colorSuccess,
    '--pipeline-success-bg': token.colorSuccessBg ?? token.colorPrimaryBg,
    '--pipeline-error': token.colorError,
    '--pipeline-error-bg': token.colorErrorBg ?? token.colorFillAlter,
    '--pipeline-warning': token.colorWarning,
    '--pipeline-warning-bg': token.colorWarningBg ?? token.colorFillAlter,
    '--pipeline-shadow': token.boxShadowSecondary,
  }), [extendedToken.selectorBg, token]);
  const supportsPipelineActions = resolvedData.supportsPipelineActions !== false;

  useEffect(() => {
    // Keep pagination actions stable so page-reset effects only react to filter changes.
    onPageChangeRef.current = onPageChange;
  }, [onPageChange]);

  useEffect(() => {
    setDetailItemsByIid({});
  }, [loadPayload]);

  useEffect(() => {
    if (!data) {
      return;
    }
    setLoadedData(data);
    setHasLoadError(false);
    setIsLoadingList(false);
  }, [data]);

  useEffect(() => {
    if (data || !actions.onLoadList || !loadPayload) {
      return;
    }

    let canceled = false;
    setLoadedData(null);
    setIsLoadingList(true);
    setHasLoadError(false);

    actions.onLoadList(loadPayload, {
      onUpdate: (nextData) => {
        if (canceled) return;
        setLoadedData(nextData);
      },
      onComplete: (nextData) => {
        if (canceled) return;
        setLoadedData(nextData);
      },
    })
      .then((nextData) => {
        if (canceled || !nextData) return;
        setLoadedData(nextData);
      })
      .catch(() => {
        if (canceled) return;
        setHasLoadError(true);
      })
      .finally(() => {
        if (canceled) return;
        setIsLoadingList(false);
      });

    return () => {
      canceled = true;
    };
  }, [actions, data, loadPayload]);

  useEffect(() => {
    const onLoadList = actions.onLoadList;
    if (!onLoadList || !loadPayload || !shouldAutoRefreshList) {
      return;
    }

    let canceled = false;

    const pollList = async () => {
      if (canceled || autoRefreshInFlightRef.current || isLoadingList) {
        return;
      }

      autoRefreshInFlightRef.current = true;

      try {
        const nextData = await onLoadList(loadPayload, {
          onUpdate: (incoming) => {
            if (canceled) return;
            setLoadedData(incoming);
          },
          onComplete: (incoming) => {
            if (canceled) return;
            setLoadedData(incoming);
          },
        });

        if (!canceled && nextData) {
          setLoadedData(nextData);
        }
      } catch {
        // Ignore transient polling failure and keep the existing list state.
      } finally {
        autoRefreshInFlightRef.current = false;
      }
    };

    const intervalId = window.setInterval(() => {
      void pollList();
    }, PIPELINE_RUNNING_REFRESH_INTERVAL_MS);

    return () => {
      canceled = true;
      window.clearInterval(intervalId);
    };
  }, [actions.onLoadList, isLoadingList, loadPayload, shouldAutoRefreshList]);

  const finishedItems = useMemo(
    () => resolvedData.items.filter((item) => item.status !== 'running' && item.status !== 'pending'),
    [resolvedData.items]
  );

  const filterTabItems = useMemo<TabsProps['items']>(() => ([
    {
      key: 'all',
      label: (
        <Space align="center" size={8}>
          <span>{tPipeline('list.tabs.all')}</span>
          <TabCountBadge count={resolvedData.items.length} active={resolvedActiveFilterTab === 'all'} />
        </Space>
      ),
    },
    {
      key: 'finished',
      label: (
        <Space align="center" size={8}>
          <span>{tPipeline('list.tabs.finished')}</span>
          <TabCountBadge count={finishedItems.length} active={resolvedActiveFilterTab === 'finished'} />
        </Space>
      ),
    },
  ]), [finishedItems.length, resolvedActiveFilterTab, resolvedData.items.length, tPipeline]);

  const branchFilterOptions = useMemo(() => {
    const branches: string[] = [];
    const seen = new Set<string>();
    resolvedData.items.forEach((item) => {
      if (!seen.has(item.refName)) {
        seen.add(item.refName);
        branches.push(item.refName);
      }
    });
    return branches;
  }, [resolvedData.items]);

  const tabFilteredItems = resolvedActiveFilterTab === 'finished' ? finishedItems : resolvedData.items;

  const filteredItems = useMemo(() => {
    return tabFilteredItems.filter((item) => {
      const branchFilter = searchFilters.branch?.trim();
      if (branchFilter) {
        if (!normalizeText(item.refName).includes(normalizeText(branchFilter))) return false;
      }

      const statusFilter = searchFilters.status?.trim();
      if (statusFilter) {
        const normalizedStatusFilter = normalizeText(statusFilter);
        const statusOption = pipelineStatusFilterOptions.find(
          (option) => normalizeText(option.value) === normalizedStatusFilter
            || normalizeText(option.label) === normalizedStatusFilter
        );
        const selectedStatus = statusOption?.value ?? normalizedStatusFilter;

        if (isPipelineStatus(selectedStatus)) {
          if (item.status !== selectedStatus) return false;
        } else {
          const statusLabel = getPipelineStatusLabel(item.status, pipelineStatusFilterOptions);
          const isMatch = normalizeText(statusLabel).includes(normalizedStatusFilter)
            || normalizeText(item.status).includes(normalizedStatusFilter);
          if (!isMatch) return false;
        }
      }

      return true;
    });
  }, [pipelineStatusFilterOptions, searchFilters, tabFilteredItems]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const resolvedCurrentPage = currentPage ?? internalCurrentPage;
  const activePage = resolvedCurrentPage > totalPages ? 1 : resolvedCurrentPage;

  const setPage = useCallback((
    nextPage: number,
    options?: { history?: 'push' | 'replace' },
  ) => {
    const safePage = Math.max(1, nextPage);
    const handlePageChange = onPageChangeRef.current;

    if (handlePageChange) {
      handlePageChange(safePage, options);
      return;
    }

    setInternalCurrentPage(safePage);
  }, []);

  const paginatedBaseItems = useMemo(() => {
    const start = (activePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [activePage, filteredItems]);

  const paginatedItems = useMemo(() => {
    return paginatedBaseItems.map((item) => ({
      ...item,
      ...detailItemsByIid[item.iid],
    }));
  }, [detailItemsByIid, paginatedBaseItems]);

  useEffect(() => {
    const onLoadPageDetails = actions.onLoadPageDetails;
    if (!onLoadPageDetails || isLoadingList || hasLoadError || paginatedBaseItems.length === 0) {
      return;
    }

    let canceled = false;

    onLoadPageDetails({ items: paginatedBaseItems })
      .then((nextDetailItems) => {
        if (canceled || nextDetailItems.length === 0) {
          return;
        }

        setDetailItemsByIid((prev) => {
          const next = { ...prev };
          nextDetailItems.forEach((item) => {
            next[item.iid] = item;
          });
          return next;
        });
      })
      .catch(() => {
        // Keep the base list rendered even if page-level detail hydration fails.
      });

    return () => {
      canceled = true;
    };
  }, [actions.onLoadPageDetails, hasLoadError, isLoadingList, paginatedBaseItems]);

  useEffect(() => {
    if (!didInitPaginationRef.current) {
      didInitPaginationRef.current = true;
      return;
    }

    setPage(1, { history: 'replace' });
  }, [resolvedActiveFilterTab, searchFilters, setPage]);

  useEffect(() => {
    if (isLoadingList || hasLoadError) {
      return;
    }

    if (resolvedCurrentPage > totalPages) {
      setPage(1, { history: 'replace' });
    }
  }, [hasLoadError, isLoadingList, resolvedCurrentPage, setPage, totalPages]);

  const availableSearchFields = useMemo(() => {
    return pipelineSearchFieldOrder.filter((field) => !searchFilters[field]);
  }, [searchFilters]);

  const normalizedSearchInput = normalizeText(searchInput);

  const fieldSearchOptions = useMemo<PipelineSearchOption[]>(() => {
    return availableSearchFields
      .map((field) => ({ value: field, label: pipelineSearchFieldLabelMap[field] }))
      .filter((option) => {
        if (!normalizedSearchInput) return true;
        return normalizeText(option.label).includes(normalizedSearchInput);
      });
  }, [availableSearchFields, normalizedSearchInput, pipelineSearchFieldLabelMap]);

  const valueSearchOptions = useMemo<PipelineSearchOption[]>(() => {
    if (!pendingSearchField) return [];

    let options: PipelineSearchOption[] = [];
    if (pendingSearchField === 'branch') {
      options = branchFilterOptions.map((value) => ({ value, label: value }));
    } else {
      options = pipelineStatusFilterOptions.map((option) => ({
        value: option.value,
        label: option.label,
        status: option.value,
      }));
    }

    return options.filter((option) => {
      if (!normalizedSearchInput) return true;
      return normalizeText(option.label).includes(normalizedSearchInput)
        || normalizeText(option.value).includes(normalizedSearchInput);
    });
  }, [branchFilterOptions, normalizedSearchInput, pendingSearchField, pipelineStatusFilterOptions]);

  const searchDropdownOptions = pendingSearchField ? valueSearchOptions : fieldSearchOptions;

  useEffect(() => {
    if (!searchOpen || searchDropdownOptions.length === 0) {
      setHighlightedOptionIndex(-1);
      return;
    }

    setHighlightedOptionIndex((prev) => {
      if (prev < 0 || prev >= searchDropdownOptions.length) return 0;
      return prev;
    });
  }, [searchDropdownOptions, searchOpen]);

  const getSearchFilterDisplayValue = (field: PipelineSearchField, value: string) => {
    if (field !== 'status') return value;
    return pipelineStatusFilterOptions.find((option) => option.value === value)?.label ?? value;
  };

  const focusSearchInput = () => {
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  };

  const commitSearchFilter = (field: PipelineSearchField, value: string) => {
    const normalizedValue = value.trim();
    if (!normalizedValue) return;

    setSearchFilters((prev) => ({ ...prev, [field]: normalizedValue }));
    setPendingSearchField(null);
    setSearchInput('');
    setSearchOpen(true);
    focusSearchInput();
  };

  const removeSearchFilter = (field: PipelineSearchField) => {
    setSearchFilters((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setSearchOpen(true);
    focusSearchInput();
  };

  const handleSearchOptionSelect = (option: PipelineSearchOption) => {
    if (!pendingSearchField) {
      setPendingSearchField(option.value as PipelineSearchField);
      setSearchInput('');
      setSearchOpen(true);
      focusSearchInput();
      return;
    }

    commitSearchFilter(pendingSearchField, option.value);
  };

  useEffect(() => {
    const handleOutsideMouseDown = (event: globalThis.MouseEvent) => {
      const target = event.target as Node;
      if (!searchRootRef.current?.contains(target)) {
        setSearchOpen(false);
      }
    };

    window.addEventListener('mousedown', handleOutsideMouseDown);
    return () => window.removeEventListener('mousedown', handleOutsideMouseDown);
  }, []);

  useEffect(() => {
    if (runModalOpen && !runBranch) {
      setRunBranch(branchFilterOptions[0] || 'main');
    }
  }, [branchFilterOptions, runBranch, runModalOpen]);

  const openRunPipelineModal = () => {
    setRunBranch(branchFilterOptions[0] || 'main');
    setRunModalOpen(true);
  };

  const closeRunPipelineModal = () => {
    if (runSubmitting) return;
    setRunModalOpen(false);
  };

  const openRetryPipelineModal = (pipeline: PipelineListItem) => {
    setRetryTargetPipeline(pipeline);
    setRetryEnvRows([{ id: 'retry-env-1', envKey: '', envValue: '' }]);
    envRowSeqRef.current = 2;
  };

  const closeRetryPipelineModal = () => {
    if (retrySubmitting) return;
    setRetryTargetPipeline(null);
  };

  const openManualPlayModal = (pipeline: PipelineListItem, jobId: string) => {
    setManualPlayTarget({
      pipelineIid: pipeline.iid,
      jobId,
      commitSha: pipeline.commitSha,
      commitTitle: pipeline.commitTitle,
      refName: pipeline.refName,
    });
    setManualPlayEnvRows([{ id: 'manual-play-env-1', envKey: '', envValue: '' }]);
    manualPlayEnvRowSeqRef.current = 2;
  };

  const closeManualPlayModal = () => {
    if (manualPlaySubmitting) return;
    setManualPlayTarget(null);
  };

  const removeRetryEnvRow = (id: string) => {
    setRetryEnvRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((row) => row.id !== id);
    });
  };

  const updateRetryEnvRow = (id: string, field: 'envKey' | 'envValue', nextValue: string) => {
    setRetryEnvRows((prev) => {
      const nextRows = prev.map((row) => (
        row.id === id ? { ...row, [field]: nextValue } : row
      ));

      const targetIndex = nextRows.findIndex((row) => row.id === id);
      const isLastRow = targetIndex === nextRows.length - 1;
      const nextRow = targetIndex >= 0 ? nextRows[targetIndex] : null;

      if (field === 'envKey' && isLastRow && nextRow && nextRow.envKey.trim()) {
        const nextId = `retry-env-${envRowSeqRef.current}`;
        envRowSeqRef.current += 1;
        nextRows.push({ id: nextId, envKey: '', envValue: '' });
      }

      return nextRows;
    });
  };

  const updateManualPlayEnvRow = (id: string, field: 'envKey' | 'envValue', nextValue: string) => {
    setManualPlayEnvRows((prev) => {
      const nextRows = prev.map((row) => (
        row.id === id ? { ...row, [field]: nextValue } : row
      ));

      const targetIndex = nextRows.findIndex((row) => row.id === id);
      const isLastRow = targetIndex === nextRows.length - 1;
      const nextRow = targetIndex >= 0 ? nextRows[targetIndex] : null;

      if (field === 'envKey' && isLastRow && nextRow && nextRow.envKey.trim()) {
        const nextId = `manual-play-env-${manualPlayEnvRowSeqRef.current}`;
        manualPlayEnvRowSeqRef.current += 1;
        nextRows.push({ id: nextId, envKey: '', envValue: '' });
      }

      return nextRows;
    });
  };

  const removeManualPlayEnvRow = (id: string) => {
    setManualPlayEnvRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((row) => row.id !== id);
    });
  };

  const toVariableMap = (rows: Array<{ envKey: string; envValue: string }>): PipelineVariableMap => (
    rows.reduce<Record<string, string>>((acc, row) => {
      const key = row.envKey.trim();
      if (!key) {
        return acc;
      }
      acc[key] = row.envValue;
      return acc;
    }, {})
  );

  const handleRetryLoadList = async () => {
    if (!actions.onLoadList || !loadPayload || isLoadingList) {
      return;
    }

    setIsLoadingList(true);
    setHasLoadError(false);
    try {
      const nextData = await actions.onLoadList(loadPayload, {
        onUpdate: setLoadedData,
        onComplete: setLoadedData,
      });
      if (nextData) {
        setLoadedData(nextData);
      }
    } catch {
      setHasLoadError(true);
    } finally {
      setIsLoadingList(false);
    }
  };

  const executeRunPipeline = async () => {
    if (!runBranch) {
      void message.warning(tPipeline('list.messages.branchRequired'));
      return;
    }

    setRunSubmitting(true);
    try {
      await actions.onRunPipeline({
        branch: runBranch,
      });
      setRunModalOpen(false);
      void message.success(tPipeline('list.messages.runSuccess'));
    } catch {
      void message.error(tPipeline('list.messages.runFailed'));
    } finally {
      setRunSubmitting(false);
    }
  };

  const executeCancelPipeline = async () => {
    if (!cancelTargetPipeline) return;

    setCancelSubmitting(true);
    try {
      await actions.onCancelPipeline(cancelTargetPipeline.iid);
      setCancelTargetPipeline(null);
      void message.success(
        tPipeline('list.messages.cancelSuccess', { pipelineIid: toPipelineDisplayIid(cancelTargetPipeline.iid) }),
      );
    } catch {
      void message.error(tPipeline('list.messages.cancelFailed'));
    } finally {
      setCancelSubmitting(false);
    }
  };

  const executeRetryPipeline = async () => {
    if (!retryTargetPipeline) return;

    setRetrySubmitting(true);
    try {
      await actions.onRetryPipeline({
        pipelineIid: retryTargetPipeline.iid,
        variables: toVariableMap(retryEnvRows),
      });
      setRetryTargetPipeline(null);
      void message.success(
        tPipeline('list.messages.retrySuccess', { pipelineIid: toPipelineDisplayIid(retryTargetPipeline.iid) }),
      );
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_REFRESH_DELAY_MS));
      await handleRetryLoadList();
    } catch {
      void message.error(tPipeline('list.messages.retryFailed'));
    } finally {
      setRetrySubmitting(false);
    }
  };

  const executeRetryPipelineWithoutModal = async (pipeline: PipelineListItem) => {
    if (retrySubmitting) return;

    setRetrySubmitting(true);
    try {
      await actions.onRetryPipeline({
        pipelineIid: pipeline.iid,
      });
      void message.success(
        tPipeline('list.messages.retrySuccess', { pipelineIid: toPipelineDisplayIid(pipeline.iid) }),
      );
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_REFRESH_DELAY_MS));
      await handleRetryLoadList();
    } catch {
      void message.error(tPipeline('list.messages.retryFailed'));
    } finally {
      setRetrySubmitting(false);
    }
  };

  const executeManualPlay = async () => {
    if (!manualPlayTarget) return;

    setManualPlaySubmitting(true);
    try {
      await actions.onPlayManualJob({
        pipelineIid: manualPlayTarget.pipelineIid,
        jobId: manualPlayTarget.jobId,
        variables: toVariableMap(manualPlayEnvRows),
      });
      setManualPlayTarget(null);
      void message.success(
        tPipeline('list.messages.manualPlaySuccess', { pipelineIid: toPipelineDisplayIid(manualPlayTarget.pipelineIid) }),
      );
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_REFRESH_DELAY_MS));
      await handleRetryLoadList();
    } catch {
      void message.error(tPipeline('list.messages.manualPlayFailed'));
    } finally {
      setManualPlaySubmitting(false);
    }
  };

  const resolveRetryVariableInputRequirement = async (pipeline: PipelineListItem) => {
    if (pipeline.requiresVariableInput !== undefined) {
      return pipeline.requiresVariableInput;
    }

    if (!actions.onShouldPromptRetryVariables) {
      return false;
    }

    try {
      return await actions.onShouldPromptRetryVariables(pipeline.iid);
    } catch {
      return false;
    }
  };

  const handleRetryPipelineAction = async (pipeline: PipelineListItem) => {
    const shouldPromptVariableInput = await resolveRetryVariableInputRequirement(pipeline);
    if (shouldPromptVariableInput) {
      openRetryPipelineModal(pipeline);
      return;
    }

    await executeRetryPipelineWithoutModal(pipeline);
  };

  const handleSelectJob = (pipeline: PipelineListItem, jobId: string) => {
    const jobs = pipeline.stages?.flatMap((stage) => stage.jobs ?? []) ?? [];
    const selectedJob = jobs.find((job) => job.id === jobId);
    if (canPlayManualPipelineJob({
      selectedJobStatus: selectedJob?.status,
    })) {
      openManualPlayModal(pipeline, jobId);
      return;
    }

    actions.onSelectJob(pipeline.iid, jobId);
  };

  return (
    <div className={styles.screen} style={screenStyleVars}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div className={styles.toolbarRow}>
            <div className={`${styles.filterGroup} ${styles.filterTabs}`}>
              <Tabs
                activeKey={resolvedActiveFilterTab}
                items={filterTabItems}
                onChange={(nextTab) => onFilterTabChange?.(nextTab as 'all' | 'finished')}
              />
            </div>

            <div className={styles.rightTools}>
              <div
                ref={searchRootRef}
                className={styles.searchComposer}
              >
                <div
                  className={`${styles.searchInputShell} ${searchOpen ? styles.searchInputShellActive : ''}`}
                  onClick={() => {
                    setSearchOpen(true);
                    focusSearchInput();
                  }}
                  role="presentation"
                >
                  {pipelineSearchFieldOrder.map((field) => {
                    const value = searchFilters[field];
                    if (!value) return null;

                    return (
                      <div key={field} className={styles.searchTokenGroup}>
                        <span className={`${styles.searchToken} ${styles.searchTokenKey}`}>
                          <span>{pipelineSearchFieldLabelMap[field]}</span>
                          <button
                            type="button"
                            className={styles.searchTokenRemove}
                            onClick={(event) => {
                              event.stopPropagation();
                              removeSearchFilter(field);
                            }}
                            aria-label={tPipeline('list.search.removeFilterAriaLabel', {
                              field: pipelineSearchFieldLabelMap[field],
                            })}
                          >
                            <CloseOutlined />
                          </button>
                        </span>
                        <span className={`${styles.searchToken} ${styles.searchTokenEq}`}>=</span>
                        <span className={`${styles.searchToken} ${styles.searchTokenValue}`}>
                          {getSearchFilterDisplayValue(field, value)}
                        </span>
                      </div>
                    );
                  })}

                  {pendingSearchField ? (
                    <div className={styles.searchTokenGroup}>
                      <span className={`${styles.searchToken} ${styles.searchTokenKey}`}>
                        <span>{pipelineSearchFieldLabelMap[pendingSearchField]}</span>
                        <button
                          type="button"
                          className={styles.searchTokenRemove}
                          onClick={(event) => {
                            event.stopPropagation();
                            setPendingSearchField(null);
                            setSearchInput('');
                            focusSearchInput();
                          }}
                          aria-label={tPipeline('list.search.removePendingFilterAriaLabel')}
                        >
                          <CloseOutlined />
                        </button>
                      </span>
                      <span className={`${styles.searchToken} ${styles.searchTokenEq}`}>=</span>
                    </div>
                  ) : null}

                  <input
                    ref={searchInputRef}
                    className={styles.searchInput}
                    value={searchInput}
                    placeholder={pendingSearchField
                      ? tPipeline('list.search.pendingValuePlaceholder')
                      : tPipeline('list.search.inputPlaceholder')}
                    onChange={(event) => {
                      setSearchInput(event.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        setSearchOpen(false);
                        return;
                      }

                      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        setSearchOpen(true);

                        setHighlightedOptionIndex((prev) => {
                          const count = searchDropdownOptions.length;
                          if (count === 0) return -1;
                          if (prev < 0) return event.key === 'ArrowDown' ? 0 : count - 1;
                          if (event.key === 'ArrowDown') return (prev + 1) % count;
                          return (prev - 1 + count) % count;
                        });
                        return;
                      }

                      if (event.key === 'Backspace' && !searchInput) {
                        if (pendingSearchField) {
                          setPendingSearchField(null);
                          return;
                        }

                        const selectedFields = pipelineSearchFieldOrder.filter((field) => searchFilters[field]);
                        const lastField = selectedFields[selectedFields.length - 1];
                        if (lastField) {
                          removeSearchFilter(lastField);
                        }
                        return;
                      }

                      const isEnter = event.key === 'Enter';
                      const isSpace = event.key === ' ' || event.key === 'Spacebar';

                      if (!isEnter && !isSpace) return;

                      if (searchOpen && searchDropdownOptions.length > 0) {
                        const shouldSelectFromDropdown = isEnter
                          || !pendingSearchField
                          || searchInput.trim().length === 0;

                        if (shouldSelectFromDropdown) {
                          event.preventDefault();
                          const optionIndex = highlightedOptionIndex >= 0 ? highlightedOptionIndex : 0;
                          const option = searchDropdownOptions[optionIndex];
                          if (option) {
                            handleSearchOptionSelect(option);
                          }
                          return;
                        }
                      }

                      if (!isEnter) return;
                      event.preventDefault();

                      if (pendingSearchField) {
                        if (searchInput.trim()) {
                          commitSearchFilter(pendingSearchField, searchInput);
                        }
                        return;
                      }

                      const matchedField = availableSearchFields.find(
                        (field) => normalizeText(pipelineSearchFieldLabelMap[field]) === normalizeText(searchInput)
                      );
                      if (matchedField) {
                        setPendingSearchField(matchedField);
                        setSearchInput('');
                        setSearchOpen(true);
                      }
                    }}
                  />
                  <span className={styles.searchSuffixArea} aria-hidden>
                    <SearchOutlined className={styles.searchSuffixIcon} />
                  </span>
                </div>

                {searchOpen ? (
                  <div className={styles.searchDropdown}>
                    {searchDropdownOptions.length === 0 ? (
                      <div className={styles.searchDropdownEmpty}>
                        {pendingSearchField
                          ? tPipeline('list.search.emptyValues')
                          : tPipeline('list.search.emptyFields')}
                      </div>
                    ) : (
                      searchDropdownOptions.map((option, index) => (
                        <button
                          key={`${pendingSearchField || 'field'}-${option.value}`}
                          type="button"
                          className={`${styles.searchDropdownItem} ${
                            highlightedOptionIndex === index ? styles.searchDropdownItemActive : ''
                          }`}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setHighlightedOptionIndex(index)}
                          onClick={() => handleSearchOptionSelect(option)}
                        >
                          {pendingSearchField === 'status' && option.status ? (
                            <SearchStatusBadge status={option.status} label={option.label} />
                          ) : (
                            option.label
                          )}
                        </button>
                      ))
                    )}
                  </div>
                ) : null}
              </div>
              {supportsPipelineActions ? (
                <Button
                  type="primary"
                  onClick={openRunPipelineModal}
                >
                  {tPipeline('list.actions.openRunModal')}
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <div className={styles.tableOutline}>
            {isLoadingList ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
                <Spin size="large" />
              </div>
            ) : hasLoadError ? (
              <div className='page-empty-state'>
                <Empty image={(<RepositoryEmptyStateImage />)} description={tPipeline('list.loadFailed')}>
                  <Button onClick={() => void handleRetryLoadList()}>
                    {tPipeline('list.retry')}
                  </Button>
                </Empty>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className='page-empty-state'>
                <Empty image={(<RepositoryEmptyStateImage />)} description={tPipeline('list.empty')} />
              </div>
            ) : (
              <PipelineListTable
                items={paginatedItems}
                onSelectPipeline={actions.onSelectPipeline}
                onSelectJob={(pipelineIid, jobId) => {
                  const pipeline = paginatedItems.find((item) => item.iid === pipelineIid);
                  if (!pipeline) {
                    actions.onSelectJob(pipelineIid, jobId);
                    return;
                  }
                  handleSelectJob(pipeline, jobId);
                }}
                onOpenBranch={actions.onOpenBranch}
                onOpenCommit={actions.onOpenCommit}
                retrySubmitting={retrySubmitting}
                supportsPipelineActions={supportsPipelineActions}
                onRetryPipeline={(pipeline) => {
                  void handleRetryPipelineAction(pipeline);
                }}
                onCancelPipeline={(pipeline) => setCancelTargetPipeline(pipeline)}
              />
            )}
          </div>
          {!isLoadingList && !hasLoadError && filteredItems.length > 0 ? (
            <div className={styles.paginationWrap}>
              <SolPagination
                current={activePage}
                pageSize={PAGE_SIZE}
                total={filteredItems.length}
                onChange={(page) => setPage(page, { history: 'push' })}
              />
            </div>
          ) : null}
        </div>

        <BasicModal
          open={runModalOpen}
          title={tPipeline('list.modals.run.title')}
          onCancel={closeRunPipelineModal}
          width={620}
          footer={[
            <BasicModal.CancelButton key='cancel' onClick={closeRunPipelineModal} disabled={runSubmitting}>
              {tPipeline('list.modals.cancel')}
            </BasicModal.CancelButton>,
            <BasicModal.ConfirmButton
              key='run'
              loading={runSubmitting}
              onClick={() => void executeRunPipeline()}
            >
              {tPipeline('list.modals.run.confirm')}
            </BasicModal.ConfirmButton>,
          ]}
        >
          <div className={styles.runModalBlock}>
            <div className={styles.runModalLabel}>{tPipeline('list.modals.run.branch')}</div>
            <Select
              value={runBranch}
              options={branchFilterOptions.map((branch) => ({ label: branch, value: branch }))}
              onChange={(value) => setRunBranch(value)}
              className={styles.runModalSelect}
            />
          </div>
        </BasicModal>

        <BasicModal
          open={!!manualPlayTarget}
          title={manualPlayTarget
            ? tPipeline('list.modals.manualPlay.titleWithIid', {
              pipelineIid: toPipelineDisplayIid(manualPlayTarget.pipelineIid),
            })
            : tPipeline('list.modals.manualPlay.title')}
          onCancel={closeManualPlayModal}
          width={620}
          footer={[
            <BasicModal.CancelButton key='cancel' onClick={closeManualPlayModal} disabled={manualPlaySubmitting}>
              {tPipeline('list.modals.cancel')}
            </BasicModal.CancelButton>,
            <BasicModal.ConfirmButton
              key='manual-play'
              loading={manualPlaySubmitting}
              onClick={() => void executeManualPlay()}
            >
              {tPipeline('list.modals.manualPlay.confirm')}
            </BasicModal.ConfirmButton>,
          ]}
        >
          <div className={styles.runModalBlock}>
            <div className={styles.cancelModalLine}>
              <Text strong>{tPipeline('list.modals.commit')}</Text>
              <button
                type="button"
                className={styles.tagActionButton}
                onClick={(event) => {
                  if (!manualPlayTarget) return;
                  event.stopPropagation();
                  actions.onOpenCommit(manualPlayTarget.commitSha, manualPlayTarget.refName);
                }}
              >
                <ShiTagLabel type="commit" value={manualPlayTarget?.commitSha?.slice(0, 8) || '-'} />
              </button>
              <Text>{manualPlayTarget?.commitTitle || '-'}</Text>
            </div>
          </div>

          <div className={styles.runModalBlock}>
            <div className={styles.runModalLabel}>{tPipeline('list.modals.variables.title')}</div>
            <div className={styles.runEnvHeadRow}>
              <div>{tPipeline('list.modals.variables.key')}</div>
              <div>{tPipeline('list.modals.variables.value')}</div>
              <div />
            </div>

            <div className={styles.runEnvRows}>
              {manualPlayEnvRows.map((row) => (
                <div key={row.id} className={styles.runEnvRow}>
                  <Input
                    value={row.envKey}
                    placeholder={tPipeline('list.modals.variables.keyPlaceholder')}
                    onChange={(event) => updateManualPlayEnvRow(row.id, 'envKey', event.target.value)}
                  />
                  <Input
                    value={row.envValue}
                    placeholder={tPipeline('list.modals.variables.valuePlaceholder')}
                    onChange={(event) => updateManualPlayEnvRow(row.id, 'envValue', event.target.value)}
                  />
                  <Button
                    icon={<DeleteOutlined />}
                    onClick={() => removeManualPlayEnvRow(row.id)}
                    disabled={manualPlayEnvRows.length <= 1}
                  />
                </div>
              ))}
            </div>
          </div>
        </BasicModal>

        <BasicModal
          open={!!retryTargetPipeline}
          title={retryTargetPipeline
            ? tPipeline('list.modals.retry.titleWithIid', {
              pipelineIid: toPipelineDisplayIid(retryTargetPipeline.iid),
            })
            : tPipeline('list.modals.retry.title')}
          onCancel={closeRetryPipelineModal}
          width={620}
          footer={[
            <BasicModal.CancelButton key='cancel' onClick={closeRetryPipelineModal} disabled={retrySubmitting}>
              {tPipeline('list.modals.cancel')}
            </BasicModal.CancelButton>,
            <BasicModal.ConfirmButton
              key='retry'
              loading={retrySubmitting}
              onClick={() => void executeRetryPipeline()}
            >
              {tPipeline('list.modals.retry.confirm')}
            </BasicModal.ConfirmButton>,
          ]}
        >
          <div className={styles.runModalBlock}>
            <div className={styles.cancelModalLine}>
              <Text strong>{tPipeline('list.modals.commit')}</Text>
              <button
                type="button"
                className={styles.tagActionButton}
                onClick={(event) => {
                  if (!retryTargetPipeline) return;
                  event.stopPropagation();
                  actions.onOpenCommit(retryTargetPipeline.commitSha, retryTargetPipeline.refName);
                }}
              >
                <ShiTagLabel type="commit" value={retryTargetPipeline?.commitSha?.slice(0, 8) || '-'} />
              </button>
              <Text>{retryTargetPipeline?.commitTitle || '-'}</Text>
            </div>
          </div>

          <div className={styles.runModalBlock}>
            <div className={styles.runModalLabel}>{tPipeline('list.modals.variables.title')}</div>
            <div className={styles.runEnvHeadRow}>
              <div>{tPipeline('list.modals.variables.key')}</div>
              <div>{tPipeline('list.modals.variables.value')}</div>
              <div />
            </div>

            <div className={styles.runEnvRows}>
              {retryEnvRows.map((row) => (
                <div key={row.id} className={styles.runEnvRow}>
                  <Input
                    value={row.envKey}
                    placeholder={tPipeline('list.modals.variables.keyPlaceholder')}
                    onChange={(event) => updateRetryEnvRow(row.id, 'envKey', event.target.value)}
                  />
                  <Input
                    value={row.envValue}
                    placeholder={tPipeline('list.modals.variables.valuePlaceholder')}
                    onChange={(event) => updateRetryEnvRow(row.id, 'envValue', event.target.value)}
                  />
                  <Button
                    icon={<DeleteOutlined />}
                    onClick={() => removeRetryEnvRow(row.id)}
                    disabled={retryEnvRows.length <= 1}
                  />
                </div>
              ))}
            </div>
          </div>
        </BasicModal>

        <BasicModal
          open={!!cancelTargetPipeline}
          title={cancelTargetPipeline
            ? tPipeline('list.modals.cancelPipeline.titleWithIid', {
              pipelineIid: toPipelineDisplayIid(cancelTargetPipeline.iid),
            })
            : tPipeline('list.modals.cancelPipeline.title')}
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
              {tPipeline('list.modals.close')}
            </BasicModal.CancelButton>,
            <BasicModal.ConfirmButton
              key='cancel'
                danger
                loading={cancelSubmitting}
                onClick={() => void executeCancelPipeline()}
              >
                {tPipeline('list.modals.cancelPipeline.confirm')}
            </BasicModal.ConfirmButton>,
          ]}
        >
          <div className={styles.cancelModalContent}>
            <div className={styles.cancelModalLine}>
              <Text strong>{tPipeline('list.modals.pipeline')}</Text>
              <Text>{cancelTargetPipeline ? `#${toPipelineDisplayIid(cancelTargetPipeline.iid)}` : '-'}</Text>
            </div>
            <div className={styles.cancelModalLine}>
              <Text strong>{tPipeline('list.modals.commit')}</Text>
              <button
                type="button"
                className={styles.tagActionButton}
                onClick={(event) => {
                  if (!cancelTargetPipeline) return;
                  event.stopPropagation();
                  actions.onOpenCommit(cancelTargetPipeline.commitSha, cancelTargetPipeline.refName);
                }}
              >
                <ShiTagLabel type="commit" value={cancelTargetPipeline?.commitSha?.slice(0, 8) || '-'} />
              </button>
            </div>
            <div>
              <Text>{cancelTargetPipeline?.commitTitle || '-'}</Text>
            </div>
          </div>
        </BasicModal>
      </section>
    </div>
  );
}
