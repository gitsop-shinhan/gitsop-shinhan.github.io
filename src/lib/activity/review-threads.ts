import {
  isActivityMarkdownBodyEvent,
  normalizeActivityToken,
  resolveActivityActorDisplayName,
  resolveActivityEventCode,
} from '@/lib/activity/feed';
import {
  resolveActivityDetailKey,
  resolveActivitySummaryKey,
} from '@/lib/activity/template-keys';
import { resolveAvatarUrlFromProfileValue } from '@/lib/utils/user-profile-avatar';
import {
  ACTIVITY_EVENT_ENRICHMENT_REQUIREMENTS,
  type ActivityEnrichmentApiKey,
} from '@/types/activity';
import type { ReviewItem, ReviewPosition, ReviewThread } from '@/types/review';

export type ActivityReviewTextEntry = {
  type?: string;
  comment?: string;
  position?: unknown;
};

export type ActivityCommentEntry = {
  id?: number;
  status?: string | null;
  userId?: string;
  userNm?: string;
  createAt?: string | null;
  parentId?: number;
  updateAt?: string | null;
  mrInfoSeq?: string;
  branch?: string | null;
  message?: string | null;
  reviewText?: ActivityReviewTextEntry;
  userProfiles?: string;
};

export type ActivityListItem = {
  id?: number;
  taskId?: string | number;
  userId?: string;
  userNm?: string;
  userprofile?: string;
  actor?: string;
  object?: string;
  action?: string;
  context?: string;
  mrInfoSeq?: string;
  projectId?: string | number;
  createDttm?: string;
  updateDttm?: string;
  comments?: ActivityCommentEntry;
  commit?: ActivityCommitInfo;
  pipeline?: ActivityPipelineInfo;
  securitySummary?: string;
};

export type ActivityCommitInfo = {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
};

export type ActivityPipelineInfo = {
  id?: string;
  status?: string;
  ref?: string;
};

export type ActivitySecurityPipelineInfo = {
  buildId?: string;
  status?: string;
};

export type ActivityMappingContext = {
  fallbackMrInfoSeq: string;
  activityContext?: string;
  sourceBranch?: string;
  branchName?: string;
  securitySummary?: string;
  projectId?: number;
  projectLabel?: string;
  pmsLabel?: string;
  milestoneLabel?: string;
  milestoneId?: number;
  ticketLabel?: string;
  taskId?: number;
  repositoryLabel?: string;
  summaryVariant?: 'base' | 'withRepository';
  commits?: ActivityCommitInfo[];
  latestPipeline?: ActivityPipelineInfo;
  latestSecurityPipeline?: ActivitySecurityPipelineInfo;
};

type BuildActivityTemplateInput = {
  eventType: string;
  actorName: string;
  actor?: string;
  object?: string;
  action?: string;
  mrInfoSeq: string;
  comment?: string;
  reviewPosition?: ReviewPosition;
  context: ActivityMappingContext;
};

type MapActivityListToReviewDataOptions = {
  context?: Partial<ActivityMappingContext>;
  resolveContext?: (
    item: ActivityListItem,
    index: number,
  ) => Partial<ActivityMappingContext> | undefined;
  fallbackReviewIdStart?: number;
};

const toText = (value?: string | number | null) => String(value ?? '').trim();

export const toPositiveInteger = (value: unknown): number | undefined => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

export const toActivityReviewPosition = (value: unknown): ReviewPosition | undefined => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }

  const raw = value as Record<string, unknown>;
  if (toText(raw.positionType as string | number | null) !== 'text') {
    return undefined;
  }

  const baseSha = toText(raw.baseSha as string | number | null);
  const startSha = toText(raw.startSha as string | number | null);
  const headSha = toText(raw.headSha as string | number | null);
  const oldPath = toText(raw.oldPath as string | number | null);
  const newPath = toText(raw.newPath as string | number | null);

  if (!baseSha || !startSha || !headSha || (!oldPath && !newPath)) {
    return undefined;
  }

  const oldLine = toPositiveInteger(raw.oldLine);
  const newLine = toPositiveInteger(raw.newLine);

  return {
    positionType: 'text',
    baseSha,
    startSha,
    headSha,
    oldPath: oldPath || newPath || '',
    newPath: newPath || oldPath || '',
    oldLine: oldLine ?? undefined,
    newLine: newLine ?? undefined,
  };
};

