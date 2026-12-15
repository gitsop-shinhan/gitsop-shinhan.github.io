'use client';

import { useEffect, useMemo, useRef, useState, type Key, type ReactNode } from 'react';
import { App, Button, Card, Flex, Radio, Typography, theme } from 'antd';
import type { DataNode } from 'antd/es/tree';
import {
  CopyOutlined,
  EyeOutlined,
  MessageOutlined,
  ShiIconCode,
  ShiIconFileList,
  ShiIconPanelLeft,
} from '@/components/common/icons';
import BackButton from '@/components/common/back-button';
import { useTranslations } from 'next-intl';
import { formatRelativeOrDate } from '@/lib/utils/date';
import ChangesCommentThread from './changes-comment-thread';
import CodeDiffViewer from '@/components/common/diff/code-diff-viewer';
import FileTreeSidebar from '@/components/common/file-tree-sidebar';
import { itemsToTreeData } from '@/hooks/useRepositoryTree';
import { buildDiffData } from '@/components/common/diff/code-diff-viewer/diffUtils';
import type { ChangeData, EventMap, RenderGutter, ViewType } from 'react-diff-view';
import { getChangeKey } from 'react-diff-view';
import type { MRDiffComment, MRDiffPreview } from './types';
import type { ReviewPosition, ReviewThread } from '@/types/review';
import { copyToClipboard } from '@/lib/utils/clipboard';
import {
  MR_TEXT_LIMIT,
  constrainMrTextLength,
  getMrTextCounterLabel,
  isMrTextOverLimit,
} from '@/lib/text-limit';
import {
  createChangesDiffTheme,
  createChangesTabStyleVars,
  resolveInitialChangesViewState,
  type ChangesTabStyleVars,
  type ChangesViewType,
} from './changes-tab.theme';
import styles from './changes-tab.module.css';

const { Text } = Typography;
export interface ChangesTabToolbarProps {
  sourceBranchLabel: string;
  targetBranchLabel: string;
  filesChanged: number;
  additions: number;
  deletions: number;
}

export interface ChangesTabProps {
  previews: MRDiffPreview[];
  toolbar?: ChangesTabToolbarProps;
  toolbarMode?: 'full' | 'summary';
  summaryHeaderTitle?: ReactNode;
  enableComments?: boolean;
  initialSidebarCollapsed?: boolean;
  initialViewType?: ChangesViewType;
  currentUserCandidateIds?: string[];
  onAddFileComment?: (payload: {
    fileId: string;
    filename: string;
    text: string;
    threadId?: number;
    parentId?: number;
    line?: { side: 'old' | 'new'; lineNumber: number };
    position?: ReviewPosition;
  }) => Promise<void>;
  onUpdateComment?: (payload: {
    reviewId: number;
    type: string;
    text: string;
    position?: ReviewPosition;
  }) => Promise<void>;
}

type DiffLineRef = {
  side: 'old' | 'new';
  lineNumber: number;
};

type CommentComposeMode = 'create' | 'reply' | 'edit';

type ActiveFileCommentComposer = {
  fileId: string;
  mode: CommentComposeMode;
  threadId?: number;
  parentId?: number;
  reviewId?: number;
  reviewType?: string;
  position?: ReviewPosition;
};

type ActiveLineCommentComposer = {
  fileId: string;
  lineKey: string;
  mode: CommentComposeMode;
  threadId?: number;
  parentId?: number;
  changeKeyHint?: string | null;
  reviewId?: number;
  reviewType?: string;
  position?: ReviewPosition;
};

type PreviewDiffMeta = {
  added: number;
  removed: number;
  lineKeyToChangeKey: Map<string, string>;
};

type DiffCommentThreadState = {
  threads: ReviewThread[];
  commentByThreadId: Map<number, MRDiffComment>;
  commentByReviewId: Map<number, MRDiffComment>;
};

const toLineKey = (line: DiffLineRef) => `${line.side}:${line.lineNumber}`;

const parseLineKey = (lineKey: string): DiffLineRef => {
  const [sideRaw, lineRaw] = lineKey.split(':');
  return {
    side: sideRaw === 'old' ? 'old' : 'new',
    lineNumber: Number(lineRaw),
  };
};

const getLineRefFromChange = (
  change: ChangeData,
  side: 'old' | 'new',
): DiffLineRef | null => {
  if (side === 'new') {
    if (change.type === 'insert') {
      return { side, lineNumber: change.lineNumber };
    }
    if (change.type === 'normal') {
      return { side, lineNumber: change.newLineNumber };
    }
    return null;
  }
  if (change.type === 'delete') {
    return { side, lineNumber: change.lineNumber };
  }
  if (change.type === 'normal') {
    return { side, lineNumber: change.oldLineNumber };
  }
  return null;
};

