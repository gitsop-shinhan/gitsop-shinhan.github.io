'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CodeOutlined,
  CheckOutlined,
  CopyOutlined,
  DownOutlined,
  SearchOutlined,
  UpOutlined,
  VerticalAlignBottomOutlined,
  VerticalAlignTopOutlined,
} from '@/components/common/icons';
import { App, Button, Card, Empty, Input, Select, Space, Spin, Typography, theme } from 'antd';
import { useTranslations } from 'next-intl';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { getRelativeTime } from '@/lib/utils/date';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import BackButton from '@/components/common/back-button';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import {
  PipelineStatusIcon,
  PipelineStatusTag,
  pipelineStatusDefaultLabelMap,
} from '@/components/pipelines/common/pipeline-status';
import { copyToClipboard } from '@/lib/utils/clipboard';
import {
  PIPELINE_RUNNING_REFRESH_INTERVAL_MS,
  shouldRefreshPipelineJobLogWhileRunning,
} from '@/lib/pipelines/refresh-policy';
import darkFigmaTokens from '@/lib/theme/figmaTokens.dark.json';
import { toPipelineDisplayIid } from '@/lib/normalizers/pipeline-route';
import type { PipelineJobLogActions, PipelineJobLogLoadPayload } from './actions';
import type { PipelineJobLogData, PipelineJobLogStatus } from './types';
import styles from './pipeline-job-log-screen.module.css';

const { Title, Text } = Typography;

