'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import {
  CalendarOutlined,
  ClockCircleOutlined,
  CopyOutlined,
  DeleteOutlined,
  FieldTimeOutlined,
  ReloadOutlined,
} from '@/components/common/icons';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  type Edge,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from '@xyflow/react';
import {
  Button,
  Card,
  Empty,
  Input,
  List,
  Space,
  Spin,
  Tabs,
  Tag,
  Typography,
  message,
  theme,
} from 'antd';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { useTranslations } from 'next-intl';
import { BasicModal } from '@/components/layout';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import {
  PipelineStatusIcon,
  PipelineStatusTag,
  pipelineStatusDefaultLabelMap,
} from '@/components/pipelines/common/pipeline-status';
import BackButton from '@/components/common/back-button';
import { getRelativeTime } from '@/lib/utils/date';
import { copyToClipboard } from '@/lib/utils/clipboard';
import { formatRelativeOrDateAfterYear } from '@/lib/utils/date';
import { toPipelineDisplayIid } from '@/lib/normalizers/pipeline-route';
import {
  PIPELINE_RUNNING_REFRESH_INTERVAL_MS,
  shouldRefreshPipelineDetailWhileRunning,
} from '@/lib/pipelines/refresh-policy';
import { canPlayManualPipelineJob } from '@/lib/pipelines/manual-job-play';
import type {
  PipelineDatailActions,
  PipelineDatailLoadPayload,
  PipelineDatailVariableMap,
} from './actions';
import type {
  PipelineDatailData,
  PipelineJobStatus,
} from './types';
import styles from './pipeline-datail-screen.module.css';

const { Title, Text } = Typography;
const RETRY_REFRESH_DELAY_MS = 500;

const formatDateTimeWithSeconds = (value?: string) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const year = parsed.getFullYear();
  const month = `${parsed.getMonth() + 1}`.padStart(2, '0');
  const day = `${parsed.getDate()}`.padStart(2, '0');
  const hour = `${parsed.getHours()}`.padStart(2, '0');
  const minute = `${parsed.getMinutes()}`.padStart(2, '0');
  const second = `${parsed.getSeconds()}`.padStart(2, '0');
  return `${year}.${month}.${day} ${hour}:${minute}:${second}`;
};

