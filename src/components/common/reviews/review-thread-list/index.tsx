'use client';

import dynamic from 'next/dynamic';
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Avatar, Button, Empty, Flex, Input, Tag, Typography, theme } from 'antd';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import {
  BranchesOutlined,
  ClockCircleOutlined,
  DownOutlined,
  EditOutlined,
  MessageOutlined,
  MoreOutlined,
  RightOutlined,
  ShiActivityNodeApproved,
  ShiActivityNodeMerged,
  ShiActivityNodePipelineFailed,
  ShiActivityNodePipelinePassed,
  ShiActivityNodeRejected,
  ShiIconFileList,
  ShiIconRino,
  ShiIconSecurityCritical,
  ShiIconSecurityHigh,
  ShiIconSecurityLow,
  ShiIconSecurityMedium,
  ShiIconSecurityVeryHigh,
  ShiIconSecurityVeryLow,
  ShiIconTechGuy,
  UpOutlined,
} from '@/components/common/icons';
import { useTranslations } from 'next-intl';
import { getRelativeTime } from '@/lib/utils/date';
import { isActivityMarkdownBodyEvent } from '@/lib/activity/feed';
import { gitlabHtmlSanitizeSchema } from '@/lib/markdown/gitlab-html-schema';
import {
  type ActivityIconTone,
  type ActivityRenderPreset,
} from '@/lib/activity/activity-case-rules';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import {
  resolveActivityRenderLayout,
  resolveActivitySystemNodeAssetType,
  type ActivityRenderLayout,
  type ResolveActivityRenderTypeInput,
} from '@/lib/activity/activity-render-rules';
import { resolveActivityInlineDiffRenderPreset } from '@/lib/activity/activity-inline-diff-rendering';
import { ShiTagLabel } from '@/components/common/shi-tag/labels';
import ShiTagBasicStatus, { type ShiTagBasicStatusTone } from '@/components/common/shi-tag/basic-status';
import { PipelineStatusTag } from '@/components/pipelines/common/pipeline-status';
import type { PipelineDisplayStatus } from '@/components/pipelines/common/pipeline-status';
import CodeDiffViewer from '../../diff/code-diff-viewer';
import { getMrTextCounterLabel, isMrTextOverLimit } from '@/lib/text-limit';
import type {
  ActivityObjectClickPayload,
  ReviewThread,
} from './types';
import styles from './review-thread-list.module.css';

type InlineDiffContext = {
  oldCode: string;
  newCode: string;
};

type ParsedActivityComment = {
  title?: string;
  bullets: string[];
  lines: string[];
  body: string;
};

type ActivityInlineLinkToken = {
  matchText: string;
  token: string;
};

type ActivitySeverityBadgeTone = 'critical' | 'high' | 'medium' | 'low' | 'neutral';

type ActivitySeverityBadge = {
  label: string;
  count?: string;
  tone: ActivitySeverityBadgeTone;
};

type ActivityTicketStatusDisplay = {
  label: string;
  tone: ShiTagBasicStatusTone;
};

const ACTIVITY_BODY_COLLAPSE_MAX_HEIGHT_PX = 400;

const resolveMrToken = (value?: string) => {
  const normalizedValue = value?.trim();
  if (!normalizedValue || normalizedValue === '-') {
    return undefined;
  }
  const resolvedMrId = normalizedValue.startsWith('!') ? normalizedValue : `!${normalizedValue}`;
  return `MR ${resolvedMrId}`;
};

const resolveSecurityToken = (value?: string) => {
  const normalizedValue = value?.trim();
  if (!normalizedValue || normalizedValue === '-') {
    return undefined;
  }
  const resolvedSecurityId = normalizedValue.startsWith('!') ? normalizedValue.slice(1) : normalizedValue;
  return `security ${resolvedSecurityId}`;
};

const resolveSolidColor = (value: string | undefined, fallback: string) => {
  const normalized = value?.trim();
  if (!normalized) {
    return fallback;
  }

  const rgbaMatch = normalized.match(/^rgba?\(([^)]+)\)$/i);
  if (!rgbaMatch) {
    return normalized;
  }

  const channels = rgbaMatch[1]
    .split(',')
    .map((token) => token.trim())
    .map((token) => Number.parseFloat(token));

  if (channels.length < 3 || channels.slice(0, 3).some((channel) => Number.isNaN(channel))) {
    return fallback;
  }

  const alpha = channels.length >= 4 && !Number.isNaN(channels[3])
    ? Math.min(Math.max(channels[3], 0), 1)
    : 1;

  if (alpha >= 1) {
    return `rgb(${Math.round(channels[0])}, ${Math.round(channels[1])}, ${Math.round(channels[2])})`;
  }

  const blend = (channel: number) => Math.round((channel * alpha) + (255 * (1 - alpha)));
  return `rgb(${blend(channels[0])}, ${blend(channels[1])}, ${blend(channels[2])})`;
};

const MarkdownEditor = dynamic(() => import('../../markdown-editor'), {
  ssr: false,
  loading: () => (
    <div className={styles.editorLoading} role='status' aria-live='polite'>
      Loading editor...
    </div>
  ),
});

export interface ReviewThreadListProps {
  threads: ReviewThread[];
  initialCollapsedThreadById?: Record<number, boolean>;
  activeThreadId?: number | null;
  showComposer?: boolean;
  draft?: string;
  onDraftChange?: (value: string) => void;
  onSubmit?: () => void;
  onApproveWithComment?: () => void;
  onCancelApproval?: () => void;
  approvedByCurrentUser?: boolean;
  onRejectWithComment?: () => void;
  composerErrorActive?: boolean;
  composerErrorMessage?: string;
  disableApprovalCommentActions?: boolean;
  rejectWithCommentDisabled?: boolean;
  onCancel?: () => void;
  canSubmit?: boolean;
  canSubmitApprovalAction?: boolean;
  // NOTE(activity-v1): resolve UI is intentionally hidden in this release.
  onResolve?: (threadId: number, resolved: boolean) => void;
  onReply?: (threadId: number) => void;
  onEdit?: (threadId: number, reviewId: number) => void;
  onMoreActions?: (threadId: number, reviewId: number) => void;
  emptyMessage?: string;
  emptyStateLayout?: 'default' | 'centered';
  showLineInfo?: boolean;
  variant?: 'default' | 'flat';
  mode?: 'review' | 'activity';
  inlineDiffContextByThreadId?: Record<number, InlineDiffContext>;
  focusComposerSignal?: number;
  currentUserCandidateIds?: string[];
  onActivityObjectClick?: (payload: ActivityObjectClickPayload) => Promise<void> | void;
  collapseLabel?: string;
  expandLabel?: string;
  commentInputPlaceholder?: string;
  submitLabel?: string;
  moreActionsAriaLabel?: string;
  activitySingleCommentLayout?: 'compact' | 'detailed';
  activityRenderPreset?: ActivityRenderPreset;
  draftMaxLength?: number;
  activityThemeStyleOverrides?: CSSProperties;
}

const getInlineLineLabel = (thread: ReviewThread) => {
  const position = thread.position;
  if (!position) {
    return null;
  }
  const newLine =
    typeof position.newLine === 'number' ? `NEW: ${position.newLine}` : null;
  const oldLine =
    typeof position.oldLine === 'number' ? `OLD: ${position.oldLine}` : null;
  if (newLine && oldLine) {
    return `${oldLine} · ${newLine}`;
  }
  return newLine ?? oldLine;
};

const getInlineFilePath = (thread: ReviewThread) => {
  if (!thread.position) {
    return null;
  }
  return thread.position.newPath ?? thread.position.oldPath ?? null;
};

const parseActivityComment = (comment?: string): ParsedActivityComment => {
  const raw = (comment ?? '').trim();
  if (!raw) {
    return { bullets: [], lines: [], body: '' };
  }

  const lines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const isBulletLine = (line: string) => /^[•*-]\s+/.test(line);
  const bullets = lines
    .filter((line) => isBulletLine(line))
    .map((line) => line.replace(/^[•*-]\s+/, '').trim());

  if (bullets.length === 0) {
    return {
      bullets: [],
      lines,
      body: raw,
    };
  }

  const title = lines.find((line) => !isBulletLine(line));

  return {
    title,
    bullets,
    lines,
    body: raw,
  };
};

const ACTIVITY_OBJECT_TOKEN_REGEX = /(MR\s*!?\d+|commit\s+[A-Za-z0-9][A-Za-z0-9._-]*|branch\s+[A-Za-z0-9][A-Za-z0-9._/-]*)/gi;