export const buildActivityCommentFallback = (item: {
  actor?: string;
  object?: string;
  action?: string;
}) => {
  const actor = toText(item.actor);
  const object = toText(item.object);
  const action = toText(item.action);
  const parts = [actor, object, action].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(' ');
  }
  return 'Activity';
};

const toTimestamp = (value?: string) => {
  if (!value) {
    return Number.NaN;
  }
  return Date.parse(value);
};

export const resolveActivityRequiredApis = (eventCode: string): ActivityEnrichmentApiKey[] => {
  const normalized = normalizeActivityToken(eventCode);
  const requirementsByEvent =
    ACTIVITY_EVENT_ENRICHMENT_REQUIREMENTS as Partial<Record<string, readonly ActivityEnrichmentApiKey[]>>;
  const required = requirementsByEvent[normalized] ?? [];
  return [...required];
};

export const collectActivityRequiredApis = (activityList: ActivityListItem[]) => {
  const required = new Set<ActivityEnrichmentApiKey>();

  activityList.forEach((item) => {
    const eventCode = resolveActivityEventCode({
      actor: item.actor,
      object: item.object,
      action: item.action,
      fallbackType: toText(item.comments?.reviewText?.type) || undefined,
    });
    resolveActivityRequiredApis(eventCode).forEach((apiKey) => required.add(apiKey));
  });

  return [...required];
};

const parseCommitInfoFromText = (comment?: string) => {
  const text = (comment ?? '').trim();
  if (!text) {
    return {};
  }

  const commitPair = text.match(/\[?\s*([0-9a-f]{7,40})\s*[·|\\-]\s*([^\]\n]+)\]?/i);
  if (commitPair) {
    return {
      sha: commitPair[1],
      message: commitPair[2].trim(),
    };
  }

  const shaOnly = text.match(/\b([0-9a-f]{7,40})\b/i);
  if (!shaOnly) {
    return {};
  }
  return {
    sha: shaOnly[1],
  };
};

const parseBranchLabelFromText = (comment?: string) => {
  const text = (comment ?? '').trim();
  if (!text) {
    return '';
  }
  const match = text.match(/branch\s+([A-Za-z0-9][A-Za-z0-9._/-]*)/i);
  return match?.[1]?.trim() ?? '';
};

const parseSecuritySummaryFromText = (comment?: string) => {
  const text = (comment ?? '').replace(/\s+/g, ' ').trim();
  if (!text) {
    return '';
  }

  const matchedSegments = text.match(
    /(치명적|매우위험|위험|중간|낮음|매우낮음|critical|high|medium|low)\s*\d+\s*개?/gi,
  );
  if (!matchedSegments || matchedSegments.length === 0) {
    return '';
  }
  return matchedSegments.join(', ');
};

const resolveCommitDetailForActivity = (input: {
  comment?: string;
  commits?: ActivityCommitInfo[];
}) => {
  const commits = input.commits ?? [];
  const parsed = parseCommitInfoFromText(input.comment);
  const parsedSha = parsed.sha?.toLowerCase();

  const matchedCommit = parsedSha
    ? commits.find((commit) => {
        const candidates = [commit.id, commit.short_id]
          .map((value) => value?.toLowerCase())
          .filter(Boolean) as string[];
        return candidates.some((candidate) => candidate.startsWith(parsedSha));
      })
    : undefined;

  const fallbackCommit = matchedCommit ?? commits[0];
  const resolvedSha =
    parsed.sha
    ?? fallbackCommit?.short_id
    ?? fallbackCommit?.id
    ?? '-';
  const resolvedMessage =
    parsed.message
    ?? fallbackCommit?.title
    ?? fallbackCommit?.message
    ?? '-';

  return {
    sha: resolvedSha,
    message: resolvedMessage,
  };
};