const getUtf8Bytes = (text: string) => {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return text.length;
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const toSyntheticCommentId = (comment: MRDiffComment, index: number) =>
  comment.reviewId ?? index + 1_000_000;

const getLineDraftKey = (fileId: string, lineKey: string) => `${fileId}:${lineKey}`;

const getPreviewFileKey = (
  preview: Pick<MRDiffPreview, 'filename' | 'newPath' | 'oldPath'>,
) => preview.newPath ?? preview.oldPath ?? preview.filename;

const resolveChangeKeyForLine = (
  lineKeyToChangeKey: Map<string, string>,
  line: DiffLineRef,
): string | null => {
  const exact = lineKeyToChangeKey.get(toLineKey(line));
  if (exact) {
    return exact;
  }

  const sidePrefix = `${line.side}:`;
  const candidates = Array.from(lineKeyToChangeKey.entries())
    .filter(([lineKey]) => lineKey.startsWith(sidePrefix))
    .map(([lineKey, changeKey]) => ({
      lineNumber: Number(lineKey.split(':')[1]),
      changeKey,
    }))
    .filter((item) => !Number.isNaN(item.lineNumber))
    .sort(
      (a, b) =>
        Math.abs(a.lineNumber - line.lineNumber)
        - Math.abs(b.lineNumber - line.lineNumber),
    );

  return candidates[0]?.changeKey ?? null;
};

const collectFolderKeys = (nodes: DataNode[]): string[] => {
  const keys: string[] = [];

  const visit = (items: DataNode[]) => {
    items.forEach((node) => {
      if (node.isLeaf) {
        return;
      }
      if (typeof node.key === 'string') {
        keys.push(node.key);
      }
      if (node.children) {
        visit(node.children);
      }
    });
  };

  visit(nodes);

  return keys;
};

const findFirstLeafKey = (nodes: DataNode[]): string | null => {
  for (const node of nodes) {
    if (node.isLeaf) {
      return typeof node.key === 'string' ? node.key : null;
    }
    if (node.children) {
      const childKey = findFirstLeafKey(node.children);
      if (childKey) {
        return childKey;
      }
    }
  }

  return null;
};

const parseFileTreeKey = (key: string | null | undefined) => {
  if (!key?.startsWith('file:')) {
    return '';
  }

  return key.slice(5);
};

const areKeyListsEqual = (left: readonly string[], right: readonly string[]) =>
  left.length === right.length && left.every((key, index) => key === right[index]);

const buildReviewPosition = (
  preview: MRDiffPreview,
  line?: { side: 'old' | 'new'; lineNumber: number },
): ReviewPosition | undefined => {
  const diffRefs = preview.diffRefs;
  if (!diffRefs) {
    return undefined;
  }
  const oldPath = preview.oldPath ?? preview.filename;
  const newPath = preview.newPath ?? preview.filename;

  return {
    positionType: 'text',
    baseSha: diffRefs.baseSha,
    startSha: diffRefs.startSha,
    headSha: diffRefs.headSha,
    oldPath,
    newPath,
    oldLine: line?.side === 'old' ? line.lineNumber : null,
    newLine: line?.side === 'new' ? line.lineNumber : null,
  };
};

const buildChangesCommentSummary = (comment: MRDiffComment) => {
  const authorName = comment.authorName.trim() || 'Unknown';
  if (!comment.line) {
    return authorName;
  }

  return `${authorName} · ${comment.line.side.toUpperCase()} ${comment.line.lineNumber}`;
};

const buildCommentThreads = (
  preview: MRDiffPreview,
  comments: MRDiffComment[],
): DiffCommentThreadState => {
  const commentByThreadId = new Map<number, MRDiffComment>();
  const commentByReviewId = new Map<number, MRDiffComment>();
  const commentByReviewParentId = new Map<number, MRDiffComment>();
  const commentsWithSyntheticIds = comments.map((comment, index) => ({
    comment,
    reviewId: toSyntheticCommentId(comment, index),
    threadId: comment.threadId ?? toSyntheticCommentId(comment, index),
  }));
  const commentsByThread = new Map<number, typeof commentsWithSyntheticIds>();

  comments.forEach((comment) => {
    if (typeof comment.reviewId === 'number') {
      commentByReviewParentId.set(comment.reviewId, comment);
    }
  });

  const resolveRootThreadId = (comment: MRDiffComment, fallbackId: number) => {
    let current = comment;
    const visited = new Set<number>();

    while (typeof current.parentId === 'number' && current.parentId > 0) {
      if (visited.has(current.parentId)) {
        break;
      }
      visited.add(current.parentId);
      const parent = commentByReviewParentId.get(current.parentId);
      if (!parent) {
        return current.parentId;
      }
      current = parent;
    }

    return current.threadId ?? current.reviewId ?? fallbackId;
  };

  commentsWithSyntheticIds.forEach((entry) => {
    commentByReviewId.set(entry.reviewId, entry.comment);
    const threadId = resolveRootThreadId(entry.comment, entry.threadId);
    const existing = commentsByThread.get(threadId) ?? [];
    existing.push(entry);
    commentsByThread.set(threadId, existing);
  });

  const threads = Array.from(commentsByThread.entries()).map(([threadId, threadComments]) => {
    const sortedComments = [...threadComments].sort((left, right) => {
      const leftParent = left.comment.parentId ?? 0;
      const rightParent = right.comment.parentId ?? 0;
      if (leftParent === 0 && rightParent !== 0) {
        return -1;
      }
      if (leftParent !== 0 && rightParent === 0) {
        return 1;
      }
      return left.reviewId - right.reviewId;
    });
    const rootEntry = sortedComments[0];
    const rootComment = rootEntry.comment;
    const position = buildReviewPosition(preview, rootComment.line);
    commentByThreadId.set(threadId, rootComment);

    const reviews = sortedComments.map(({ comment, reviewId }) => {
      const isEditable = Boolean(comment.reviewId && comment.reviewType);
      const reviewUserId = isEditable
        ? comment.authorUserId ?? comment.authorName
        : `readonly-${reviewId}`;

      return {
        id: reviewId,
        parentId: comment.parentId ?? 0,
        mrInfoSeq: String(comment.reviewId ?? reviewId),
        userId: reviewUserId,
        userNm: comment.authorName,
        ...(comment.authorAvatarUrl ? { userProfiles: comment.authorAvatarUrl } : {}),
        reviewText: {
          type: rootComment.line ? 'DIFF_COMMENT_ADDED' : 'COMMENT_ADDED',
          comment: comment.text,
          ...(position ? { position } : {}),
          activityTemplate: {
            summaryText: buildChangesCommentSummary(rootComment),
            actor: 'USER',
            object: rootComment.line ? 'DIFF_COMMENT' : 'COMMENT',
            action: 'CREATED',
            context: 'REPOSITORY',
            hasExplicitComment: true,
          },
        },
        createAt: comment.createdAt,
      };
    });

    return {
      id: threadId,
      ...(rootComment.line ? { line: rootComment.line } : {}),
      ...(position ? { position } : {}),
      status: 'open',
      reviews,
    } satisfies ReviewThread;
  });

  return {
    threads,
    commentByThreadId,
    commentByReviewId,
  };
};

export default function ChangesTab({
  previews,
  toolbar,
  toolbarMode = 'full',
  summaryHeaderTitle,
  onAddFileComment,
  onUpdateComment,
  enableComments = true,
  initialSidebarCollapsed,
  initialViewType,
}: ChangesTabProps) {
  const { message } = App.useApp();
  const { token } = theme.useToken();
  const tRepo = useTranslations('repository');
  const t = useTranslations('mr');
  const tCommon = useTranslations('common');
  const initialViewState = resolveInitialChangesViewState({
    initialSidebarCollapsed,
    initialViewType,
  });
  const isSummaryToolbar = toolbarMode === 'summary';
  const [selectedFileKey, setSelectedFileKey] = useState(previews[0] ? getPreviewFileKey(previews[0]) : '');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    initialViewState.isSidebarCollapsed,
  );
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [activeFileComposer, setActiveFileComposer] = useState<ActiveFileCommentComposer | null>(null);
  const [fileCommentDrafts, setFileCommentDrafts] = useState<Record<string, string>>({});
  const [isSubmittingFileComment, setIsSubmittingFileComment] = useState(false);
  const [activeLineComposer, setActiveLineComposer] = useState<ActiveLineCommentComposer | null>(null);
  const [lineCommentDrafts, setLineCommentDrafts] = useState<Record<string, string>>({});
  const [isSubmittingLineComment, setIsSubmittingLineComment] = useState(false);
  const [viewType, setViewType] = useState<ViewType>(
    initialViewState.viewType,
  );
  const codePaneRef = useRef<HTMLDivElement | null>(null);
  const changesStyleVars = useMemo<ChangesTabStyleVars>(
    () => createChangesTabStyleVars(token),
    [token],
  );
  const diffTheme = useMemo(
    () => createChangesDiffTheme(token),
    [token],
  );
  const fileTreeItems = useMemo(
    () => previews.map((preview) => ({ id: getPreviewFileKey(preview), path: preview.filename })),
    [previews],
  );
  const fileTreeData = useMemo(
    () => itemsToTreeData(fileTreeItems),
    [fileTreeItems],
  );
  const allFolderKeys = useMemo(
    () => collectFolderKeys(fileTreeData),
    [fileTreeData],
  );
  const firstTreeFileKey = useMemo(
    () => parseFileTreeKey(findFirstLeafKey(fileTreeData)),
    [fileTreeData],
  );
  const previewDiffMetaById = useMemo(() => {
    const metaMap = new Map<string, PreviewDiffMeta>();

    previews.forEach((preview) => {
      const { hunks } = buildDiffData(preview.oldCode, preview.newCode);
      let added = 0;
      let removed = 0;
      const lineKeyToChangeKey = new Map<string, string>();

      hunks.forEach((hunk) => {
        hunk.changes.forEach((change) => {
          const changeKey = getChangeKey(change);
          if (change.type === 'insert') {
            added += 1;
            lineKeyToChangeKey.set(`new:${change.lineNumber}`, changeKey);
          } else if (change.type === 'delete') {
            removed += 1;
            lineKeyToChangeKey.set(`old:${change.lineNumber}`, changeKey);
          } else if (change.type === 'normal') {
            lineKeyToChangeKey.set(`old:${change.oldLineNumber}`, changeKey);
            lineKeyToChangeKey.set(`new:${change.newLineNumber}`, changeKey);
          }
        });
      });

      metaMap.set(preview.id, {
        added,
        removed,
        lineKeyToChangeKey,
      });
    });

    return metaMap;
  }, [previews]);

  useEffect(() => {
    if (previews.length === 0) {
      return;
    }

    const selectedExists = previews.some((preview) => getPreviewFileKey(preview) === selectedFileKey);
    if (!selectedExists) {
      setSelectedFileKey(firstTreeFileKey || getPreviewFileKey(previews[0]));
    }
  }, [firstTreeFileKey, previews, selectedFileKey]);

  useEffect(() => {
    if (previews.length === 0) {
      return;
    }

    setExpandedKeys((prev) => (areKeyListsEqual(prev, allFolderKeys) ? prev : allFolderKeys));
  }, [allFolderKeys, previews.length]);

  const selectedPreview = useMemo(
    () => previews.find((preview) => getPreviewFileKey(preview) === selectedFileKey)
      ?? previews.find((preview) => getPreviewFileKey(preview) === firstTreeFileKey)
      ?? previews[0]
      ?? null,
    [firstTreeFileKey, previews, selectedFileKey],
  );
  const effectiveSelectedFileKey = selectedPreview ? getPreviewFileKey(selectedPreview) : '';

  useEffect(() => {
    const selectedPreviewId = selectedPreview?.id;
    setActiveFileComposer((prev) => (
      prev && selectedPreviewId && prev.fileId !== selectedPreviewId ? null : prev
    ));
    setActiveLineComposer((prev) => (
      prev && selectedPreviewId && prev.fileId !== selectedPreviewId ? null : prev
    ));
    if (codePaneRef.current) {
      codePaneRef.current.scrollTop = 0;
    }
  }, [selectedPreview?.id]);

  const handleSelectFile = (fileKey: string) => {
    setSelectedFileKey(fileKey);
  };

  const handleExpandTree = (keys: Key[]) => {
    setExpandedKeys(keys.map(String));
  };

  const handleCopyFilename = async (filename: string) => {
    const ok = await copyToClipboard(filename);
    if (ok) {
      message.success(t('detail.fileNameCopySuccess'));
    } else {
      message.error(t('detail.fileNameCopyFailed'));
    }
  };

  const openFileComposer = (
    preview: MRDiffPreview,
    mode: CommentComposeMode,
    comment?: MRDiffComment,
  ) => {
    setActiveLineComposer(null);
    setActiveFileComposer({
      fileId: preview.id,
      mode,
      threadId: comment?.threadId,
      parentId: comment?.reviewId ?? comment?.parentId ?? comment?.threadId,
      reviewId: comment?.reviewId,
      reviewType: comment?.reviewType,
      position: comment?.position,
    });
    setFileCommentDrafts((prev) => ({
      ...prev,
      [preview.id]: mode === 'edit' ? (comment?.text ?? '') : '',
    }));
  };

  const openLineComposer = (
    preview: MRDiffPreview,
    line: DiffLineRef,
    mode: CommentComposeMode,
    options?: {
      threadId?: number;
      parentId?: number;
      changeKeyHint?: string | null;
      comment?: MRDiffComment;
    },
  ) => {
    const lineKey = toLineKey(line);
    const lineDraftKey = getLineDraftKey(preview.id, lineKey);
    setActiveFileComposer(null);
    setActiveLineComposer({
      fileId: preview.id,
      lineKey,
      mode,
      threadId: options?.threadId,
      parentId: options?.parentId,
      changeKeyHint: options?.changeKeyHint,
      reviewId: options?.comment?.reviewId,
      reviewType: options?.comment?.reviewType,
      position: options?.comment?.position,
    });
    setLineCommentDrafts((prev) => ({
      ...prev,
      [lineDraftKey]: mode === 'edit' ? (options?.comment?.text ?? '') : '',
    }));
  };

  const handleSubmitFileComment = async (preview: MRDiffPreview) => {
    const draft = fileCommentDrafts[preview.id] ?? '';
    const trimmed = draft.trim();
    if (!trimmed || isSubmittingFileComment || isMrTextOverLimit(draft)) {
      return;
    }
    const activeFileComment = activeFileComposer?.fileId === preview.id ? activeFileComposer : null;
    const isEditingComment = activeFileComment?.mode === 'edit';
    const updateComment = onUpdateComment;
    const reviewId = activeFileComment?.reviewId;
    const reviewType = activeFileComment?.reviewType;
    if (isEditingComment) {
      if (reviewId == null || !reviewType || !updateComment) {
        message.info(t('detail.fileCommentUnavailable'));
        return;
      }
    } else if (!onAddFileComment) {
      message.info(t('detail.fileCommentUnavailable'));
      return;
    }

    setIsSubmittingFileComment(true);
    try {
      if (isEditingComment) {
        await updateComment!({
          reviewId: reviewId!,
          type: reviewType!,
          text: trimmed,
          position: activeFileComment.position,
        });
      } else {
        await onAddFileComment?.({
          fileId: preview.id,
          filename: preview.filename,
          text: trimmed,
          threadId: activeFileComment?.mode === 'reply' ? activeFileComment.threadId : undefined,
          parentId: activeFileComment?.mode === 'reply' ? activeFileComment.parentId : undefined,
          position: buildReviewPosition(preview),
        });
      }
      setFileCommentDrafts((prev) => ({ ...prev, [preview.id]: '' }));
      setActiveFileComposer(null);
      message.success(
        isEditingComment ? t('detail.commentUpdated') : t('detail.commentCreated'),
      );
    } catch {
      message.error(
        isEditingComment ? t('detail.commentUpdateFailed') : t('detail.commentFailed'),
      );
    } finally {
      setIsSubmittingFileComment(false);
    }
  };

  const handleSubmitLineComment = async (preview: MRDiffPreview) => {
    if (!activeLineComposer || activeLineComposer.fileId !== preview.id) {
      return;
    }
    const lineDraftKey = getLineDraftKey(preview.id, activeLineComposer.lineKey);
    const draft = lineCommentDrafts[lineDraftKey] ?? '';
    const trimmed = draft.trim();
    if (!trimmed || isSubmittingLineComment || isMrTextOverLimit(draft)) {
      return;
    }
    const isEditingComment = activeLineComposer.mode === 'edit';
    const updateComment = onUpdateComment;
    const reviewId = activeLineComposer.reviewId;
    const reviewType = activeLineComposer.reviewType;
    if (isEditingComment) {
      if (reviewId == null || !reviewType || !updateComment) {
        message.info(t('detail.fileCommentUnavailable'));
        return;
      }
    } else if (!onAddFileComment) {
      message.info(t('detail.fileCommentUnavailable'));
      return;
    }

    setIsSubmittingLineComment(true);
    try {
      if (isEditingComment) {
        await updateComment!({
          reviewId: reviewId!,
          type: reviewType!,
          text: trimmed,
          position: activeLineComposer.position,
        });
      } else {
        const line = parseLineKey(activeLineComposer.lineKey);
        await onAddFileComment?.({
          fileId: preview.id,
          filename: preview.filename,
          text: trimmed,
          threadId: activeLineComposer.mode === 'reply' ? activeLineComposer.threadId : undefined,
          parentId: activeLineComposer.mode === 'reply' ? activeLineComposer.parentId : undefined,
          line,
          position: buildReviewPosition(preview, line),
        });
      }
      setLineCommentDrafts((prev) => ({ ...prev, [lineDraftKey]: '' }));
      setActiveLineComposer(null);
      message.success(
        isEditingComment ? t('detail.commentUpdated') : t('detail.commentCreated'),
      );
    } catch {
      message.error(
        isEditingComment ? t('detail.commentUpdateFailed') : t('detail.commentFailed'),
      );
    } finally {
      setIsSubmittingLineComment(false);
    }
  };

  const handleReplyComment = (preview: MRDiffPreview, comment: MRDiffComment) => {
    if (comment.line) {
      const diffMeta = previewDiffMetaById.get(preview.id);
      openLineComposer(preview, comment.line, 'reply', {
        threadId: comment.threadId,
        parentId: comment.reviewId ?? comment.parentId ?? comment.threadId,
        changeKeyHint: diffMeta
          ? resolveChangeKeyForLine(diffMeta.lineKeyToChangeKey, comment.line)
          : null,
      });
      return;
    }
    openFileComposer(preview, 'reply', comment);
  };

  const buildThreadViewData = (
    state: DiffCommentThreadState,
    thread: ReviewThread,
  ) => {
    const rootComment = state.commentByThreadId.get(thread.id);
    if (!rootComment) {
      return null;
    }

    return {
      id: thread.id,
      rootComment,
      replies: thread.reviews
        .slice(1)
        .map((review) => state.commentByReviewId.get(review.id))
        .filter((comment): comment is MRDiffComment => Boolean(comment)),
    };
  };

  if (previews.length === 0) {
    return (
      <Card
        variant="borderless"
        style={{
          width: '100%',
          borderRadius: 0,
          boxShadow: 'none',
          background: 'transparent',
          ...changesStyleVars,
        }}
        styles={{ body: { padding: 0 } }}
      >
        <Flex justify="center" align="center" style={{ padding: '64px 0' }}>
          <Text type="secondary">{t('detail.noChanges')}</Text>
        </Flex>
      </Card>
    );
  }

  const overallStats = toolbar ?? {
    sourceBranchLabel: '',
    targetBranchLabel: '',
    filesChanged: previews.length,
    additions: Array.from(previewDiffMetaById.values()).reduce((sum, meta) => sum + meta.added, 0),
    deletions: Array.from(previewDiffMetaById.values()).reduce((sum, meta) => sum + meta.removed, 0),
  };
  const openFilesButton = (
    <button
      type="button"
      className={styles.filesButton}
      aria-label={t('detail.changesTab.openFilesPanelAria')}
      onClick={() => setIsSidebarCollapsed(false)}
    >
      <span className={styles.filesButtonLabel}>{t('detail.changesTab.files')}</span>
      <ShiIconPanelLeft className={styles.filesToggleIcon} />
    </button>
  );
  const sidebarPanel = (
    <aside
      className={[
        styles.sidebar,
        isSidebarCollapsed ? styles.sidebarCollapsed : '',
      ].filter(Boolean).join(' ')}
    >
      <div className={styles.fileListPanel}>
        <div className={styles.filesPanelHeader}>
          <Typography.Title level={4} className={styles.filesPanelTitle}>
            {t('detail.changesTab.files')}
          </Typography.Title>
          <button
            type="button"
            className={styles.filesPanelButton}
            aria-label={t('detail.changesTab.closeFilesPanelAria')}
            onClick={() => setIsSidebarCollapsed(true)}
          >
            <ShiIconPanelLeft className={styles.filesPanelButtonIcon} />
          </button>
        </div>
        <FileTreeSidebar
          className={styles.fileTreeViewer}
          treeData={fileTreeData}
          allowHorizontalScroll
          selectedKeys={effectiveSelectedFileKey ? [`file:${effectiveSelectedFileKey}`] : []}
          expandedKeys={expandedKeys}
          onExpand={handleExpandTree}
          onSelect={(keys) => {
            const key = keys[0] as string;
            if (!key) return;
            if (key.startsWith('folder:')) {
              setExpandedKeys((prev) =>
                prev.includes(key)
                  ? prev.filter((expandedKey) => expandedKey !== key)
                  : [...prev, key],
              );
              return;
            }
            const fileId = key.startsWith('file:') ? key.slice(5) : key;
            handleSelectFile(fileId);
          }}
          emptyLabel={tRepo('noFiles')}
        />
      </div>
    </aside>
  );
  const toolbarMainContent = (
    <div className={`${styles.toolbarMain} ${isSummaryToolbar ? styles.toolbarMainSummary : ''}`}>
      {isSummaryToolbar ? (
        <div className={styles.summaryToolbarLeading}>
          {isSidebarCollapsed ? openFilesButton : null}
          <div className={styles.summarySectionTitle}>{summaryHeaderTitle}</div>
        </div>
      ) : (
        <div className={styles.toolbarLeading}>
          {!isSummaryToolbar && isSidebarCollapsed ? openFilesButton : null}
          <BackButton
            ariaLabel={tCommon('back')}
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.history.back();
              }
            }}
          />
          <div className={styles.compareBlock}>
            <Text type="secondary" className={styles.toolbarLabel}>{t('detail.changesTab.compare')}</Text>
            <span className={styles.compareValue}>{overallStats.sourceBranchLabel || '-'}</span>
            <span className={styles.compareSeparator}>{t('detail.changesTab.vs')}</span>
            <span className={styles.compareValue}>{overallStats.targetBranchLabel || '-'}</span>
          </div>
        </div>
      )}

      <div className={styles.toolbarActions}>
        <div className={styles.toolbarSummary}>
          <Text className={styles.toolbarSummaryText}>
            {t('detail.changesTab.fileCount', { count: overallStats.filesChanged })}
          </Text>
          <span className={styles.diffAdded}>+{overallStats.additions}</span>
          <span className={styles.diffRemoved}>-{overallStats.deletions}</span>
        </div>
        <Radio.Group
          value={viewType}
          onChange={(e) => setViewType(e.target.value)}
          optionType="button"
          buttonStyle="solid"
        >
          <Radio.Button value="split">
            <span className={styles.viewModeToggleLabel}>
              <ShiIconCode />
              {t('detail.changesTab.diff')}
            </span>
          </Radio.Button>
          <Radio.Button value="unified">
            <span className={styles.viewModeToggleLabel}>
              <EyeOutlined />
              {t('detail.changesTab.inline')}
            </span>
          </Radio.Button>
        </Radio.Group>
      </div>
    </div>
  );
  const codePaneContent = selectedPreview ? (() => {
    const preview = selectedPreview;
    const allComments = enableComments ? (preview.comments ?? []) : [];
    const lineComments = allComments.filter((comment) => Boolean(comment.line));
    const fileLevelComments = allComments.filter((comment) => !comment.line);
    const lineCommentThreadState = buildCommentThreads(preview, lineComments);
    const fileCommentThreadState = buildCommentThreads(preview, fileLevelComments);
    const diffMeta = previewDiffMetaById.get(preview.id) ?? {
      added: 0,
      removed: 0,
      lineKeyToChangeKey: new Map<string, string>(),
    };
    const stats = { added: diffMeta.added, removed: diffMeta.removed };
    const activeFileComposerForFile =
      enableComments && activeFileComposer?.fileId === preview.id
        ? activeFileComposer
        : null;
    const activeLineComposerForFile =
      enableComments && activeLineComposer?.fileId === preview.id
        ? activeLineComposer
        : null;
    const activeLineKeyForFile =
      activeLineComposerForFile
        ? activeLineComposerForFile.lineKey
        : null;
    const activeChangeKey = activeLineKeyForFile
      ? (
          activeLineComposerForFile?.changeKeyHint
          ?? diffMeta.lineKeyToChangeKey.get(activeLineKeyForFile)
          ?? null
        )
      : null;
    const lineDraftKey = activeLineKeyForFile
      ? getLineDraftKey(preview.id, activeLineKeyForFile)
      : null;
    const renderGutter: RenderGutter | undefined = enableComments
      ? ({ change, side, renderDefault }) => {
        const lineRef = getLineRefFromChange(change, side === 'old' ? 'old' : 'new');
        if (!lineRef) {
          return renderDefault();
        }
        const lineKey = toLineKey(lineRef);
        const marker =
          side === 'new' && change.type === 'insert'
            ? '+'
            : side === 'old' && change.type === 'delete'
              ? '-'
              : null;
        return (
          <span
            className={`${styles.gutterWrap} ${activeLineKeyForFile === lineKey ? styles.gutterWrapActive : ''}`}
          >
            {marker ? (
              <span
                className={`solgit-gutter-indicator ${marker === '+' ? 'solgit-gutter-indicator-add' : 'solgit-gutter-indicator-remove'}`}
                aria-hidden
              >
                {marker}
              </span>
            ) : null}
            <Button
              className={`solgit-line-comment-button ${activeLineKeyForFile === lineKey ? 'solgit-line-comment-button-active' : ''}`}
              size="small"
              type="text"
              icon={<MessageOutlined />}
              aria-label={t('detail.lineCommentAria')}
              onClick={(event) => {
                event.stopPropagation();
                openLineComposer(preview, lineRef, 'create');
              }}
            />
            {renderDefault()}
          </span>
        );
      }
      : undefined;
    const codeEvents: EventMap | undefined = enableComments
      ? {
        onClick: ({ side, change }: { side?: 'old' | 'new'; change: ChangeData | null }) => {
          if (!side || !change) {
            return;
          }
          const lineRef = getLineRefFromChange(change, side);
          if (!lineRef) {
            return;
          }
          openLineComposer(preview, lineRef, 'create');
        },
      }
      : undefined;
    const gutterEvents: EventMap | undefined = enableComments
      ? {
        onClick: ({ side, change }: { side?: 'old' | 'new'; change: ChangeData | null }) => {
          if (!side || !change) {
            return;
          }
          const lineRef = getLineRefFromChange(change, side);
          if (!lineRef) {
            return;
          }
          openLineComposer(preview, lineRef, 'create');
        },
      }
      : undefined;
    const widgets = enableComments
      ? (() => {
        const widgetNodesByChangeKey = new Map<string, JSX.Element[]>();
        const threadsByChangeKey = new Map<string, ReviewThread[]>();
        const widgetSideByChangeKey = new Map<string, 'old' | 'new'>();
        const standaloneWidgetByChangeKey = new Map<string, boolean>();
        lineCommentThreadState.threads.forEach((thread) => {
          if (!thread.line) {
            return;
          }
          const changeKey = resolveChangeKeyForLine(diffMeta.lineKeyToChangeKey, thread.line);
          if (!changeKey) {
            return;
          }
          const list = threadsByChangeKey.get(changeKey) ?? [];
          list.push(thread);
          threadsByChangeKey.set(changeKey, list);
          widgetSideByChangeKey.set(changeKey, thread.line.side);
        });

        threadsByChangeKey.forEach((threads, changeKey) => {
          const activeThread = activeChangeKey === changeKey
            ? lineCommentThreadState.threads.find((thread) => {
              if (!thread.line) {
                return false;
              }
              return resolveChangeKeyForLine(diffMeta.lineKeyToChangeKey, thread.line) === activeChangeKey;
            })
            : null;
          const activeThreadIdForComposer = activeThread?.id ?? null;
          const activeLineDraft = activeChangeKey === changeKey && lineDraftKey
            ? lineCommentDrafts[lineDraftKey] ?? ''
            : '';
          const isLineDraftOverLimit = activeChangeKey === changeKey
            ? isMrTextOverLimit(activeLineDraft)
            : false;
          const lineDraftCounterLabel = activeChangeKey === changeKey
            ? getMrTextCounterLabel(activeLineDraft, MR_TEXT_LIMIT)
            : '';
          widgetNodesByChangeKey.set(changeKey, [
            <div key={`threads-${changeKey}`} className={styles.commentThreadList}>
              {threads.map((thread, index) => {
                const threadData = buildThreadViewData(lineCommentThreadState, thread);
                if (!threadData) {
                  return null;
                }
                return (
                  <ChangesCommentThread
                    key={thread.id}
                    thread={threadData}
                    formatTime={(value) => formatRelativeOrDate(value, tCommon)}
                    onReply={(comment) => handleReplyComment(preview, comment)}
                    connectorAbove={index > 0}
                    connectorBelow={index < threads.length - 1}
                    composer={thread.id === activeThreadIdForComposer && lineDraftKey
                      ? {
                        draft: activeLineDraft,
                        placeholder: t('detail.lineCommentPlaceholder'),
                        submitLabel: activeLineComposerForFile?.mode === 'edit'
                          ? t('detail.commentUpdateSubmit')
                          : t('detail.lineCommentSubmit'),
                        loading: isSubmittingLineComment,
                        overLimit: isLineDraftOverLimit,
                        counterLabel: lineDraftCounterLabel,
                        maxLength: MR_TEXT_LIMIT,
                        cancelLabel: tCommon('cancel'),
                        onChange: (nextMarkdown) =>
                          setLineCommentDrafts((prev) => ({
                            ...prev,
                            [lineDraftKey]: constrainMrTextLength(
                              prev[lineDraftKey] ?? '',
                              nextMarkdown,
                            ),
                          })),
                        onCancel: () => {
                          setActiveLineComposer(null);
                        },
                        onSubmit: () => {
                          handleSubmitLineComment(preview);
                        },
                      }
                      : undefined}
                  />
                );
              })}
            </div>,
          ]);
        });

        if (activeChangeKey && lineDraftKey) {
          const activeLineDraft = lineCommentDrafts[lineDraftKey] ?? '';
          const isLineDraftOverLimit = isMrTextOverLimit(activeLineDraft);
          const lineDraftCounterLabel = getMrTextCounterLabel(activeLineDraft, MR_TEXT_LIMIT);
          const existing = widgetNodesByChangeKey.get(activeChangeKey) ?? [];
          const activeThread = lineCommentThreadState.threads.find((thread) => {
            if (!thread.line) {
              return false;
            }
            return resolveChangeKeyForLine(diffMeta.lineKeyToChangeKey, thread.line) === activeChangeKey;
          });
          const activeThreadData = activeThread
            ? buildThreadViewData(lineCommentThreadState, activeThread)
            : null;
          if (!activeThreadData) {
            widgetSideByChangeKey.set(activeChangeKey, 'new');
            standaloneWidgetByChangeKey.set(activeChangeKey, true);
            existing.push(
              <div key={`editor-${activeChangeKey}`} className={styles.inlineWidgetItem}>
                <ChangesCommentThread
                  thread={{
                    id: Number(activeLineComposerForFile?.reviewId ?? 0),
                    rootComment: {
                      id: `draft-${activeChangeKey}`,
                      authorName: '',
                      createdAt: '',
                      text: '',
                      line: activeLineKeyForFile ? parseLineKey(activeLineKeyForFile) : undefined,
                    },
                    replies: [],
                  }}
                  formatTime={(value) => (value ? formatRelativeOrDate(value, tCommon) : '')}
                  onReply={(comment) => handleReplyComment(preview, comment)}
                  composerOnly
                  composer={{
                    draft: activeLineDraft,
                    placeholder: t('detail.lineCommentPlaceholder'),
                    submitLabel: activeLineComposerForFile?.mode === 'edit'
                      ? t('detail.commentUpdateSubmit')
                      : t('detail.lineCommentSubmit'),
                    loading: isSubmittingLineComment,
                    overLimit: isLineDraftOverLimit,
                    counterLabel: lineDraftCounterLabel,
                    maxLength: MR_TEXT_LIMIT,
                    cancelLabel: tCommon('cancel'),
                    onChange: (nextMarkdown) =>
                      setLineCommentDrafts((prev) => ({
                        ...prev,
                        [lineDraftKey]: constrainMrTextLength(
                          prev[lineDraftKey] ?? '',
                          nextMarkdown,
                        ),
                      })),
                    onCancel: () => {
                      setActiveLineComposer(null);
                    },
                    onSubmit: () => {
                      handleSubmitLineComment(preview);
                    },
                  }}
                />
              </div>,
            );
          }
          widgetNodesByChangeKey.set(activeChangeKey, existing);
        }

        if (widgetNodesByChangeKey.size === 0) {
          return undefined;
        }

        return Object.fromEntries(
          Array.from(widgetNodesByChangeKey.entries()).map(([changeKey, nodes]) => [
            changeKey,
            <div
              key={`widget-${changeKey}`}
              className={[
                styles.inlineWidgetStack,
                standaloneWidgetByChangeKey.get(changeKey)
                  ? styles.inlineWidgetStandalone
                  : widgetSideByChangeKey.get(changeKey) === 'new'
                    ? styles.inlineWidgetStackFromNew
                    : styles.inlineWidgetStackFromOld,
              ].join(' ')}
            >
              {nodes}
            </div>,
          ]),
        );
      })()
      : undefined;

    return (
      <div className={styles.diffSection}>
        <CodeDiffViewer
          filename={preview.filename}
          codeA={preview.oldCode}
          codeB={preview.newCode}
          viewType={viewType}
          theme={diffTheme}
          frameRadius={12}
          fileIcon={<ShiIconFileList style={{ fontSize: 14, color: 'var(--mr-changes-text-secondary)' }} aria-label="" />}
          titleMeta={(
            <div className={styles.titleMeta}>
              <span className={styles.lineCountChange}>
                {preview.oldCode ? preview.oldCode.split('\n').length : 0}→{preview.newCode ? preview.newCode.split('\n').length : 0}
              </span>
              <span className={styles.fileSize}>
                {formatFileSize(getUtf8Bytes(preview.newCode))}
              </span>
              <Button
                size="small"
                type="text"
                icon={<CopyOutlined />}
                aria-label={t('detail.copyFileNameAria')}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyFilename(preview.filename);
                }}
                className={styles.fileCopyButton}
              />
            </div>
          )}
          headerMeta={(
            <div className={styles.headerMetaWrap} onClick={(e) => e.stopPropagation()}>
              <div className={styles.fileDiffMeta}>
                <span className={styles.diffAdded}>+{stats.added}</span>
                <span className={styles.diffComma}>/</span>
                <span className={styles.diffRemoved}>-{stats.removed}</span>
              </div>
              {enableComments ? (
                <Button
                  size="small"
                  type="text"
                  icon={<MessageOutlined />}
                  aria-label={t('detail.fileCommentAria')}
                  className={styles.fileCommentButton}
                  onClick={() => {
                    if (activeFileComposerForFile) {
                      setActiveFileComposer(null);
                      return;
                    }
                    openFileComposer(preview, 'create');
                  }}
                />
              ) : null}
            </div>
          )}
          showLanguage={false}
          renderGutter={renderGutter}
          codeEvents={codeEvents}
          gutterEvents={gutterEvents}
          widgets={widgets}
          lineClassName="solgit-changes-line"
        />
        {fileLevelComments.length > 0 ? (
          <div className={styles.commentThreadList}>
            {fileCommentThreadState.threads.map((thread, index) => {
              const threadData = buildThreadViewData(fileCommentThreadState, thread);
              if (!threadData) {
                return null;
              }
              return (
                <ChangesCommentThread
                  key={thread.id}
                  thread={threadData}
                  formatTime={(value) => formatRelativeOrDate(value, tCommon)}
                  onReply={(comment) => handleReplyComment(preview, comment)}
                  connectorAbove={index > 0}
                  connectorBelow={index < fileCommentThreadState.threads.length - 1}
                />
              );
            })}
          </div>
        ) : null}
        {enableComments && activeFileComposerForFile ? (() => {
          const activeFileDraft = fileCommentDrafts[preview.id] ?? '';
          const isFileDraftOverLimit = isMrTextOverLimit(activeFileDraft);
          const fileDraftCounterLabel = getMrTextCounterLabel(activeFileDraft, MR_TEXT_LIMIT);
          const activeRootComment = activeFileComposerForFile.mode === 'edit'
            && activeFileComposerForFile.reviewId != null
            ? fileCommentThreadState.commentByReviewId.get(activeFileComposerForFile.reviewId)
            : null;
          return (
            <ChangesCommentThread
              thread={{
                id: Number(activeFileComposerForFile.reviewId ?? 0),
                rootComment: activeRootComment ?? {
                  id: `draft-file-${preview.id}`,
                  authorName: '',
                  createdAt: '',
                  text: '',
                },
                replies: [],
              }}
              formatTime={(value) => (value ? formatRelativeOrDate(value, tCommon) : '')}
              onReply={(comment) => handleReplyComment(preview, comment)}
              composerOnly={!activeRootComment}
              composer={{
                draft: activeFileDraft,
                placeholder: t('detail.fileCommentPlaceholder'),
                submitLabel: activeFileComposerForFile.mode === 'edit'
                  ? t('detail.commentUpdateSubmit')
                  : t('detail.fileCommentSubmit'),
                loading: isSubmittingFileComment,
                overLimit: isFileDraftOverLimit,
                counterLabel: fileDraftCounterLabel,
                maxLength: MR_TEXT_LIMIT,
                cancelLabel: tCommon('cancel'),
                onChange: (nextMarkdown) =>
                  setFileCommentDrafts((prev) => ({
                    ...prev,
                    [preview.id]: constrainMrTextLength(
                      prev[preview.id] ?? '',
                      nextMarkdown,
                    ),
                  })),
                onCancel: () => {
                  setActiveFileComposer(null);
                },
                onSubmit: () => {
                  handleSubmitFileComment(preview);
                },
              }}
            />
          );
        })() : null}
      </div>
    );
  })() : null;

  return (
    <Card
      variant="borderless"
      style={{
        width: '100%',
        borderRadius: 0,
        boxShadow: 'none',
        background: 'transparent',
        ...changesStyleVars,
      }}
      styles={{ body: { padding: 0 } }}
    >
      <div className={styles.layout}>
        <div className={styles.contentArea}>
          {isSummaryToolbar ? (
            <>
              <div className={`${styles.toolbar} ${styles.toolbarSummaryOnly}`}>
                {toolbarMainContent}
              </div>
              <div className={`${styles.workspace} ${isSidebarCollapsed ? styles.workspaceClosed : styles.workspaceOpen}`}>
                {sidebarPanel}
                <div className={styles.codePane} ref={codePaneRef}>
                  {codePaneContent}
                </div>
              </div>
            </>
          ) : (
            <div
              className={[
                styles.fullModeLayout,
                isSidebarCollapsed ? styles.fullModeLayoutClosed : styles.fullModeLayoutOpen,
              ].join(' ')}
            >
              {isSidebarCollapsed ? null : (
                <div className={styles.fullModeSidebarColumn}>
                  {sidebarPanel}
                </div>
              )}
              {toolbarMainContent}
              <div className={styles.codePane} ref={codePaneRef}>
                {codePaneContent}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