export default function ReviewThreadList({
  threads,
  initialCollapsedThreadById,
  activeThreadId = null,
  showComposer = false,
  draft = '',
  onDraftChange,
  onSubmit,
  onApproveWithComment,
  onCancelApproval,
  approvedByCurrentUser = false,
  onRejectWithComment,
  composerErrorActive = false,
  composerErrorMessage,
  disableApprovalCommentActions = false,
  rejectWithCommentDisabled = false,
  onCancel,
  canSubmit = false,
  canSubmitApprovalAction = false,
  onReply,
  onEdit,
  onMoreActions,
  emptyMessage,
  emptyStateLayout = 'default',
  showLineInfo = false,
  variant = 'default',
  mode = 'review',
  inlineDiffContextByThreadId,
  focusComposerSignal,
  currentUserCandidateIds,
  onActivityObjectClick,
  collapseLabel,
  expandLabel,
  commentInputPlaceholder,
  submitLabel,
  moreActionsAriaLabel,
  activitySingleCommentLayout = 'compact',
  activityRenderPreset,
  draftMaxLength,
  activityThemeStyleOverrides,
}: ReviewThreadListProps) {
  const [isComposerExpanded, setIsComposerExpanded] = useState(false);
  const [collapsedThreadById, setCollapsedThreadById] = useState<Record<number, boolean>>(
    () => initialCollapsedThreadById ?? {},
  );
  const [activityBodyOverflowByKey, setActivityBodyOverflowByKey] = useState<Record<string, boolean>>({});
  const bottomComposerRef = useRef<HTMLDivElement | null>(null);
  const bottomComposerTailRef = useRef<HTMLDivElement | null>(null);
  const activityBodyObserverByKeyRef = useRef<Record<string, ResizeObserver | null>>({});
  const activityBodyElementByKeyRef = useRef<Record<string, HTMLDivElement | null>>({});
  const activityBodyMeasureFrameByKeyRef = useRef<Record<string, number | null>>({});
  const activityBodyRefCallbackByKeyRef = useRef<Record<string, (node: HTMLDivElement | null) => void>>({});
  const { token } = theme.useToken();
  const tRepo = useTranslations('repository');
  const tDetail = useTranslations('mr.detail');
  const tActivity = useTranslations('activity');
  const tProgress = useTranslations('repository.projectPage.taskList.progressStatus');
  const tCommon = useTranslations('common');
  const tRepoWithHas = tRepo as typeof tRepo & { has?: (key: string) => boolean };
  const tActivityWithHas = tActivity as typeof tActivity & { has?: (key: string) => boolean };
  const resolvedEmptyMessage = emptyMessage ?? tRepo('noComments');
  const resolveRepoMessage = (
    key: string,
    fallback: string,
    values?: Record<string, string | number>,
  ) => {
    if (typeof tRepoWithHas.has === 'function' && !tRepoWithHas.has(key)) {
      return fallback;
    }
    return tRepo(key, values ?? {});
  };
  const resolveActivityMessage = (
    key: string,
    fallback: string,
    values?: Record<string, string | number>,
  ) => {
    if (typeof tActivityWithHas.has === 'function' && !tActivityWithHas.has(key)) {
      return fallback;
    }
    return tActivity(key, values ?? {});
  };
  const defaultCollapseLabel = mode === 'activity'
    ? resolveActivityMessage('collapseComments', 'Hide comments')
    : resolveRepoMessage('collapseComments', 'Collapse');
  const defaultExpandLabel = mode === 'activity'
    ? resolveActivityMessage('expandComments', 'View more comments')
    : resolveRepoMessage('expandComments', 'Expand');
  const resolvedCollapseLabel = collapseLabel ?? defaultCollapseLabel;
  const resolvedExpandLabel = expandLabel ?? defaultExpandLabel;
  const resolvedCommentInputPlaceholder = commentInputPlaceholder
    ?? resolveRepoMessage('commentInputPlaceholder', 'Add a comment');
  const resolvedMoreActionsAriaLabel = moreActionsAriaLabel ?? 'More actions';
  const draftCounterLabel = typeof draftMaxLength === 'number'
    ? getMrTextCounterLabel(draft, draftMaxLength)
    : null;
  const isDraftOverLimit = typeof draftMaxLength === 'number'
    ? isMrTextOverLimit(draft, draftMaxLength)
    : false;
  const resolveCommentCountLabel = (count: number) => tDetail('commentCount', { count });
  const showEmpty = threads.length === 0 && !showComposer;
  const isCenteredEmptyState = showEmpty && emptyStateLayout === 'centered';
  const resolvedActivityRenderPreset: ActivityRenderPreset = activityRenderPreset
    ?? (mode === 'activity'
      ? activitySingleCommentLayout === 'detailed'
        ? (showComposer ? 'mrDetail' : 'dashboardFeed')
        : 'dashboardHome'
      : 'dashboardHome');
  const isMrDetailFigmaPreset = resolvedActivityRenderPreset === 'mrDetailFigma';
  const activityThemeStyle = mode === 'activity'
    ? ({
      '--activity-color-avatar-placeholder': resolveSolidColor(
        token.colorTextPlaceholder ?? token.colorTextQuaternary ?? token.colorTextTertiary,
        '#a4afbf',
      ),
      '--activity-color-primary': token.colorPrimary,
      '--activity-color-link': token.colorLink,
      '--activity-color-link-hover': token.colorLinkHover,
      '--activity-color-border': token.colorBorder,
      '--activity-color-border-secondary': token.colorBorderSecondary ?? token.colorBorder,
      '--activity-color-border-subtle': token.colorBorderSecondary ?? token.colorBorder,
      '--activity-color-rail': token.colorBorderSecondary ?? token.colorBorder,
      '--activity-color-head-dot': token.colorTextTertiary ?? token.colorTextSecondary,
      '--activity-color-bg-container': token.colorBgBase ?? token.colorWhite ?? token.colorBgContainer,
      '--activity-color-bg-subtle': token.colorFillAlter ?? token.colorBgElevated,
      '--activity-color-bg-layout': token.colorBgLayout ?? token.colorFillAlter,
      '--activity-color-text': token.colorText,
      '--activity-color-text-secondary': token.colorTextSecondary,
      '--activity-color-text-description': token.colorTextDescription,
      '--activity-color-success': token.colorSuccess,
      '--activity-color-success-soft': token.colorSuccessBg ?? token.colorPrimaryBg,
      '--activity-color-error': token.colorError,
      '--activity-color-error-soft': token.colorErrorBg ?? token.colorFillAlter,
      '--activity-color-warning': token.colorWarning,
      '--activity-color-info': token.colorInfo,
      '--activity-color-primary-soft': token.colorPrimaryBg,
      '--activity-color-primary-soft-strong': token.colorPrimaryBgHover ?? token.colorPrimaryBg,
      ...(isMrDetailFigmaPreset
        ? {
          '--activity-editor-foreground': token.colorFillAlter ?? token.colorBgElevated ?? token.colorBgContainer,
          '--activity-editor-surface': token.colorBgContainer,
          '--activity-editor-border': token.colorBorder,
          '--activity-editor-border-secondary': token.colorBorderSecondary ?? token.colorBorder,
          '--activity-editor-text': token.colorText,
          '--activity-editor-text-secondary': token.colorTextSecondary,
          '--activity-editor-placeholder': token.colorTextPlaceholder ?? token.colorTextTertiary ?? token.colorTextSecondary,
          '--activity-editor-button-hover-bg': token.colorFillTertiary ?? token.colorFillSecondary ?? token.colorFillAlter,
          '--activity-editor-button-on-bg': token.colorPrimaryBg,
          '--activity-editor-button-on-hover-bg': token.colorPrimaryBgHover ?? token.colorPrimaryBg,
          '--activity-editor-button-on-text': token.colorPrimary,
        }
        : {}),
      '--activity-border-radius-sm': `${token.borderRadiusSM}px`,
      '--activity-border-radius-lg': `${token.borderRadiusLG}px`,
      ...(activityThemeStyleOverrides ?? {}),
    } as CSSProperties)
    : undefined;

  const updateActivityBodyOverflow = useCallback((key: string, nextOverflow: boolean) => {
    setActivityBodyOverflowByKey((prev) => (
      prev[key] === nextOverflow
        ? prev
        : {
          ...prev,
          [key]: nextOverflow,
        }
    ));
  }, []);

  const cancelActivityBodyMeasureFrame = useCallback((key: string) => {
    const frameId = activityBodyMeasureFrameByKeyRef.current[key];
    if (frameId === null || frameId === undefined) {
      return;
    }

    window.cancelAnimationFrame(frameId);
    activityBodyMeasureFrameByKeyRef.current[key] = null;
  }, []);

  const scheduleActivityBodyOverflowMeasure = useCallback((
    key: string,
    node: HTMLDivElement | null,
  ) => {
    cancelActivityBodyMeasureFrame(key);

    activityBodyMeasureFrameByKeyRef.current[key] = window.requestAnimationFrame(() => {
      activityBodyMeasureFrameByKeyRef.current[key] = null;

      if (activityBodyElementByKeyRef.current[key] !== node) {
        return;
      }

      updateActivityBodyOverflow(
        key,
        node ? node.scrollHeight > ACTIVITY_BODY_COLLAPSE_MAX_HEIGHT_PX : false,
      );
    });
  }, [cancelActivityBodyMeasureFrame, updateActivityBodyOverflow]);

  const registerActivityBodyElement = useCallback((key: string) => {
    const existingCallback = activityBodyRefCallbackByKeyRef.current[key];
    if (existingCallback) {
      return existingCallback;
    }

    const callback = (node: HTMLDivElement | null) => {
      const previousNode = activityBodyElementByKeyRef.current[key];
      if (previousNode === node) {
        return;
      }

      cancelActivityBodyMeasureFrame(key);
      activityBodyObserverByKeyRef.current[key]?.disconnect();
      activityBodyObserverByKeyRef.current[key] = null;
      activityBodyElementByKeyRef.current[key] = node;

      if (!node) {
        return;
      }

      updateActivityBodyOverflow(
        key,
        node.scrollHeight > ACTIVITY_BODY_COLLAPSE_MAX_HEIGHT_PX,
      );
      scheduleActivityBodyOverflowMeasure(key, node);

      const observer = new ResizeObserver(() => {
        scheduleActivityBodyOverflowMeasure(key, node);
      });
      observer.observe(node);
      activityBodyObserverByKeyRef.current[key] = observer;
    };

    activityBodyRefCallbackByKeyRef.current[key] = callback;
    return callback;
  }, [cancelActivityBodyMeasureFrame, scheduleActivityBodyOverflowMeasure, updateActivityBodyOverflow]);

  const isActivityBodyOverflow = (key: string) => activityBodyOverflowByKey[key] ?? false;

  useEffect(() => {
    if (!initialCollapsedThreadById) {
      return;
    }
    setCollapsedThreadById(initialCollapsedThreadById);
  }, [initialCollapsedThreadById]);

  useEffect(() => {
    if (!showComposer) {
      setIsComposerExpanded(false);
    }
  }, [showComposer]);

  useEffect(() => {
    if (showComposer && activeThreadId !== null) {
      setIsComposerExpanded(true);
      return;
    }
    setIsComposerExpanded(false);
  }, [activeThreadId, showComposer]);

  useEffect(() => {
    if (!showComposer || focusComposerSignal === undefined) {
      return;
    }

    setIsComposerExpanded(true);
    const scrollComposerToBottom = (behavior: ScrollBehavior = 'smooth') => {
      if (bottomComposerTailRef.current) {
        bottomComposerTailRef.current.scrollIntoView({
          behavior,
          block: 'end',
        });
        return;
      }

      bottomComposerRef.current?.scrollIntoView({
        behavior,
        block: 'end',
      });
    };
    scrollComposerToBottom();

    let attempts = 0;
    const maxAttempts = 40;
    let hasFocused = false;
    const tryFocusComposer = () => {
      if (!bottomComposerRef.current) {
        return false;
      }

      const target = bottomComposerRef.current.querySelector<HTMLElement>(
        '.ck-editor__editable[contenteditable="true"], textarea, input',
      );
      if (!target) {
        return false;
      }

      target.focus();
      return true;
    };

    hasFocused = tryFocusComposer();
    const interval = window.setInterval(() => {
      attempts += 1;
      scrollComposerToBottom(attempts === 1 ? 'smooth' : 'auto');
      if (!hasFocused) {
        hasFocused = tryFocusComposer();
      }
      if (attempts >= maxAttempts || (hasFocused && attempts >= 6)) {
        window.clearInterval(interval);
      }
    }, 50);

    return () => {
      window.clearInterval(interval);
    };
  }, [focusComposerSignal, showComposer]);

  useEffect(() => {
    return () => {
      Object.values(activityBodyMeasureFrameByKeyRef.current).forEach((frameId) => {
        if (frameId !== null && frameId !== undefined) {
          window.cancelAnimationFrame(frameId);
        }
      });
      Object.values(activityBodyObserverByKeyRef.current).forEach((observer) => observer?.disconnect());
      activityBodyMeasureFrameByKeyRef.current = {};
      activityBodyObserverByKeyRef.current = {};
      activityBodyElementByKeyRef.current = {};
      activityBodyRefCallbackByKeyRef.current = {};
    };
  }, []);

  const activeThreadExists = threads.some((thread) => thread.id === activeThreadId);
  const showInlineComposer = showComposer && activeThreadId !== null && activeThreadExists;
  const showBottomComposer = showComposer && !showInlineComposer;
  const bottomComposerClassName = mode === 'activity' && isMrDetailFigmaPreset
    ? styles.activityBottomComposer
    : undefined;
  const showReplyCancel = activeThreadId !== null;
  const normalizedCurrentUserCandidates = (currentUserCandidateIds ?? [])
    .map((candidate) => candidate.trim().toLowerCase())
    .filter(Boolean);
  const canIdentifyCurrentUser = normalizedCurrentUserCandidates.length > 0;

  const isOwnReview = (review: ReviewThread['reviews'][number]) => {
    if (!canIdentifyCurrentUser) {
      return false;
    }
    const reviewUserId = review.userId?.trim().toLowerCase();
    if (!reviewUserId) {
      return false;
    }
    return normalizedCurrentUserCandidates.includes(reviewUserId);
  };

  const isThreadCollapsed = (threadId: number, defaultCollapsed = false) => {
    const collapsed = collapsedThreadById[threadId];
    return typeof collapsed === 'boolean' ? collapsed : defaultCollapsed;
  };

  const toggleThreadCollapsed = (threadId: number, nextCollapsed?: boolean) => {
    setCollapsedThreadById((prev) => ({
      ...prev,
      [threadId]:
        typeof nextCollapsed === 'boolean'
          ? nextCollapsed
          : !(prev[threadId] ?? false),
    }));
  };

  const renderActivityTextWithObjectLinks = (
    value: string,
    keyPrefix: string,
    payloadBase?: Omit<ActivityObjectClickPayload, 'token'>,
    linkTokens: ActivityInlineLinkToken[] = [],
  ): ReactNode => {
    if (!value) {
      return '';
    }
    if (!onActivityObjectClick || !payloadBase) {
      return value;
    }

    const matches: Array<{
      start: number;
      end: number;
      displayText: string;
      token: string;
    }> = [];

    ACTIVITY_OBJECT_TOKEN_REGEX.lastIndex = 0;
    Array.from(value.matchAll(ACTIVITY_OBJECT_TOKEN_REGEX)).forEach((match) => {
      const token = match[0] ?? '';
      const start = match.index ?? -1;
      if (start < 0 || !token) {
        return;
      }
      matches.push({
        start,
        end: start + token.length,
        displayText: token,
        token,
      });
    });

    linkTokens.forEach((linkToken) => {
      const matchText = linkToken.matchText.trim();
      if (!matchText) {
        return;
      }

      let cursor = 0;
      while (cursor < value.length) {
        const start = value.indexOf(matchText, cursor);
        if (start < 0) {
          break;
        }
        matches.push({
          start,
          end: start + matchText.length,
          displayText: matchText,
          token: linkToken.token,
        });
        cursor = start + matchText.length;
      }
    });

    if (matches.length === 0) {
      return value;
    }

    matches.sort((left, right) => {
      if (left.start !== right.start) {
        return left.start - right.start;
      }
      return (right.end - right.start) - (left.end - left.start);
    });

    const nodes: ReactNode[] = [];
    let cursor = 0;
    matches.forEach((match, index) => {
      if (match.start < cursor) {
        return;
      }

      const start = match.start;
      const token = match.token;
      if (start > cursor) {
        nodes.push(value.slice(cursor, start));
      }
      nodes.push(
        <button
          key={`${keyPrefix}-link-${index}`}
          type="button"
          className={styles.activityObjectLink}
          onClick={() => {
            void onActivityObjectClick({
              ...payloadBase,
              token,
            });
          }}
        >
          {match.displayText}
        </button>,
      );
      cursor = match.end;
    });
    if (cursor < value.length) {
      nodes.push(value.slice(cursor));
    }
    return nodes;
  };

  const resolveActivityInlineLinkTokens = (
    review: ReviewThread['reviews'][number],
  ): ActivityInlineLinkToken[] => {
    const activityTemplate = review.reviewText?.activityTemplate;
    const summaryValues = activityTemplate?.summaryValues as Record<string, string | number> | undefined;
    const detailValues = activityTemplate?.detailValues as Record<string, string | number> | undefined;
    const collected: ActivityInlineLinkToken[] = [];
    const seen = new Set<string>();

    const appendToken = (matchText: string | undefined, token: string | undefined) => {
      const normalizedText = matchText?.trim();
      const normalizedToken = token?.trim();
      if (!normalizedText || !normalizedToken) {
        return;
      }
      const dedupeKey = `${normalizedText}::${normalizedToken}`;
      if (seen.has(dedupeKey)) {
        return;
      }
      seen.add(dedupeKey);
      collected.push({
        matchText: normalizedText,
        token: normalizedToken,
      });
    };

    if (activityTemplate?.projectId) {
      appendToken(
        typeof summaryValues?.projectLabel === 'string' ? summaryValues.projectLabel : undefined,
        typeof activityTemplate.projectId === 'number'
          ? `project ${String(activityTemplate.projectId)}`
          : undefined,
      );
      appendToken(
        typeof summaryValues?.pmsLabel === 'string' ? summaryValues.pmsLabel : undefined,
        typeof activityTemplate.projectId === 'number'
          ? `project ${String(activityTemplate.projectId)}`
          : undefined,
      );
      appendToken(
        typeof summaryValues?.repositoryLabel === 'string' ? summaryValues.repositoryLabel : undefined,
        typeof summaryValues?.repositoryLabel === 'string' ? `repository ${summaryValues.repositoryLabel}` : undefined,
      );
      appendToken(
        typeof summaryValues?.mrId === 'string' ? summaryValues.mrId : undefined,
        resolveMrToken(typeof summaryValues?.mrId === 'string' ? summaryValues.mrId : undefined),
      );
      appendToken(
        typeof summaryValues?.securityLink === 'string' ? summaryValues.securityLink : undefined,
        resolveSecurityToken(typeof summaryValues?.securityLink === 'string' ? summaryValues.securityLink : undefined),
      );
      appendToken(
        typeof summaryValues?.pipelineLabel === 'string' ? summaryValues.pipelineLabel : undefined,
        typeof summaryValues?.pipelineLabel === 'string' && summaryValues.pipelineLabel !== '#-'
          ? `pipeline ${summaryValues.pipelineLabel}`
          : undefined,
      );
    }

    appendToken(
      typeof summaryValues?.ticketLabel === 'string' ? summaryValues.ticketLabel : undefined,
      typeof summaryValues?.taskId === 'number' && summaryValues.taskId > 0
        ? `ticket ${String(summaryValues.taskId)}`
        : undefined,
    );
    appendToken(
      typeof summaryValues?.milestoneLabel === 'string' ? summaryValues.milestoneLabel : undefined,
      typeof summaryValues?.milestoneId === 'number' && summaryValues.milestoneId > 0
        ? `milestone ${String(summaryValues.milestoneId)}`
        : undefined,
    );

    appendToken(
      typeof detailValues?.securityLink === 'string' ? detailValues.securityLink : undefined,
      resolveSecurityToken(typeof detailValues?.securityLink === 'string' ? detailValues.securityLink : undefined),
    );

    const branchName = activityTemplate?.branchName?.trim();
    appendToken(branchName, branchName ? `branch ${branchName}` : undefined);

    const activityObject = activityTemplate?.object?.trim().toUpperCase() ?? '';
    const shouldLinkCommitToMr = activityObject === 'COMMENT' || activityObject === 'DIFF_COMMENT';
    const commitSha = typeof detailValues?.commitSha === 'string'
      ? detailValues.commitSha
      : typeof summaryValues?.commitSha === 'string'
        ? summaryValues.commitSha
        : undefined;
    const commitToken = shouldLinkCommitToMr ? resolveMrToken(review.mrInfoSeq) ?? `commit ${commitSha}` : `commit ${commitSha}`;
    appendToken(commitSha, commitSha && commitSha !== '-' ? commitToken : undefined);

    return collected;
  };

  const resolveActivityEventLabel = (eventCode?: string) => {
    if (!eventCode) {
      return 'Activity';
    }
    const isDraftCode = /^[A-Z0-9_]+$/.test(eventCode);
    const labelKey = isDraftCode
      ? `labels.eventDraft.${eventCode}`
      : `labels.event.${eventCode}`;

    if (typeof tActivityWithHas.has === 'function' && tActivityWithHas.has(labelKey)) {
      return tActivity(labelKey);
    }
    return eventCode;
  };

  const normalizeActivityEventCode = (eventCode?: string) =>
    (eventCode ?? '').toUpperCase();

  const isCommentEvent = (eventCode?: string) =>
    normalizeActivityEventCode(eventCode).includes('COMMENT');

  const parseActivitySecurityBadges = (value?: string): ActivitySeverityBadge[] => {
    const text = (value ?? '').trim();
    if (!text) {
      return [];
    }
    const matches = Array.from(
      text.matchAll(
        /(치명적|매우\s*위험|높음|위험|중간|낮음|매우\s*낮음|critical|very\s*high|high|medium|very\s*low|low)\s*(\d+)\s*개?/gi,
      ),
    );
    return matches.map((match) => {
      const rawLabel = match[1] ?? '';
      const normalized = rawLabel.replace(/\s+/g, '').toLowerCase();
      let tone: ActivitySeverityBadgeTone = 'neutral';
      if (normalized.includes('치명적') || normalized.includes('critical')) {
        tone = 'critical';
      } else if (
        normalized.includes('매우위험')
        || normalized.includes('veryhigh')
        || normalized.includes('높음')
        || normalized === 'high'
      ) {
        tone = 'high';
      } else if (normalized.includes('위험') || normalized.includes('medium')) {
        tone = 'medium';
      } else if (
        normalized.includes('중간')
        || normalized.includes('낮음')
        || normalized.includes('매우낮음')
        || normalized.includes('low')
      ) {
        tone = 'low';
      }
      return {
        label: rawLabel.replace(/\s+/g, ' ').trim(),
        count: match[2],
        tone,
      };
    });
  };

  const severityLabels: Record<string, string> = {
    '치명적': tActivity('labels.state.critical'),
    '매우위험': tActivity('labels.state.veryHigh'),
    '높음': tActivity('labels.state.high'),
    '위험': tActivity('labels.state.high'),
    '중간': tActivity('labels.state.medium'),
    '낮음': tActivity('labels.state.low'),
    '매우낮음': tActivity('labels.state.veryLow'),
  };

  const emptySecurityBadges = [
    { label: '치명적', count: '0', tone: 'critical' as const },
    { label: '매우 위험', count: '0', tone: 'high' as const },
    { label: '위험', count: '0', tone: 'medium' as const },
    { label: '중간', count: '0', tone: 'low' as const },
    { label: '낮음', count: '0', tone: 'low' as const },
    { label: '매우 낮음', count: '0', tone: 'low' as const },
  ];

  const ticketStatusLabels: Record<string, string> = {
    '완료': tProgress('completed'),
    '진행완료': tProgress('completed'),
    '진행중': tProgress('inProgress'),
    '진행전': tProgress('notStarted'),
    '시작전': tProgress('notStarted'),
    '보류': tActivity('labels.state.onHold'),
    '지연': tActivity('labels.state.delayed'),
  };

  const resolveActivityTicketStatusDisplay = (
    review: ReviewThread['reviews'][number],
    detailLines: string[],
  ): ActivityTicketStatusDisplay | null => {
    const candidates = [
      ...detailLines,
      review.reviewText?.comment ?? '',
    ]
      .map((value) => value.trim())
      .filter(Boolean);

    const matchedStatus = candidates
      .map((value) => {
        const colonMatch = value.match(/(?:상태|status)\s*[:：]\s*(.+)$/i);
        if (colonMatch?.[1]) {
          return colonMatch[1].trim();
        }

        const changedMatch = value.match(/상태를\s+(.+?)로\s+변경/i);
        if (changedMatch?.[1]) {
          return changedMatch[1].trim();
        }

        const closedMatch = value.match(/(?:완료|closed|done|resolved)/i);
        if (closedMatch) {
          return closedMatch[0].trim();
        }

        return '';
      })
      .find(Boolean);

    if (!matchedStatus) {
      return null;
    }

    const normalized = matchedStatus.replace(/\s+/g, '').toLowerCase();
    let tone: ShiTagBasicStatusTone = 'neutral';

    if (['완료', '진행완료', 'closed', 'done', 'resolved'].includes(normalized)) {
      tone = 'darkneutral';
    } else if (['inreview', 'review', '진행중', 'inprogress', 'open'].includes(normalized)) {
      tone = 'blue';
    } else if (['blocked', '보류', '지연'].includes(normalized)) {
      tone = 'yellow';
    }

    return {
      label: ticketStatusLabels[normalized] ?? matchedStatus,
      tone,
    };
  };

  const resolveActivityIcon = (eventCode?: string) => {
    const normalized = normalizeActivityEventCode(eventCode);
    if (normalized.includes('SECURITY')) {
      return <ClockCircleOutlined className={styles.activityIconGlyph} />;
    }
    if (normalized.includes('REBASE') || normalized.includes('BRANCH')) {
      return <BranchesOutlined className={styles.activityIconGlyph} />;
    }
    return <ClockCircleOutlined className={styles.activityIconGlyph} />;
  };

  const resolveActivitySystemNodeAsset = (
    layout: Pick<ActivityRenderLayout, 'renderType' | 'variant'>,
    eventCode?: string,
  ) => {
    const assetType = resolveActivitySystemNodeAssetType(layout, eventCode);

    if (assetType === 'pipelinePassed') {
      return <ShiActivityNodePipelinePassed className={styles.activityNodeFullAsset} />;
    }

    if (assetType === 'pipelineFailed') {
      return <ShiActivityNodePipelineFailed className={styles.activityNodeFullAsset} />;
    }

    if (assetType === 'merged') {
      return <ShiActivityNodeMerged className={styles.activityNodeFullAsset} />;
    }

    if (assetType === 'approved') {
      return <ShiActivityNodeApproved className={styles.activityNodeFullAsset} />;
    }

    if (assetType === 'rejected') {
      return <ShiActivityNodeRejected className={styles.activityNodeFullAsset} />;
    }

    return null;
  };

  const resolveActivityRowStyle = (layout: ActivityRenderLayout): CSSProperties | undefined => {
    if (layout.nodeStyle === 'systemDot') {
      return {
        '--activity-node-size': '10px',
        '--activity-node-offset-top': '25px',
      } as CSSProperties;
    }

    if (layout.nodeStyle === 'systemIcon24') {
      return {
        '--activity-node-size': '24px',
        '--activity-node-offset-top': '18px',
      } as CSSProperties;
    }

    return {
      '--activity-node-size': '32px',
      '--activity-node-offset-top': '14px',
    } as CSSProperties;
  };

  const resolveActivityNodeClassName = (
    iconTone: ActivityIconTone,
    placement: 'inline' | 'rail' = 'inline',
  ) => {
    const classNames = [
      styles.activityNode,
      resolveActivityNodeToneClassName(iconTone),
      placement === 'rail' ? styles.activityNodeRail : '',
    ];
    return classNames.join(' ');
  };

  const resolveActivityNodeToneClassName = (iconTone: ActivityIconTone) => {
    if (iconTone === 'comment') {
      return styles.activityNodeComment;
    }
    if (iconTone === 'negative') {
      return styles.activityNodeNegative;
    }
    if (iconTone === 'positive') {
      return styles.activityNodePositive;
    }
    if (iconTone === 'security') {
      return styles.activityNodeSecurity;
    }
    return styles.activityNodeDefault;
  };

  const resolveActivitySeverityIconClassName = (tone: ActivitySeverityBadgeTone) => {
    const suffix = tone.slice(0, 1).toUpperCase() + tone.slice(1);
    return [
      styles.activitySeverityIcon,
      styles[`activitySeverityIcon${suffix}`],
    ].join(' ');
  };

  const resolveActivitySeverityIcon = (badge: ActivitySeverityBadge) => {
    const normalized = badge.label.replace(/\s+/g, '').toLowerCase();
    if (normalized.includes('치명적') || normalized.includes('critical')) {
      return <ShiIconSecurityCritical className={resolveActivitySeverityIconClassName(badge.tone)} aria-hidden />;
    }
    if (normalized.includes('매우위험') || normalized.includes('veryhigh')) {
      return <ShiIconSecurityVeryHigh className={resolveActivitySeverityIconClassName(badge.tone)} aria-hidden />;
    }
    if (normalized.includes('높음') || normalized === 'high') {
      return <ShiIconSecurityHigh className={resolveActivitySeverityIconClassName(badge.tone)} aria-hidden />;
    }
    if (normalized === '위험' || normalized.includes('중간') || normalized.includes('medium')) {
      return <ShiIconSecurityMedium className={resolveActivitySeverityIconClassName(badge.tone)} aria-hidden />;
    }
    if (normalized.includes('매우낮음') || normalized.includes('verylow')) {
      return <ShiIconSecurityVeryLow className={resolveActivitySeverityIconClassName(badge.tone)} aria-hidden />;
    }
    if (normalized.includes('낮음') || normalized.includes('low')) {
      return <ShiIconSecurityLow className={resolveActivitySeverityIconClassName(badge.tone)} aria-hidden />;
    }
    return null;
  };

  const escapeRegex = (value: string) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const resolveActivitySummarySuffix = (
    summaryText: string,
    actorName: string,
  ) => {
    const normalizedSummary = summaryText.trim();
    const normalizedActor = actorName.trim();
    if (!normalizedSummary) {
      return '';
    }
    if (!normalizedActor) {
      return normalizedSummary;
    }

    const actorPattern = escapeRegex(normalizedActor);
    const prefixes = [
      new RegExp(`^${actorPattern}\\s*(님이|님은|님께서|이|가)?\\s*`, 'i'),
      new RegExp(`^@${actorPattern}\\s*`, 'i'),
    ];

    for (const prefix of prefixes) {
      if (prefix.test(normalizedSummary)) {
        const stripped = normalizedSummary.replace(prefix, '').trim();
        if (stripped) {
          return stripped;
        }
      }
    }

    return normalizedSummary;
  };

  const resolveActivityHeaderSummaryParts = (
    summaryText: string,
    actorName: string,
  ) => {
    const normalizedActor = actorName.trim();
    const normalizedSummary = summaryText.trim();

    if (!normalizedActor) {
      return {
        actorText: '',
        summaryText: normalizedSummary,
      };
    }

    const actorPattern = escapeRegex(normalizedActor);
    const actorPrefixMatch = normalizedSummary.match(
      new RegExp(`^${actorPattern}\\s*(님이|님은|님께서|이|가)?\\s*(.*)$`, 'i'),
    );

    if (actorPrefixMatch) {
      const suffix = actorPrefixMatch[1]?.trim() ?? '';
      const remainder = actorPrefixMatch[2]?.trim() ?? '';
      if (remainder) {
        return {
          actorText: [normalizedActor, suffix].filter(Boolean).join(''),
          summaryText: remainder,
        };
      }
    }

    const summarySuffix = resolveActivitySummarySuffix(normalizedSummary, actorName);
    if (summarySuffix !== normalizedSummary) {
      return {
        actorText: normalizedActor,
        summaryText: summarySuffix,
      };
    }

    return {
      actorText: '',
      summaryText: normalizedSummary,
    };
  };

  const hasActivityKey = (key: string) =>
    typeof tActivityWithHas.has === 'function' ? tActivityWithHas.has(key) : true;

  // Keep dynamic activity template keys visible to next-intl extraction.
  if (false) {
    tActivity('templates.events.MR_CREATED.summary.base');
    tActivity('templates.events.MR_CREATED.summary.withRepository');
    tActivity('templates.events.MR_UPDATED.summary.base');
    tActivity('templates.events.MR_UPDATED.summary.withRepository');
    tActivity('templates.events.MR_CLOSED.summary.base');
    tActivity('templates.events.MR_CLOSED.summary.withRepository');
    tActivity('templates.events.MR_REOPENED.summary.base');
    tActivity('templates.events.MR_REOPENED.summary.withRepository');
    tActivity('templates.events.MR_MERGED.summary.base');
    tActivity('templates.events.MR_MERGED.summary.withRepository');
    tActivity('templates.events.MR_APPROVAL.summary.base');
    tActivity('templates.events.MR_APPROVAL.summary.withRepository');
    tActivity('templates.events.MR_APPROVAL_REVOKED.summary.base');
    tActivity('templates.events.MR_APPROVAL_REVOKED.summary.withRepository');
    tActivity('templates.events.MR_APPROVAL_REJECT.summary.base');
    tActivity('templates.events.MR_APPROVAL_REJECT.summary.withRepository');
    tActivity('templates.events.COMMITS_PUSHED.summary.base');
    tActivity('templates.events.COMMITS_PUSHED.summary.withRepository');
    tActivity('templates.events.COMMITS_PUSHED.detail.base');
    tActivity('templates.events.BRANCH_CREATED.summary.base');
    tActivity('templates.events.BRANCH_CREATED.summary.withRepository');
    tActivity('templates.events.BRANCH_DELETED.summary.base');
    tActivity('templates.events.BRANCH_DELETED.summary.withRepository');
    tActivity('templates.events.REBASE_REQUIRED.summary.base');
    tActivity('templates.events.REBASE_REQUIRED.summary.withRepository');
    tActivity('templates.events.REBASED.summary.base');
    tActivity('templates.events.REBASED.summary.withRepository');
    tActivity('templates.events.CONFLICT_DETECTED.summary.base');
    tActivity('templates.events.CONFLICT_DETECTED.summary.withRepository');
    tActivity('templates.events.COMMENT_ADDED.summary.base');
    tActivity('templates.events.COMMENT_ADDED.summary.withRepository');
    tActivity('templates.events.COMMENT_EDITED.summary.base');
    tActivity('templates.events.COMMENT_EDITED.summary.withRepository');
    tActivity('templates.events.COMMENT_DELETED.summary.base');
    tActivity('templates.events.COMMENT_DELETED.summary.withRepository');
    tActivity('templates.events.DIFF_COMMENT_ADDED.summary.base');
    tActivity('templates.events.DIFF_COMMENT_ADDED.summary.withRepository');
    tActivity('templates.events.DIFF_COMMENT_EDITED.summary.base');
    tActivity('templates.events.DIFF_COMMENT_EDITED.summary.withRepository');
    tActivity('templates.events.DIFF_COMMENT_DELETED.summary.base');
    tActivity('templates.events.DIFF_COMMENT_DELETED.summary.withRepository');
    tActivity('templates.events.DIFF_COMMENT_RESOLVED.summary.base');
    tActivity('templates.events.DIFF_COMMENT_RESOLVED.summary.withRepository');
    tActivity('templates.events.PIPELINE_STARTED.summary.base');
    tActivity('templates.events.PIPELINE_STARTED.summary.withRepository');
    tActivity('templates.events.PIPELINE_RESTARTED.summary.base');
    tActivity('templates.events.PIPELINE_RESTARTED.summary.withRepository');
    tActivity('templates.events.PIPELINE_SUCCEEDED.summary.base');
    tActivity('templates.events.PIPELINE_SUCCEEDED.summary.withRepository');
    tActivity('templates.events.PIPELINE_FAILED.summary.base');
    tActivity('templates.events.PIPELINE_FAILED.summary.withRepository');
    tActivity('templates.events.PIPELINE_CANCELED.summary.base');
    tActivity('templates.events.PIPELINE_CANCELED.summary.withRepository');
    tActivity('templates.events.PIPELINE_CHANGED.summary.base');
    tActivity('templates.events.PIPELINE_CHANGED.summary.withRepository');
    tActivity('templates.events.SECURITY_STARTED.summary.base');
    tActivity('templates.events.SECURITY_STARTED.summary.withRepository');
    tActivity('templates.events.SECURITY_COMPLETED.summary.base');
    tActivity('templates.events.SECURITY_COMPLETED.summary.withRepository');
    tActivity('templates.events.SECURITY_FOUND.summary.base');
    tActivity('templates.events.SECURITY_FOUND.summary.withRepository');
    tActivity('templates.events.SECURITY_FOUND.detail.base');
    tActivity('templates.events.GROUP_MEMBER_ADDED.summary.base');
    tActivity('templates.events.GROUP_MEMBER_ADDED.summary.withRepository');
    tActivity('templates.events.GROUP_MEMBER_REMOVED.summary.base');
    tActivity('templates.events.GROUP_MEMBER_REMOVED.summary.withRepository');
    tActivity('templates.events.REPOSITORY_CREATE_REQUESTED.summary.base');
    tActivity('templates.events.REPOSITORY_CREATE_REQUESTED.summary.withRepository');
    tActivity('templates.events.REPOSITORY_APPROVAL.summary.base');
    tActivity('templates.events.REPOSITORY_APPROVAL.summary.withRepository');
    tActivity('templates.events.REPOSITORY_APPROVAL_REJECT.summary.base');
    tActivity('templates.events.REPOSITORY_APPROVAL_REJECT.summary.withRepository');
    tActivity('templates.events.REPOSITORY_CANCELED.summary.base');
    tActivity('templates.events.REPOSITORY_CANCELED.summary.withRepository');
    tActivity('templates.events.REPOSITORY_UPDATED.summary.base');
    tActivity('templates.events.REPOSITORY_UPDATED.summary.withRepository');
    tActivity('templates.events.PROJECT_CREATED.summary.base');
    tActivity('templates.events.PROJECT_CREATED.summary.withRepository');
    tActivity('templates.events.PROJECT_APPROVED.summary.base');
    tActivity('templates.events.PROJECT_APPROVED.summary.withRepository');
    tActivity('templates.events.PROJECT_REJECT.summary.base');
    tActivity('templates.events.PROJECT_REJECT.summary.withRepository');
    tActivity('templates.events.PROJECT_CHANGED.summary.base');
    tActivity('templates.events.PROJECT_CHANGED.summary.withRepository');
    tActivity('templates.events.PROJECT_CANCELED.summary.base');
    tActivity('templates.events.PROJECT_CANCELED.summary.withRepository');
    tActivity('templates.events.TICKET_CREATED.summary.base');
    tActivity('templates.events.TICKET_CREATED.summary.withRepository');
    tActivity('templates.events.TICKET_DELETED.summary.base');
    tActivity('templates.events.TICKET_DELETED.summary.withRepository');
    tActivity('templates.events.TICKET_CHANGED.summary.base');
    tActivity('templates.events.TICKET_CHANGED.summary.withRepository');
    tActivity('templates.events.TICKET_CLOSED.summary.base');
    tActivity('templates.events.TICKET_CLOSED.summary.withRepository');
    tActivity('templates.events.TICKET_COMMENT_CREATED.summary.base');
    tActivity('templates.events.TICKET_COMMENT_CREATED.summary.withRepository');
    tActivity('templates.events.TICKET_COMMENT_CHANGED.summary.base');
    tActivity('templates.events.TICKET_COMMENT_CHANGED.summary.withRepository');
    tActivity('templates.events.TICKET_COMMENT_DELETED.summary.base');
    tActivity('templates.events.TICKET_COMMENT_DELETED.summary.withRepository');
    tActivity('templates.events.TESTMR_CREATED.summary.base');
    tActivity('templates.events.TESTMR_CREATED.summary.withRepository');
    tActivity('templates.events.TESTMR_APPROVED.summary.base');
    tActivity('templates.events.TESTMR_APPROVED.summary.withRepository');
    tActivity('templates.events.TESTMR_REJECT.summary.base');
    tActivity('templates.events.TESTMR_REJECT.summary.withRepository');
    tActivity('templates.events.TESTMR_MERGED.summary.base');
    tActivity('templates.events.TESTMR_MERGED.summary.withRepository');
    tActivity('templates.events.TESTMR_CANCELED.summary.base');
    tActivity('templates.events.TESTMR_CANCELED.summary.withRepository');
    tActivity('templates.events.TESTMR_CLOSED.summary.base');
    tActivity('templates.events.TESTMR_CLOSED.summary.withRepository');
    tActivity('templates.events.TESTMR_REQUESTED.summary.base');
    tActivity('templates.events.TESTMR_REQUESTED.summary.withRepository');
    tActivity('templates.events.TESTMR_CHANGED.summary.base');
    tActivity('templates.events.TESTMR_CHANGED.summary.withRepository');
    tActivity('templates.events.TESTMR_SUCCEEDED.summary.base');
    tActivity('templates.events.TESTMR_SUCCEEDED.summary.withRepository');
    tActivity('templates.events.TESTMR_CHECKED.summary.base');
    tActivity('templates.events.TESTMR_CHECKED.summary.withRepository');
    tActivity('templates.events.ITBPI_SUCCEEDED.summary.base');
    tActivity('templates.events.ITBPI_SUCCEEDED.summary.withRepository');
    tActivity('templates.events.BOARD_CREATED.summary.base');
    tActivity('templates.events.BOARD_CREATED.summary.withRepository');
    tActivity('templates.events.BOARD_CHANGED.summary.base');
    tActivity('templates.events.BOARD_CHANGED.summary.withRepository');
    tActivity('templates.events.BOARD_DELETED.summary.base');
    tActivity('templates.events.BOARD_DELETED.summary.withRepository');
    tActivity('templates.events.MILESTONE_CREATED.summary.base');
    tActivity('templates.events.MILESTONE_CREATED.summary.withRepository');
    tActivity('templates.events.MILESTONE_CHANGED.summary.base');
    tActivity('templates.events.MILESTONE_CHANGED.summary.withRepository');
    tActivity('templates.events.MILESTONE_DELETED.summary.base');
    tActivity('templates.events.MILESTONE_DELETED.summary.withRepository');
    tActivity('templates.events.MILESTONE_EXPORT.summary.base');
    tActivity('templates.events.MILESTONE_EXPORT.summary.withRepository');
    tActivity('templates.events.SETTINGS_CHANGED.summary.base');
    tActivity('templates.events.SETTINGS_CHANGED.summary.withRepository');
    tActivity('templates.events.REPOSITORY_CHANGED.summary.base');
    tActivity('templates.events.REPOSITORY_CHANGED.summary.withRepository');
    tActivity('templates.events.TAG_CREATED.summary.base');
    tActivity('templates.events.TAG_CREATED.summary.withRepository');
    tActivity('templates.events.TAG_DELETED.summary.base');
    tActivity('templates.events.TAG_DELETED.summary.withRepository');
    tActivity('dashboardEventTemplates.PROJECT_CREATED.summary');
    tActivity('dashboardEventTemplates.PROJECT_APPROVED.summary');
    tActivity('dashboardEventTemplates.PROJECT_REJECT.summary');
    tActivity('dashboardEventTemplates.PROJECT_CHANGED.summary');
    tActivity('dashboardEventTemplates.PROJECT_CANCELED.summary');
    tActivity('dashboardEventTemplates.TICKET_CREATED.summary');
    tActivity('dashboardEventTemplates.TICKET_DELETED.summary');
    tActivity('dashboardEventTemplates.TICKET_CHANGED.summary');
    tActivity('dashboardEventTemplates.TICKET_CLOSED.summary');
    tActivity('dashboardEventTemplates.TICKET_COMMENT_CREATED.summary');
    tActivity('dashboardEventTemplates.TICKET_COMMENT_CHANGED.summary');
    tActivity('dashboardEventTemplates.TICKET_COMMENT_DELETED.summary');
    tActivity('dashboardEventTemplates.TESTMR_CREATED.summary');
    tActivity('dashboardEventTemplates.TESTMR_APPROVED.summary');
    tActivity('dashboardEventTemplates.TESTMR_REJECT.summary');
    tActivity('dashboardEventTemplates.TESTMR_MERGED.summary');
    tActivity('dashboardEventTemplates.TESTMR_CANCELED.summary');
    tActivity('dashboardEventTemplates.TESTMR_CLOSED.summary');
    tActivity('dashboardEventTemplates.TESTMR_REQUESTED.summary');
    tActivity('dashboardEventTemplates.TESTMR_CHANGED.summary');
    tActivity('dashboardEventTemplates.TESTMR_SUCCEEDED.summary');
    tActivity('dashboardEventTemplates.TESTMR_CHECKED.summary');
    tActivity('dashboardEventTemplates.ITBPI_SUCCEEDED.summary');
    tActivity('dashboardEventTemplates.BOARD_CREATED.summary');
    tActivity('dashboardEventTemplates.BOARD_CHANGED.summary');
    tActivity('dashboardEventTemplates.BOARD_DELETED.summary');
    tActivity('dashboardEventTemplates.MILESTONE_CREATED.summary');
    tActivity('dashboardEventTemplates.MILESTONE_CHANGED.summary');
    tActivity('dashboardEventTemplates.MILESTONE_DELETED.summary');
    tActivity('dashboardEventTemplates.MILESTONE_EXPORT.summary');
    tActivity('dashboardEventTemplates.SETTINGS_CHANGED.summary');
    tActivity('dashboardEventTemplates.REPOSITORY_CHANGED.summary');
  }

  const resolveActivityTemplateText = (
    review: ReviewThread['reviews'][number],
    templateKey: 'summaryKey' | 'detailKey',
  ) => {
    const key = review.reviewText?.activityTemplate?.[templateKey];
    if (!key) {
      return '';
    }

    const fallbackKey = key.endsWith('.summary.withRepository')
      ? key.replace(/\.summary\.withRepository$/, '.summary.base')
      : key.startsWith('dashboardEventTemplates.')
      ? key.replace('dashboardEventTemplates.', 'eventTemplates.')
      : undefined;
    const resolvedKey = hasActivityKey(key)
      ? key
      : fallbackKey && hasActivityKey(fallbackKey)
        ? fallbackKey
        : '';
    if (!resolvedKey) {
      return '';
    }

    const values = review.reviewText?.activityTemplate?.[
      templateKey === 'summaryKey' ? 'summaryValues' : 'detailValues'
    ] as Record<string, string | number> | undefined;

    return tActivity(resolvedKey, values ?? {});
  };

  const resolveActivitySummaryText = (review: ReviewThread['reviews'][number]) => {
    const fromTemplate = resolveActivityTemplateText(review, 'summaryKey').trim();
    return fromTemplate;
  };

  const resolveActivityDetailLines = (
    review: ReviewThread['reviews'][number],
    summaryText: string,
  ) => {
    const fromTemplate = resolveActivityTemplateText(review, 'detailKey').trim();
    const rawDetailLines = review.reviewText?.activityTemplate?.detailLines ?? [];
    const parsedComment = parseActivityComment(review.reviewText?.comment);
    const parsedLines = parsedComment.lines;
    const canUseParsedCommentFallback = Boolean(
      review.reviewText?.activityTemplate?.hasExplicitComment,
    );
    const hasDedicatedBody =
      Boolean(review.reviewText?.activityTemplate?.bodyMarkdown?.trim())
      || Boolean(
        review.reviewText?.comment?.trim()
        && isActivityMarkdownBodyEvent(review.reviewText?.type),
      );
    const tailLines =
      !canUseParsedCommentFallback
        ? []
        :
      hasDedicatedBody
        ? []
        : parsedLines.length > 1
        ? parsedLines.slice(1)
        : parsedLines.length === 1 && parsedLines[0] !== summaryText
          ? parsedLines
          : [];

    const merged = [
      fromTemplate,
      ...rawDetailLines,
      ...tailLines,
    ]
      .map((line) => line.trim())
      .filter(Boolean)
      .filter((line) => line !== summaryText);

    return [...new Set(merged)];
  };

  const resolveActivityBodyMarkdown = (review: ReviewThread['reviews'][number]) => {
    const explicitBody = review.reviewText?.activityTemplate?.bodyMarkdown?.trim();
    if (explicitBody) {
      return explicitBody;
    }

    const rawComment = review.reviewText?.comment?.trim();
    if (!rawComment || !isActivityMarkdownBodyEvent(review.reviewText?.type)) {
      return '';
    }
    return rawComment;
  };

  const resolveActivityExplicitComment = (review: ReviewThread['reviews'][number]) => {
    const hasExplicitComment = review.reviewText?.activityTemplate?.hasExplicitComment;
    if (!hasExplicitComment) {
      return '';
    }
    return review.reviewText?.comment?.trim() || '';
  };

  const renderActivityMarkdown = (value: string, className: string) => (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, gitlabHtmlSanitizeSchema]]}
      >
        {value}
      </ReactMarkdown>
    </div>
  );

  const renderMeasuredActivityBody = (
    content: ReactNode,
    options?: {
      bodyKey?: string;
      collapsed?: boolean;
      collapseEnabled?: boolean;
    },
  ) => {
    if (!options?.bodyKey) {
      return content;
    }

    const shouldCollapse = options.collapseEnabled && options.collapsed;

    return (
      <div
        ref={registerActivityBodyElement(options.bodyKey)}
        className={[
          styles.activityMeasuredBody,
          shouldCollapse ? styles.activityMeasuredBodyCollapsed : '',
        ].filter(Boolean).join(' ')}
        style={shouldCollapse ? { maxHeight: ACTIVITY_BODY_COLLAPSE_MAX_HEIGHT_PX } : undefined}
      >
        {content}
      </div>
    );
  };

  const renderActivityReviewBody = (
    review: ReviewThread['reviews'][number],
    threadId: number,
    className = styles.activityCommentMarkdown,
    textClassName = styles.activityCommentText,
    options?: {
      bodyKey?: string;
      collapsed?: boolean;
      collapseEnabled?: boolean;
    },
  ) => {
    const markdownBody = resolveActivityBodyMarkdown(review);
    if (markdownBody) {
      return renderMeasuredActivityBody(
        renderActivityMarkdown(markdownBody, className),
        options,
      );
    }

    return renderMeasuredActivityBody(
      (
        <Typography.Paragraph className={textClassName}>
          {renderActivityTextWithObjectLinks(
            review.reviewText?.comment ?? '',
            `${threadId}-comment-${review.id}`,
            {
              threadId,
              reviewId: review.id,
              mrInfoSeq: review.mrInfoSeq,
              projectId: review.reviewText?.activityTemplate?.projectId,
              taskId: typeof review.reviewText?.activityTemplate?.summaryValues?.taskId === 'number'
                ? review.reviewText.activityTemplate.summaryValues.taskId
                : undefined,
              milestoneId: typeof review.reviewText?.activityTemplate?.summaryValues?.milestoneId === 'number'
                ? review.reviewText.activityTemplate.summaryValues.milestoneId
                : undefined,
              branchName: review.reviewText?.activityTemplate?.branchName,
              eventCode: review.reviewText?.type,
            },
            resolveActivityInlineLinkTokens(review),
          )}
        </Typography.Paragraph>
      ),
      options,
    );
  };

  const renderActivityReviewItem = (
    review: ReviewThread['reviews'][number],
    thread: ReviewThread,
  ) => {
    const ownReview = isOwnReview(review);
    const reviewAuthor = review.userNm?.trim() || 'System';

    return (
      <div
        key={review.id}
        id={mode === 'activity' ? `activity-review-${thread.id}-${review.id}` : undefined}
        className={styles.activityCommentItem}
      >
        <Avatar size={24} src={review.userProfiles}>
          {reviewAuthor.slice(0, 1).toUpperCase()}
        </Avatar>
        <div className={styles.activityCommentBody}>
          <div className={styles.activityCommentMeta}>
            <Typography.Text className={styles.activityCommentAuthor}>
              {reviewAuthor}
            </Typography.Text>
            <Typography.Text className={styles.activityCommentTime}>
              {getRelativeTime(review.createAt ?? '', tCommon)}
            </Typography.Text>
            <div className={styles.activityCommentActions}>
              {renderActivityActionButton(
                'edit',
                <EditOutlined style={{ fontSize: token.fontSizeIcon }} />,
                'Edit',
                ownReview && onEdit
                  ? () => onEdit(thread.id, review.id)
                  : undefined,
                { className: styles.activityIconButtonEdit },
              )}
              {renderActivityActionButton('more', <MoreOutlined />, resolvedMoreActionsAriaLabel, ownReview && onMoreActions
                ? () => onMoreActions(thread.id, review.id)
                : undefined)}
            </div>
          </div>
          {renderActivityReviewBody(review, thread.id)}
        </div>
      </div>
    );
  };

  const renderComposer = (forceMarkdownEditor = false) => (
    <Flex
      vertical
      gap={isMrDetailFigmaPreset ? 12 : 8}
      className={isMrDetailFigmaPreset ? styles.mrDetailComposer : undefined}
    >
      <div
        data-cursor-tip={isMrDetailFigmaPreset && !forceMarkdownEditor ? 'mr-comment' : undefined}
        className={isMrDetailFigmaPreset
        ? [
          styles.composerEditorShell,
          composerErrorActive ? styles.composerEditorShellError : '',
        ].filter(Boolean).join(' ')
        : undefined}
      >
        {mode === 'activity' || isComposerExpanded || forceMarkdownEditor ? (
          <MarkdownEditor
            actions={{
              onChange: (nextMarkdown) => onDraftChange?.(nextMarkdown),
            }}
            value={draft}
            placeholder={resolvedCommentInputPlaceholder}
            autoFocus={forceMarkdownEditor}
            maxLength={draftMaxLength}
          />
        ) : (
          <Input
            value={draft}
            onFocus={() => setIsComposerExpanded(true)}
            onClick={() => setIsComposerExpanded(true)}
            onChange={(event) => onDraftChange?.(event.target.value)}
            placeholder={resolvedCommentInputPlaceholder}
            size="small"
          />
        )}
      </div>
      {composerErrorActive && composerErrorMessage ? (
        <div
          className={`${styles.composerValidationMessage} ${styles.composerValidationMessageActive}`}
          role="alert"
        >
          {composerErrorMessage}
        </div>
      ) : null}
      {isMrDetailFigmaPreset ? (
        <Flex
          align="flex-start"
          justify="space-between"
          gap={12}
          wrap
          className={styles.mrDetailComposerFooter}
        >
          <Flex
            justify="flex-start"
            gap={12}
            wrap
            className={styles.mrDetailComposerActions}
          >
            {approvedByCurrentUser ? (
              onCancelApproval ? (
                <Button
                  className={styles.mrDetailComposerButton}
                  onClick={onCancelApproval}
                  disabled={!canSubmitApprovalAction}
                >
                  {tDetail('cancelMrApproval')}
                </Button>
              ) : null
            ) : (
              <>
                {onApproveWithComment ? (
                  <Button
                    type="primary"
                    className={styles.mrDetailComposerButton}
                    onClick={onApproveWithComment}
                    disabled={!canSubmitApprovalAction || disableApprovalCommentActions}
                  >
                    {tDetail('approveMr')}
                  </Button>
                ) : null}
                {onRejectWithComment ? (
                  <Button
                    danger
                    className={styles.mrDetailComposerButton}
                    onClick={onRejectWithComment}
                    disabled={!canSubmitApprovalAction || disableApprovalCommentActions || rejectWithCommentDisabled}
                  >
                    {tDetail('rejectMr')}
                  </Button>
                ) : null}
              </>
            )}
            {showReplyCancel ? (
              <Button
                className={styles.mrDetailComposerButton}
                onClick={() => {
                  setIsComposerExpanded(false);
                  onCancel?.();
                }}
              >
                {tCommon('cancel')}
              </Button>
            ) : null}
            {activeThreadId ? (
              <Button
                type="primary"
                className={styles.mrDetailComposerButton}
                onClick={onSubmit}
                disabled={!canSubmit}
              >
                {submitLabel ?? tRepo('reply')}
              </Button>
            ) : (
              <Button
                className={styles.mrDetailComposerButton}
                onClick={onSubmit}
                disabled={!canSubmit}
              >
                {submitLabel ?? tRepo('createComment')}
              </Button>
            )}
          </Flex>
          {draftCounterLabel ? (
            <div
              className={[
                styles.draftCounter,
                styles.mrDetailComposerCounter,
                isDraftOverLimit ? styles.draftCounterError : '',
              ].filter(Boolean).join(' ')}
            >
              {draftCounterLabel}
            </div>
          ) : null}
        </Flex>
      ) : (
        <>
          {draftCounterLabel ? (
            <div className={`${styles.draftCounter} ${isDraftOverLimit ? styles.draftCounterError : ''}`}>
              {draftCounterLabel}
            </div>
          ) : null}
          <Flex justify="flex-start" gap={8} wrap>
            {approvedByCurrentUser ? (
              onCancelApproval ? (
                <Button onClick={onCancelApproval} disabled={!canSubmitApprovalAction}>
                  {tDetail('cancelMrApproval')}
                </Button>
              ) : null
            ) : (
              <>
                {onApproveWithComment ? (
                  <Button
                    type="primary"
                    onClick={onApproveWithComment}
                    disabled={!canSubmitApprovalAction || disableApprovalCommentActions}
                  >
                    {tDetail('approveMr')}
                  </Button>
                ) : null}
                {onRejectWithComment ? (
                  <Button
                    danger
                    onClick={onRejectWithComment}
                    disabled={!canSubmitApprovalAction || disableApprovalCommentActions || rejectWithCommentDisabled}
                  >
                    {tDetail('rejectMr')}
                  </Button>
                ) : null}
              </>
            )}
            {showReplyCancel ? (
              <Button
                onClick={() => {
                  setIsComposerExpanded(false);
                  onCancel?.();
                }}
              >
                {tCommon('cancel')}
              </Button>
            ) : null}
            {activeThreadId ? (
              <Button type="primary" onClick={onSubmit} disabled={!canSubmit}>
                {submitLabel ?? tRepo('reply')}
              </Button>
            ) : (
              <Button onClick={onSubmit} disabled={!canSubmit}>
                {submitLabel ?? tRepo('createComment')}
              </Button>
            )}
          </Flex>
        </>
      )}
    </Flex>
  );

  const buildActivityPayloadBase = (
    threadId: number,
    review: ReviewThread['reviews'][number],
    eventCode?: string,
  ) => ({
    threadId,
    reviewId: review.id,
    mrInfoSeq: review.mrInfoSeq,
    projectId: review.reviewText?.activityTemplate?.projectId,
    taskId: typeof review.reviewText?.activityTemplate?.summaryValues?.taskId === 'number'
      ? review.reviewText.activityTemplate.summaryValues.taskId
      : undefined,
    milestoneId: typeof review.reviewText?.activityTemplate?.summaryValues?.milestoneId === 'number'
      ? review.reviewText.activityTemplate.summaryValues.milestoneId
      : undefined,
    branchName: review.reviewText?.activityTemplate?.branchName,
    eventCode,
  });

  const renderActivityNode = (
    review: ReviewThread['reviews'][number],
    eventCode: string | undefined,
    layout: ActivityRenderLayout,
    placement: 'inline' | 'rail' = 'inline',
  ) => {
    const nodeStyle = layout.nodeStyle;
    const placementClassName = placement === 'rail' ? styles.activityNodeRail : '';

    if (nodeStyle === 'systemDot') {
      return (
        <span
          className={[
            styles.activityNode,
            styles.activityNodeDot,
            resolveActivityNodeToneClassName(layout.iconTone),
            placementClassName,
          ].filter(Boolean).join(' ')}
        />
      );
    }

    if (nodeStyle === 'systemIcon24') {
      const activityNodeAsset = resolveActivitySystemNodeAsset(layout, eventCode);
      return (
        <span
          className={[
            styles.activityNode,
            styles.activityNodeSystemIcon,
            activityNodeAsset ? '' : resolveActivityNodeToneClassName(layout.iconTone),
            placementClassName,
          ].filter(Boolean).join(' ')}
        >
          {activityNodeAsset ?? resolveActivityIcon(eventCode)}
        </span>
      );
    }

    if (nodeStyle === 'userAvatar32') {
      const reviewAuthor = review.userNm?.trim() || 'U';
      return (
        <span className={[styles.activityNode, styles.activityNodeComment, placementClassName].filter(Boolean).join(' ')}>
          <Avatar
            size={32}
            src={review.userProfiles}
            className={styles.activityAvatarNode}
          >
            {reviewAuthor.slice(0, 1).toUpperCase()}
          </Avatar>
        </span>
      );
    }

    if (nodeStyle === 'botAvatar32') {
      return (
        <span className={[styles.activityNode, styles.activityNodeBot, placementClassName].filter(Boolean).join(' ')}>
          <ShiIconTechGuy className={styles.activityNodeAssetTechGuy} />
        </span>
      );
    }

    if (nodeStyle === 'securityAvatar32') {
      return (
        <span className={[styles.activityNode, styles.activityNodeSecurityActor, placementClassName].filter(Boolean).join(' ')}>
          <ShiIconRino className={styles.activityNodeAssetRino} />
        </span>
      );
    }

    return (
      <span className={resolveActivityNodeClassName(layout.iconTone, placement)}>
        {resolveActivityIcon(eventCode)}
      </span>
    );
  };

  const renderActivityActionButton = (
    key: string,
    icon: ReactNode,
    label: string,
    onClick?: () => void,
    options?: {
      className?: string;
    },
  ) => {
    if (!onClick) {
      return null;
    }

    return (
      <Button
        key={key}
        size="small"
        className={[styles.activityIconButton, options?.className].filter(Boolean).join(' ')}
        icon={icon}
        aria-label={label}
        onClick={onClick}
      />
    );
  };

  const renderActivityInlineDiffSection = (
    thread: ReviewThread,
    isCollapsed: boolean,
    options?: {
      inset?: boolean;
      includeToggle?: boolean;
      showCount?: boolean;
    },
  ) => {
    const context = inlineDiffContextByThreadId?.[thread.id];
    if (!context) {
      return null;
    }
    const includeToggle = options?.includeToggle ?? true;
    const showCount = options?.showCount ?? true;
    const wrapClassName = [
      styles.activityDiffWrap,
      options?.inset ? styles.activityDiffWrapInset : '',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <div className={wrapClassName}>
        <div className={styles.activityDiffHead}>
          <div className={styles.activityDiffMeta}>
            <ShiIconFileList className={styles.activityDiffFileIcon} />
            <Typography.Text className={styles.activityDiffFileLabel}>
              {getInlineFilePath(thread) ?? 'file'}
            </Typography.Text>
            {showCount ? (
              <Typography.Text className={styles.activityDiffCountLabel}>
                {resolveCommentCountLabel(thread.reviews.length)}
              </Typography.Text>
            ) : null}
          </div>
          {includeToggle ? (
            <button
              type="button"
              className={styles.activityDiffToggle}
              onClick={() => toggleThreadCollapsed(thread.id, !isCollapsed)}
            >
              {isCollapsed ? resolvedExpandLabel : resolvedCollapseLabel}
              {isCollapsed ? <DownOutlined /> : <UpOutlined />}
            </button>
          ) : null}
        </div>
        {!isCollapsed ? (
          <CodeDiffViewer
            codeA={context.oldCode}
            codeB={context.newCode}
            filename={getInlineFilePath(thread) ?? 'inline-comment.ts'}
            showHeader={false}
            showLanguage={false}
            showLineNumbers={false}
            viewType="split"
            frameRadius={0}
          />
        ) : null}
      </div>
    );
  };

  const renderActivityStructuredCard = (
    review: ReviewThread['reviews'][number],
    threadId: number,
    layout: ActivityRenderLayout,
    eventCode: string | undefined,
    detailLines: string[],
  ) => {
    const cardKind = layout.structuredCardKind;
    if (!cardKind) {
      return null;
    }

    const summaryValues = review.reviewText?.activityTemplate?.summaryValues as Record<string, string | number> | undefined;
    const detailValues = review.reviewText?.activityTemplate?.detailValues as Record<string, string | number> | undefined;
    const branchLabel = review.reviewText?.activityTemplate?.branchName?.trim()
      || (typeof summaryValues?.branchLabel === 'string' ? summaryValues.branchLabel : '')
      || (typeof detailValues?.branchLabel === 'string' ? detailValues.branchLabel : '');
    const commitSha = (
      typeof detailValues?.commitSha === 'string'
        ? detailValues.commitSha
        : typeof summaryValues?.commitSha === 'string'
          ? summaryValues.commitSha
          : ''
    ).trim();
    const commitMessage = (
      typeof detailValues?.commitMessage === 'string'
        ? detailValues.commitMessage
        : typeof summaryValues?.commitMessage === 'string'
          ? summaryValues.commitMessage
          : ''
    ).trim();
    const pipelineStatus = (
      typeof summaryValues?.pipelineStatus === 'string'
        ? summaryValues.pipelineStatus
        : typeof detailValues?.pipelineStatus === 'string'
          ? detailValues.pipelineStatus
          : ''
    ).trim().toLowerCase() as PipelineDisplayStatus | '';
    const securitySummary = (
      typeof detailValues?.securitySummary === 'string'
        ? detailValues.securitySummary
        : typeof summaryValues?.securitySummary === 'string'
          ? summaryValues.securitySummary
          : ''
    ).trim();
    const securityBadges = parseActivitySecurityBadges(securitySummary);
    const renderedSecurityBadges = cardKind === 'security' && securityBadges.length === 0
      ? emptySecurityBadges
      : securityBadges;
    const payloadBase = buildActivityPayloadBase(threadId, review, eventCode);
    const activityObject = review.reviewText?.activityTemplate?.object?.trim().toUpperCase() ?? '';
    const shouldLinkCommitTagToMr = activityObject === 'COMMENT' || activityObject === 'DIFF_COMMENT';
    const commitToken = shouldLinkCommitTagToMr ? resolveMrToken(review.mrInfoSeq) ?? `commit ${commitSha}` : `commit ${commitSha}`;
    const branchOnClick = branchLabel && onActivityObjectClick
      ? () => {
          void onActivityObjectClick({
            ...payloadBase,
            token: `branch ${branchLabel}`,
          });
        }
      : undefined;
    const commitOnClick = commitSha && onActivityObjectClick
      ? () => {
          void onActivityObjectClick({
            ...payloadBase,
            token: commitToken,
          });
        }
      : undefined;
    return (
      <div className={styles.activityStructuredCard}>
        {(cardKind === 'commit' || cardKind === 'pipeline' || cardKind === 'security') ? (
          <div className={styles.activityStructuredTagRow}>
            {cardKind !== 'pipeline' && branchLabel ? (
              <ShiTagLabel
                type="branch_single"
                value={branchLabel}
                onClick={branchOnClick}
              />
            ) : null}
            {cardKind === 'commit' && commitSha ? (
              <ShiTagLabel
                type="commit"
                value={commitSha}
                onClick={commitOnClick}
              />
            ) : null}
            {cardKind === 'pipeline' && pipelineStatus ? (
              <PipelineStatusTag status={pipelineStatus} />
            ) : null}
            {cardKind === 'security' && renderedSecurityBadges.map((badge) => (
              <span
                key={`${threadId}-${badge.label}`}
                className={styles.activitySeverityBadge}
              >
                {resolveActivitySeverityIcon(badge)}
                <span className={styles.activitySeverityLabel}>{severityLabels[badge.label.replace(/\s+/g, '')] ?? badge.label}</span>
                {badge.count ? (
                  <span className={styles.activitySeverityCount}>{badge.count}</span>
                ) : null}
              </span>
            ))}
          </div>
        ) : null}
        {cardKind === 'commit' && commitMessage && commitMessage !== '-' ? (
          <Typography.Paragraph className={styles.activityStructuredText}>
            {commitMessage}
          </Typography.Paragraph>
        ) : null}
        {cardKind === 'pipeline' && detailLines.length > 0 ? (
          <div className={styles.activityStructuredTextGroup}>
            {detailLines.map((line, detailIndex) => (
              <Typography.Paragraph
                key={`${threadId}-pipeline-detail-${detailIndex}`}
                className={styles.activityStructuredText}
              >
                {renderActivityTextWithObjectLinks(
                  line,
                  `${threadId}-pipeline-detail-${detailIndex}`,
                  payloadBase,
                  resolveActivityInlineLinkTokens(review),
                )}
              </Typography.Paragraph>
            ))}
          </div>
        ) : null}
        {cardKind === 'ticketStatus' ? (
          (() => {
            const ticketStatus = resolveActivityTicketStatusDisplay(review, detailLines);
            if (!ticketStatus) {
              return null;
            }

            return (
              <ShiTagBasicStatus
                value={ticketStatus.label}
                tone={ticketStatus.tone}
              />
            );
          })()
        ) : null}
        {cardKind === 'generic' ? (
          <div className={styles.activityStructuredTextGroup}>
            {detailLines.map((line, detailIndex) => (
              <Typography.Paragraph
                key={`${threadId}-generic-detail-${detailIndex}`}
                className={styles.activityStructuredText}
              >
                {renderActivityTextWithObjectLinks(
                  line,
                  `${threadId}-generic-detail-${detailIndex}`,
                  payloadBase,
                  resolveActivityInlineLinkTokens(review),
                )}
              </Typography.Paragraph>
            ))}
          </div>
        ) : null}
      </div>
    );
  };

  const buildActivityFooterParticipants = (reviews: ReviewThread['reviews']) => {
    const seen = new Set<string>();
    return reviews
      .map((review) => ({
        key: review.userId?.trim() || review.userNm?.trim() || String(review.id),
        name: review.userNm?.trim() || 'U',
        src: review.userProfiles,
      }))
      .filter((participant) => {
        if (seen.has(participant.key)) {
          return false;
        }
        seen.add(participant.key);
        return true;
      });
  };

  const renderActivityPanelFooter = (
    thread: ReviewThread,
    layout: ActivityRenderLayout,
    options: {
      isCollapsed: boolean;
      canCollapseContent: boolean;
      collapseBody: boolean;
      showDivider: boolean;
      participants?: ReturnType<typeof buildActivityFooterParticipants>;
      variant?: 'default' | 'collapsedCommentThread';
    },
  ) => {
    const shouldShowExpandFooter = layout.footerMode === 'expandLink' && options.collapseBody;
    const shouldShowCommentSummaryFooter = layout.footerMode === 'commentSummary'
      && (options.canCollapseContent || thread.reviews.length > 1);

    if (!shouldShowExpandFooter && !shouldShowCommentSummaryFooter) {
      return null;
    }

    const participants = options.participants ?? buildActivityFooterParticipants(thread.reviews);
    const visibleParticipants = options.variant === 'collapsedCommentThread'
      ? participants.slice(0, 1)
      : participants.slice(0, 2);
    const hiddenParticipantCount = Math.max(0, participants.length - visibleParticipants.length);
    const replySummaryCount = Math.max(0, thread.reviews.length - 1);
    const commentSummaryCountLabel = resolveCommentCountLabel(replySummaryCount);
    const footerLabel = shouldShowCommentSummaryFooter
      ? options.isCollapsed
        ? options.variant === 'collapsedCommentThread'
          ? commentSummaryCountLabel
          : resolveCommentCountLabel(thread.reviews.length)
        : resolvedCollapseLabel
      : options.isCollapsed
        ? resolvedExpandLabel
        : resolvedCollapseLabel;
    const footerIcon = shouldShowCommentSummaryFooter && options.isCollapsed
      ? <RightOutlined />
      : options.isCollapsed
        ? <DownOutlined />
        : <UpOutlined />;

    return (
      <div
        className={[
          styles.activityPanelFooter,
          options.showDivider ? styles.activityPanelFooterDivider : '',
          shouldShowCommentSummaryFooter && !options.isCollapsed
            ? styles.activityPanelFooterCommentSummaryExpanded
            : '',
          options.variant === 'collapsedCommentThread' ? styles.activityPanelFooterCommentSummaryCollapsed : '',
        ].filter(Boolean).join(' ')}
      >
        <button
          type="button"
          className={[
            styles.activityPanelFooterButton,
            options.variant === 'collapsedCommentThread' ? styles.activityPanelFooterButtonCommentSummaryCollapsed : '',
          ].filter(Boolean).join(' ')}
          onClick={() => toggleThreadCollapsed(thread.id, !options.isCollapsed)}
        >
          {footerIcon}
          <span>{footerLabel}</span>
        </button>
        {shouldShowCommentSummaryFooter && options.isCollapsed && participants.length > 0 ? (
          <div
            className={[
              styles.activityPanelFooterParticipants,
              options.variant === 'collapsedCommentThread' ? styles.activityPanelFooterParticipantsCommentSummaryCollapsed : '',
            ].filter(Boolean).join(' ')}
          >
            {visibleParticipants.map((participant) => (
              <Avatar
                key={`${thread.id}-${participant.key}`}
                size={24}
                src={participant.src}
                className={[
                  styles.activityPanelFooterAvatar,
                  options.variant === 'collapsedCommentThread' ? styles.activityPanelFooterAvatarCommentSummaryCollapsed : '',
                ].filter(Boolean).join(' ')}
              >
                {participant.name.slice(0, 1).toUpperCase()}
              </Avatar>
            ))}
            {hiddenParticipantCount > 0 ? (
              <span
                className={[
                  styles.activityPanelFooterOverflow,
                  options.variant === 'collapsedCommentThread' ? styles.activityPanelFooterOverflowCommentSummaryCollapsed : '',
                ].filter(Boolean).join(' ')}
              >
                <span className={styles.activityPanelFooterOverflowText}>
                  +{hiddenParticipantCount}
                </span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  };

  const renderActivityRootCommentPanel = (
    thread: ReviewThread,
    rootReview: ReviewThread['reviews'][number],
    layout: ActivityRenderLayout,
    options: {
      eventCode?: string;
      isCollapsed: boolean;
      canCollapseContent: boolean;
      showInlineDiff: boolean;
      bodyKey?: string;
      collapseBody: boolean;
    },
  ) => {
    const payloadBase = buildActivityPayloadBase(thread.id, rootReview, options.eventCode);
    const rootSummaryText = resolveActivitySummaryText(rootReview);
    const rootHeaderParts = resolveActivityHeaderSummaryParts(rootSummaryText, rootReview.userNm ?? '');
    const rootBody = resolveActivityBodyMarkdown(rootReview) || resolveActivityExplicitComment(rootReview);
    const replyReviews = thread.reviews.slice(1);
    const ownRootReview = isOwnReview(rootReview);
    const showPanelContent = !options.canCollapseContent || !options.isCollapsed;
    const isCollapsedMultiReplyCommentSummary =
      options.isCollapsed
      && replyReviews.length > 0;
    const footer = renderActivityPanelFooter(thread, layout, {
      isCollapsed: options.isCollapsed,
      canCollapseContent: options.canCollapseContent || replyReviews.length > 0,
      collapseBody: options.collapseBody,
      showDivider: showPanelContent,
      participants: isCollapsedMultiReplyCommentSummary
        ? buildActivityFooterParticipants(replyReviews)
        : undefined,
      variant: isCollapsedMultiReplyCommentSummary ? 'collapsedCommentThread' : 'default',
    });

    return (
      <div className={styles.activityCommentPanel}>
        <div className={styles.activityRootCommentHeader}>
          <div className={styles.activityRootCommentHeaderMeta}>
            {rootHeaderParts.actorText ? (
              <Typography.Text className={styles.activityRootCommentAuthor}>
                {rootHeaderParts.actorText}
              </Typography.Text>
            ) : null}
            <Typography.Text className={styles.activityRootCommentSummary}>
              {renderActivityTextWithObjectLinks(
                rootHeaderParts.summaryText || rootSummaryText,
                `${thread.id}-root-summary`,
                payloadBase,
                resolveActivityInlineLinkTokens(rootReview),
              )}
            </Typography.Text>
            <Typography.Text className={styles.activityTimeLabel}>
              {getRelativeTime(rootReview.createAt ?? '', tCommon)}
            </Typography.Text>
          </div>
          <div className={styles.activityRootCommentHeaderActions}>
            {layout.headerActionMode === 'outlinedIconButtons'
              ? (
                <>
                  {renderActivityActionButton(
                    'edit',
                    <EditOutlined style={{ fontSize: token.fontSizeIcon }} />,
                    'Edit',
                    ownRootReview && onEdit
                      ? () => onEdit(thread.id, rootReview.id)
                      : undefined,
                    { className: styles.activityIconButtonEdit },
                  )}
                  {renderActivityActionButton('more', <MoreOutlined />, resolvedMoreActionsAriaLabel, ownRootReview && onMoreActions
                    ? () => onMoreActions(thread.id, rootReview.id)
                    : undefined)}
                </>
              )
              : null}
          </div>
        </div>
        {layout.footerMode === 'commentSummary' ? footer : null}
        {showPanelContent ? (
          <div className={styles.activityRootCommentContent}>
            {layout.diffMode === 'fileHeaderTable' && options.showInlineDiff ? renderActivityInlineDiffSection(thread, false, {
              inset: true,
              includeToggle: false,
              showCount: false,
            }) : null}
            {rootBody ? (
              <div
                className={[
                  styles.activityRootCommentBody,
                  options.collapseBody && options.isCollapsed ? styles.activityRootCommentBodyCollapsed : '',
                ].filter(Boolean).join(' ')}
              >
                {renderActivityReviewBody(rootReview, thread.id, styles.activityCommentMarkdown, styles.activityCommentText, {
                  bodyKey: options.bodyKey,
                  collapsed: options.isCollapsed,
                  collapseEnabled: options.collapseBody,
                })}
              </div>
            ) : null}
            {replyReviews.length > 0 ? (
              <div className={styles.activityCommentReplies}>
                {replyReviews.map((review) => renderActivityReviewItem(review, thread))}
              </div>
            ) : null}
            {resolvedActivityRenderPreset !== 'ticketDetail' && showInlineComposer && activeThreadId === thread.id ? (
              <div className={styles.activityCommentComposer}>
                {renderComposer(true)}
              </div>
            ) : null}
          </div>
        ) : null}
        {layout.footerMode !== 'commentSummary' ? footer : null}
      </div>
    );
  };

  const renderActivityContentPanel = (
    thread: ReviewThread,
    review: ReviewThread['reviews'][number],
    layout: ActivityRenderLayout,
    options: {
      eventCode?: string;
      summaryText: string;
      isCollapsed: boolean;
      canCollapseContent: boolean;
      collapseBody: boolean;
      bodyKey?: string;
      renderBody: () => ReactNode;
    },
  ) => {
    const payloadBase = buildActivityPayloadBase(thread.id, review, options.eventCode);
    const ownReview = isOwnReview(review);
    const showPanelContent = !options.canCollapseContent || !options.isCollapsed;
    const headerParts = resolveActivityHeaderSummaryParts(options.summaryText, review.userNm ?? '');
    const footer = renderActivityPanelFooter(thread, layout, {
      isCollapsed: options.isCollapsed,
      canCollapseContent: options.canCollapseContent,
      collapseBody: options.collapseBody,
      showDivider: showPanelContent,
    });

    return (
      <div className={styles.activityCommentPanel}>
        <div className={styles.activityRootCommentHeader}>
          <div className={styles.activityRootCommentHeaderMeta}>
            {headerParts.actorText ? (
              <Typography.Text className={styles.activityRootCommentAuthor}>
                {headerParts.actorText}
              </Typography.Text>
            ) : null}
            <Typography.Text className={styles.activityRootCommentSummary}>
              {renderActivityTextWithObjectLinks(
                headerParts.summaryText || options.summaryText,
                `${thread.id}-panel-summary`,
                payloadBase,
                resolveActivityInlineLinkTokens(review),
              )}
            </Typography.Text>
            <Typography.Text className={styles.activityTimeLabel}>
              {getRelativeTime(review.createAt ?? '', tCommon)}
            </Typography.Text>
          </div>
          <div className={styles.activityRootCommentHeaderActions}>
            {layout.headerActionMode === 'outlinedIconButtons'
              ? (
                <>
                  {renderActivityActionButton(
                    'edit',
                    <EditOutlined style={{ fontSize: token.fontSizeIcon }} />,
                    'Edit',
                    ownReview && onEdit
                      ? () => onEdit(thread.id, review.id)
                      : undefined,
                    { className: styles.activityIconButtonEdit },
                  )}
                  {renderActivityActionButton('more', <MoreOutlined />, resolvedMoreActionsAriaLabel, ownReview && onMoreActions
                    ? () => onMoreActions(thread.id, review.id)
                    : undefined)}
                </>
              )
              : null}
          </div>
        </div>
        {layout.footerMode === 'commentSummary' ? footer : null}
        {showPanelContent ? (
          <div className={styles.activityRootCommentContent}>
            {options.renderBody()}
          </div>
        ) : null}
        {layout.footerMode !== 'commentSummary' ? footer : null}
      </div>
    );
  };

  const containerClassName = [
    styles.container,
    variant === 'flat' ? styles.containerFlat : styles.containerBoxed,
    mode === 'activity' ? styles.containerActivity : '',
    isMrDetailFigmaPreset ? styles.containerMrDetailFigma : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={containerClassName} style={activityThemeStyle}>
      <Flex vertical gap={mode === 'activity' ? 0 : 12}>
        {showEmpty ? (
          <div className={isCenteredEmptyState ? styles.emptyStateCentered : undefined}>
            <Empty image={(<RepositoryEmptyStateImage />)} description={resolvedEmptyMessage} />
          </div>
        ) : (
          threads.map((thread, index) => {
            const rootReview = thread.reviews[0];
            const latestReview = thread.reviews[thread.reviews.length - 1];
            const headlineReview =
              mode === 'activity'
              && rootReview
              && isCommentEvent(rootReview.reviewText?.type)
                ? rootReview
                : latestReview;
            const eventCode = headlineReview?.reviewText?.type;
            const rootEventCode = rootReview?.reviewText?.type;
            const activitySummaryText =
              mode === 'activity' && headlineReview
                ? resolveActivitySummaryText(headlineReview)
                : '';
            const activityDetailLines =
              mode === 'activity' && headlineReview
                ? resolveActivityDetailLines(headlineReview, activitySummaryText)
                : [];
            const activityActorName = headlineReview?.userNm?.trim() ?? '';
            const headlineHeaderParts = resolveActivityHeaderSummaryParts(
              activitySummaryText,
              activityActorName,
            );
            const hasInlineDiffContext = Boolean(inlineDiffContextByThreadId?.[thread.id]);
            const threadActivityRenderPreset = resolveActivityInlineDiffRenderPreset(resolvedActivityRenderPreset, hasInlineDiffContext);
            const rootActivityBody = (
              mode === 'activity' && rootReview
                ? resolveActivityBodyMarkdown(rootReview) || resolveActivityExplicitComment(rootReview)
                : ''
            );
            const rootBodyKey = `${thread.id}-root-body`;
            const rootBodyOverflow = isActivityBodyOverflow(rootBodyKey);
            const buildActivityRenderInput = (
              review: ReviewThread['reviews'][number],
            ): ResolveActivityRenderTypeInput => {
              const activityTemplate = review.reviewText?.activityTemplate;

              return {
                preset: threadActivityRenderPreset,
                eventCode: review.reviewText?.type,
                actorName: review.userNm,
                userId: review.userId,
                actor: activityTemplate?.actor,
                object: activityTemplate?.object,
                action: activityTemplate?.action,
                context: activityTemplate?.context,
                hasExplicitComment: activityTemplate?.hasExplicitComment,
                hasBody: Boolean(rootActivityBody),
                hasDetailLines: activityDetailLines.length > 0,
                hasInlineDiff: hasInlineDiffContext,
                hasReplies: thread.reviews.length > 1,
              };
            };
            const rootActivityRenderInput =
              mode === 'activity' && rootReview
                ? buildActivityRenderInput(rootReview)
                : null;
            const headlineActivityRenderInput =
              mode === 'activity' && headlineReview
                ? buildActivityRenderInput(headlineReview)
                : null;
            const rootActivityLayout = rootActivityRenderInput
              ? resolveActivityRenderLayout(rootActivityRenderInput)
              : null;
            const headlineActivityLayout = headlineActivityRenderInput
              ? resolveActivityRenderLayout(headlineActivityRenderInput)
              : null;
            const shouldRenderDetailedCommentPanel =
              mode === 'activity'
              && Boolean(rootReview)
              && rootActivityLayout?.surface === 'threadCard';
            const shouldRenderStructuredCard =
              mode === 'activity'
              && Boolean(headlineReview)
              && Boolean(headlineActivityLayout?.structuredCardKind)
              && headlineActivityLayout?.surface === 'card';
            const hasRenderableActivityContent =
              Boolean(rootActivityBody)
              || shouldRenderStructuredCard
              || activityDetailLines.length > 0
              || hasInlineDiffContext
              || thread.reviews.length > 1;
            const shouldRenderContentPanel =
              mode === 'activity'
              && Boolean(headlineReview)
              && !shouldRenderDetailedCommentPanel
              && headlineActivityLayout?.surface === 'card'
              && hasRenderableActivityContent;
            const shouldApplyPanelBodyInset =
              shouldRenderDetailedCommentPanel || shouldRenderContentPanel;
            const collapseBodyByHeight =
              rootActivityLayout?.collapsePolicy === 'renderedHeight' && rootBodyOverflow;
            const canCollapseDetailedCommentContent =
              shouldRenderDetailedCommentPanel
              && rootActivityLayout?.renderType === '2e'
              && thread.reviews.length > 1;
            const isCollapsed = isThreadCollapsed(
              thread.id,
              (rootActivityLayout?.renderType === '2e'
                && rootActivityLayout?.footerMode === 'commentSummary'
                && thread.reviews.length > 1)
              || collapseBodyByHeight,
            );
            const contentPanelReview = rootReview ?? headlineReview;
            const activityLayoutForRow = rootActivityLayout ?? headlineActivityLayout;
            if (mode === 'activity' && !activityLayoutForRow) {
              return null;
            }
            const anchorReview = rootReview ?? contentPanelReview;
            const activityReviewAnchorId =
              mode === 'activity' && anchorReview
                ? `activity-review-${thread.id}-${anchorReview.id}`
                : undefined;
            const activityRailReview =
              shouldRenderDetailedCommentPanel && rootReview
                ? rootReview
                : shouldRenderContentPanel && contentPanelReview
                  ? contentPanelReview
                  : headlineReview;
            const activityRailEventCode =
              activityRailReview?.id === rootReview?.id
                ? rootEventCode
                : eventCode;
            const activityRailLayout =
              activityRailReview?.id === rootReview?.id
                ? (rootActivityLayout ?? headlineActivityLayout)
                : (headlineActivityLayout ?? rootActivityLayout);

            return (
              <div
                key={thread.id}
                id={mode === 'activity' ? `activity-thread-${thread.id}` : undefined}
                className={mode === 'activity' ? styles.activityRow : undefined}
                style={mode === 'activity' && activityLayoutForRow
                  ? resolveActivityRowStyle(activityLayoutForRow)
                  : undefined}
              >
                {mode === 'activity' ? (
                  <div className={styles.activityRail}>
                    {index > 0 ? (
                      <span className={[styles.activityLine, styles.activityLineBefore].join(' ')} />
                    ) : null}
                    <span className={styles.activityRailStart}>
                      {activityRailReview && activityRailLayout
                        ? renderActivityNode(
                          activityRailReview,
                          activityRailEventCode,
                          activityRailLayout,
                          'rail',
                        )
                        : null}
                    </span>
                    {index < threads.length - 1 ? (
                      <span className={[styles.activityLine, styles.activityLineAfter].join(' ')} />
                    ) : null}
                  </div>
                ) : null}
                <div
                  className={mode === 'activity'
                    ? [
                      styles.activityBody,
                      shouldApplyPanelBodyInset ? styles.activityBodyPanel : '',
                    ].filter(Boolean).join(' ')
                    : undefined}
                >
                  <Flex vertical gap={mode === 'activity' ? 0 : 8}>
                    {mode === 'activity' ? (
                      headlineReview ? (
                        <article id={activityReviewAnchorId} className={styles.activityEvent}>
                          {shouldRenderDetailedCommentPanel && rootReview && (rootActivityLayout ?? headlineActivityLayout) ? (
                            renderActivityRootCommentPanel(thread, rootReview, rootActivityLayout ?? headlineActivityLayout, {
                              eventCode: rootEventCode,
                              isCollapsed,
                              canCollapseContent: canCollapseDetailedCommentContent,
                              showInlineDiff: hasInlineDiffContext,
                              bodyKey: rootBodyKey,
                              collapseBody: collapseBodyByHeight,
                            })
                          ) : (
                            <>
                              {shouldRenderContentPanel && contentPanelReview && headlineActivityLayout ? (
                                renderActivityContentPanel(thread, contentPanelReview, headlineActivityLayout, {
                                  eventCode,
                                  summaryText: activitySummaryText || resolveActivityEventLabel(eventCode),
                                  isCollapsed,
                                  canCollapseContent: thread.reviews.length > 1,
                                  collapseBody: collapseBodyByHeight,
                                  bodyKey: rootBodyKey,
                                  renderBody: () => (
                                    <>
                                      {shouldRenderStructuredCard
                                      && headlineReview
                                      && headlineActivityLayout ? (
                                        renderActivityStructuredCard(
                                          headlineReview,
                                          thread.id,
                                          headlineActivityLayout,
                                          eventCode,
                                          activityDetailLines,
                                        )
                                      ) : null}

                                      {activityDetailLines.length > 0
                                      && !hasInlineDiffContext
                                      && headlineActivityLayout?.showDetailLines
                                      && !shouldRenderStructuredCard ? (
                                        <div className={styles.activityDetailLines}>
                                          {activityDetailLines.map((line, detailIndex) => (
                                            <Typography.Paragraph
                                              key={`${thread.id}-detail-${detailIndex}`}
                                              className={styles.activityDetailText}
                                            >
                                              {renderActivityTextWithObjectLinks(
                                                line,
                                                `${thread.id}-detail-${detailIndex}`,
                                                buildActivityPayloadBase(thread.id, headlineReview, eventCode),
                                                resolveActivityInlineLinkTokens(headlineReview),
                                              )}
                                            </Typography.Paragraph>
                                          ))}
                                        </div>
                                      ) : null}

                                      {hasInlineDiffContext ? (
                                        renderActivityInlineDiffSection(thread, isCollapsed, {
                                          includeToggle: false,
                                          showCount: false,
                                        })
                                      ) : null}

                                      {Boolean(rootActivityBody) && rootReview ? (
                                        <div
                                          className={[
                                            styles.activityRootCommentBody,
                                            collapseBodyByHeight && isCollapsed ? styles.activityRootCommentBodyCollapsed : '',
                                          ].filter(Boolean).join(' ')}
                                        >
                                          {renderActivityReviewBody(rootReview, thread.id, styles.activityCommentMarkdown, styles.activityCommentText, {
                                            bodyKey: rootBodyKey,
                                            collapsed: isCollapsed,
                                            collapseEnabled: collapseBodyByHeight,
                                          })}
                                        </div>
                                      ) : null}
                                    </>
                                  ),
                                })
                              ) : (
                                <div className={styles.activityHeadline}>
                                  <div className={styles.activityHeadlineMeta}>
                                    {headlineHeaderParts.actorText ? (
                                      <Typography.Text className={styles.activityActorName}>
                                        {headlineHeaderParts.actorText}
                                      </Typography.Text>
                                    ) : null}
                                    {headlineActivityLayout?.showSummaryInline !== false ? (
                                      headlineHeaderParts.summaryText ? (
                                        <Typography.Text className={styles.activitySummaryInline}>
                                          {renderActivityTextWithObjectLinks(
                                            headlineHeaderParts.summaryText,
                                            `${thread.id}-summary`,
                                            buildActivityPayloadBase(thread.id, headlineReview, eventCode),
                                            resolveActivityInlineLinkTokens(headlineReview),
                                          )}
                                        </Typography.Text>
                                      ) : (
                                        <Typography.Text className={styles.activitySummaryInline}>
                                          {renderActivityTextWithObjectLinks(
                                            resolveActivityEventLabel(eventCode),
                                            `${thread.id}-fallback-summary`,
                                            buildActivityPayloadBase(thread.id, headlineReview, eventCode),
                                            resolveActivityInlineLinkTokens(headlineReview),
                                          )}
                                        </Typography.Text>
                                      )
                                    ) : null}
                                    <Typography.Text className={styles.activityTimeLabel}>
                                      {getRelativeTime(headlineReview.createAt ?? '', tCommon)}
                                    </Typography.Text>
                                  </div>
                                </div>
                              )}
                            </>
                          )}

                        </article>
                      ) : null
                    ) : (
                  <>
                    {inlineDiffContextByThreadId?.[thread.id] && (() => {
                      const context = inlineDiffContextByThreadId[thread.id];
                      return (
                        <div
                          style={{
                            width: '100%',
                            border: `1px solid ${token.colorBorderSecondary}`,
                            borderRadius: token.borderRadiusSM,
                            overflow: 'hidden',
                          }}
                        >
                          <CodeDiffViewer
                            codeA={context.oldCode}
                            codeB={context.newCode}
                            filename={getInlineFilePath(thread) ?? 'inline-comment.ts'}
                            showLineNumbers={false}
                            viewType="split"
                          />
                        </div>
                      );
                    })()}
                    {showLineInfo && (
                      <Flex gap={8} align="center" wrap="wrap">
                        {getInlineFilePath(thread) && (
                          <Tag color="geekblue">{getInlineFilePath(thread)}</Tag>
                        )}
                        {getInlineLineLabel(thread) && (
                          <Tag color="blue">{getInlineLineLabel(thread)}</Tag>
                        )}
                      </Flex>
                    )}
                    {thread.reviews.map((review) => {
                      const ownReview = isOwnReview(review);
                      const canEditReview = Boolean(onEdit) && (!canIdentifyCurrentUser || ownReview);

                      return (
                        <Flex key={review.id} gap={8} align="flex-start">
                          <Avatar size={28} src={review.userProfiles}>
                            {review.userNm.slice(0, 1).toUpperCase()}
                          </Avatar>
                          <Flex vertical gap={4} style={{ flex: 1 }}>
                            <Flex justify="space-between" align="flex-start" gap={8}>
                              <Flex gap={8} align="center" wrap="wrap">
                                <Typography.Text strong>{review.userNm}</Typography.Text>
                                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                                  {getRelativeTime(review.createAt ?? '', tCommon)}
                                </Typography.Text>
                              </Flex>
                              <Flex align="center" gap={4}>
                                {onReply ? (
                                  <Button
                                    size="small"
                                    type="text"
                                    shape="circle"
                                    icon={<MessageOutlined />}
                                    aria-label="Reply"
                                    onClick={() => onReply(thread.id)}
                                  />
                                ) : null}
                                {canEditReview ? (
                                  <Button
                                    size="small"
                                    type="text"
                                    shape="circle"
                                    icon={<EditOutlined />}
                                    aria-label="Edit"
                                    onClick={() => onEdit?.(thread.id, review.id)}
                                  />
                                ) : null}
                              </Flex>
                            </Flex>
                            <Typography.Paragraph style={{ margin: 0 }}>
                              {review.reviewText?.comment}
                            </Typography.Paragraph>
                          </Flex>
                        </Flex>
                      );
                    })}
                  </>
                    )}
                    {!shouldRenderDetailedCommentPanel && showInlineComposer && activeThreadId === thread.id
                      ? renderComposer(true)
                      : null}
                  </Flex>
                </div>
              </div>
            );
          })
        )}
        {showBottomComposer ? (
          <div ref={bottomComposerRef} className={bottomComposerClassName}>
            {renderComposer()}
            <div ref={bottomComposerTailRef} />
          </div>
        ) : null}
      </Flex>
    </div>
  );
}