const resolvePipelineLabel = (pipeline?: ActivityPipelineInfo) => {
  if (!pipeline?.id) {
    return '#-';
  }
  return `#${pipeline.id}`;
};

export const buildActivityTemplate = (input: BuildActivityTemplateInput) => {
  const eventType = normalizeActivityToken(input.eventType);
  if (!eventType || eventType === 'ACTIVITY') {
    return undefined;
  }

  const requiredApis = resolveActivityRequiredApis(eventType);
  const resolvedApis = requiredApis.filter((apiKey) => {
    if (apiKey === 'mrCommits') {
      return (input.context.commits?.length ?? 0) > 0;
    }
    if (apiKey === 'pipelines') {
      return Boolean(input.context.latestPipeline?.id);
    }
    if (apiKey === 'securityPipeline') {
      return Boolean(input.context.latestSecurityPipeline?.buildId);
    }
    if (apiKey === 'mrDiff') {
      return Boolean(input.reviewPosition?.newPath || input.reviewPosition?.oldPath);
    }
    return false;
  });

  const commitDetail = resolveCommitDetailForActivity({
    comment: input.comment,
    commits: input.context.commits,
  });
  const filePath = input.reviewPosition?.newPath ?? input.reviewPosition?.oldPath ?? '-';
  const lineNumber = input.reviewPosition?.newLine ?? input.reviewPosition?.oldLine;
  const securitySummary =
    input.context.securitySummary?.trim()
    || parseSecuritySummaryFromText(input.comment)
    || '';
  const branchLabel =
    input.context.branchName?.trim()
    || input.context.sourceBranch?.trim()
    || parseBranchLabelFromText(input.comment)
    || '-';
  const summaryVariant = input.context.summaryVariant ?? 'base';
  const repositoryLabel = input.context.repositoryLabel?.trim()
    || (input.context.projectId ? `project-${input.context.projectId}` : '-');
  const commitSha = eventType.includes('DIFF_COMMENT') && input.reviewPosition?.headSha
    ? input.reviewPosition.headSha.slice(0, 8)
    : commitDetail.sha;

  const summaryValues: Record<string, string | number> = {
    userLabel: input.actorName,
    mrId: input.mrInfoSeq ? `!${input.mrInfoSeq}` : '-',
    projectLabel: input.context.projectLabel?.trim()
      || (input.context.projectId ? `PMS-${String(input.context.projectId)}` : '-'),
    pmsLabel: input.context.pmsLabel?.trim()
      || (input.context.projectId ? `PMS-${String(input.context.projectId)}` : '-'),
    milestoneLabel: input.context.milestoneLabel?.trim()
      || (input.context.milestoneId ? `ML-${String(input.context.milestoneId)}` : '-'),
    milestoneId: input.context.milestoneId ?? '',
    ticketLabel: input.context.ticketLabel?.trim()
      || (input.context.taskId ? `TICKET-${String(input.context.taskId)}` : '-'),
    taskId: input.context.taskId ?? '',
    repositoryLabel,
    branchLabel,
    commitSha,
    commitMessage: commitDetail.message,
    pipelineLabel: resolvePipelineLabel(input.context.latestPipeline),
    pipelineStatus: input.context.latestPipeline?.status?.trim() || '',
    securityLink: input.mrInfoSeq
      ? `!${input.mrInfoSeq}`
      : input.context.latestSecurityPipeline?.buildId
        ? `#${input.context.latestSecurityPipeline.buildId}`
        : '-',
    securitySummary,
    filePath,
  };

  const detailLines: string[] = [];
  const trimmedComment = (input.comment ?? '').trim();
  const bodyMarkdown =
    trimmedComment && isActivityMarkdownBodyEvent(eventType)
      ? trimmedComment
      : undefined;
  if (lineNumber && filePath !== '-') {
    detailLines.push(`${filePath}:${lineNumber}`);
  } else if (filePath !== '-') {
    detailLines.push(filePath);
  }

  if (
    trimmedComment
    && input.context.latestPipeline?.status?.trim() !== ''
    && !bodyMarkdown
    && !trimmedComment.startsWith('[')
    && !trimmedComment.includes('님이')
  ) {
    detailLines.push(trimmedComment);
  }

  const shouldUseDetailTemplate = eventType === 'COMMITS_PUSHED' || eventType === 'SECURITY_FOUND';

  return {
    summaryKey: resolveActivitySummaryKey(eventType, summaryVariant),
    summaryValues,
    summaryVariant,
    detailKey: shouldUseDetailTemplate ? resolveActivityDetailKey(eventType) : undefined,
    detailValues: shouldUseDetailTemplate ? summaryValues : undefined,
    detailLines: detailLines.length > 0 ? detailLines : undefined,
    bodyMarkdown,
    requiredApis,
    resolvedApis,
    projectId: input.context.projectId,
    branchName: branchLabel !== '-' ? branchLabel : undefined,
    actor: normalizeActivityToken(input.actor),
    object: normalizeActivityToken(input.object),
    action: normalizeActivityToken(input.action),
    context: input.context.activityContext
      ? normalizeActivityToken(input.context.activityContext)
      : undefined,
    hasExplicitComment: Boolean(trimmedComment),
  };
};

