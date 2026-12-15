'use client';

import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { Button } from 'antd';
import { PlusOutlined } from '@/components/common/icons';
import type { ChangeData, EventMap, RenderGutter } from 'react-diff-view';
import { getChangeKey } from 'react-diff-view';
import CodeDiffViewer from '../../../common/diff/code-diff-viewer';
import type {
  CodeDiffTheme,
  CodeDiffViewerProps,
} from '../../../common/diff/code-diff-viewer';
import { buildDiffData } from '../../../common/diff/code-diff-viewer/diffUtils';
import ReviewThreadList from '../../../common/reviews/review-thread-list';
import type {
  DiffLineRef,
  DiffRefs,
  DiffSide,
  ReviewCreateRequest,
  ReviewItem,
  ReviewPosition,
  ReviewThread,
} from '@/types/review';

export interface CodeDiffWithCommentsProps
  extends Omit<
    CodeDiffViewerProps,
    'widgets' | 'renderGutter' | 'codeEvents' | 'gutterEvents'
  > {
  reviews: ReviewItem[];
  mrInfoSeq: string;
  filePath: string;
  diffRefs: DiffRefs;
  currentUser?: {
    id: string;
    name: string;
  };
  reviewType?: string;
  oldPath?: string;
  newPath?: string;
  theme?: CodeDiffTheme;
  onCreateReview?: (payload: ReviewCreateRequest) => void;
  onResolveReview?: (reviewId: number, resolved: boolean) => void;
}

const toLineKey = (line: DiffLineRef) => `${line.side}:${line.lineNumber}`;

type ReviewThreadWithLine = ReviewThread & {
  line: DiffLineRef;
  position: ReviewPosition;
};