const ANSI_PATTERN = /\x1b\[[0-?]*[ -/]*[@-~]/g;

type AnsiState = {
  fg?: string;
  bg?: string;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
};

type AnsiChunk = {
  text: string;
  style: CSSProperties;
};

type SearchMatch = {
  lineIndex: number;
};

const ANSI_COLOR_TABLE = [
  '#1f1f1f', '#ff4d4f', '#73d13d', '#faad14', '#1677ff', '#b37feb', '#13c2c2', '#f0f0f0',
  '#434343', '#ff7875', '#95de64', '#ffd666', '#69b1ff', '#d3adf7', '#5cdbd3', '#ffffff',
];

const stripAnsi = (input: string) => input.replace(ANSI_PATTERN, '');

const formatRawVisibleText = (input: string) => input.replace(/\x1b/g, '\\x1b');

const normalizeGitlabTraceLog = (input: string) => {
  if (!input) return '';

  let normalized = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // GitLab trace folding markers are not user-facing logs.
  normalized = normalized
    .replace(/section_start:[^\n]*(?:\n|$)/g, '')
    .replace(/section_end:[^\n]*(?:\n|$)/g, '');

  // Erase-line token from GitLab traces.
  normalized = normalized
    .replace(/\x1b\[(?:\d{1,3})?K/g, '')
    .replace(/\[(?:\d{1,3})?K/g, (token, offset, source) => {
      const prevChar = offset > 0 ? source[offset - 1] : '';
      return prevChar === '\x1b' ? token : '';
    });

  // Recover bare SGR codes like [36;1m, [0;m when ESC is omitted.
  normalized = normalized.replace(
    /\[([0-9;]{1,32})m/g,
    (token, codes, offset, source: string) => {
      const prevChar = offset > 0 ? source[offset - 1] : '';
      return prevChar === '\x1b' ? token : `\x1b[${codes}m`;
    },
  );

  return normalized;
};

const clampByte = (value: number) => Math.max(0, Math.min(255, value));

const byteToHex = (value: number) => clampByte(value).toString(16).padStart(2, '0');

const rgbToHex = (r: number, g: number, b: number) => `#${byteToHex(r)}${byteToHex(g)}${byteToHex(b)}`;

const ansi256ToHex = (index: number) => {
  if (index >= 0 && index <= 15) return ANSI_COLOR_TABLE[index];

  if (index >= 232 && index <= 255) {
    const gray = Math.round(((index - 232) / 23) * 255);
    return rgbToHex(gray, gray, gray);
  }

  if (index >= 16 && index <= 231) {
    const offset = index - 16;
    const r = Math.floor(offset / 36);
    const g = Math.floor((offset % 36) / 6);
    const b = offset % 6;
    const cube = [0, 95, 135, 175, 215, 255];
    return rgbToHex(cube[r], cube[g], cube[b]);
  }

  return undefined;
};

const parseSgrCodes = (codeText: string): number[] => {
  if (!codeText) return [0];
  const parsed = codeText
    .split(';')
    .map((token) => (token === '' ? 0 : Number(token)))
    .filter((value) => Number.isFinite(value));

  return parsed.length > 0 ? parsed : [0];
};

const applySgrCodes = (current: AnsiState, codes: number[]): AnsiState => {
  let next: AnsiState = { ...current };
  let index = 0;

  while (index < codes.length) {
    const code = codes[index];

    if (code === 0) {
      next = {};
      index += 1;
      continue;
    }

    if (code === 1) {
      next.bold = true;
      index += 1;
      continue;
    }

    if (code === 2) {
      next.dim = true;
      index += 1;
      continue;
    }

    if (code === 3) {
      next.italic = true;
      index += 1;
      continue;
    }

    if (code === 4) {
      next.underline = true;
      index += 1;
      continue;
    }

    if (code === 9) {
      next.strikethrough = true;
      index += 1;
      continue;
    }

    if (code === 22) {
      next.bold = false;
      next.dim = false;
      index += 1;
      continue;
    }

    if (code === 23) {
      next.italic = false;
      index += 1;
      continue;
    }

    if (code === 24) {
      next.underline = false;
      index += 1;
      continue;
    }

    if (code === 29) {
      next.strikethrough = false;
      index += 1;
      continue;
    }

    if (code >= 30 && code <= 37) {
      next.fg = ANSI_COLOR_TABLE[code - 30];
      index += 1;
      continue;
    }

    if (code >= 90 && code <= 97) {
      next.fg = ANSI_COLOR_TABLE[8 + (code - 90)];
      index += 1;
      continue;
    }

    if (code === 39) {
      next.fg = undefined;
      index += 1;
      continue;
    }

    if (code >= 40 && code <= 47) {
      next.bg = ANSI_COLOR_TABLE[code - 40];
      index += 1;
      continue;
    }

    if (code >= 100 && code <= 107) {
      next.bg = ANSI_COLOR_TABLE[8 + (code - 100)];
      index += 1;
      continue;
    }

    if (code === 49) {
      next.bg = undefined;
      index += 1;
      continue;
    }

    if (code === 38 || code === 48) {
      const isForeground = code === 38;
      const mode = codes[index + 1];

      if (mode === 5) {
        const paletteCode = codes[index + 2];
        const color = Number.isInteger(paletteCode) ? ansi256ToHex(paletteCode) : undefined;
        if (color) {
          if (isForeground) next.fg = color;
          else next.bg = color;
        }
        index += 3;
        continue;
      }

      if (mode === 2) {
        const r = codes[index + 2];
        const g = codes[index + 3];
        const b = codes[index + 4];
        if (Number.isInteger(r) && Number.isInteger(g) && Number.isInteger(b)) {
          const color = rgbToHex(r, g, b);
          if (isForeground) next.fg = color;
          else next.bg = color;
        }
        index += 5;
        continue;
      }
    }

    index += 1;
  }

  return next;
};

const buildChunkStyle = (state: AnsiState): CSSProperties => {
  const textDecorations: string[] = [];
  if (state.underline) textDecorations.push('underline');
  if (state.strikethrough) textDecorations.push('line-through');

  const style: CSSProperties = {};
  if (state.fg) style.color = state.fg;
  if (state.bg) style.backgroundColor = state.bg;
  if (state.bold) style.fontWeight = 700;
  if (state.dim) style.opacity = 0.75;
  if (state.italic) style.fontStyle = 'italic';
  if (textDecorations.length > 0) style.textDecoration = textDecorations.join(' ');
  return style;
};

const parseAnsiText = (input: string): AnsiChunk[] => {
  const pattern = /\x1b\[([0-9;]*)m/g;
  const chunks: AnsiChunk[] = [];
  let cursor = 0;
  let state: AnsiState = {};
  let match = pattern.exec(input);

  while (match) {
    const fullCode = match[0];
    const codeText = match[1] || '';
    const matchStart = match.index;

    if (matchStart > cursor) {
      chunks.push({
        text: input.slice(cursor, matchStart),
        style: buildChunkStyle(state),
      });
    }

    state = applySgrCodes(state, parseSgrCodes(codeText));
    cursor = matchStart + fullCode.length;
    match = pattern.exec(input);
  }

  if (cursor < input.length) {
    chunks.push({
      text: input.slice(cursor),
      style: buildChunkStyle(state),
    });
  }

  return chunks;
};

const formatDurationLargest = (
  durationSec: number | undefined,
  t: (key: string, values?: Record<string, string | number | Date>) => string
) => {
  if (typeof durationSec !== 'number') return '-';

  const hours = Math.floor(durationSec / 3600);
  if (hours > 0) return t('time.hours', { count: hours });

  const minutes = Math.floor(durationSec / 60);
  if (minutes > 0) return t('time.minutes', { count: minutes });

  const seconds = durationSec % 60;
  return t('time.seconds', { count: seconds });
};

function JobStatusIcon({ status }: { status: PipelineJobLogStatus }) {
  const label = pipelineStatusDefaultLabelMap[status];
  return <PipelineStatusIcon status={status} title={label} ariaLabel={label} />;
}

function JobStatusTag({ status }: { status: PipelineJobLogStatus }) {
  return <PipelineStatusTag status={status} />;
}

const emptyPipelineJobLogData: PipelineJobLogData = {
  pipelineIid: '',
  pipelineName: '',
  jobId: '',
  jobName: '',
  status: 'pending',
  stageName: '',
  branchName: '',
  commitSha: '',
  source: 'manual',
  stages: [],
  rawLog: '',
};

type PipelineJobLogScreenStyleVars = CSSProperties & {
  '--pipeline-job-log-page-bg'?: string;
  '--pipeline-job-log-panel-bg'?: string;
  '--pipeline-job-log-surface-muted'?: string;
  '--pipeline-job-log-surface-subtle'?: string;
  '--pipeline-job-log-border'?: string;
  '--pipeline-job-log-border-secondary'?: string;
  '--pipeline-job-log-text'?: string;
  '--pipeline-job-log-text-secondary'?: string;
  '--pipeline-job-log-text-tertiary'?: string;
  '--pipeline-job-log-primary'?: string;
  '--pipeline-job-log-primary-bg'?: string;
  '--pipeline-job-log-primary-bg-hover'?: string;
  '--pipeline-job-log-terminal-bg'?: string;
  '--pipeline-job-log-terminal-text'?: string;
  '--pipeline-job-log-terminal-text-secondary'?: string;
  '--pipeline-job-log-terminal-highlight'?: string;
};

export interface PipelineJobLogScreenProps {
  data?: PipelineJobLogData;
  actions: PipelineJobLogActions;
  loadPayload?: PipelineJobLogLoadPayload;
}

export default function PipelineJobLogScreen({ data, actions, loadPayload }: PipelineJobLogScreenProps) {
  const { message } = App.useApp();
  const { token } = theme.useToken();
  const tCommon = useTranslations('pipeline.common');
  const tJobLog = useTranslations('pipeline.jobLog');
  const tCommonDate = useTranslations('common');

  const logViewportRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const pollingInFlightRef = useRef(false);

  const [isRawView, setIsRawView] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(-1);
  const [loadedData, setLoadedData] = useState<PipelineJobLogData | null>(data ?? null);
  const [isLoadingJobLog, setIsLoadingJobLog] = useState(
    Boolean(!data && loadPayload && actions.onLoadJobLog),
  );
  const [hasLoadError, setHasLoadError] = useState(false);
  const resolvedData = useMemo<PipelineJobLogData>(
    () => loadedData ?? data ?? emptyPipelineJobLogData,
    [data, loadedData],
  );
  const shouldAutoRefreshJobLog = shouldRefreshPipelineJobLogWhileRunning(resolvedData);
  const screenStyleVars = useMemo<PipelineJobLogScreenStyleVars>(() => ({
    '--pipeline-job-log-page-bg': token.colorBgLayout,
    '--pipeline-job-log-panel-bg': token.colorBgContainer,
    '--pipeline-job-log-surface-muted': token.colorFillAlter ?? token.colorBgElevated ?? token.colorBgContainer,
    '--pipeline-job-log-surface-subtle': token.colorBgElevated ?? token.colorBgContainer,
    '--pipeline-job-log-border': token.colorBorder,
    '--pipeline-job-log-border-secondary': token.colorBorderSecondary ?? token.colorBorder,
    '--pipeline-job-log-text': token.colorText,
    '--pipeline-job-log-text-secondary': token.colorTextSecondary,
    '--pipeline-job-log-text-tertiary': token.colorTextTertiary ?? token.colorTextSecondary,
    '--pipeline-job-log-primary': token.colorPrimary,
    '--pipeline-job-log-primary-bg': token.colorPrimaryBg,
    '--pipeline-job-log-primary-bg-hover': token.colorPrimaryBgHover ?? token.colorPrimaryBg,
    '--pipeline-job-log-terminal-bg': darkFigmaTokens.token.colorBgBase,
    '--pipeline-job-log-terminal-text': darkFigmaTokens.token.colorText,
    '--pipeline-job-log-terminal-text-secondary': darkFigmaTokens.token.colorTextSecondary,
    '--pipeline-job-log-terminal-highlight': darkFigmaTokens.token.colorWarningBgHover,
  }), [token]);
  const [selectedStageName, setSelectedStageName] = useState(
    resolvedData.stageName || resolvedData.stages[0]?.name || ''
  );

  const applyLoadedData = useCallback(
    (
      nextData: PipelineJobLogData,
      options?: {
        scrollToLatestOnNewLog?: boolean;
      },
    ) => {
      setLoadedData((prevData) => {
        if (options?.scrollToLatestOnNewLog) {
          const currentData = prevData ?? data ?? emptyPipelineJobLogData;
          const previousNormalized = normalizeGitlabTraceLog(currentData.rawLog);
          const nextNormalized = normalizeGitlabTraceLog(nextData.rawLog);
          const hasNewLog = nextNormalized.length > previousNormalized.length
            && nextNormalized !== previousNormalized;

          if (hasNewLog) {
            window.requestAnimationFrame(() => {
              const viewport = logViewportRef.current;
              if (!viewport) return;
              viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
            });
          }
        }

        return nextData;
      });
    },
    [data],
  );

  useEffect(() => {
    if (!data) {
      return;
    }
    setLoadedData(data);
    setHasLoadError(false);
    setIsLoadingJobLog(false);
  }, [data]);

  useEffect(() => {
    if (data || !actions.onLoadJobLog || !loadPayload) {
      return;
    }

    let canceled = false;
    setLoadedData(null);
    setIsLoadingJobLog(true);
    setHasLoadError(false);

    actions.onLoadJobLog(loadPayload, {
      onUpdate: (nextData) => {
        if (canceled) return;
        applyLoadedData(nextData);
      },
      onComplete: (nextData) => {
        if (canceled) return;
        applyLoadedData(nextData);
      },
    })
      .then((nextData) => {
        if (canceled || !nextData) return;
        applyLoadedData(nextData);
      })
      .catch(() => {
        if (canceled) return;
        setHasLoadError(true);
      })
      .finally(() => {
        if (canceled) return;
        setIsLoadingJobLog(false);
      });

    return () => {
      canceled = true;
    };
  }, [actions, applyLoadedData, data, loadPayload]);

  useEffect(() => {
    setSelectedStageName(resolvedData.stageName || resolvedData.stages[0]?.name || '');
  }, [resolvedData.stageName, resolvedData.stages]);

  useEffect(() => {
    const onLoadJobLog = actions.onLoadJobLog;
    if (!onLoadJobLog || !loadPayload || !shouldAutoRefreshJobLog) {
      return;
    }

    let canceled = false;

    const pollJobLog = async () => {
      if (canceled || pollingInFlightRef.current || isLoadingJobLog) {
        return;
      }
      pollingInFlightRef.current = true;

      try {
        const nextData = await onLoadJobLog(loadPayload, {
          onUpdate: (incoming) => {
            if (canceled) return;
            applyLoadedData(incoming, { scrollToLatestOnNewLog: true });
          },
          onComplete: (incoming) => {
            if (canceled) return;
            applyLoadedData(incoming, { scrollToLatestOnNewLog: true });
          },
        });

        if (!canceled && nextData) {
          applyLoadedData(nextData, { scrollToLatestOnNewLog: true });
        }
      } catch {
        // Ignore transient polling failure and keep existing log view.
      } finally {
        pollingInFlightRef.current = false;
      }
    };

    const intervalId = window.setInterval(() => {
      void pollJobLog();
    }, PIPELINE_RUNNING_REFRESH_INTERVAL_MS);

    return () => {
      canceled = true;
      window.clearInterval(intervalId);
    };
  }, [actions.onLoadJobLog, applyLoadedData, isLoadingJobLog, loadPayload, shouldAutoRefreshJobLog]);

  const ansiLines = useMemo(() => {
    const normalized = normalizeGitlabTraceLog(resolvedData.rawLog);
    return normalized.split('\n').map((line) => parseAnsiText(line));
  }, [resolvedData.rawLog]);

  const plainLines = useMemo(() => {
    return stripAnsi(normalizeGitlabTraceLog(resolvedData.rawLog)).split('\n');
  }, [resolvedData.rawLog]);

  const rawVisibleLines = useMemo(() => {
    return formatRawVisibleText(normalizeGitlabTraceLog(resolvedData.rawLog)).split('\n');
  }, [resolvedData.rawLog]);

  const isSearchInputDirty = searchInput.trim() !== searchTerm.trim();
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const searchMatches = useMemo<SearchMatch[]>(() => {
    if (!normalizedSearchTerm) return [];

    const matches: SearchMatch[] = [];
    plainLines.forEach((line, lineIndex) => {
      const lower = line.toLowerCase();
      if (lower.includes(normalizedSearchTerm)) {
        matches.push({ lineIndex });
      }
    });

    return matches;
  }, [plainLines, normalizedSearchTerm]);

  const currentMatchLine = currentMatchIndex >= 0
    ? searchMatches[currentMatchIndex]?.lineIndex ?? -1
    : -1;

  useEffect(() => {
    if (searchMatches.length === 0) {
      setCurrentMatchIndex(-1);
      return;
    }

    setCurrentMatchIndex((prev) => {
      if (prev < 0 || prev >= searchMatches.length) return 0;
      return prev;
    });
  }, [searchMatches]);

  const scrollToMatch = useCallback((matchIndex: number) => {
    if (matchIndex < 0 || matchIndex >= searchMatches.length) return;
    const targetLine = searchMatches[matchIndex].lineIndex;
    const targetEl = lineRefs.current[targetLine];
    if (!targetEl) return;
    targetEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [searchMatches]);

  useEffect(() => {
    if (currentMatchIndex < 0) return;
    scrollToMatch(currentMatchIndex);
  }, [currentMatchIndex, scrollToMatch]);

  const goPrevMatch = () => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex((prev) => (prev <= 0 ? searchMatches.length - 1 : prev - 1));
  };

  const goNextMatch = () => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex((prev) => (prev >= searchMatches.length - 1 ? 0 : prev + 1));
  };

  const applySearch = () => {
    const nextKeyword = searchInput.trim();
    if (!nextKeyword) {
      setSearchTerm('');
      setCurrentMatchIndex(-1);
      return;
    }

    const hasMatch = plainLines.some((line) => (
      line.toLowerCase().includes(nextKeyword.toLowerCase())
    ));

    setSearchTerm(nextKeyword);
    if (!hasMatch) {
      setCurrentMatchIndex(-1);
      void message.warning(tJobLog('messages.searchNoResult'));
    }
  };

  const handleSearchInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') {
      return;
    }

    if (isSearchInputDirty || searchMatches.length === 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (event.shiftKey) {
      goPrevMatch();
      return;
    }

    goNextMatch();
  };

  const scrollToTop = () => {
    logViewportRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    const viewport = logViewportRef.current;
    if (!viewport) return;
    viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
  };

  const selectedStage = useMemo(() => {
    return resolvedData.stages.find((stage) => stage.name === selectedStageName) ?? resolvedData.stages[0];
  }, [resolvedData.stages, selectedStageName]);

  const openStageJobLog = async (jobId: string) => {
    try {
      await actions.onSelectStageJob(jobId);
    } catch {
      void message.error(tJobLog('messages.openJobLogFailed'));
    }
  };

  const copyCommitSha = async () => {
    const ok = await copyToClipboard(resolvedData.commitSha);
    if (ok) {
      void message.success(tCommon('messages.copyCommitSuccess'));
    } else {
      void message.error(tCommon('messages.copyCommitFailed'));
    }
  };

  const handleRetryLoadJobLog = async () => {
    if (!actions.onLoadJobLog || !loadPayload || isLoadingJobLog) {
      return;
    }

    setIsLoadingJobLog(true);
    setHasLoadError(false);
    try {
      const nextData = await actions.onLoadJobLog(loadPayload, {
        onUpdate: applyLoadedData,
        onComplete: applyLoadedData,
      });
      if (nextData) {
        applyLoadedData(nextData);
      }
    } catch {
      setHasLoadError(true);
    } finally {
      setIsLoadingJobLog(false);
    }
  };

  const openPipelineDetail = () => {
    void actions.onOpenPipeline(resolvedData.pipelineIid);
  };

  const goBackToPipelineDetail = () => {
    void actions.onBackToPipelineDetail();
  };

  const openCommitDetail = () => {
    void actions.onOpenCommit(resolvedData.commitSha, resolvedData.branchName);
  };

  const openBranchRoot = () => {
    void actions.onOpenBranch(resolvedData.branchName);
  };

  const shortCommitSha = resolvedData.commitSha ? resolvedData.commitSha.slice(0, 8) : '-';
  const pipelineDisplayIid = resolvedData.pipelineIid
    ? `#${toPipelineDisplayIid(resolvedData.pipelineIid)}`
    : '-';
  const hasCommitTarget = Boolean(resolvedData.commitSha && resolvedData.commitSha !== '-');
  const hasBranchTarget = Boolean(resolvedData.branchName && resolvedData.branchName !== '-');
  const hasPipelineTarget = Boolean(resolvedData.pipelineIid);

  return (
    <div className={styles.screen} style={screenStyleVars}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div className={styles.titleRow}>
            <BackButton
              ariaLabel={tCommonDate('back')}
              className={styles.backButton}
              onClick={goBackToPipelineDetail}
            />
            <Title level={4} className={styles.title}>{resolvedData.jobName}</Title>
          </div>
          <Space size={10}>
            <JobStatusTag status={resolvedData.status} />
            <Text>{tJobLog('meta.startedAt', { date: getRelativeTime(resolvedData.startedAt ?? '', tCommonDate) })}</Text>
          </Space>
        </div>

        <div className={styles.panelBody}>
          {isLoadingJobLog ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
              <Spin size="large" />
            </div>
          ) : hasLoadError ? (
            <Empty image={(<RepositoryEmptyStateImage />)} description={tJobLog('loadFailed')}>
              <Button onClick={() => void handleRetryLoadJobLog()}>
                {tCommonDate('retry')}
              </Button>
            </Empty>
          ) : (
            <div className={styles.contentGrid}>
            <Card
              className={styles.logCard}
              title={(
                <div className={styles.logCardHeader}>
                  <Input.Search
                    value={searchInput}
                    onChange={(event) => {
                      const next = event.target.value;
                      setSearchInput(next);
                      if (!next) {
                        setSearchTerm('');
                      }
                    }}
                    onSearch={applySearch}
                    onKeyDownCapture={handleSearchInputKeyDown}
                    placeholder={tJobLog('search.placeholder')}
                    allowClear
                    enterButton={(
                      <Button
                        icon={<SearchOutlined />}
                        aria-label={tJobLog('search.placeholder')}
                        title={tJobLog('search.placeholder')}
                      />
                    )}
                    className={styles.searchInput}
                  />
                  <Space size={8} wrap>
                    <Button
                      onClick={goPrevMatch}
                      disabled={searchMatches.length === 0}
                      aria-label={tJobLog('search.previous')}
                      title={tJobLog('search.previous')}
                    >
                      <UpOutlined />
                    </Button>
                    <Button
                      onClick={goNextMatch}
                      disabled={searchMatches.length === 0}
                      aria-label={tJobLog('search.next')}
                      title={tJobLog('search.next')}
                    >
                      <DownOutlined />
                    </Button>
                    <Button
                      onClick={() => setIsRawView((prev) => !prev)}
                      icon={<CodeOutlined />}
                      aria-label={tJobLog('search.rawView')}
                      title={tJobLog('search.rawView')}
                    />
                    <Button
                      onClick={scrollToTop}
                      icon={<VerticalAlignTopOutlined />}
                      aria-label={tJobLog('search.toTop')}
                      title={tJobLog('search.toTop')}
                    />
                    <Button
                      onClick={scrollToBottom}
                      icon={<VerticalAlignBottomOutlined />}
                      aria-label={tJobLog('search.toBottom')}
                      title={tJobLog('search.toBottom')}
                    />
                  </Space>
                </div>
              )}
            >
              <div ref={logViewportRef} className={styles.logViewport}>
                {normalizeGitlabTraceLog(resolvedData.rawLog).trim().length === 0 ? (
                  <div className={styles.logEmpty}>
                    <Empty image={(<RepositoryEmptyStateImage />)} description={tJobLog('empty.noLogsYet')} />
                  </div>
                ) : (
                  <pre className={styles.logPre}>
                    {(isRawView ? rawVisibleLines : ansiLines).map((line, lineIndex) => (
                      <div
                        key={`log-line-${lineIndex}`}
                        ref={(node) => {
                          lineRefs.current[lineIndex] = node;
                        }}
                        className={`${styles.logLine} ${
                          currentMatchLine === lineIndex ? styles.logLineCurrent : ''
                        }`}
                      >
                        {isRawView ? (
                          <span>{typeof line === 'string' ? line : ''}</span>
                        ) : (
                          Array.isArray(line) && line.length > 0
                            ? line.map((chunk, chunkIndex) => (
                              <span key={`ansi-${lineIndex}-${chunkIndex}`} style={chunk.style}>
                                {chunk.text}
                              </span>
                            ))
                            : <span>{' '}</span>
                        )}
                      </div>
                    ))}
                  </pre>
                )}
              </div>
            </Card>

            <aside className={styles.metaPanel}>
              <div className={styles.metaRow}>
                <Text className={styles.metaLabel}>{tJobLog('meta.totalDuration')}</Text>
                <Text>{formatDurationLargest(resolvedData.durationSec, tJobLog)}</Text>
              </div>
              <div className={styles.metaRow}>
                <Text className={styles.metaLabel}>{tJobLog('meta.finishedAt')}</Text>
                <Text>{getRelativeTime(resolvedData.finishedAt ?? '', tCommonDate)}</Text>
              </div>
              <div className={styles.metaRow}>
                <Text className={styles.metaLabel}>{tJobLog('meta.source')}</Text>
                <Text>{tJobLog(`source.${resolvedData.source}`)}</Text>
              </div>

              <div className={styles.metaDivider} />

              <div className={styles.metaRow}>
                <Text className={styles.metaLabel}>{tJobLog('meta.commit')}</Text>
                <Space size={6}>
                  <ShiTagLabel
                    type="commit"
                    value={shortCommitSha}
                    className={styles.metaInfoLabel}
                    onClick={hasCommitTarget ? openCommitDetail : undefined}
                  />
                  <Button type="text" size="small" icon={<CopyOutlined />} onClick={() => void copyCommitSha()} />
                </Space>
              </div>
              <div className={styles.metaRow}>
                <Text className={styles.commitTitle}>{resolvedData.commitTitle || '-'}</Text>
              </div>

              <div className={styles.metaDivider} />

              <div className={styles.metaSection}>
                <div className={styles.metaRow}>
                  <Text className={styles.metaLabel}>{tJobLog('meta.pipeline')}</Text>
                  <button
                    type="button"
                    className={styles.pipelineLinkButton}
                    onClick={openPipelineDetail}
                    disabled={!hasPipelineTarget}
                  >
                    {pipelineDisplayIid}
                  </button>
                </div>
                <div className={styles.pipelineMetaRow}>
                  <Button
                    type="text"
                    className={styles.pipelineStatusButton}
                    onClick={openPipelineDetail}
                    disabled={!hasPipelineTarget}
                  >
                    <PipelineStatusTag status={resolvedData.status} />
                  </Button>
                  <Text className={styles.pipelineForText}>{tJobLog('meta.for')}</Text>
                  <ShiTagLabel
                    type="branch_single"
                    value={resolvedData.branchName || '-'}
                    className={styles.metaInfoLabel}
                    onClick={hasBranchTarget ? openBranchRoot : undefined}
                  />
                </div>
              </div>

              <div className={styles.metaDivider} />

              <Select
                value={selectedStage?.name}
                options={resolvedData.stages.map((stage) => ({ label: stage.name, value: stage.name }))}
                onChange={(value) => setSelectedStageName(value)}
                className={styles.stageSelect}
              />

              <div className={styles.metaRow}>
                <Text className={styles.metaLabel}>{tJobLog('meta.relatedJobs')}</Text>
              </div>

              <div className={styles.stageJobList}>
                {(selectedStage?.jobs || []).map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => void openStageJobLog(job.id)}
                    className={`${styles.stageJobButton} ${job.id === resolvedData.jobId ? styles.stageJobButtonActive : ''}`}
                  >
                    <span className={styles.stageJobButtonContent}>
                      <Space size={8}>
                        <JobStatusIcon status={job.status} />
                        <span>{job.name}</span>
                      </Space>
                      {job.id === resolvedData.jobId ? (
                        <CheckOutlined className={styles.stageJobCheckIcon} />
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          </div>
          )}
        </div>
      </section>
    </div>
  );
}