export const mapActivityListToReviewData = (
  activityList: ActivityListItem[],
  options: MapActivityListToReviewDataOptions = {},
) => {
  // 입력 activityList 순서가 thread 표시 순서의 기준이 된다.
  // MR 상세는 API 기본 ascending 순서를 그대로 주입하는 것을 전제로 한다.
  const reviews: ReviewItem[] = [];
  const reviewIdSet = new Set<number>();
  const threadMap = new Map<number, ReviewThread>();
  const threadOrder: number[] = [];
  const baseContext = options.context ?? {};
  const fallbackReviewIdStart = options.fallbackReviewIdStart ?? 900000;

  const toUniqueReviewId = (candidate: number, index: number) => {
    let nextId = candidate;
    if (!Number.isFinite(nextId) || nextId <= 0) {
      nextId = fallbackReviewIdStart + index + 1;
    }
    while (reviewIdSet.has(nextId)) {
      nextId += 1;
    }
    reviewIdSet.add(nextId);
    return nextId;
  };

  activityList.forEach((item, index) => {
    const commentEntry = item.comments ?? undefined;
    const reviewTextEntry = commentEntry?.reviewText ?? undefined;
    const itemContext = options.resolveContext?.(item, index) ?? {};
    const projectId = itemContext.projectId ?? baseContext.projectId ?? toPositiveInteger(item.projectId);
    const context: ActivityMappingContext = {
      fallbackMrInfoSeq: itemContext.fallbackMrInfoSeq ?? baseContext.fallbackMrInfoSeq ?? '',
      activityContext: (
        itemContext.activityContext
        ?? baseContext.activityContext
        ?? toText(item.context)
      ) || undefined,
      sourceBranch: itemContext.sourceBranch ?? baseContext.sourceBranch,
      branchName:
        toText(commentEntry?.branch)
        || itemContext.branchName
        || baseContext.branchName
        || undefined,
      securitySummary: item.securitySummary ?? itemContext.securitySummary ?? baseContext.securitySummary,
      projectId,
      projectLabel: itemContext.projectLabel ?? baseContext.projectLabel,
      pmsLabel: itemContext.pmsLabel ?? baseContext.pmsLabel,
      milestoneLabel: itemContext.milestoneLabel ?? baseContext.milestoneLabel,
      milestoneId: itemContext.milestoneId ?? baseContext.milestoneId,
      ticketLabel: itemContext.ticketLabel ?? baseContext.ticketLabel,
      taskId: itemContext.taskId ?? baseContext.taskId,
      repositoryLabel: itemContext.repositoryLabel ?? baseContext.repositoryLabel,
      summaryVariant: itemContext.summaryVariant ?? baseContext.summaryVariant,
      commits: item.commit ? [item.commit] : itemContext.commits ?? baseContext.commits,
      latestPipeline: item.pipeline ?? itemContext.latestPipeline ?? baseContext.latestPipeline,
      latestSecurityPipeline: itemContext.latestSecurityPipeline ?? baseContext.latestSecurityPipeline,
    };

    const reviewId = toUniqueReviewId(
      toPositiveInteger(commentEntry?.id) ?? toPositiveInteger(item.id) ?? 0,
      index,
    );
    const parentId = toPositiveInteger(commentEntry?.parentId) ?? 0;
    const threadId = parentId > 0 ? parentId : reviewId;
    const resolvedMrInfoSeq = (
      toText(commentEntry?.mrInfoSeq)
      || toText(item.mrInfoSeq)
      || context.fallbackMrInfoSeq
    ).trim();
    const createAt = toText(commentEntry?.createAt) || toText(item.createDttm) || undefined;
    const updateAt = toText(commentEntry?.updateAt) || toText(item.updateDttm) || undefined;
    const reviewPosition = toActivityReviewPosition(reviewTextEntry?.position);
    const eventType = resolveActivityEventCode({
      actor: item.actor,
      object: item.object,
      action: item.action,
      fallbackType: toText(reviewTextEntry?.type) || undefined,
    });
    const resolvedUserId = toText(commentEntry?.userId ?? item.userId) || undefined;
    const rawReviewComment = eventType.includes('TICKET_COMMENT')
      ? toText(commentEntry?.message) || toText(reviewTextEntry?.comment)
      : toText(reviewTextEntry?.comment);
    const reviewComment = rawReviewComment || buildActivityCommentFallback(item);
    const actorName = resolveActivityActorDisplayName({
      actor: toText(item.actor) || undefined,
      userName: toText(commentEntry?.userNm ?? item.userNm) || undefined,
      userId: resolvedUserId,
    });
    const resolvedUserProfiles = resolveAvatarUrlFromProfileValue(
      toText(commentEntry?.userProfiles ?? item.userprofile) || undefined,
    );
    const activityTemplate = buildActivityTemplate({
      eventType,
      actorName,
      actor: item.actor,
      object: item.object,
      action: item.action,
      mrInfoSeq: resolvedMrInfoSeq,
      comment: rawReviewComment || undefined,
      reviewPosition,
      context,
    });

    const review: ReviewItem = {
      id: reviewId,
      parentId,
      mrInfoSeq: resolvedMrInfoSeq || context.fallbackMrInfoSeq || '-',
      userId: resolvedUserId || 'system',
      userNm: actorName,
      userProfiles: resolvedUserProfiles,
      reviewText: {
        type: eventType,
        comment: reviewComment,
        position: reviewPosition,
        activityTemplate,
      },
      status: toText(commentEntry?.status) || undefined,
      createAt,
      updateAt,
    };
    reviews.push(review);

    const existingThread = threadMap.get(threadId);
    if (existingThread) {
      if (!existingThread.position && reviewPosition) {
        existingThread.position = reviewPosition;
      }
      if (review.status) {
        existingThread.status = review.status;
      }
      existingThread.reviews.push(review);
      return;
    }

    threadOrder.push(threadId);
    threadMap.set(threadId, {
      id: threadId,
      status: review.status,
      position: reviewPosition,
      reviews: [review],
    });
  });

  const threads = threadOrder
    .map((threadId) => threadMap.get(threadId))
    .filter((thread): thread is ReviewThread => Boolean(thread))
    .map((thread) => {
      const sortedReviews = [...thread.reviews].sort((left, right) => {
        const leftTime = toTimestamp(left.createAt);
        const rightTime = toTimestamp(right.createAt);
        if (Number.isFinite(leftTime) && Number.isFinite(rightTime) && leftTime !== rightTime) {
          return leftTime - rightTime;
        }
        return left.id - right.id;
      });
      const latestStatus = sortedReviews[sortedReviews.length - 1]?.status;
      return {
        ...thread,
        reviews: sortedReviews,
        status: latestStatus ?? thread.status,
      };
    });

  return { reviews, threads };
};