const getLineRefFromChange = (
  change: ChangeData,
  side: DiffSide,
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

const getPositionLineRef = (position?: ReviewPosition): DiffLineRef | null => {
  if (!position) {
    return null;
  }
  if (typeof position.newLine === 'number') {
    return { side: 'new', lineNumber: position.newLine };
  }
  if (typeof position.oldLine === 'number') {
    return { side: 'old', lineNumber: position.oldLine };
  }
  return null;
};

const buildReviewPosition = ({
  line,
  diffRefs,
  oldPath,
  newPath,
}: {
  line: DiffLineRef;
  diffRefs: DiffRefs;
  oldPath: string;
  newPath: string;
}): ReviewPosition => ({
  positionType: 'text',
  baseSha: diffRefs.baseSha,
  startSha: diffRefs.startSha,
  headSha: diffRefs.headSha,
  oldPath,
  newPath,
  oldLine: line.side === 'old' ? line.lineNumber : null,
  newLine: line.side === 'new' ? line.lineNumber : null,
});

export default function CodeDiffWithComments({
  codeA,
  codeB,
  filename,
  viewType,
  theme,
  reviews,
  mrInfoSeq,
  filePath,
  diffRefs,
  currentUser,
  reviewType = 'text',
  oldPath,
  newPath,
  onCreateReview,
  onResolveReview,
}: CodeDiffWithCommentsProps) {
  const [activeLineKey, setActiveLineKey] = useState<string | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const canCreateReview = !!onCreateReview && !!currentUser;
  const createReview = onCreateReview;
  const user = currentUser;

  const { hunks } = useMemo(() => buildDiffData(codeA, codeB), [codeA, codeB]);
  const codeALines = useMemo(() => codeA.replace(/\r\n/g, '\n').split('\n'), [codeA]);
  const codeBLines = useMemo(() => codeB.replace(/\r\n/g, '\n').split('\n'), [codeB]);
  const changes = useMemo(
    () => hunks.flatMap((hunk) => hunk.changes),
    [hunks],
  );
  const changeByKey = useMemo(() => {
    const map = new Map<string, ChangeData>();
    changes.forEach((change) => {
      map.set(getChangeKey(change), change);
    });
    return map;
  }, [changes]);

  const lineKeyToChangeKey = useMemo(() => {
    const map = new Map<string, string>();
    changes.forEach((change) => {
      const changeKey = getChangeKey(change);
      if (change.type === 'normal') {
        map.set(`old:${change.oldLineNumber}`, changeKey);
        map.set(`new:${change.newLineNumber}`, changeKey);
        return;
      }
      if (change.type === 'insert') {
        map.set(`new:${change.lineNumber}`, changeKey);
        return;
      }
      if (change.type === 'delete') {
        map.set(`old:${change.lineNumber}`, changeKey);
      }
    });
    return map;
  }, [changes]);

  const reviewThreads = useMemo<ReviewThreadWithLine[]>(() => {
    const parentMap = new Map<number, ReviewItem>();
    const childMap = new Map<number, ReviewItem[]>();

    reviews.forEach((review) => {
      const parentId = Number(review.parentId);
      if (parentId === 0) {
        parentMap.set(review.id, review);
      } else {
        const list = childMap.get(parentId);
        if (list) {
          list.push(review);
        } else {
          childMap.set(parentId, [review]);
        }
      }
    });

    const threads: ReviewThreadWithLine[] = [];
    parentMap.forEach((review) => {
      const position = review.reviewText?.position;
      if (!position) {
        return;
      }
      const pathMatches =
        position.newPath === filePath || position.oldPath === filePath;
      if (!pathMatches) {
        return;
      }
      const line = getPositionLineRef(position);
      if (!line) {
        return;
      }
      const children = childMap.get(review.id) ?? [];
      threads.push({
        id: review.id,
        line,
        position,
        status: review.status,
        reviews: [review, ...children],
      });
    });
    return threads;
  }, [reviews, filePath]);

  const threadsByChangeKey = useMemo(() => {
    const map = new Map<string, ReviewThreadWithLine[]>();
    reviewThreads.forEach((thread) => {
      const lineKey = toLineKey(thread.line);
      const changeKey = lineKeyToChangeKey.get(lineKey);
      if (!changeKey) {
        return;
      }
      const list = map.get(changeKey);
      if (list) {
        list.push(thread);
      } else {
        map.set(changeKey, [thread]);
      }
    });
    return map;
  }, [reviewThreads, lineKeyToChangeKey]);

  const activeChangeKey = activeLineKey
    ? lineKeyToChangeKey.get(activeLineKey) ?? null
    : null;

  const inlineDiffContextByThreadId = useMemo(() => {
    const result: Record<number, { oldCode: string; newCode: string }> = {};

    const clampLine = (line: number | null, total: number) => {
      const maxLine = Math.max(total, 1);
      if (!line || Number.isNaN(line)) {
        return 1;
      }
      return Math.min(Math.max(line, 1), maxLine);
    };

    reviewThreads.forEach((thread) => {
      const lineKey = toLineKey(thread.line);
      const changeKey = lineKeyToChangeKey.get(lineKey);
      const change = changeKey ? changeByKey.get(changeKey) : undefined;

      let oldAnchor: number | null =
        thread.line.side === 'old' ? thread.line.lineNumber : null;
      let newAnchor: number | null =
        thread.line.side === 'new' ? thread.line.lineNumber : null;

      if (change) {
        if (change.type === 'normal') {
          oldAnchor = change.oldLineNumber;
          newAnchor = change.newLineNumber;
        } else if (change.type === 'insert') {
          oldAnchor = change.lineNumber;
          newAnchor = change.lineNumber;
        } else if (change.type === 'delete') {
          oldAnchor = change.lineNumber;
          newAnchor = change.lineNumber;
        }
      }

      const oldCenter = clampLine(oldAnchor, codeALines.length);
      const newCenter = clampLine(newAnchor, codeBLines.length);

      const oldStart = Math.max(oldCenter - 2, 1);
      const oldEnd = Math.min(oldCenter + 2, Math.max(codeALines.length, 1));
      const newStart = Math.max(newCenter - 2, 1);
      const newEnd = Math.min(newCenter + 2, Math.max(codeBLines.length, 1));

      const oldCode = codeALines.slice(oldStart - 1, oldEnd).join('\n');
      const newCode = codeBLines.slice(newStart - 1, newEnd).join('\n');

      result[thread.id] = { oldCode, newCode };
    });

    return result;
  }, [changeByKey, codeALines, codeBLines, lineKeyToChangeKey, reviewThreads]);

  const widgets = useMemo(() => {
    const entries: Record<string, JSX.Element> = {};

    threadsByChangeKey.forEach((value, changeKey) => {
      const hasActiveThread = value.some((thread) => thread.id === activeThreadId);
      entries[changeKey] = (
        <ReviewThreadList
          threads={value}
          inlineDiffContextByThreadId={inlineDiffContextByThreadId}
          activeThreadId={activeThreadId}
          showComposer={
            canCreateReview &&
            activeChangeKey === changeKey &&
            (activeThreadId === null || hasActiveThread)
          }
          draft={activeChangeKey === changeKey ? draft : ''}
          onDraftChange={setDraft}
          onSubmit={() => {
            if (!activeLineKey || !canCreateReview || !createReview || !user) {
              return;
            }
            const [side, lineNumber] = activeLineKey.split(':');
            const line = {
              side: side as DiffSide,
              lineNumber: Number(lineNumber),
            };
            const position = buildReviewPosition({
              line,
              diffRefs,
              oldPath: oldPath ?? filePath,
              newPath: newPath ?? filePath,
            });
            const parentId =
              activeThreadId && hasActiveThread ? String(activeThreadId) : '0';
            createReview({
              mrInfoSeq,
              parentId,
              userId: user.id,
              userNm: user.name,
              reviewText: {
                type: reviewType,
                comment: draft.trim(),
                position,
              },
            });
            setDraft('');
            setActiveLineKey(null);
            setActiveThreadId(null);
          }}
          onCancel={() => {
            setDraft('');
            setActiveLineKey(null);
            setActiveThreadId(null);
          }}
          canSubmit={draft.trim().length > 0 && canCreateReview}
          onResolve={onResolveReview}
          onReply={
            canCreateReview
              ? (threadId) => {
                  setActiveThreadId(threadId);
                  setActiveLineKey(
                    toLineKey(
                      value.find((thread) => thread.id === threadId)?.line ??
                        value[0].line,
                    ),
                  );
                }
              : undefined
          }
        />
      );
    });

    if (activeChangeKey && !entries[activeChangeKey]) {
      entries[activeChangeKey] = (
        <ReviewThreadList
          threads={[]}
          inlineDiffContextByThreadId={inlineDiffContextByThreadId}
          activeThreadId={activeThreadId}
          showComposer={canCreateReview}
          draft={draft}
          onDraftChange={setDraft}
          onSubmit={() => {
            if (!activeLineKey || !canCreateReview || !createReview || !user) {
              return;
            }
            const [side, lineNumber] = activeLineKey.split(':');
            const line = {
              side: side as DiffSide,
              lineNumber: Number(lineNumber),
            };
            const position = buildReviewPosition({
              line,
              diffRefs,
              oldPath: oldPath ?? filePath,
              newPath: newPath ?? filePath,
            });
            createReview({
              mrInfoSeq,
              parentId: '0',
              userId: user.id,
              userNm: user.name,
              reviewText: {
                type: reviewType,
                comment: draft.trim(),
                position,
              },
            });
            setDraft('');
            setActiveLineKey(null);
            setActiveThreadId(null);
          }}
          onCancel={() => {
            setDraft('');
            setActiveLineKey(null);
            setActiveThreadId(null);
          }}
          canSubmit={draft.trim().length > 0 && canCreateReview}
          onResolve={onResolveReview}
          onReply={() => undefined}
        />
      );
    }

    return entries;
  }, [
    activeChangeKey,
    activeLineKey,
    activeThreadId,
    canCreateReview,
    createReview,
    diffRefs,
    draft,
    filePath,
    mrInfoSeq,
    newPath,
    oldPath,
    onResolveReview,
    reviewType,
    inlineDiffContextByThreadId,
    threadsByChangeKey,
    user,
  ]);

  const renderGutter = useMemo<RenderGutter | undefined>(() => {
    if (!canCreateReview) {
      return undefined;
    }
    const renderGutterContent: RenderGutter = function CommentGutter({
      change,
      side,
      renderDefault,
    }) {
      const lineRef = getLineRefFromChange(
        change,
        side === 'old' ? 'old' : 'new',
      );
      if (!lineRef) {
        return renderDefault();
      }
      const lineKey = toLineKey(lineRef);
      const isActive = activeLineKey === lineKey;

      return (
        <span style={{ display: 'inline-flex' }}>
          {renderDefault()}
          <Button
            className="solgit-comment-button"
            size="small"
            type={isActive ? 'primary' : 'text'}
            icon={<PlusOutlined />}
            onClick={(event) => {
              event.stopPropagation();
              setActiveLineKey(lineKey);
              setActiveThreadId(null);
            }}
          />
        </span>
      );
    };
    return renderGutterContent;
  }, [activeLineKey, canCreateReview]);

  const codeEvents = useMemo<EventMap | undefined>(() => {
    if (!canCreateReview) {
      return undefined;
    }
    return {
      onClick: ({ side, change }: { side?: DiffSide; change: ChangeData | null }) => {
        if (!side || !change) {
          return;
        }
        const lineRef = getLineRefFromChange(change, side);
        if (!lineRef) {
          return;
        }
        setActiveLineKey(toLineKey(lineRef));
        setActiveThreadId(null);
      },
    };
  }, [canCreateReview]);

  const gutterEvents = useMemo<EventMap | undefined>(() => {
    if (!canCreateReview) {
      return undefined;
    }
    return {
      onClick: ({ side, change }: { side?: DiffSide; change: ChangeData | null }) => {
        if (!side || !change) {
          return;
        }
        const lineRef = getLineRefFromChange(change, side);
        if (!lineRef) {
          return;
        }
        setActiveLineKey(toLineKey(lineRef));
        setActiveThreadId(null);
      },
    };
  }, [canCreateReview]);

  const diffWrapperStyle: CSSProperties = { width: '100%' };

  return (
    <div style={diffWrapperStyle}>
      <style>{`
        .solgit-diff-line {
          position: relative;
        }
        .solgit-comment-button {
          position: absolute;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          opacity: 0;
          pointer-events: none;
        }
        .solgit-diff-line:hover .solgit-comment-button,
        .solgit-comment-button:focus {
          opacity: 1;
          pointer-events: auto;
        }
      `}</style>
      <CodeDiffViewer
        codeA={codeA}
        codeB={codeB}
        filename={filename}
        viewType={viewType}
        theme={theme}
        widgets={widgets}
        renderGutter={renderGutter}
        codeEvents={codeEvents}
        gutterEvents={gutterEvents}
        lineClassName="solgit-diff-line"
      />
    </div>
  );
}