const formatDuration = (value?: number) => {
  if (typeof value !== 'number') return '-';
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  if (minutes <= 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
};

const toTimeMs = (value?: string): number | null => {
  if (!value) return null;
  const parsedMs = new Date(value).getTime();
  return Number.isFinite(parsedMs) ? parsedMs : null;
};

const mergeEarlierTime = (
  current: number | null,
  candidate: number | null,
): number | null => {
  if (candidate === null) {
    return current;
  }
  if (current === null) {
    return candidate;
  }
  return Math.min(current, candidate);
};

const compareTimelineMs = (left: number | null, right: number | null) => {
  if (left === null && right === null) return 0;
  if (left === null) return 1;
  if (right === null) return -1;
  return left - right;
};

type StageGroup = {
  stage: string;
  jobs: PipelineDatailData['jobs'];
  createdAtMs: number | null;
  startedAtMs: number | null;
  firstSeenIndex: number;
};

type StageCardNodeData = {
  stage: string;
  jobs: PipelineDatailData['jobs'];
  onSelectJob: (jobId: string) => void;
};

type StageCardNodeType = Node<StageCardNodeData, 'stageCard'>;

function JobStatusTag({ status }: { status: PipelineJobStatus }) {
  return <PipelineStatusTag status={status} />;
}

function StageCardNode({ data }: NodeProps<StageCardNodeType>) {
  const tDetail = useTranslations('pipeline.detail');

  return (
    <Card
      size="small"
      title={(
        <div className={styles.stageCardHeader}>
          <Text strong>{data.stage}</Text>
          <Tag>{tDetail('jobsCountInline', { count: data.jobs.length })}</Tag>
        </div>
      )}
      className={styles.stageCard}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />

      <div className={styles.stageCardJobs}>
        {data.jobs.map((job) => (
          <button
            key={job.id}
            type="button"
            className={`nodrag nopan ${styles.stageCardJobRow}`}
            onClick={() => data.onSelectJob(job.id)}
          >
            <Space size={8} align="center">
              <PipelineStatusIcon
                status={job.status}
                title={pipelineStatusDefaultLabelMap[job.status]}
                ariaLabel={pipelineStatusDefaultLabelMap[job.status]}
              />
              <Text>{job.name}</Text>
            </Space>
            <Text className={styles.stageCardJobMeta}>
              {formatDateTimeWithSeconds(job.startedAt)} | {formatDuration(job.durationSec)}
            </Text>
          </button>
        ))}
      </div>

      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </Card>
  );
}

const nodeTypes = {
  stageCard: StageCardNode,
};

const emptyPipelineDetailData: PipelineDatailData = {
  name: '',
  pipelineIid: '',
  projectName: '',
  refName: '',
  commitSha: '',
  triggeredBy: '',
  status: 'pending',
  jobs: [],
};

type PipelineDetailScreenStyleVars = CSSProperties & {
  '--pipeline-detail-page-bg'?: string;
  '--pipeline-detail-panel-bg'?: string;
  '--pipeline-detail-surface-muted'?: string;
  '--pipeline-detail-surface-subtle'?: string;
  '--pipeline-detail-border'?: string;
  '--pipeline-detail-border-secondary'?: string;
  '--pipeline-detail-text'?: string;
  '--pipeline-detail-text-secondary'?: string;
  '--pipeline-detail-text-tertiary'?: string;
  '--pipeline-detail-primary'?: string;
  '--pipeline-detail-primary-bg'?: string;
  '--pipeline-detail-primary-bg-hover'?: string;
  '--pipeline-detail-shadow'?: string;
};

export interface PipelineDatailScreenProps {
  data?: PipelineDatailData;
  actions: PipelineDatailActions;
  loadPayload?: PipelineDatailLoadPayload;
}

export default function PipelineDatailScreen({ data, actions, loadPayload }: PipelineDatailScreenProps) {
  const { token } = theme.useToken();
  const tCommon = useTranslations('common');
  const tPipelineCommon = useTranslations('pipeline.common');
  const tDetail = useTranslations('pipeline.detail');
  const [loadedData, setLoadedData] = useState<PipelineDatailData | null>(data ?? null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(
    Boolean(!data && loadPayload && actions.onLoadDetail),
  );
  const [hasLoadError, setHasLoadError] = useState(false);
  const [pipelineActionSubmitting, setPipelineActionSubmitting] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [retryConfirmOpen, setRetryConfirmOpen] = useState(false);
  const [retryEnvRows, setRetryEnvRows] = useState<Array<{ id: string; envKey: string; envValue: string }>>([
    { id: 'retry-env-1', envKey: '', envValue: '' },
  ]);
  const [manualPlayTarget, setManualPlayTarget] = useState<{
    pipelineIid: string;
    jobId: string;
  } | null>(null);
  const [manualPlayEnvRows, setManualPlayEnvRows] = useState<Array<{ id: string; envKey: string; envValue: string }>>([
    { id: 'manual-play-env-1', envKey: '', envValue: '' },
  ]);
  const autoRefreshInFlightRef = useRef(false);
  const retryEnvRowSeqRef = useRef(2);
  const manualPlayEnvRowSeqRef = useRef(2);
  const flowInstanceRef = useRef<ReactFlowInstance<StageCardNodeType, Edge> | null>(null);
  const resolvedData = useMemo<PipelineDatailData>(
    () => loadedData ?? data ?? emptyPipelineDetailData,
    [data, loadedData],
  );
  const shouldAutoRefreshDetail = shouldRefreshPipelineDetailWhileRunning(resolvedData);
  const screenStyleVars = useMemo<PipelineDetailScreenStyleVars>(() => ({
    '--pipeline-detail-page-bg': token.colorBgLayout,
    '--pipeline-detail-panel-bg': token.colorBgContainer,
    '--pipeline-detail-surface-muted': token.colorFillAlter ?? token.colorBgElevated ?? token.colorBgContainer,
    '--pipeline-detail-surface-subtle': token.colorBgElevated ?? token.colorBgContainer,
    '--pipeline-detail-border': token.colorBorder,
    '--pipeline-detail-border-secondary': token.colorBorderSecondary ?? token.colorBorder,
    '--pipeline-detail-text': token.colorText,
    '--pipeline-detail-text-secondary': token.colorTextSecondary,
    '--pipeline-detail-text-tertiary': token.colorTextTertiary ?? token.colorTextSecondary,
    '--pipeline-detail-primary': token.colorPrimary,
    '--pipeline-detail-primary-bg': token.colorPrimaryBg,
    '--pipeline-detail-primary-bg-hover': token.colorPrimaryBgHover ?? token.colorPrimaryBg,
    '--pipeline-detail-shadow': token.boxShadowSecondary,
  }), [token]);

  useEffect(() => {
    if (!data) {
      return;
    }
    setLoadedData(data);
    setHasLoadError(false);
    setIsLoadingDetail(false);
  }, [data]);

  useEffect(() => {
    if (data || !actions.onLoadDetail || !loadPayload) {
      return;
    }

    let canceled = false;
    setLoadedData(null);
    setIsLoadingDetail(true);
    setHasLoadError(false);

    actions.onLoadDetail(loadPayload, {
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
        setIsLoadingDetail(false);
      });

    return () => {
      canceled = true;
    };
  }, [actions, data, loadPayload]);

  useEffect(() => {
    const onLoadDetail = actions.onLoadDetail;
    if (!onLoadDetail || !loadPayload || !shouldAutoRefreshDetail) {
      return;
    }

    let canceled = false;

    const pollDetail = async () => {
      if (canceled || autoRefreshInFlightRef.current || isLoadingDetail) {
        return;
      }

      autoRefreshInFlightRef.current = true;

      try {
        const nextData = await onLoadDetail(loadPayload, {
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
        // Ignore transient polling failure and keep the existing detail state.
      } finally {
        autoRefreshInFlightRef.current = false;
      }
    };

    const intervalId = window.setInterval(() => {
      void pollDetail();
    }, PIPELINE_RUNNING_REFRESH_INTERVAL_MS);

    return () => {
      canceled = true;
      window.clearInterval(intervalId);
    };
  }, [actions.onLoadDetail, isLoadingDetail, loadPayload, shouldAutoRefreshDetail]);

  const stageGroups = useMemo<StageGroup[]>(() => {
    const stageMap = new Map<string, StageGroup>();
    let nextSeenIndex = 0;

    resolvedData.jobs.forEach((job) => {
      const createdAtMs = toTimeMs(job.createdAt);
      const startedAtMs = toTimeMs(job.startedAt);
      const existing = stageMap.get(job.stage);
      if (existing) {
        existing.jobs.push(job);
        existing.createdAtMs = mergeEarlierTime(existing.createdAtMs, createdAtMs);
        existing.startedAtMs = mergeEarlierTime(existing.startedAtMs, startedAtMs);
        return;
      }

      stageMap.set(job.stage, {
        stage: job.stage,
        jobs: [job],
        createdAtMs,
        startedAtMs,
        firstSeenIndex: nextSeenIndex,
      });
      nextSeenIndex += 1;
    });

    return Array.from(stageMap.values())
      .sort((left, right) => {
        const byCreatedAt = compareTimelineMs(left.createdAtMs, right.createdAtMs);
        if (byCreatedAt !== 0) {
          return byCreatedAt;
        }

        const byStartedAt = compareTimelineMs(left.startedAtMs, right.startedAtMs);
        if (byStartedAt !== 0) {
          return byStartedAt;
        }

        return left.firstSeenIndex - right.firstSeenIndex;
      });
  }, [resolvedData.jobs]);

  const handleSelectJob = useCallback((jobId: string) => {
    const selectedJob = resolvedData.jobs.find((job) => job.id === jobId);
    if (canPlayManualPipelineJob({
      selectedJobStatus: selectedJob?.status,
    })) {
      setManualPlayTarget({
        pipelineIid: resolvedData.pipelineIid,
        jobId,
      });
      setManualPlayEnvRows([{ id: 'manual-play-env-1', envKey: '', envValue: '' }]);
      manualPlayEnvRowSeqRef.current = 2;
      return;
    }

    actions.onSelectJob(jobId);
  }, [actions, resolvedData.jobs, resolvedData.pipelineIid]);

  const flowElements = useMemo(() => {
    const nodes: StageCardNodeType[] = [];
    const edges: Edge[] = [];

    const stageXGap = 380;
    const stageY = 80;

    stageGroups.forEach((group, stageIndex) => {
      const stageNodeId = `stage::${stageIndex}::${group.stage}`;
      const stageX = stageIndex * stageXGap;

      nodes.push({
        id: stageNodeId,
        type: 'stageCard',
        position: { x: stageX, y: stageY },
        data: {
          stage: group.stage,
          jobs: group.jobs,
          onSelectJob: handleSelectJob,
        },
        className: 'stage-flow-node',
        style: {
          width: 340,
        },
      });

      if (stageIndex > 0) {
        const prevStageId = `stage::${stageIndex - 1}::${stageGroups[stageIndex - 1].stage}`;
        edges.push({
          id: `edge::stage::${stageIndex - 1}-${stageIndex}`,
          source: prevStageId,
          target: stageNodeId,
          type: 'smoothstep',
          markerEnd: { type: MarkerType.ArrowClosed },
          style: { stroke: token.colorBorderSecondary ?? token.colorBorder },
        });
      }
    });

    return { nodes, edges };
  }, [handleSelectJob, stageGroups, token.colorBorder, token.colorBorderSecondary]);

  const flowFitKey = useMemo(() => {
    return stageGroups
      .map((group) => `${group.stage}:${group.jobs.length}`)
      .join('|');
  }, [stageGroups]);

  const fitFlowToViewport = useCallback(() => {
    const flow = flowInstanceRef.current;
    if (!flow) return;

    flow.fitView({
      padding: 0.24,
      minZoom: 0.02,
      maxZoom: 1,
    });
  }, []);

  const handleFlowInit = useCallback((instance: ReactFlowInstance<StageCardNodeType, Edge>) => {
    flowInstanceRef.current = instance;
    fitFlowToViewport();
    requestAnimationFrame(() => {
      fitFlowToViewport();
    });
  }, [fitFlowToViewport]);

  useEffect(() => {
    const timeoutIds = [
      window.setTimeout(() => fitFlowToViewport(), 0),
      window.setTimeout(() => fitFlowToViewport(), 80),
      window.setTimeout(() => fitFlowToViewport(), 220),
    ];

    return () => timeoutIds.forEach((id) => window.clearTimeout(id));
  }, [fitFlowToViewport, flowFitKey]);

  useEffect(() => {
    let resizeTimeoutId: number | undefined;
    const onResize = () => {
      if (resizeTimeoutId) {
        window.clearTimeout(resizeTimeoutId);
      }
      resizeTimeoutId = window.setTimeout(() => fitFlowToViewport(), 120);
    };

    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (resizeTimeoutId) {
        window.clearTimeout(resizeTimeoutId);
      }
    };
  }, [fitFlowToViewport]);

  const handleRetryLoadDetail = async () => {
    if (!actions.onLoadDetail || !loadPayload || isLoadingDetail) {
      return;
    }

    setIsLoadingDetail(true);
    setHasLoadError(false);
    try {
      const nextData = await actions.onLoadDetail(loadPayload, {
        onUpdate: setLoadedData,
        onComplete: setLoadedData,
      });
      if (nextData) {
        setLoadedData(nextData);
      }
    } catch {
      setHasLoadError(true);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const canRenderPipelineAction = Boolean(
    resolvedData.pipelineIid
    && !isLoadingDetail
    && !hasLoadError,
  );
  const supportsPipelineActions = resolvedData.supportsPipelineActions !== false;
  const canShowRerunAction = canRenderPipelineAction
    && supportsPipelineActions
    && (
      resolvedData.status === 'failed'
      || resolvedData.status === 'canceled'
      || resolvedData.status === 'manual'
    );
  const canShowCancelAction = canRenderPipelineAction
    && supportsPipelineActions
    && (resolvedData.status === 'running' || resolvedData.status === 'pending');

  const updatePipelineStateAfterRetry = useCallback(() => {
    const nowIso = new Date().toISOString();
    setLoadedData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: 'running',
        startedAt: prev.startedAt ?? nowIso,
        finishedAt: undefined,
        jobs: prev.jobs.map((job) => (
          job.status === 'failed' || job.status === 'canceled' || job.status === 'manual'
            ? { ...job, status: 'running', finishedAt: undefined }
            : job
        )),
      };
    });
  }, []);

  const updatePipelineStateAfterCancel = useCallback(() => {
    const nowIso = new Date().toISOString();
    setLoadedData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: 'canceled',
        finishedAt: prev.finishedAt ?? nowIso,
        jobs: prev.jobs.map((job) => (
          job.status === 'running' || job.status === 'pending'
            ? { ...job, status: 'canceled', finishedAt: job.finishedAt ?? nowIso }
            : job
        )),
      };
    });
  }, []);

  const executeRetryPipeline = async () => {
    if (pipelineActionSubmitting) return;

    setPipelineActionSubmitting(true);
    try {
      await actions.onRetryPipeline({ pipelineIid: resolvedData.pipelineIid });
      updatePipelineStateAfterRetry();
      void message.success(
        tDetail('messages.retryPipelineSuccess', { pipelineIid: toPipelineDisplayIid(resolvedData.pipelineIid) }),
      );
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_REFRESH_DELAY_MS));
      await handleRetryLoadDetail();
    } catch {
      void message.error(tDetail('messages.retryPipelineFailed'));
    } finally {
      setPipelineActionSubmitting(false);
    }
  };

  const executeRetryPipelineWithVariables = async (variables?: PipelineDatailVariableMap) => {
    if (pipelineActionSubmitting) return;

    setPipelineActionSubmitting(true);
    try {
      await actions.onRetryPipeline({
        pipelineIid: resolvedData.pipelineIid,
        variables,
      });
      setRetryConfirmOpen(false);
      updatePipelineStateAfterRetry();
      void message.success(
        tDetail('messages.retryPipelineSuccess', { pipelineIid: toPipelineDisplayIid(resolvedData.pipelineIid) }),
      );
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_REFRESH_DELAY_MS));
      await handleRetryLoadDetail();
    } catch {
      void message.error(tDetail('messages.retryPipelineFailed'));
    } finally {
      setPipelineActionSubmitting(false);
    }
  };

  const executeCancelPipeline = async () => {
    if (pipelineActionSubmitting) return;

    setPipelineActionSubmitting(true);
    try {
      await actions.onCancelPipeline(resolvedData.pipelineIid);
      setCancelConfirmOpen(false);
      updatePipelineStateAfterCancel();
      void message.success(
        tDetail('messages.cancelPipelineSuccess', { pipelineIid: toPipelineDisplayIid(resolvedData.pipelineIid) }),
      );
    } catch {
      void message.error(tDetail('messages.cancelPipelineFailed'));
    } finally {
      setPipelineActionSubmitting(false);
    }
  };

  const copyCommitSha = async () => {
    const ok = await copyToClipboard(resolvedData.commitSha);
    if (ok) {
      void message.success(tPipelineCommon('messages.copyCommitSuccess'));
    } else {
      void message.error(tPipelineCommon('messages.copyCommitFailed'));
    }
  };

  const handleOpenBranchTag = (event: MouseEvent<HTMLButtonElement>, branchName: string) => {
    event.stopPropagation();
    actions.onOpenBranch(branchName);
  };

  const handleOpenCommitTag = (
    event: MouseEvent<HTMLButtonElement>,
    commitSha: string,
    branchName?: string,
  ) => {
    event.stopPropagation();
    actions.onOpenCommit(commitSha, branchName);
  };

  const executeManualPlay = async () => {
    if (!manualPlayTarget || pipelineActionSubmitting) return;

    setPipelineActionSubmitting(true);
    try {
      await actions.onPlayManualJob({
        pipelineIid: manualPlayTarget.pipelineIid,
        jobId: manualPlayTarget.jobId,
        variables: toVariableMap(manualPlayEnvRows),
      });
      setManualPlayTarget(null);
      void message.success(
        tDetail('messages.manualPlaySuccess', {
          pipelineIid: toPipelineDisplayIid(manualPlayTarget.pipelineIid),
        }),
      );
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_REFRESH_DELAY_MS));
      await handleRetryLoadDetail();
    } catch {
      void message.error(tDetail('messages.manualPlayFailed'));
    } finally {
      setPipelineActionSubmitting(false);
    }
  };

  const openRetryPipelineModal = () => {
    setRetryEnvRows([{ id: 'retry-env-1', envKey: '', envValue: '' }]);
    retryEnvRowSeqRef.current = 2;
    setRetryConfirmOpen(true);
  };

  const closeRetryPipelineModal = () => {
    if (pipelineActionSubmitting) return;
    setRetryConfirmOpen(false);
  };

  const closeManualPlayModal = () => {
    if (pipelineActionSubmitting) return;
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
        const nextId = `retry-env-${retryEnvRowSeqRef.current}`;
        retryEnvRowSeqRef.current += 1;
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

  const toVariableMap = (rows: Array<{ envKey: string; envValue: string }>) => (
    rows.reduce<Record<string, string>>((acc, row) => {
      const key = row.envKey.trim();
      if (!key) {
        return acc;
      }
      acc[key] = row.envValue;
      return acc;
    }, {})
  );

  const resolveRetryVariableInputRequirement = async () => {
    if (resolvedData.requiresVariableInput !== undefined) {
      return resolvedData.requiresVariableInput;
    }

    if (!actions.onShouldPromptRetryVariables) {
      return false;
    }

    try {
      return await actions.onShouldPromptRetryVariables(resolvedData.pipelineIid);
    } catch {
      return false;
    }
  };

  const handleRetryPipelineAction = async () => {
    const shouldPromptVariableInput = await resolveRetryVariableInputRequirement();
    if (shouldPromptVariableInput) {
      openRetryPipelineModal();
      return;
    }

    await executeRetryPipeline();
  };

  const pipelineTab = (
    <div className={styles.tabPane}>
      {stageGroups.length === 0 ? (
        <Empty image={(<RepositoryEmptyStateImage />)} description={tDetail('empty.noStageData')} />
      ) : (
        <div className={styles.flowCanvas}>
          <ReactFlow
            nodes={flowElements.nodes}
            edges={flowElements.edges}
            nodeTypes={nodeTypes}
            minZoom={0.02}
            nodesConnectable={false}
            onInit={handleFlowInit}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={16} color={token.colorBorderSecondary ?? token.colorBorder} />
            <Controls />
          </ReactFlow>
        </div>
      )}
    </div>
  );

  const jobsTab = (
    <div className={styles.tabPane}>
      {resolvedData.jobs.length === 0 ? (
        <Empty image={(<RepositoryEmptyStateImage />)} description={tDetail('empty.noJobs')} />
      ) : (
        <div className={styles.jobsTable}>
          <div className={styles.jobsHeader}>
            <Text strong>{tDetail('jobsTable.status')}</Text>
            <Text strong>{tDetail('jobsTable.info')}</Text>
            <Text strong>{tDetail('jobsTable.stage')}</Text>
          </div>

          <List
            dataSource={resolvedData.jobs}
            renderItem={(job) => (
              <List.Item className={styles.jobListItem}>
                <div
                  className={styles.jobsRow}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectJob(job.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      handleSelectJob(job.id);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={styles.jobsColStatus}>
                    <div className={`${styles.jobsCellLine} ${styles.jobsStatusLine}`}>
                      <JobStatusTag status={job.status} />
                    </div>
                    <div className={styles.jobsCellLine}>
                      <Space size={6}>
                        <FieldTimeOutlined className={styles.jobsMetaIcon} />
                        <Text>{formatDuration(job.durationSec)}</Text>
                      </Space>
                    </div>
                    <div className={styles.jobsCellLine}>
                      <Space size={6}>
                        <CalendarOutlined className={styles.jobsMetaIcon} />
                        <Text>{getRelativeTime(job.startedAt ?? '', tCommon)}</Text>
                      </Space>
                    </div>
                  </div>

                  <div className={styles.jobsColInfo}>
                    <div className={styles.jobsCellLine}>
                      <Text strong>{job.name}</Text>
                    </div>
                    <div className={styles.jobsCellLine}>
                      <Space size={6} wrap>
                        <button
                          type="button"
                          className={styles.tagActionButton}
                          onClick={(event) => handleOpenBranchTag(event, resolvedData.refName)}
                        >
                          <ShiTagLabel
                            type="branch_single"
                            value={resolvedData.refName || '-'}
                            className={styles.jobsInfoLabel}
                          />
                        </button>
                        <button
                          type="button"
                          className={styles.tagActionButton}
                          onClick={(event) => handleOpenCommitTag(event, resolvedData.commitSha, resolvedData.refName)}
                        >
                          <ShiTagLabel
                            type="commit"
                            value={resolvedData.commitSha ? resolvedData.commitSha.slice(0, 8) : '-'}
                            className={styles.jobsInfoLabel}
                          />
                        </button>
                      </Space>
                    </div>
                    <div className={styles.jobsCellLine}>
                      <span className={styles.jobsLinePlaceholder} />
                    </div>
                  </div>

                  <div className={styles.jobsColStage}>
                    <div className={styles.jobsCellLine}>
                      <span className={styles.jobsLinePlaceholder} />
                    </div>
                    <div className={styles.jobsCellLine}>
                      <Text className={styles.jobsStageName}>{job.stage}</Text>
                    </div>
                    <div className={styles.jobsCellLine}>
                      <span className={styles.jobsLinePlaceholder} />
                    </div>
                  </div>
                </div>
              </List.Item>
            )}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className={styles.screen} style={screenStyleVars}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div className={styles.panelHeaderInner}>
            <Space direction="vertical" size={10} className={styles.headerStack}>
              <div className={styles.titleRow}>
                <BackButton
                  ariaLabel={tCommon('back')}
                  onClick={() => actions.onBackToList()}
                />
                <Title level={4} className={styles.title}>
                  {resolvedData.name}
                </Title>
              </div>

              <Space wrap size={10}>
                <JobStatusTag status={resolvedData.status} />
                <Text>{formatRelativeOrDateAfterYear(resolvedData.startedAt, tCommon)}</Text>
              </Space>

              <Space size={6} className={`${styles.metaLine} ${styles.metaCommitLine}`}>
                <Text strong>{tDetail('labels.commit')}</Text>
                <button
                  type="button"
                  className={styles.tagActionButton}
                  onClick={(event) => handleOpenCommitTag(event, resolvedData.commitSha, resolvedData.refName)}
                >
                  <ShiTagLabel
                    type="commit"
                    value={resolvedData.commitSha ? resolvedData.commitSha.slice(0, 8) : '-'}
                    className={styles.metaInfoLabel}
                  />
                </button>
                <Button type="text" size="small" icon={<CopyOutlined />} onClick={() => void copyCommitSha()} />
                {resolvedData.commitTitle ? (
                  <Text className={styles.metaCommitTitle}>{resolvedData.commitTitle}</Text>
                ) : null}
              </Space>

              <Space size={6} className={styles.metaLine}>
                <Text strong>{tDetail('labels.targetBranch')}</Text>
                <button
                  type="button"
                  className={styles.tagActionButton}
                  onClick={(event) => handleOpenBranchTag(event, resolvedData.refName)}
                >
                  <ShiTagLabel
                    type="branch_single"
                    value={resolvedData.refName || '-'}
                    className={styles.metaInfoLabel}
                  />
                </button>
              </Space>

              <Space size={6} className={styles.metaLine}>
                <Text>{tDetail('meta.jobsCount', { count: resolvedData.jobs.length })}</Text>
                <ClockCircleOutlined />
                <Text>{formatDuration(resolvedData.totalDurationSec)}</Text>
                <FieldTimeOutlined />
                <Text>{formatDuration(resolvedData.jobDurationSec ?? resolvedData.durationSec)}</Text>
              </Space>
            </Space>

            {canShowRerunAction || canShowCancelAction ? (
              <div className={styles.headerActionWrap}>
                <Space size={8}>
                  {canShowRerunAction ? (
                    <Button
                      icon={<ReloadOutlined />}
                      loading={pipelineActionSubmitting}
                      onClick={() => void handleRetryPipelineAction()}
                    >
                      {tDetail('actions.rerun')}
                    </Button>
                  ) : null}

                  {canShowCancelAction ? (
                    <Button
                      danger
                      loading={pipelineActionSubmitting}
                      onClick={() => setCancelConfirmOpen(true)}
                    >
                      {tDetail('actions.cancelRun')}
                    </Button>
                  ) : null}
                </Space>
              </div>
            ) : null}
          </div>
        </div>

        <div className={styles.panelContent}>
          {isLoadingDetail ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
              <Spin size="large" />
            </div>
          ) : hasLoadError ? (
            <Empty image={(<RepositoryEmptyStateImage />)} description={tDetail('messages.loadFailed')}>
              <Button onClick={() => void handleRetryLoadDetail()}>
                {tCommon('retry')}
              </Button>
            </Empty>
          ) : (
            <Tabs
              className={styles.mainTabs}
              defaultActiveKey="pipeline"
              items={[
                {
                  key: 'pipeline',
                  label: tDetail('tabs.pipeline'),
                  children: pipelineTab,
                },
                {
                  key: 'jobs',
                  label: (
                    <Space size={6}>
                      <span>{tDetail('tabs.jobs')}</span>
                      <Tag className={styles.tabCountTag}>{resolvedData.jobs.length}</Tag>
                    </Space>
                  ),
                  children: jobsTab,
                },
              ]}
            />
          )}
        </div>
      </section>

      <BasicModal
        open={!!manualPlayTarget}
        title={manualPlayTarget
          ? tDetail('modals.manualPlay.titleWithIid', {
            pipelineIid: toPipelineDisplayIid(manualPlayTarget.pipelineIid),
          })
          : tDetail('modals.manualPlay.title')}
        onCancel={closeManualPlayModal}
        width={620}
        footer={[
          <BasicModal.CancelButton
            key='cancel'
            onClick={closeManualPlayModal}
            disabled={pipelineActionSubmitting}
          >
            {tDetail('modals.cancel')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton
            key='manual-play'
            loading={pipelineActionSubmitting}
            onClick={() => void executeManualPlay()}
          >
            {tDetail('modals.manualPlay.confirm')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        <div className={styles.runModalBlock}>
          <div className={styles.cancelModalLine}>
            <Text strong>{tDetail('modals.commit')}</Text>
            <button
              type="button"
              className={styles.tagActionButton}
              onClick={(event) => handleOpenCommitTag(event, resolvedData.commitSha, resolvedData.refName)}
            >
              <ShiTagLabel type="commit" value={resolvedData.commitSha?.slice(0, 8) || '-'} />
            </button>
            <Text>{resolvedData.commitTitle || '-'}</Text>
          </div>
        </div>

        <div className={styles.runModalBlock}>
          <div className={styles.runModalLabel}>{tDetail('modals.variables.title')}</div>
          <div className={styles.runEnvHeadRow}>
            <div>{tDetail('modals.variables.key')}</div>
            <div>{tDetail('modals.variables.value')}</div>
            <div />
          </div>

          <div className={styles.runEnvRows}>
            {manualPlayEnvRows.map((row) => (
              <div key={row.id} className={styles.runEnvRow}>
                <Input
                  value={row.envKey}
                  placeholder={tDetail('modals.variables.keyPlaceholder')}
                  onChange={(event) => updateManualPlayEnvRow(row.id, 'envKey', event.target.value)}
                />
                <Input
                  value={row.envValue}
                  placeholder={tDetail('modals.variables.valuePlaceholder')}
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
        open={retryConfirmOpen}
        title={tDetail('modals.retry.titleWithIid', { pipelineIid: toPipelineDisplayIid(resolvedData.pipelineIid) })}
        onCancel={closeRetryPipelineModal}
        width={620}
        footer={[
          <BasicModal.CancelButton
            key='cancel'
            onClick={closeRetryPipelineModal}
            disabled={pipelineActionSubmitting}
          >
            {tDetail('modals.cancel')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton
            key='retry'
            loading={pipelineActionSubmitting}
            onClick={() => void executeRetryPipelineWithVariables(toVariableMap(retryEnvRows))}
          >
            {tDetail('modals.retry.confirm')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        <div className={styles.runModalBlock}>
          <div className={styles.cancelModalLine}>
            <Text strong>{tDetail('modals.commit')}</Text>
            <button
              type="button"
              className={styles.tagActionButton}
              onClick={(event) => handleOpenCommitTag(event, resolvedData.commitSha, resolvedData.refName)}
            >
              <ShiTagLabel type="commit" value={resolvedData.commitSha?.slice(0, 8) || '-'} />
            </button>
            <Text>{resolvedData.commitTitle || '-'}</Text>
          </div>
        </div>

        <div className={styles.runModalBlock}>
          <div className={styles.runModalLabel}>{tDetail('modals.variables.title')}</div>
          <div className={styles.runEnvHeadRow}>
            <div>{tDetail('modals.variables.key')}</div>
            <div>{tDetail('modals.variables.value')}</div>
            <div />
          </div>

          <div className={styles.runEnvRows}>
            {retryEnvRows.map((row) => (
              <div key={row.id} className={styles.runEnvRow}>
                <Input
                  value={row.envKey}
                  placeholder={tDetail('modals.variables.keyPlaceholder')}
                  onChange={(event) => updateRetryEnvRow(row.id, 'envKey', event.target.value)}
                />
                <Input
                  value={row.envValue}
                  placeholder={tDetail('modals.variables.valuePlaceholder')}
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
        open={cancelConfirmOpen}
        title={tDetail('cancelConfirm.title', { pipelineIid: toPipelineDisplayIid(resolvedData.pipelineIid) })}
        onCancel={() => {
          if (pipelineActionSubmitting) return;
          setCancelConfirmOpen(false);
        }}
        footer={[
          <BasicModal.CancelButton
            key='close'
            onClick={() => setCancelConfirmOpen(false)}
            disabled={pipelineActionSubmitting}
          >
            {tDetail('cancelConfirm.close')}
          </BasicModal.CancelButton>,
          <BasicModal.ConfirmButton
            key='confirm'
            danger
            loading={pipelineActionSubmitting}
            onClick={() => void executeCancelPipeline()}
          >
            {tDetail('cancelConfirm.confirm')}
          </BasicModal.ConfirmButton>,
        ]}
      >
        <Text>{tDetail('cancelConfirm.description')}</Text>
      </BasicModal>
    </div>
  );
}
